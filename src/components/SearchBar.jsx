import { useState } from "react";
import { Search, X } from "lucide-react";

export default function SearchBar({ initialValue = "", onSearch, loading }) {
  const [query, setQuery] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  };

  return (
    <form className="search-form" onSubmit={handleSubmit} role="search">
      <Search className="search-icon" size={18} />
      <input
        type="text"
        className="search-input"
        placeholder="Search a food (e.g. banana, oats, yogurt)…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search food products"
      />
      {query && (
        <button
          type="button"
          className="search-clear"
          onClick={() => setQuery("")}
          aria-label="Clear search"
        >
          <X size={15} />
        </button>
      )}
      <button type="submit" className="search-btn" disabled={loading}>
        <span>{loading ? "Searching…" : "Search"}</span>
      </button>
    </form>
  );
}
