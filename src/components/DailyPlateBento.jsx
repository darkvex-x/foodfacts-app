import { motion } from "framer-motion";
import { Flame, RotateCcw, UtensilsCrossed, X } from "lucide-react";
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

  const pct = Math.min(100, Math.round((totals.calories / calorieGoal) * 100));
  const waveTop = 100 - pct;

  const macroGoals = [
    { label: "Protein", val: totals.protein, goal: Math.round((calorieGoal * 0.25) / 4), color: "#10b981" },
    { label: "Carbs", val: totals.carbs, goal: Math.round((calorieGoal * 0.45) / 4), color: "#38bdf8" },
    { label: "Fat", val: totals.fat, goal: Math.round((calorieGoal * 0.3) / 9), color: "#f59e0b" },
  ];

  const isGoalHit = totals.calories >= calorieGoal;

  return (
    <motion.section
      className={`bento-plate ${isGoalHit ? "goal-hit" : ""}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      aria-label="Daily plate nutrition tracker"
    >
      {/* Liquid-Fill Wave Ring */}
      <div className="bento-tile bento-liquid-tile" ref={ringRef}>
        <div className="liquid-ring-shell">
          <svg viewBox="0 0 120 120" className="liquid-svg" aria-hidden="true">
            <defs>
              <clipPath id="plate-liquid-clip">
                <circle cx="60" cy="60" r="50" />
              </clipPath>
              <linearGradient id="plate-wave-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isGoalHit ? "#84cc16" : "#10b981"} />
                <stop offset="100%" stopColor={isGoalHit ? "#10b981" : "#0ea5e9"} />
              </linearGradient>
            </defs>

            <circle cx="60" cy="60" r="52" className="liquid-ring-bg" />

            <g clipPath="url(#plate-liquid-clip)">
              <g
                className="liquid-level-group"
                style={{ transform: `translateY(${waveTop * 1.05}%)` }}
              >
                <path
                  className="liquid-wave back"
                  d="M-60 22 Q-30 12 0 22 T60 22 T120 22 T180 22 T240 22 V140 H-60 Z"
                />
                <path
                  className="liquid-wave front"
                  fill="url(#plate-wave-grad)"
                  d="M-60 24 Q-30 34 0 24 T60 24 T120 24 T180 24 T240 24 V140 H-60 Z"
                />
              </g>
            </g>

            <circle cx="60" cy="60" r="52" className="liquid-ring-stroke" />
          </svg>

          <div className="liquid-center">
            <Flame size={14} color={isGoalHit ? "#facc15" : "#f59e0b"} />
            <strong>
              <Odometer value={totals.calories} decimals={0} />
            </strong>
            <span>/ {calorieGoal} kcal</span>
          </div>
        </div>

        <div className="goal-presets">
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

      {/* Macro Bars */}
      <div className="bento-tile bento-macros-tile">
        <div className="bento-head">
          <div>
            <h3>Today&apos;s Plate</h3>
            <p>{plate.length === 0 ? "Tap + on any food card to log 100g" : `${plate.length} item${plate.length === 1 ? "" : "s"} logged · ${pct}% of goal`}</p>
          </div>
          {plate.length > 0 && (
            <button type="button" className="chip" onClick={onClearPlate} title="Reset today">
              <RotateCcw size={13} />
              Reset
            </button>
          )}
        </div>

        <div className="bento-macro-list">
          {macroGoals.map((m) => {
            const mpct = Math.min(100, Math.round((m.val / Math.max(1, m.goal)) * 100));
            return (
              <div className="bento-macro-item" key={m.label}>
                <div className="macro-row-top">
                  <span>{m.label}</span>
                  <span>
                    <Odometer value={m.val} decimals={1} suffix="g" /> / {m.goal}g
                  </span>
                </div>
                <div className="macro-track thick">
                  <motion.div
                    className="macro-fill"
                    style={{ background: m.color }}
                    initial={false}
                    animate={{ width: `${mpct}%` }}
                    transition={{ type: "spring", stiffness: 180, damping: 22 }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {plate.length > 0 ? (
          <div className="plate-pills">
            {plate.map((item, idx) => (
              <motion.span
                key={`${item.code}-${idx}`}
                className="plate-pill"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
              >
                <UtensilsCrossed size={11} />
                <span className="plate-pill-name">{item.product_name}</span>
                <button
                  type="button"
                  onClick={() => onRemoveItem(idx)}
                  aria-label={`Remove ${item.product_name} from today's plate`}
                >
                  <X size={11} />
                </button>
              </motion.span>
            ))}
          </div>
        ) : null}
      </div>
    </motion.section>
  );
}
