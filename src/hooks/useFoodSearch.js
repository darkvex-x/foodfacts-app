import { useCallback, useRef, useState } from "react";

const RECENT_KEY = "foodfacts_recent_searches";

const loadRecent = () => {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export default function useFoodSearch() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastQuery, setLastQuery] = useState("");
  const [recent, setRecent] = useState(loadRecent);
  const abortRef = useRef(null);

  const searchFood = useCallback(async (rawQuery) => {
    const query = rawQuery.trim();
    if (!query) return;

    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError("");
    setLastQuery(query);

    setRecent((prev) => {
      const next = [query, ...prev.filter((q) => q.toLowerCase() !== query.toLowerCase())].slice(
        0,
        6,
      );
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });

    try {
      const res = await fetch(
        `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
          query,
        )}&search_simple=1&action=process&json=1&page_size=24`,
        { signal: controller.signal },
      );

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      const products = (json.products || []).filter(
        (p) => p.code && p.product_name && p.product_name.trim() !== "",
      );

      setData(products);
    } catch (err) {
      if (err.name === "AbortError") return;
      setError("Could not reach OpenFoodFacts. Please check your connection and try again.");
      setData([]);
    } finally {
      if (abortRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  const clearResults = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    setData([]);
    setLastQuery("");
    setError("");
    setLoading(false);
  }, []);

  return { data, loading, error, lastQuery, recent, searchFood, clearResults };
}
