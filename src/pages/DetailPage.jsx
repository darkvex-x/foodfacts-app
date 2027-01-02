import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  GitCompareArrows,
  Heart,
  Plus,
  Utensils,
} from "lucide-react";
import {
  cleanAllergens,
  formatNum,
  getNovaMeta,
  getNutriments,
  getNutriScoreMeta,
  hasServingData,
} from "../utils/nutrition";

function MacroDonut({ protein = 0, carbs = 0, fat = 0, calories }) {
  const p = Math.max(0, protein || 0) * 4;
  const c = Math.max(0, carbs || 0) * 4;
  const f = Math.max(0, fat || 0) * 9;
  const total = p + c + f || 1;

  const radius = 62;
  const circ = 2 * Math.PI * radius;

  const segs = [
    { val: p, color: "#18352b" },
    { val: c, color: "#3b8a5b" },
    { val: f, color: "#c96a42" },
  ];

  let offset = 0;

  return (
    <div style={{ position: "relative", width: 164, height: 164, flexShrink: 0 }}>
      <svg viewBox="0 0 160 160" className="donut-svg" aria-label="Macro calorie breakdown chart">
        <circle cx="80" cy="80" r={radius} fill="none" stroke="#e2ede1" strokeWidth="16" />
        {segs.map((s, idx) => {
          const len = (s.val / total) * circ;
          const dashOffset = -offset;
          offset += len;
          return (
            <circle
              key={idx}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth="16"
              strokeLinecap={len > 6 ? "round" : "butt"}
              strokeDasharray={`${len} ${circ}`}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 80 80)"
              className="donut-seg"
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <strong style={{ fontFamily: "var(--font-serif)", fontSize: "1.65rem", color: "var(--pine)" }}>
          {calories !== null ? formatNum(calories, 0) : "—"}
        </strong>
        <span style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--ink-muted)" }}>
          kcal
        </span>
      </div>
    </div>
  );
}

export default function DetailPage({
  savedCodes,
  compareCodes,
  onToggleSave,
  onToggleCompare,
  onAddToPlate,
}) {
  const { barcode } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState({ barcode: null, product: null, error: "" });
  const [mode, setMode] = useState("100g");
  const [failedCode, setFailedCode] = useState(null);

  useEffect(() => {
    let ignore = false;

    fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!ignore) {
          setResult({
            barcode,
            product: json.product || null,
            error: json.product ? "" : "Product not found.",
          });
        }
      })
      .catch(() => {
        if (!ignore) {
          setResult({ barcode, product: null, error: "Could not load product details." });
        }
      });

    return () => {
      ignore = true;
    };
  }, [barcode]);

  const loading = result.barcode !== barcode;
  const product = loading ? null : result.product;
  const error = loading ? "" : result.error;
  const imgFailed = failedCode === barcode;

  if (loading) {
    return (
      <main className="page-container">
        <div className="detail-grid">
          <div className="detail-panel">
            <div className="skel skel-img" style={{ height: 280 }} />
          </div>
          <div className="detail-panel" style={{ display: "grid", gap: 14 }}>
            <div className="skel skel-sm" />
            <div className="skel skel-lg" style={{ height: 32 }} />
            <div className="skel skel-img" style={{ height: 160 }} />
            <div className="skel skel-bar" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="page-container">
        <button type="button" className="back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
        <div className="empty-state">
          <h3>{error || "Product unavailable"}</h3>
          <p>Try heading back to search for another item.</p>
          <button type="button" className="btn-primary" onClick={() => navigate("/")}>
            Explore foods
          </button>
        </div>
      </main>
    );
  }

  const score = getNutriScoreMeta(product.nutriscore_grade);
  const nova = getNovaMeta(product.nova_group);
  const servingAvailable = hasServingData(product);
  const nutriments = getNutriments(product, mode);
  const allergens = cleanAllergens(product.allergens_tags);
  const isSaved = savedCodes.has(product.code);
  const isComparing = compareCodes.has(product.code);
  const imgUrl = product.image_front_url || product.image_url || product.image_small_url;

  const stats = [
    { label: "Protein", val: nutriments.protein, unit: "g", color: "#18352b", decimals: 1 },
    { label: "Carbs", val: nutriments.carbs, unit: "g", color: "#3b8a5b", decimals: 1 },
    { label: "Fat", val: nutriments.fat, unit: "g", color: "#c96a42", decimals: 1 },
    { label: "Sugar", val: nutriments.sugar, unit: "g", color: "#b83b3b", decimals: 1 },
    { label: "Fiber", val: nutriments.fiber, unit: "g", color: "#7ca386", decimals: 1 },
    { label: "Salt", val: nutriments.salt, unit: "g", color: "#5f7368", decimals: 2 },
  ];

  return (
    <main className="page-container">
      <button type="button" className="back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> Back to results
      </button>

      <div className="detail-grid">
        <div className="detail-panel">
          <div className="detail-image-box">
            {imgUrl && !imgFailed ? (
              <img
                src={imgUrl}
                alt={product.product_name}
                onError={() => setFailedCode(barcode)}
              />
            ) : (
              <div className="card-fallback">
                <Utensils size={40} />
                <span>No product image</span>
              </div>
            )}
          </div>

          <div className="detail-badges">
            {score && (
              <span className="score-chip" style={{ color: score.color, background: score.bg }}>
                Nutri-Score {score.label} · {score.desc}
              </span>
            )}
            {nova && (
              <span className="score-chip" style={{ color: nova.color, background: "var(--mint)" }}>
                {nova.label} · {nova.desc}
              </span>
            )}
          </div>

          {product.quantity && (
            <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--ink-muted)" }}>
              Package size: <strong style={{ color: "var(--pine)" }}>{product.quantity}</strong>
            </p>
          )}
          <p style={{ margin: "6px 0 0", fontSize: "0.82rem", color: "var(--ink-dim)" }}>
            Barcode: {product.code}
          </p>
        </div>

        <div className="detail-panel">
          <p className="detail-brand">{product.brands || "OpenFoodFacts"}</p>
          <h1 className="detail-title">{product.product_name}</h1>

          <div className="detail-actions">
            <button type="button" className="btn-primary" onClick={() => onAddToPlate(product)}>
              <Plus size={16} />
              Add to Today
            </button>

            <button
              type="button"
              className="btn-secondary"
              style={isSaved ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}
              onClick={() => onToggleSave(product)}
            >
              <Heart size={16} fill={isSaved ? "currentColor" : "none"} />
              {isSaved ? "Saved" : "Save food"}
            </button>

            <button type="button" className="btn-secondary" onClick={() => onToggleCompare(product)}>
              <GitCompareArrows size={16} />
              {isComparing ? "In Compare" : "Compare"}
            </button>
          </div>

          {servingAvailable && (
            <div className="segmented" role="group" aria-label="Nutrition unit toggle">
              <button
                type="button"
                className={mode === "100g" ? "active" : ""}
                onClick={() => setMode("100g")}
              >
                Per 100g
              </button>
              <button
                type="button"
                className={mode === "serving" ? "active" : ""}
                onClick={() => setMode("serving")}
              >
                Serving ({product.serving_size})
              </button>
            </div>
          )}

          <div className="macro-chart-wrap">
            <MacroDonut
              protein={nutriments.protein}
              carbs={nutriments.carbs}
              fat={nutriments.fat}
              calories={nutriments.calories}
            />

            <div className="stat-grid">
              {stats.map((s) => (
                <div className="stat-box" key={s.label}>
                  <span>
                    <i className="stat-dot" style={{ background: s.color }} />
                    {s.label}
                  </span>
                  <strong>{s.val !== null ? `${formatNum(s.val, s.decimals)}${s.unit}` : "—"}</strong>
                </div>
              ))}
            </div>
          </div>

          {product.ingredients_text && (
            <div className="detail-section">
              <h3>Ingredients</h3>
              <p className="ingredients-text">{product.ingredients_text}</p>
            </div>
          )}

          {allergens.length > 0 && (
            <div className="detail-section">
              <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <AlertTriangle size={16} color="var(--danger)" />
                Allergens
              </h3>
              <div className="allergen-list">
                {allergens.map((a) => (
                  <span className="allergen-tag" key={a}>
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
