import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import {
  formatNum,
  getServingOptions,
  MEALS,
  scaleNutriments,
} from "../utils/nutrition";

export default function LogFoodModal({ product, initialEntry = null, onConfirm, onClose }) {
  const options = useMemo(() => getServingOptions(product), [product]);
  const defaultOpt = useMemo(() => {
    if (initialEntry?.unitId) {
      return options.find((o) => o.id === initialEntry.unitId) || options[0];
    }
    return options[0];
  }, [options, initialEntry]);

  const [meal, setMeal] = useState(initialEntry?.meal || "breakfast");
  const [unitId, setUnitId] = useState(defaultOpt.id);
  const [quantity, setQuantity] = useState(
    initialEntry?.quantity !== undefined ? String(initialEntry.quantity) : String(defaultOpt.defaultQty),
  );

  const selectedUnit = options.find((o) => o.id === unitId) || options[0];
  const numericQty = Math.max(0.1, Number(quantity) || 0);
  const grams = Math.round(numericQty * selectedUnit.gramsPerUnit);
  const preview = scaleNutriments(product, grams);

  const handleUnitChange = (nextId) => {
    const nextOpt = options.find((o) => o.id === nextId) || options[0];
    setUnitId(nextId);
    setQuantity(String(nextOpt.defaultQty));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!grams || grams <= 0) return;

    onConfirm({
      product,
      entry: {
        entryId: initialEntry?.entryId || null,
        code: product.code,
        product_name: product.product_name,
        brands: product.brands,
        nutriments: product.nutriments,
        nutriscore_grade: product.nutriscore_grade,
        serving_size: product.serving_size,
        serving_quantity: product.serving_quantity,
        image_front_small_url: product.image_front_small_url,
        image_small_url: product.image_small_url,
        meal,
        unitId: selectedUnit.id,
        unitLabel: selectedUnit.label,
        quantity: numericQty,
        grams,
      },
    });
  };

  const presets = selectedUnit.id === "g" ? [50, 100, 150, 200] : [0.5, 1, 1.5, 2];

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Log food">
      <form className="modal-card log-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="modal-head">
          <div>
            <h2>{initialEntry ? "Edit logged food" : "Add to Today"}</h2>
            <p className="modal-sub">
              {product.product_name}
              {product.brands ? ` · ${product.brands}` : ""}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>

        {/* Meal slot */}
        <div className="form-field">
          <label className="field-label">Meal</label>
          <div className="meal-selector" role="group" aria-label="Choose meal">
            {MEALS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`meal-btn ${meal === m.id ? "active" : ""}`}
                onClick={() => setMeal(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Serving unit + quantity */}
        <div className="form-row-2">
          <div className="form-field">
            <label className="field-label" htmlFor="serving-unit-select">
              Serving unit
            </label>
            <select
              id="serving-unit-select"
              className="field-input"
              value={unitId}
              onChange={(e) => handleUnitChange(e.target.value)}
            >
              {options.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="field-label" htmlFor="serving-qty-input">
              Amount ({grams}g total)
            </label>
            <input
              id="serving-qty-input"
              type="number"
              min="0.1"
              step="any"
              className="field-input"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
        </div>

        <div className="qty-presets">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              className={`chip ${Number(quantity) === p ? "active" : ""}`}
              onClick={() => setQuantity(String(p))}
            >
              {selectedUnit.id === "g" ? `${p}g` : `${p}×`}
            </button>
          ))}
        </div>

        {/* Live nutrition preview for selected serving */}
        <div className="serving-preview">
          <div className="serving-preview-head">
            <span>Nutrition for this serving</span>
            <strong>{grams}g</strong>
          </div>
          <div className="serving-preview-grid">
            <div>
              <span>Calories</span>
              <strong>{formatNum(preview.calories, 0) ?? "—"} kcal</strong>
            </div>
            <div>
              <span>Protein</span>
              <strong>{formatNum(preview.protein, 1) ?? "—"}g</strong>
            </div>
            <div>
              <span>Carbs</span>
              <strong>{formatNum(preview.carbs, 1) ?? "—"}g</strong>
            </div>
            <div>
              <span>Fat</span>
              <strong>{formatNum(preview.fat, 1) ?? "—"}g</strong>
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            <Check size={16} />
            {initialEntry ? "Save changes" : `Add to ${MEALS.find((m) => m.id === meal)?.label}`}
          </button>
        </div>
      </form>
    </div>
  );
}
