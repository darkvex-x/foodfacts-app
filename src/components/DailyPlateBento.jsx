import { AlertCircle, CheckCircle2, RotateCcw, TrendingUp, UtensilsCrossed, X } from "lucide-react";
import Odometer from "./Odometer";
import { getNutriments } from "../utils/nutrition";

const GOAL_PRESETS = [1800, 2000, 2500];

export default function DailyPlateBento({
  plate,
  calorieGoal,
  onChangeGoal,
  onRemoveItem,
  onClearPlate,
  ringRef,
}) {
  const totals = plate.reduce(
    (acc, item) => {
      const n = getNutriments(item, "100g");
      acc.calories += n.calories || 0;
      acc.protein += n.protein || 0;
      acc.carbs += n.carbs || 0;
      acc.fat += n.fat || 0;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  const remaining = Math.round(calorieGoal - totals.calories);
  const pct = Math.min(100, Math.round((totals.calories / calorieGoal) * 100));

  const status =
    totals.calories > calorieGoal
      ? { cls: "over", label: "Over goal", icon: AlertCircle }
      : pct >= 85
        ? { cls: "good", label: "Almost there", icon: CheckCircle2 }
        : pct >= 60
          ? { cls: "caution", label: "On track", icon: TrendingUp }
          : { cls: "good", label: `${pct}% eaten`, icon: CheckCircle2 };

  const StatusIcon = status.icon;

  const macroGoals = [
    {
      label: "Protein",
      val: totals.protein,
      goal: Math.round((calorieGoal * 0.25) / 4),
      color: "#5b9b68",
    },
    {
      label: "Carbs",
      val: totals.carbs,
      goal: Math.round((calorieGoal * 0.45) / 4),
      color: "#2d6a8e",
    },
    {
      label: "Fat",
      val: totals.fat,
      goal: Math.round((calorieGoal * 0.3) / 9),
      color: "#e8a23a",
    },
  ];

  return (
    <section className="summary-panel" aria-label="Today's nutrition summary">
      {/* Calories: Eaten vs Left */}
      <div className="summary-card" ref={ringRef}>
        <div className="summary-card-head">
          <h2>Today&apos;s Calories</h2>
          <span className={`status-badge ${status.cls}`}>
            <StatusIcon size={13} />
            {status.label}
          </span>
        </div>

        <div className="kcal-split">
          <div className="kcal-figure">
            <span>Eaten</span>
            <strong>
              <Odometer value={totals.calories} decimals={0} />
            </strong>
            <small>kcal</small>
          </div>
          <div className="kcal-figure remaining">
            <span>{remaining >= 0 ? "Left today" : "Over by"}</span>
            <strong style={{ color: remaining < 0 ? "var(--danger)" : "var(--text-heading)" }}>
              <Odometer value={Math.abs(remaining)} decimals={0} />
            </strong>
            <small>kcal</small>
          </div>
        </div>

        <div className="goal-bar-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div
            className={`goal-bar-fill ${status.cls === "over" ? "over" : status.cls === "caution" ? "caution" : ""}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="goal-presets">
          <span className="goal-label">Daily goal:</span>
          {GOAL_PRESETS.map((g) => (
            <button
              key={g}
              type="button"
              className={`goal-chip ${calorieGoal === g ? "active" : ""}`}
              onClick={() => onChangeGoal(g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Key Nutrients + Logged Meals */}
      <div className="summary-card">
        <div className="summary-card-head">
          <div>
            <h3>Key Nutrients &amp; Logged Foods</h3>
            <p style={{ margin: "2px 0 0", fontSize: "0.82rem", color: "var(--text-muted)" }}>
              {plate.length === 0
                ? "Nothing logged yet. Click + on any food card below to add 100g."
                : `${plate.length} item${plate.length === 1 ? "" : "s"} logged today`}
            </p>
          </div>
          {plate.length > 0 && (
            <button type="button" className="chip" onClick={onClearPlate}>
              <RotateCcw size={13} />
              Reset day
            </button>
          )}
        </div>

        <div className="summary-macros-grid">
          {macroGoals.map((m) => {
            const mpct = Math.min(100, Math.round((m.val / Math.max(1, m.goal)) * 100));
            const left = Math.max(0, Math.round(m.goal - m.val));
            return (
              <div className="macro-summary-item" key={m.label}>
                <div className="macro-row-top">
                  <span>{m.label}</span>
                  <strong>
                    <Odometer value={m.val} decimals={1} suffix="g" /> / {m.goal}g
                  </strong>
                </div>
                <div className="macro-track">
                  <div
                    className="macro-fill"
                    style={{ width: `${mpct}%`, background: m.color }}
                  />
                </div>
                <div className="macro-rem">{left > 0 ? `${left}g left` : "Goal reached"}</div>
              </div>
            );
          })}
        </div>

        {plate.length > 0 && (
          <div className="plate-pills">
            {plate.map((item, idx) => (
              <span key={`${item.code}-${idx}`} className="plate-pill">
                <UtensilsCrossed size={11} />
                <span className="plate-pill-name">{item.product_name}</span>
                <button
                  type="button"
                  onClick={() => onRemoveItem(idx)}
                  aria-label={`Remove ${item.product_name} from today's plate`}
                >
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
