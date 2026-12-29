import { Trophy, X } from "lucide-react";
import { formatNum, getNutriments, getNutriScoreMeta } from "../utils/nutrition";

const METRICS = [
  { key: "calories", label: "Calories", unit: " kcal", prefer: "low" },
  { key: "protein", label: "Protein", unit: "g", prefer: "high" },
  { key: "carbs", label: "Carbs", unit: "g", prefer: "low" },
  { key: "fat", label: "Fat", unit: "g", prefer: "low" },
  { key: "sugar", label: "Sugar", unit: "g", prefer: "low" },
  { key: "fiber", label: "Fiber", unit: "g", prefer: "high" },
];

export default function CompareModal({ items, onClose }) {
  if (!items || items.length < 2) return null;

  const [a, b] = items;
  const na = getNutriments(a, "100g");
  const nb = getNutriments(b, "100g");
  const sa = getNutriScoreMeta(a.nutriscore_grade);
  const sb = getNutriScoreMeta(b.nutriscore_grade);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Side-by-Side Comparison (per 100g)</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="compare-table">
          <div className="compare-row header">
            <div>
              <div className="compare-prod-name">{a.product_name}</div>
              {sa && (
                <span style={{ color: sa.color, fontSize: "0.78rem", fontWeight: 700 }}>
                  Nutri-Score {sa.label}
                </span>
              )}
            </div>
            <span className="compare-metric">Metric</span>
            <div>
              <div className="compare-prod-name">{b.product_name}</div>
              {sb && (
                <span style={{ color: sb.color, fontSize: "0.78rem", fontWeight: 700 }}>
                  Nutri-Score {sb.label}
                </span>
              )}
            </div>
          </div>

          {METRICS.map((m) => {
            const va = na[m.key];
            const vb = nb[m.key];
            const both = va !== null && vb !== null && va !== vb;
            const aWins = both && (m.prefer === "high" ? va > vb : va < vb);
            const bWins = both && (m.prefer === "high" ? vb > va : vb < va);

            return (
              <div className="compare-row" key={m.key}>
                <div className={`compare-val ${aWins ? "win" : ""}`}>
                  {aWins && <Trophy size={13} style={{ marginRight: 5, verticalAlign: "-1px" }} />}
                  {va !== null ? `${formatNum(va)}${m.unit}` : "—"}
                </div>
                <span className="compare-metric">{m.label}</span>
                <div className={`compare-val ${bWins ? "win" : ""}`}>
                  {bWins && <Trophy size={13} style={{ marginRight: 5, verticalAlign: "-1px" }} />}
                  {vb !== null ? `${formatNum(vb)}${m.unit}` : "—"}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
