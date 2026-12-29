import { useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import MagneticButton from "./MagneticButton";

export default function SearchBar({ initialValue = "", onSearch, loading }) {
  const [query, setQuery] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  };

  return (
    <div className="search-shell beam-pill">
      <form className="search-form" onSubmit={handleSubmit} role="search">
        <Search className="search-icon" size={20} />
        <input
          type="text"
          className="search-input"
          placeholder="Search any food — oats, avocado, dark chocolate..."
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
        <MagneticButton type="submit" className="search-btn" disabled={loading}>
          <span>{loading ? "Searching" : "Search"}</span>
          <ArrowRight size={17} />
        </MagneticButton>
      </form>
    </div>
  );
}
