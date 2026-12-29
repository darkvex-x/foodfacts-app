import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Flame,
  GitCompareArrows,
  Heart,
  Plus,
  RotateCcw,
  ScanEye,
  Utensils,
} from "lucide-react";
import {
  cleanAllergens,
  formatNum,
  getNovaMeta,
  getNutriments,
  getNutriScoreMeta,
} from "../utils/nutrition";

export default function FoodCard({
  product,
  index = 0,
  isSaved,
  isComparing,
  onToggleSave,
  onToggleCompare,
  onAddToPlate,
}) {
  const cardRef = useRef(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [flipped, setFlipped] = useState(false);

  const nutriments = getNutriments(product, "100g");
  const score = getNutriScoreMeta(product.nutriscore_grade);
  const nova = getNovaMeta(product.nova_group);
  const allergens = cleanAllergens(product.allergens_tags).slice(0, 3);
  const imgUrl = product.image_front_small_url || product.image_small_url || product.image_url;

  const auraStyle = score
    ? { "--card-accent": score.color, "--card-accent-bg": score.bg, "--i": index }
    : { "--card-accent": "#10b981", "--card-accent-bg": "rgba(16, 185, 129, 0.16)", "--i": index };

  const handleMouseMove = (e) => {
    if (flipped) return;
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
    <div className="food-card-slot" style={auraStyle}>
      <div className={`food-card-flipper ${flipped ? "flipped" : ""}`}>
        {/* FRONT FACE */}
        <article
          ref={cardRef}
          className="food-card food-card-face"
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
                style={{ viewTransitionName: `food-img-${product.code}` }}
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
                style={{
                  color: score.color,
                  background: score.bg,
                  borderColor: `${score.color}55`,
                  viewTransitionName: `food-badge-${product.code}`,
                }}
                title={`Nutri-Score ${score.label}: ${score.desc}`}
              >
                Score {score.label}
              </span>
            )}

            <div className="card-actions-float">
              <button
                type="button"
                className="fab-mini add-plate"
                onClick={(e) => {
                  e.preventDefault();
                  onAddToPlate(product, e.currentTarget);
                }}
                aria-label="Add 100g to today's plate"
                title="Add 100g to Today's Plate"
              >
                <Plus size={15} strokeWidth={2.5} />
              </button>
              <button
                type="button"
                className={`fab-mini ${flipped ? "xray-active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  setFlipped(true);
                }}
                aria-label="Flip for X-Ray nutrition label"
                title="X-Ray Nutrition Label"
              >
                <ScanEye size={14} />
              </button>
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
                <GitCompareArrows size={14} />
              </button>
              <button
                type="button"
                className={`fab-mini ${isSaved ? "saved" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  onToggleSave(product, e.currentTarget);
                }}
                aria-label={isSaved ? "Remove from saved" : "Save food"}
                title={isSaved ? "Saved" : "Save"}
              >
                <Heart size={14} fill={isSaved ? "currentColor" : "none"} />
              </button>
            </div>
          </div>

          <Link to={`/food/${product.code}`} viewTransition className="card-body">
            <span className="card-brand">{product.brands || "OpenFoodFacts"}</span>
            <h3
              className="card-title"
              style={{ viewTransitionName: `food-title-${product.code}` }}
            >
              {product.product_name}
            </h3>

            <div className="card-kcal">
              <Flame size={16} color={score?.color || "#f59e0b"} />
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
              <span>Inspect full facts</span>
              <ArrowUpRight size={16} />
            </div>
          </Link>
        </article>

        {/* BACK FACE — X-RAY NUTRITION LABEL */}
        <aside className="food-card-back food-card-face" aria-label="Nutrition X-Ray label">
          <div className="xray-head">
            <div>
              <h4>Nutrition Facts</h4>
              <span className="xray-sub">X-Ray · per 100g</span>
            </div>
            <button
              type="button"
              className="fab-mini xray-active"
              onClick={() => setFlipped(false)}
              aria-label="Flip back to card front"
              title="Flip back"
            >
              <RotateCcw size={14} />
            </button>
          </div>

          <div className="xray-rows">
            <div className="xray-row bold">
              <span>Energy</span>
              <span>{formatNum(nutriments.calories, 0) ?? "—"} kcal</span>
            </div>
            <div className="xray-row">
              <span>Protein</span>
              <strong>{formatNum(nutriments.protein) ?? "—"}g</strong>
            </div>
            <div className="xray-row">
              <span>Carbohydrates</span>
              <strong>{formatNum(nutriments.carbs) ?? "—"}g</strong>
            </div>
            <div className="xray-row">
              <span>Total Sugar</span>
              <strong>{formatNum(nutriments.sugar) ?? "—"}g</strong>
            </div>
            <div className="xray-row">
              <span>Total Fat</span>
              <strong>{formatNum(nutriments.fat) ?? "—"}g</strong>
            </div>
            <div className="xray-row">
              <span>Fiber</span>
              <strong>{formatNum(nutriments.fiber) ?? "—"}g</strong>
            </div>
            <div className="xray-row">
              <span>Salt</span>
              <strong>{formatNum(nutriments.salt, 2) ?? "—"}g</strong>
            </div>
          </div>

          <div className="xray-tags">
            {nova && (
              <span className="xray-tag" style={{ color: nova.color, borderColor: `${nova.color}55` }}>
                {nova.label}
              </span>
            )}
            {allergens.map((a) => (
              <span className="xray-tag warn" key={a}>
                {a}
              </span>
            ))}
          </div>

          <div className="xray-footer">
            <button
              type="button"
              className="btn-primary"
              style={{ flex: 1, justifyContent: "center", padding: "9px 12px", fontSize: "0.8rem" }}
              onClick={(e) => onAddToPlate(product, e.currentTarget)}
            >
              <Plus size={14} /> Log 100g
            </button>
            <Link
              to={`/food/${product.code}`}
              viewTransition
              className="btn-secondary"
              style={{ padding: "9px 12px", fontSize: "0.8rem" }}
            >
              Full
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
