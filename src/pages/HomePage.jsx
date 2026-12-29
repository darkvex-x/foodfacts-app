import { useMemo, useRef, useState } from "react";
import { Clock, Filter, Plus, RotateCcw, Search, SearchX } from "lucide-react";
import SearchBar from "../components/SearchBar";
import FoodList, { FoodSkeletonGrid } from "../components/FoodList";
import DailyPlateBento from "../components/DailyPlateBento";
import {
  getEntryGrams,
  getNutriments,
  getNutriScoreMeta,
  QUICK_SEARCHES,
  scaleNutriments,
} from "../utils/nutrition";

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

  const eatenKcal = useMemo(
    () =>
      Math.round(
        plate.reduce((sum, e) => sum + (scaleNutriments(e, getEntryGrams(e)).calories || 0), 0),
      ),
    [plate],
  );
  const leftKcal = Math.max(0, calorieGoal - eatenKcal);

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
    <>
      {/* Compact Boutique Food Magazine Hero */}
      <section className="mag-hero" aria-label="NutriVue introduction">
        <div className="mag-hero-scrim" aria-hidden="true" />
        <div className="mag-hero-art" aria-hidden="true">
          <span className="mag-ring r1" />
          <span className="mag-ring r2" />
          <span className="mag-accent-line" />
        </div>

        <div className="mag-hero-inner">
          <div className="mag-hero-copy">
            <span className="mag-eyebrow">Daily Food Journal</span>
            <h1 className="mag-title">
              Today&apos;s table, <em>thoughtfully</em> tracked.
            </h1>
            <p className="mag-subtitle">
              {plate.length === 0
                ? "Log your first meal with real servings, inspect ingredients clearly, and compare foods side by side."
                : `${eatenKcal} kcal logged today · ${leftKcal} kcal remaining toward your ${calorieGoal} kcal goal.`}
            </p>
          </div>

          <div className="mag-hero-actions">
            <button type="button" className="btn-primary" onClick={focusSearch}>
              <Plus size={16} />
              Add food
            </button>
            <button type="button" className="btn-ghost-light" onClick={focusSearch}>
              <Search size={15} />
              Explore foods
            </button>
          </div>
        </div>
      </section>

      <main className="page-container">
        {/* 1. Today's Nutrition Panel */}
        <DailyPlateBento
          plate={plate}
          calorieGoal={calorieGoal}
          onChangeGoal={onChangeGoal}
          onStartAddFood={focusSearch}
          onEditEntry={onEditEntry}
          onRemoveEntry={onRemoveEntry}
          onClearPlate={onClearPlate}
        />

        {/* 2. Editorial Food Discovery */}
        <section className="search-section" ref={searchRef} aria-label="Find and add food">
          <div className="section-rule-head">
            <h2>Explore foods</h2>
            <span className="section-rule-note">Data · OpenFoodFacts</span>
          </div>

          <SearchBar
            key={lastQuery}
            initialValue={lastQuery}
            onSearch={handleSearch}
            loading={loading}
          />

          <div className="chip-row">
            <span className="chip-label">Suggested:</span>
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
                <Clock size={11} style={{ verticalAlign: "-1px", marginRight: 4 }} />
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

        {/* 3. Clear Loading / Error / Retry / Results States */}
        {loading && (
          <div aria-live="polite">
            <p className="loading-note">Searching OpenFoodFacts for &ldquo;{lastQuery}&rdquo;…</p>
            <FoodSkeletonGrid count={8} />
          </div>
        )}

        {!loading && error && (
          <div className="empty-state" role="alert">
            <div
              className="empty-icon"
              style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
            >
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
                  <Filter size={13} />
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
                            ? { background: "var(--plum)", color: "var(--ivory)", borderColor: "var(--plum)" }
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
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setGradeFilter("all")}
                >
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
    </>
  );
}
