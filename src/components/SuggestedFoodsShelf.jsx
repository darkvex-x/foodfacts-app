import { Plus, Search } from "lucide-react";
import { formatNum, scaleNutriments } from "../utils/nutrition";

function FoodGlyph({ code, accent }) {
  const shapes = {
    "curated-greek-yogurt": (
      <>
        <ellipse cx="32" cy="36" rx="18" ry="12" fill={accent} opacity="0.16" />
        <path d="M16 32 C16 46, 48 46, 48 32 Z" fill={accent} />
        <ellipse cx="32" cy="32" rx="16" ry="5.5" fill="#fff" />
        <circle cx="28" cy="29" r="3" fill="#3b8a5b" />
        <circle cx="36" cy="29" r="2.6" fill="#c96a42" />
      </>
    ),
    "curated-banana": (
      <>
        <path
          d="M18 42 C26 44, 42 36, 44 18 C39 20, 32 33, 18 38 Z"
          fill="#d9a13b"
          stroke={accent}
          strokeWidth="1.5"
        />
        <circle cx="44" cy="17" r="2" fill="#6b4a26" />
      </>
    ),
    "curated-oats": (
      <>
        <ellipse cx="32" cy="38" rx="17" ry="10" fill={accent} opacity="0.18" />
        <ellipse cx="26" cy="28" rx="6" ry="3.5" transform="rotate(-22 26 28)" fill="#c89a64" />
        <ellipse cx="38" cy="29" rx="6" ry="3.5" transform="rotate(20 38 29)" fill="#b3814c" />
        <ellipse cx="32" cy="36" rx="6" ry="3.5" transform="rotate(6 32 36)" fill="#d6aa73" />
        <ellipse cx="22" cy="38" rx="5.5" ry="3" transform="rotate(14 22 38)" fill="#b3814c" />
        <ellipse cx="41" cy="38" rx="5.5" ry="3" transform="rotate(-14 41 38)" fill="#c89a64" />
      </>
    ),
    "curated-avocado": (
      <>
        <ellipse cx="32" cy="32" rx="14" ry="18" fill="#3d6b47" />
        <ellipse cx="32" cy="33" rx="10" ry="14" fill="#c8dda4" />
        <circle cx="32" cy="37" r="5.5" fill="#7c4e2d" />
      </>
    ),
    "curated-eggs": (
      <>
        <ellipse cx="26" cy="33" rx="10" ry="13" fill="#fff" stroke={accent} strokeWidth="1.5" />
        <circle cx="26" cy="36" r="4.8" fill="#e0a23d" />
        <ellipse cx="40" cy="35" rx="9" ry="11.5" fill="#faf4eb" stroke={accent} strokeWidth="1.2" opacity="0.92" />
        <circle cx="40" cy="37" r="4" fill="#e0a23d" />
      </>
    ),
    "curated-almonds": (
      <>
        <ellipse cx="26" cy="30" rx="11" ry="6" transform="rotate(-28 26 30)" fill="#a8683c" />
        <ellipse cx="39" cy="34" rx="11" ry="6" transform="rotate(24 39 34)" fill="#8a502c" />
        <ellipse cx="28" cy="40" rx="9" ry="5" transform="rotate(8 28 40)" fill="#c07b4d" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">
      {shapes[code] || <circle cx="32" cy="32" r="16" fill={accent} />}
    </svg>
  );
}

export default function SuggestedFoodsShelf({ foods, onAdd, onSearch }) {
  return (
    <div className="suggested-grid">
      {foods.map((food) => {
        const srv = scaleNutriments(food, food.serving_quantity || 100);
        return (
          <article className="suggested-card" key={food.code}>
            <div className="suggested-card-top">
              <div className="suggested-emblem" style={{ background: food.tint }}>
                <FoodGlyph code={food.code} accent={food.accent} />
              </div>
              <div className="suggested-copy">
                <span className="suggested-kicker">{food.brands}</span>
                <h3>{food.product_name}</h3>
                <p>{food.serving_size}</p>
              </div>
            </div>

            <div className="suggested-metrics">
              <strong>{formatNum(srv.calories, 0)} kcal</strong>
              <span>
                {formatNum(srv.protein, 1)}g P · {formatNum(srv.carbs, 1)}g C · {formatNum(srv.fat, 1)}g F
              </span>
            </div>

            <div className="suggested-actions">
              <button type="button" className="btn-suggested-add" onClick={() => onAdd(food)}>
                <Plus size={14} strokeWidth={2.4} />
                Add
              </button>
              <button
                type="button"
                className="btn-suggested-find"
                onClick={() => onSearch(food.searchQuery)}
                title={`Search OpenFoodFacts for ${food.product_name}`}
                aria-label={`Search brands for ${food.product_name}`}
              >
                <Search size={14} />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
