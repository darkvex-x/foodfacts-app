import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  formatEntryServing,
  formatNum,
  getEntryGrams,
  MEALS,
  scaleNutriments,
} from "../utils/nutrition";

const GOAL_PRESETS = [1600, 1800, 2000, 2400];

export default function DailyPlateBento({
  plate,
  calorieGoal,
  onChangeGoal,
  onStartAddFood,
  onEditEntry,
  onRemoveEntry,
  onClearPlate,
}) {
  const [editingGoal, setEditingGoal] = useState(false);
  const [showNutrients, setShowNutrients] = useState(false);

  const totals = plate.reduce(
    (acc, entry) => {
      const n = scaleNutriments(entry, getEntryGrams(entry));
      acc.calories += n.calories || 0;
      acc.protein += n.protein || 0;
      acc.carbs += n.carbs || 0;
      acc.fat += n.fat || 0;
      acc.fiber += n.fiber || 0;
      acc.sugar += n.sugar || 0;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0 },
  );

  const remaining = Math.round(calorieGoal - totals.calories);
  const pct = Math.min(100, Math.round((totals.calories / calorieGoal) * 100));
  const isOver = totals.calories > calorieGoal;

  // Compact useful empty state (no wall of zeroes!)
  if (plate.length === 0) {
    return (
      <section className="today-empty-card" aria-label="Today summary">
        <div className="today-empty-copy">
          <div className="today-kicker">Today</div>
          <h1 className="today-empty-title">Start your day by adding a food.</h1>
          <p className="today-empty-sub">
            Daily goal: <strong>{calorieGoal} kcal</strong>
            <button
              type="button"
              className="inline-link-btn"
              onClick={() => setEditingGoal((v) => !v)}
            >
              {editingGoal ? "Done" : "Edit goal"}
            </button>
          </p>
          {editingGoal && (
            <div className="goal-presets" style={{ marginTop: 10 }}>
              {GOAL_PRESETS.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`goal-chip ${calorieGoal === g ? "active" : ""}`}
                  onClick={() => {
                    onChangeGoal(g);
                    setEditingGoal(false);
                  }}
                >
                  {g} kcal
                </button>
              ))}
            </div>
          )}
        </div>
        <button type="button" className="btn-primary today-cta" onClick={onStartAddFood}>
          <Plus size={17} />
          Add food
        </button>
      </section>
    );
  }

  const nutrientRows = [
    { label: "Protein", val: totals.protein, goal: Math.round((calorieGoal * 0.25) / 4), color: "#153d35" },
    { label: "Carbs", val: totals.carbs, goal: Math.round((calorieGoal * 0.45) / 4), color: "#8fa58b" },
    { label: "Fat", val: totals.fat, goal: Math.round((calorieGoal * 0.3) / 9), color: "#e7b84b" },
    { label: "Fiber", val: totals.fiber, goal: 28, color: "#5b8266" },
    { label: "Sugar", val: totals.sugar, goal: 50, color: "#c44536" },
  ];

  return (
    <section className="today-panel" aria-label="Today summary and meal list">
      {/* Header row: calories & remaining */}
      <div className="today-top">
        <div>
          <div className="today-kicker">Today</div>
          <div className="today-kcal-line">
            <strong className="today-kcal-big">{Math.round(totals.calories)}</strong>
            <span className="today-kcal-unit">
              / {calorieGoal} kcal eaten
            </span>
          </div>
          <div className="today-remaining-line">
            {isOver ? (
              <span className="status-badge over">
                <AlertCircle size={13} />
                {Math.abs(remaining)} kcal over goal
              </span>
            ) : (
              <span className="status-badge good">
                <CheckCircle2 size={13} />
                {remaining} kcal left today
              </span>
            )}
            <button
              type="button"
              className="inline-link-btn"
              onClick={() => setEditingGoal((v) => !v)}
            >
              {editingGoal ? "Done" : "Edit goal"}
            </button>
          </div>
          {editingGoal && (
            <div className="goal-presets" style={{ marginTop: 10 }}>
              {GOAL_PRESETS.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`goal-chip ${calorieGoal === g ? "active" : ""}`}
                  onClick={() => {
                    onChangeGoal(g);
                    setEditingGoal(false);
                  }}
                >
                  {g} kcal
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="today-top-actions">
          <button type="button" className="btn-primary" onClick={onStartAddFood}>
            <Plus size={16} />
            Add food
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onClearPlate}
            title="Clear today's log"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div
        className="goal-bar-track"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`goal-bar-fill ${isOver ? "over" : ""}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Meal List: Breakfast, Lunch, Dinner, Snacks */}
      <div className="meal-list">
        {MEALS.map((meal) => {
          const entries = plate.filter((e) => (e.meal || "breakfast") === meal.id);
          const mealKcal = entries.reduce((sum, e) => {
            const n = scaleNutriments(e, getEntryGrams(e));
            return sum + (n.calories || 0);
          }, 0);

          if (entries.length === 0) return null;

          return (
            <div className="meal-group" key={meal.id}>
              <div className="meal-group-head">
                <h3>{meal.label}</h3>
                <span>{Math.round(mealKcal)} kcal</span>
              </div>

              {entries.map((entry) => {
                const n = scaleNutriments(entry, getEntryGrams(entry));
                return (
                  <div className="meal-row" key={entry.entryId || entry.code}>
                    <div className="meal-row-info">
                      <strong>{entry.product_name}</strong>
                      <span>
                        {formatEntryServing(entry)} · {formatNum(n.protein, 1) ?? "—"}g P ·{" "}
                        {formatNum(n.carbs, 1) ?? "—"}g C · {formatNum(n.fat, 1) ?? "—"}g F
                      </span>
                    </div>
                    <div className="meal-row-right">
                      <span className="meal-row-kcal">
                        {formatNum(n.calories, 0) ?? "—"} kcal
                      </span>
                      <button
                        type="button"
                        className="row-icon-btn"
                        onClick={() => onEditEntry(entry)}
                        aria-label={`Edit ${entry.product_name}`}
                        title="Edit serving"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="row-icon-btn danger"
                        onClick={() => onRemoveEntry(entry.entryId)}
                        aria-label={`Remove ${entry.product_name}`}
                        title="Remove"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Expandable Nutrient Details */}
      <button
        type="button"
        className="nutrients-toggle"
        onClick={() => setShowNutrients((v) => !v)}
        aria-expanded={showNutrients}
      >
        <span>
          Nutrient details ({Math.round(totals.protein)}g protein · {Math.round(totals.carbs)}g
          carbs · {Math.round(totals.fat)}g fat)
        </span>
        {showNutrients ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {showNutrients && (
        <div className="nutrient-details-grid">
          {nutrientRows.map((row) => {
            const npct = Math.min(100, Math.round((row.val / Math.max(1, row.goal)) * 100));
            return (
              <div className="nutrient-detail-item" key={row.label}>
                <div className="macro-row-top">
                  <span>{row.label}</span>
                  <strong>
                    {formatNum(row.val, 1)}g / {row.goal}g
                  </strong>
                </div>
                <div className="macro-track">
                  <div
                    className="macro-fill"
                    style={{ width: `${npct}%`, background: row.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
