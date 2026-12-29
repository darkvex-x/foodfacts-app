import { useCallback, useRef, useState } from "react";

const RECENT_KEY = "foodfacts_recent_searches";
const TIMEOUT_MS = 10000;
const FIELDS =
  "code,product_name,brands,image_front_small_url,image_small_url,image_url,nutriments,nutriscore_grade,nova_group,allergens_tags,serving_size,serving_quantity,quantity";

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

    let timedOut = false;
    const timerId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, TIMEOUT_MS);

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
      const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
        query,
      )}&search_simple=1&action=process&json=1&page_size=20&fields=${FIELDS}`;

      const res = await fetch(url, { signal: controller.signal });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      const products = (json.products || []).filter(
        (p) => p.code && p.product_name && p.product_name.trim() !== "",
      );

      setData(products);
    } catch (err) {
      if (err.name === "AbortError" && !timedOut) return;
      setError(
        timedOut
          ? "OpenFoodFacts took too long to respond (over 10s). Please retry your search."
          : "Could not reach OpenFoodFacts right now. Check your connection and retry.",
      );
      setData([]);
    } finally {
      clearTimeout(timerId);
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
