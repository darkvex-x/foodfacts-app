import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Pencil,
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
  onEditEntry,
  onRemoveEntry,
  onClearPlate,
}) {
  const [editingGoal, setEditingGoal] = useState(false);
  const [showMeals, setShowMeals] = useState(true);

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

  const macroRows = [
    {
      label: "Protein",
      val: totals.protein,
      goal: Math.round((calorieGoal * 0.25) / 4),
      color: "#18352b",
    },
    {
      label: "Carbs",
      val: totals.carbs,
      goal: Math.round((calorieGoal * 0.45) / 4),
      color: "#3b8a5b",
    },
    {
      label: "Fat",
      val: totals.fat,
      goal: Math.round((calorieGoal * 0.3) / 9),
      color: "#c96a42",
    },
  ];

  return (
    <section className="today-dashboard" aria-label="Today's nutrition dashboard">
      <div className="today-grid">
        <div className="today-calorie-col">
          <div className="today-label-row">
            <span className="today-kicker">Today&apos;s Summary</span>
            <button
              type="button"
              className="inline-link-btn"
              onClick={() => setEditingGoal((v) => !v)}
            >
              {editingGoal ? "Done" : `Goal: ${calorieGoal} kcal`}
            </button>
          </div>

          <div className="today-kcal-figures">
            <div>
              <strong className="today-kcal-big">{Math.round(totals.calories)}</strong>
              <span className="today-kcal-caption">kcal eaten</span>
            </div>
            <div className="today-divider-v" aria-hidden="true" />
            <div>
              <strong
                className="today-kcal-big"
                style={{ color: isOver ? "var(--danger)" : "var(--leaf)" }}
              >
                {Math.abs(remaining)}
              </strong>
              <span className="today-kcal-caption">{isOver ? "kcal over" : "kcal left"}</span>
            </div>
          </div>

          <div
            className="goal-bar-track"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily calorie progress"
          >
            <div
              className={`goal-bar-fill ${isOver ? "over" : ""}`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="today-status-line">
            {plate.length === 0 ? (
              <span className="today-status-muted">
                No meals logged yet — add a quick suggestion below or search OpenFoodFacts.
              </span>
            ) : isOver ? (
              <span className="status-badge over">
                <AlertCircle size={13} />
                {Math.abs(remaining)} kcal over daily goal
              </span>
            ) : (
              <span className="status-badge good">
                <CheckCircle2 size={13} />
                {pct}% of goal · {plate.length} item{plate.length === 1 ? "" : "s"} logged
              </span>
            )}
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

        <div className="today-macros-col">
          <div className="today-label-row">
            <span className="today-kicker">Key Nutrients</span>
            {plate.length > 0 && (
              <button
                type="button"
                className="inline-link-btn"
                onClick={onClearPlate}
                title="Reset today's log"
              >
                <RotateCcw size={11} style={{ verticalAlign: "-1px", marginRight: 3 }} />
                Reset day
              </button>
            )}
          </div>

          <div className="today-macro-stack">
            {macroRows.map((m) => {
              const mpct = Math.min(100, Math.round((m.val / Math.max(1, m.goal)) * 100));
              const left = Math.max(0, Math.round(m.goal - m.val));
              return (
                <div className="today-macro-row" key={m.label}>
                  <div className="macro-row-top">
                    <span className="macro-name">
                      <i className="macro-dot" style={{ background: m.color }} />
                      {m.label}
                    </span>
                    <strong>
                      {formatNum(m.val, 1)}g <small>/ {m.goal}g</small>
                    </strong>
                  </div>
                  <div className="macro-track">
                    <div
                      className="macro-fill"
                      style={{ width: `${mpct}%`, background: m.color }}
                    />
                  </div>
                  <span className="macro-left-text">
                    {left > 0 ? `${left}g left` : "Goal met"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {plate.length > 0 && (
        <div className="today-meals-wrap">
          <button
            type="button"
            className="nutrients-toggle"
            onClick={() => setShowMeals((v) => !v)}
            aria-expanded={showMeals}
          >
            <span>
              Logged meals ({plate.length}) · Fiber {formatNum(totals.fiber, 1)}g · Sugar{" "}
              {formatNum(totals.sugar, 1)}g
            </span>
            {showMeals ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showMeals && (
            <div className="meal-list">
              {MEALS.map((meal) => {
                const entries = plate.filter((e) => (e.meal || "breakfast") === meal.id);
                if (entries.length === 0) return null;

                const mealKcal = entries.reduce((sum, e) => {
                  const n = scaleNutriments(e, getEntryGrams(e));
                  return sum + (n.calories || 0);
                }, 0);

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
          )}
        </div>
      )}
    </section>
  );
}
