import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  BookmarkCheck,
  Clock,
  Filter,
  GitCompareArrows,
  Leaf,
  Plus,
  RotateCcw,
  Search,
  SearchX,
} from "lucide-react";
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
  plateRingRef,
  onChangeGoal,
  onRemovePlateItem,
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
    setTimeout(() => input?.focus(), 220);
  };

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
      {/* Warm Editorial Intro Band */}
      <section className="editorial-hero">
        <div className="editorial-hero-copy">
          <div className="hero-eyebrow">
            <Leaf size={13} />
            NutriVue Daily Nutrition
          </div>
          <h1 className="editorial-title">Clear nutrition facts, built for everyday choices.</h1>
          <p className="editorial-subtitle">
            See what you&apos;ve eaten today, what&apos;s left for your goal, and compare packaged
            foods with easy-to-read labels.
          </p>
        </div>
        <div className="hero-cta-row">
          <button type="button" className="btn-primary" onClick={focusSearch}>
            <Plus size={16} />
            Add meal
          </button>
          <button type="button" className="btn-secondary" onClick={focusSearch}>
            <Search size={15} />
            Explore food
          </button>
        </div>
      </section>

      {/* First-View Answer: What have I eaten & what's left today? */}
      <DailyPlateBento
        plate={plate}
        calorieGoal={calorieGoal}
        onChangeGoal={onChangeGoal}
        onRemoveItem={onRemovePlateItem}
        onClearPlate={onClearPlate}
        ringRef={plateRingRef}
      />

      {/* Search Card */}
      <section className="search-section" ref={searchRef}>
        <div className="search-section-head">
          <h2>Explore foods</h2>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Powered by OpenFoodFacts
          </span>
        </div>

        <SearchBar
          key={lastQuery}
          initialValue={lastQuery}
          onSearch={handleSearch}
          loading={loading}
        />

        <div className="chip-row">
          <span className="chip-label">Quick picks:</span>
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

      {error && (
        <div className="empty-state">
          <div className="empty-icon" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>
            <SearchX size={24} />
          </div>
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button type="button" className="btn-primary" onClick={() => handleSearch(lastQuery)}>
            <RotateCcw size={15} />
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
                const active = gradeFilter === g;
                return (
                  <button
                    key={g}
                    type="button"
                    className={`grade-pill ${active ? "active" : ""}`}
                    style={meta ? { "--pill-color": meta.color } : undefined}
                    onClick={() => setGradeFilter(g)}
                  >
                    {active && (
                      <motion.span
                        layoutId="grade-active-pill"
                        className="grade-pill-bg"
                        style={meta ? { "--pill-color": meta.color } : undefined}
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      />
                    )}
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
            <SearchX size={24} />
          </div>
          <h3>No matches for &ldquo;{lastQuery}&rdquo;</h3>
          <p>Try a simpler ingredient name like oats, milk, yogurt, or chocolate.</p>
          <button type="button" className="btn-secondary" onClick={clearResults}>
            Back to suggestions
          </button>
        </div>
      )}

      {!loading && !error && !lastQuery && data.length === 0 && (
        <section className="feature-strip" aria-label="Highlights">
          <div className="feature-tile">
            <div className="feature-tile-icon">
              <Activity size={18} />
            </div>
            <h4>Readable macro breakdowns</h4>
            <p>High-contrast cards and charts labeled directly so values are easy to scan.</p>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-icon">
              <Plus size={18} />
            </div>
            <h4>One-tap meal logging</h4>
            <p>Add any food to today&apos;s summary and instantly see what&apos;s left.</p>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-icon">
              <GitCompareArrows size={18} />
            </div>
            <h4>Side-by-side compare</h4>
            <p>Compare any two foods per 100g to pick the better everyday option.</p>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-icon">
              <BookmarkCheck size={18} />
            </div>
            <h4>Quick flip nutrition label</h4>
            <p>Flip any card to read sugar, fiber, salt, NOVA group, and allergens fast.</p>
          </div>
        </section>
      )}
    </main>
  );
}
