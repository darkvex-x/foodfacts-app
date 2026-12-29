import { useMemo, useState } from "react";
import {
  Activity,
  BookmarkCheck,
  Clock,
  Filter,
  GitCompareArrows,
  RotateCcw,
  SearchX,
  Sparkles,
} from "lucide-react";
import SearchBar from "../components/SearchBar";
import FoodList, { FoodSkeletonGrid } from "../components/FoodList";
import { getNutriments, getNutriScoreMeta, QUICK_SEARCHES } from "../utils/nutrition";

const GRADES = ["all", "a", "b", "c", "d", "e"];

export default function HomePage({
  searchState,
  savedCodes,
  compareCodes,
  onToggleSave,
  onToggleCompare,
}) {
  const { data, loading, error, lastQuery, recent, searchFood, clearResults } = searchState;
  const [gradeFilter, setGradeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("relevance");

  const hasSearched = loading || Boolean(lastQuery) || data.length > 0;

  const visibleProducts = useMemo(() => {
    let list = data;
    if (gradeFilter !== "all") {
      list = list.filter((p) => String(p.nutriscore_grade || "").toLowerCase() === gradeFilter);
    }

    if (sortBy === "relevance") return list;

    const valOf = (p, key) => {
      const n = getNutriments(p, "100g")[key];
      return n === null ? null : n;
    };

    return [...list].sort((a, b) => {
      if (sortBy === "kcal-asc") {
        return (valOf(a, "calories") ?? 99999) - (valOf(b, "calories") ?? 99999);
      }
      if (sortBy === "protein-desc") {
        return (valOf(b, "protein") ?? -1) - (valOf(a, "protein") ?? -1);
      }
      if (sortBy === "sugar-asc") {
        return (valOf(a, "sugar") ?? 99999) - (valOf(b, "sugar") ?? 99999);
      }
      return 0;
    });
  }, [data, gradeFilter, sortBy]);

  const handleSearch = (q) => {
    setGradeFilter("all");
    searchFood(q);
  };

  return (
    <main className="page-container">
      <section className={`hero ${hasSearched ? "compact" : ""}`}>
        {!hasSearched && (
          <div className="hero-eyebrow">
            <span className="pulse-dot" />
            Live OpenFoodFacts Nutrition Lab
          </div>
        )}

        <h1 className="hero-title">
          Discover what&apos;s <span className="gradient-text">really inside</span> your food.
        </h1>

        <p className="hero-subtitle">
          Search millions of packaged foods, visualize macros in real time, filter by Nutri-Score,
          and compare products side-by-side.
        </p>

        <SearchBar
          key={lastQuery}
          initialValue={lastQuery}
          onSearch={handleSearch}
          loading={loading}
        />

        <div className="chip-row">
          <span className="chip-label">Try:</span>
          {QUICK_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              className={`chip ${lastQuery.toLowerCase() === term.toLowerCase() ? "active" : ""}`}
              onClick={() => handleSearch(term)}
            >
              {term}
            </button>
          ))}
        </div>

        {recent.length > 0 && !hasSearched && (
          <div className="chip-row">
            <span className="chip-label">
              <Clock size={12} style={{ verticalAlign: "-1px", marginRight: 4 }} />
              Recent:
            </span>
            {recent.map((term) => (
              <button
                key={term}
                type="button"
                className="chip"
                onClick={() => handleSearch(term)}
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </section>

      {error && (
        <div className="empty-state">
          <div className="empty-icon" style={{ background: "rgba(244,63,94,0.14)", color: "#f43f5e" }}>
            <SearchX size={26} />
          </div>
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button type="button" className="btn-primary" onClick={() => handleSearch(lastQuery)}>
            <RotateCcw size={16} />
            Retry Search
          </button>
        </div>
      )}

      {loading && <FoodSkeletonGrid count={8} />}

      {!loading && !error && data.length > 0 && (
        <>
          <div className="controls-bar">
            <div className="filter-group">
              <span className="filter-label">
                <Filter size={14} />
                Nutri-Score:
              </span>
              {GRADES.map((g) => {
                const meta = getNutriScoreMeta(g);
                return (
                  <button
                    key={g}
                    type="button"
                    className={`grade-pill ${gradeFilter === g ? "active" : ""}`}
                    style={meta ? { "--pill-color": meta.color } : undefined}
                    onClick={() => setGradeFilter(g)}
                  >
                    {g === "all" ? "All" : g.toUpperCase()}
                  </button>
                );
              })}
            </div>

            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="kcal-asc">Lowest Calories</option>
              <option value="protein-desc">Highest Protein</option>
              <option value="sugar-asc">Lowest Sugar</option>
            </select>
          </div>

          <div className="results-meta">
            <span>
              Showing <strong>{visibleProducts.length}</strong> of <strong>{data.length}</strong>{" "}
              results for <strong>&ldquo;{lastQuery}&rdquo;</strong>
            </span>
            <button type="button" className="chip" onClick={clearResults}>
              Reset
            </button>
          </div>

          {visibleProducts.length > 0 ? (
            <FoodList
              products={visibleProducts}
              savedCodes={savedCodes}
              compareCodes={compareCodes}
              onToggleSave={onToggleSave}
              onToggleCompare={onToggleCompare}
            />
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Filter size={24} />
              </div>
              <h3>No products match Score {gradeFilter.toUpperCase()}</h3>
              <p>Try switching back to all grades to see the rest of your results.</p>
              <button type="button" className="btn-secondary" onClick={() => setGradeFilter("all")}>
                Show all grades
              </button>
            </div>
          )}
        </>
      )}

      {!loading && !error && lastQuery && data.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">
            <SearchX size={26} />
          </div>
          <h3>No matches for &ldquo;{lastQuery}&rdquo;</h3>
          <p>Try a simpler ingredient name like oats, milk, yogurt, or chocolate.</p>
          <button type="button" className="btn-secondary" onClick={clearResults}>
            Back to suggestions
          </button>
        </div>
      )}

      {!hasSearched && (
        <section className="feature-strip" aria-label="App highlights">
          <div className="feature-tile">
            <div className="feature-tile-icon">
              <Sparkles size={20} />
            </div>
            <h4>3D Spotlight Cards</h4>
            <p>Hover across any food card for smooth cursor-tracking glow, tilt, and macro bars.</p>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-icon">
              <Activity size={20} />
            </div>
            <h4>Live Macro Donut</h4>
            <p>Open any product to inspect animated calorie breakdowns, NOVA group, and allergens.</p>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-icon">
              <GitCompareArrows size={20} />
            </div>
            <h4>Side-by-Side Compare</h4>
            <p>Pick any two foods to immediately spot the higher-protein or lower-sugar winner.</p>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-icon">
              <BookmarkCheck size={20} />
            </div>
            <h4>Saved Locally</h4>
            <p>Your favorite foods persist in your browser automatically — even after refreshing.</p>
          </div>
        </section>
      )}
    </main>
  );
}
