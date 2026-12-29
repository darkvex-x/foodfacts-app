import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Flame, GitCompareArrows, Heart, Utensils } from "lucide-react";
import { formatNum, getNutriments, getNutriScoreMeta } from "../utils/nutrition";

export default function FoodCard({
  product,
  index = 0,
  isSaved,
  isComparing,
  onToggleSave,
  onToggleCompare,
}) {
  const cardRef = useRef(null);
  const [imgFailed, setImgFailed] = useState(false);

  const nutriments = getNutriments(product, "100g");
  const score = getNutriScoreMeta(product.nutriscore_grade);
  const imgUrl = product.image_front_small_url || product.image_small_url || product.image_url;

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = ((y / rect.height) - 0.5) * -7;
    const ry = ((x / rect.width) - 0.5) * 7;

    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const bars = [
    { label: "Protein", val: nutriments.protein, max: 35, color: "#10b981" },
    { label: "Carbs", val: nutriments.carbs, max: 80, color: "#38bdf8" },
    { label: "Fat", val: nutriments.fat, max: 40, color: "#f59e0b" },
  ];

  return (
    <article
      ref={cardRef}
      className="food-card"
      style={{ "--i": index }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="card-media">
        {imgUrl && !imgFailed ? (
          <img
            src={imgUrl}
            alt={product.product_name}
            className="card-img"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="card-fallback">
            <Utensils size={28} />
            <span>No image</span>
          </div>
        )}

        {score && (
          <span
            className="nutri-badge"
            style={{ color: score.color, background: score.bg, borderColor: `${score.color}55` }}
            title={`Nutri-Score ${score.label}: ${score.desc}`}
          >
            Score {score.label}
          </span>
        )}

        <div className="card-actions-float">
          <button
            type="button"
            className={`fab-mini ${isComparing ? "comparing" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              onToggleCompare(product);
            }}
            aria-label={isComparing ? "Remove from compare" : "Add to compare"}
            title={isComparing ? "Remove from compare" : "Compare"}
          >
            <GitCompareArrows size={15} />
          </button>
          <button
            type="button"
            className={`fab-mini ${isSaved ? "saved" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              onToggleSave(product);
            }}
            aria-label={isSaved ? "Remove from saved" : "Save food"}
            title={isSaved ? "Saved" : "Save"}
          >
            <Heart size={15} fill={isSaved ? "currentColor" : "none"} />
          </button>
        </div>
      </div>

      <Link to={`/food/${product.code}`} className="card-body">
        <span className="card-brand">{product.brands || "OpenFoodFacts"}</span>
        <h3 className="card-title">{product.product_name}</h3>

        <div className="card-kcal">
          <Flame size={16} color="#f59e0b" />
          <strong>{formatNum(nutriments.calories, 0) ?? "—"}</strong>
          <span>kcal / 100g</span>
        </div>

        <div className="macro-bars">
          {bars.map((b) => {
            const pct = b.val !== null ? Math.min(100, Math.round((b.val / b.max) * 100)) : 0;
            return (
              <div className="macro-row" key={b.label}>
                <div className="macro-row-top">
                  <span>{b.label}</span>
                  <span>{b.val !== null ? `${formatNum(b.val)}g` : "—"}</span>
                </div>
                <div className="macro-track">
                  <div
                    className="macro-fill"
                    style={{ "--pct": `${pct}%`, background: b.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="card-footer-link">
          <span>View nutrition breakdown</span>
          <ArrowUpRight size={16} />
        </div>
      </Link>
    </article>
  );
}
