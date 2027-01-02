import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, X } from "lucide-react";
import { scaleNutriments } from "../utils/nutrition";
import { SUGGESTED_FOODS } from "../data/suggestedFoods";

export default function QuickAddFab({ onAdd }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="fab-container">
      <motion.button
        type="button"
        className="fab-main glow-pulse"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close quick add" : "Quick add food"}
        whileTap={{ scale: 0.85 }}
        whileHover={{ scale: 1.15, rotate: 20 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
        {open ? <X size={22} strokeWidth={2.5} /> : <Plus size={22} strokeWidth={2.5} />}
      </motion.button>

      <motion.div
        className={open ? "fab-menu open" : "fab-menu"}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: open ? 1 : 0, y: open ? 0 : 20 }}
        transition={{ type: "spring", stiffness: 400, damping: 22 }}
      >
        {SUGGESTED_FOODS.map((food, idx) => {
          const srv = scaleNutriments(food, food.serving_quantity || 100);
          return (
            <motion.button
              key={food.code}
              type="button"
              className="fab-item"
              onClick={() => {
                onAdd({ ...food, grams: srv.calories !== null ? food.serving_quantity || 100 : 100 });
                setOpen(false);
              }}
              whileTap={{ scale: 0.85 }}
              whileHover={{ scale: 1.15, boxShadow: `0 0 30px ${food.accent}88` }}
              transition={{ delay: idx * 0.03 }}
              style={{ background: food.tint, borderColor: `${food.accent}66` }}
            >
              <span style={{ fontSize: 20 }}>{food.product_name.charAt(0)}</span>
            </motion.button>
          );
        })}
      </motion.div>

      <motion.span
        className="fab-label"
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      >
        Quick log
      </motion.span>
    </div>
  );
}
