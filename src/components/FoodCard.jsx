import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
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
  isSaved,
  isComparing,
  onToggleSave,
  onToggleCompare,
  onAddToPlate,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const [flipped, setFlipped] = useState(false);

  const nutriments = getNutriments(product, "100g");
  const score = getNutriScoreMeta(product.nutriscore_grade);
  const nova = getNovaMeta(product.nova_group);
  const allergens = cleanAllergens(product.allergens_tags).slice(0, 3);
  const imgUrl = product.image_front_small_url || product.image_small_url || product.image_url;

  return (
    <div className="food-card-slot">
      <div className={`food-card-flipper ${flipped ? "flipped" : ""}`}>
        {/* FRONT FACE */}
        <article className="food-card food-card-face">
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
                <span>No photo</span>
              </div>
            )}

            {score && (
              <span
                className="nutri-badge"
                style={{ color: score.color, background: score.bg, borderColor: `${score.color}33` }}
                title={`Nutri-Score ${score.label}: ${score.desc}`}
              >
                Score {score.label}
              </span>
            )}

            <div className="card-actions-float">
              <button
                type="button"
                className={`fab-mini ${flipped ? "xray-active" : ""}`}
                onClick={() => setFlipped(true)}
                aria-label="Flip for nutrition label"
                title="Nutrition label"
              >
                <ScanEye size={14} />
              </button>
              <button
                type="button"
                className={`fab-mini ${isComparing ? "comparing" : ""}`}
                onClick={() => onToggleCompare(product)}
                aria-label={isComparing ? "Remove from compare" : "Add to compare"}
                title={isComparing ? "Remove from compare" : "Compare"}
              >
                <GitCompareArrows size={14} />
              </button>
              <button
                type="button"
                className={`fab-mini ${isSaved ? "saved" : ""}`}
                onClick={() => onToggleSave(product)}
                aria-label={isSaved ? "Remove from saved" : "Save food"}
                title={isSaved ? "Saved" : "Save"}
              >
                <Heart size={14} fill={isSaved ? "currentColor" : "none"} />
              </button>
            </div>
          </div>

          <div className="card-body">
            <Link to={`/food/${product.code}`} className="card-link-area">
              <span className="card-brand">{product.brands || "OpenFoodFacts"}</span>
              <h3 className="card-title">{product.product_name}</h3>

              <div className="card-kcal-row">
                <strong>{formatNum(nutriments.calories, 0) ?? "—"} kcal</strong>
                <span className="serving-tag">
                  per 100g{product.serving_size ? ` · pkg ${product.serving_size}` : ""}
                </span>
              </div>

              <div className="card-macro-line">
                <span>P {formatNum(nutriments.protein, 1) ?? "—"}g</span>
                <span>C {formatNum(nutriments.carbs, 1) ?? "—"}g</span>
                <span>F {formatNum(nutriments.fat, 1) ?? "—"}g</span>
              </div>
            </Link>

            <div className="card-bottom-actions">
              <button
                type="button"
                className="btn-primary card-add-btn"
                onClick={() => onAddToPlate(product)}
              >
                <Plus size={15} />
                Add
              </button>
              <Link to={`/food/${product.code}`} className="btn-secondary card-detail-btn">
                Details <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </article>

        {/* BACK FACE — Nutrition Label */}
        <aside className="food-card-back food-card-face" aria-label="Nutrition label">
          <div className="xray-head">
            <div>
              <h4>Nutrition Facts</h4>
              <span className="xray-sub">Per 100g</span>
            </div>
            <button
              type="button"
              className="fab-mini"
              onClick={() => setFlipped(false)}
              aria-label="Flip back"
              title="Back"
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
              <span className="xray-tag" style={{ color: nova.color }}>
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
              style={{ flex: 1 }}
              onClick={() => onAddToPlate(product)}
            >
              <Plus size={14} /> Choose serving
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
