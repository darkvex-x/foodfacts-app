import { Link } from "react-router-dom";
import { Compass, GitCompareArrows, Trophy, X } from "lucide-react";
import { formatNum, getNutriments, getNutriScoreMeta } from "../utils/nutrition";

const METRICS = [
  { key: "calories", label: "Calories", unit: " kcal", prefer: "low" },
  { key: "protein", label: "Protein", unit: "g", prefer: "high" },
  { key: "carbs", label: "Carbs", unit: "g", prefer: "low" },
  { key: "fat", label: "Fat", unit: "g", prefer: "low" },
  { key: "sugar", label: "Sugar", unit: "g", prefer: "low" },
  { key: "fiber", label: "Fiber", unit: "g", prefer: "high" },
];

export default function ComparePage({ items, onRemove, onClear }) {
  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1>Compare Foods</h1>
          <p>Side-by-side nutrition comparison per 100g so differences stay apples-to-apples.</p>
        </div>
        {items.length > 0 && (
          <button type="button" className="btn-secondary" onClick={onClear}>
            Clear compare
          </button>
        )}
      </div>

      {items.length < 2 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <GitCompareArrows size={24} />
          </div>
          <h3>
            {items.length === 0
              ? "Pick 2 foods to compare"
              : `1 selected — pick 1 more food`}
          </h3>
          <p>
            {items.length === 0
              ? "Tap the compare icon on any two food cards in Explore or Saved."
              : `"${items[0].product_name}" is ready. Choose one more food to see the comparison.`}
          </p>
          {items.length === 1 && (
            <div style={{ marginBottom: 16 }}>
              <button
                type="button"
                className="chip"
                onClick={() => onRemove(items[0].code)}
              >
                Remove {items[0].product_name} <X size={12} />
              </button>
            </div>
          )}
          <Link to="/" className="btn-primary">
            <Compass size={16} />
            Explore foods
          </Link>
        </div>
      ) : (
        <div className="summary-card">
          <div className="compare-table">
            <div className="compare-row header">
              <div>
                <div className="compare-prod-name">{items[0].product_name}</div>
                {(() => {
                  const s = getNutriScoreMeta(items[0].nutriscore_grade);
                  return s ? (
                    <span className="status-badge good" style={{ color: s.color, background: s.bg, marginTop: 6 }}>
                      Nutri-Score {s.label}
                    </span>
                  ) : null;
                })()}
                <div style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onRemove(items[0].code)}
                  >
                    Remove <X size={12} />
                  </button>
                </div>
              </div>

              <span className="compare-metric">Per 100g</span>

              <div>
                <div className="compare-prod-name">{items[1].product_name}</div>
                {(() => {
                  const s = getNutriScoreMeta(items[1].nutriscore_grade);
                  return s ? (
                    <span className="status-badge good" style={{ color: s.color, background: s.bg, marginTop: 6 }}>
                      Nutri-Score {s.label}
                    </span>
                  ) : null;
                })()}
                <div style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onRemove(items[1].code)}
                  >
                    Remove <X size={12} />
                  </button>
                </div>
              </div>
            </div>

            {METRICS.map((m) => {
              const na = getNutriments(items[0], "100g")[m.key];
              const nb = getNutriments(items[1], "100g")[m.key];
              const both = na !== null && nb !== null && na !== nb;
              const aWins = both && (m.prefer === "high" ? na > nb : na < nb);
              const bWins = both && (m.prefer === "high" ? nb > na : nb < na);

              return (
                <div className="compare-row" key={m.key}>
                  <div className={`compare-val ${aWins ? "win" : ""}`}>
                    {aWins && <Trophy size={13} style={{ marginRight: 5, verticalAlign: "-1px" }} />}
                    {na !== null ? `${formatNum(na)}${m.unit}` : "—"}
                  </div>
                  <span className="compare-metric">{m.label}</span>
                  <div className={`compare-val ${bWins ? "win" : ""}`}>
                    {bWins && <Trophy size={13} style={{ marginRight: 5, verticalAlign: "-1px" }} />}
                    {nb !== null ? `${formatNum(nb)}${m.unit}` : "—"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
}
