import { useMemo, useRef, useState } from "react";
import { Clock, Filter, RotateCcw, SearchX } from "lucide-react";
import SearchBar from "../components/SearchBar";
import FoodList, { FoodSkeletonGrid } from "../components/FoodList";
import DailyPlateBento from "../components/DailyPlateBento";
import { getNutriments, getNutriScoreMeta, QUICK_SEARCHES } from "../utils/nutrition";

const GRADES = ["all", "a", "b", "c", "d", "e"];

export default function HomePage({
  searchState,
  savedCodes,
  compareCodes,
  plate,
  calorieGoal,
  onChangeGoal,
  onEditEntry,
  onRemoveEntry,
  onClearPlate,
  onAddToPlate,
  onToggleSave,
  onToggleCompare,
}) {
  const { data, loading, error, lastQuery, recent, searchFood, clearResults } = searchState;
  const [gradeFilter, setGradeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("relevance");
  const searchRef = useRef(null);

  const focusSearch = () => {
    searchRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    const input = searchRef.current?.querySelector("input");
    setTimeout(() => input?.focus(), 200);
  };

  const visibleProducts = useMemo(() => {
    let list = data;
    if (gradeFilter !== "all") {
      list = list.filter((p) => String(p.nutriscore_grade || "").toLowerCase() === gradeFilter);
    }

    if (sortBy === "relevance") return list;

    const valOf = (p, key) => getNutriments(p, "100g")[key];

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
      {/* 1. Food-first Today Workspace */}
      <DailyPlateBento
        plate={plate}
        calorieGoal={calorieGoal}
        onChangeGoal={onChangeGoal}
        onStartAddFood={focusSearch}
        onEditEntry={onEditEntry}
        onRemoveEntry={onRemoveEntry}
        onClearPlate={onClearPlate}
      />

      {/* 2. Food Discovery & Search */}
      <section className="search-section" ref={searchRef} aria-label="Find and add food">
        <div className="search-section-head">
          <h2>Find food</h2>
          <span className="search-source-note">Source: OpenFoodFacts</span>
        </div>

        <SearchBar
          key={lastQuery}
          initialValue={lastQuery}
          onSearch={handleSearch}
          loading={loading}
        />

        <div className="chip-row">
          <span className="chip-label">Popular:</span>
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

        {recent.length > 0 && (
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

      {/* 3. Loading / Error / Retry / Results */}
      {loading && (
        <div aria-live="polite">
          <p className="loading-note">Searching OpenFoodFacts for &ldquo;{lastQuery}&rdquo;…</p>
          <FoodSkeletonGrid count={8} />
        </div>
      )}

      {!loading && error && (
        <div className="empty-state" role="alert">
          <div className="empty-icon" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>
            <SearchX size={24} />
          </div>
          <h3>Search didn&apos;t finish</h3>
          <p>{error}</p>
          <button type="button" className="btn-primary" onClick={() => handleSearch(lastQuery)}>
            <RotateCcw size={15} />
            Retry &ldquo;{lastQuery}&rdquo;
          </button>
        </div>
      )}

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
                const active = gradeFilter === g;
                return (
                  <button
                    key={g}
                    type="button"
                    className={`grade-pill ${active ? "active" : ""}`}
                    style={
                      active && meta
                        ? { background: meta.color, color: "#fff", borderColor: meta.color }
                        : active
                          ? { background: "var(--primary)", color: "var(--primary-fg)", borderColor: "var(--primary)" }
                          : undefined
                    }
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
              Clear results
            </button>
          </div>

          {visibleProducts.length > 0 ? (
            <FoodList
              products={visibleProducts}
              savedCodes={savedCodes}
              compareCodes={compareCodes}
              onToggleSave={onToggleSave}
              onToggleCompare={onToggleCompare}
              onAddToPlate={onAddToPlate}
            />
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Filter size={22} />
              </div>
              <h3>No products match Score {gradeFilter.toUpperCase()}</h3>
              <p>Switch back to all grades to see all {data.length} results.</p>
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
            <SearchX size={24} />
          </div>
          <h3>No matches for &ldquo;{lastQuery}&rdquo;</h3>
          <p>Try a simpler food name like banana, oats, milk, or eggs.</p>
          <button type="button" className="btn-secondary" onClick={clearResults}>
            Clear search
          </button>
        </div>
      )}
    </main>
  );
}
