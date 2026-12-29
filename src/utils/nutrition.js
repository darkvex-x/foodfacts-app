// Shared nutrition helpers & formatters

export const formatNum = (val, decimals = 1) => {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return null;
  const n = Number(val);
  return n % 1 === 0 ? n.toFixed(0) : n.toFixed(decimals);
};

export const getNutriments = (product, mode = "100g") => {
  const n = product?.nutriments || {};
  const suffix = mode === "serving" ? "_serving" : "_100g";

  const pick = (...keys) => {
    for (const k of keys) {
      const v = n[k];
      if (v !== undefined && v !== null && !Number.isNaN(Number(v))) {
        return Number(v);
      }
    }
    return null;
  };

  const calories =
    pick(`energy-kcal${suffix}`, "energy-kcal") ??
    (pick(`energy${suffix}`) !== null ? Math.round(pick(`energy${suffix}`) / 4.184) : null);

  return {
    calories,
    protein: pick(`proteins${suffix}`, "proteins"),
    carbs: pick(`carbohydrates${suffix}`, "carbohydrates"),
    fat: pick(`fat${suffix}`, "fat"),
    sugar: pick(`sugars${suffix}`, "sugars"),
    fiber: pick(`fiber${suffix}`, "fiber"),
    salt: pick(`salt${suffix}`, "salt"),
  };
};

export const hasServingData = (product) => {
  const n = product?.nutriments || {};
  return (
    Boolean(product?.serving_size) &&
    (n["energy-kcal_serving"] !== undefined ||
      n.proteins_serving !== undefined ||
      n.carbohydrates_serving !== undefined)
  );
};

export const getNutriScoreMeta = (grade) => {
  const g = String(grade || "").toLowerCase();
  const map = {
    a: { label: "A", desc: "Excellent", color: "#10b981", bg: "rgba(16, 185, 129, 0.16)" },
    b: { label: "B", desc: "Good", color: "#84cc16", bg: "rgba(132, 204, 22, 0.16)" },
    c: { label: "C", desc: "Fair", color: "#f59e0b", bg: "rgba(245, 158, 11, 0.16)" },
    d: { label: "D", desc: "Poor", color: "#f97316", bg: "rgba(249, 115, 22, 0.16)" },
    e: { label: "E", desc: "Avoid Often", color: "#f43f5e", bg: "rgba(244, 63, 94, 0.16)" },
  };
  return map[g] || null;
};

export const getNovaMeta = (group) => {
  const g = Number(group);
  const map = {
    1: { label: "NOVA 1", desc: "Unprocessed / minimal", color: "#10b981" },
    2: { label: "NOVA 2", desc: "Processed culinary", color: "#84cc16" },
    3: { label: "NOVA 3", desc: "Processed food", color: "#f59e0b" },
    4: { label: "NOVA 4", desc: "Ultra-processed", color: "#f43f5e" },
  };
  return map[g] || null;
};

export const cleanAllergens = (allergensTags = []) =>
  allergensTags
    .map((tag) => tag.replace(/^[a-z]{2}:/, "").replace(/-/g, " "))
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1));

export const QUICK_SEARCHES = [
  "Banana",
  "Oats",
  "Greek Yogurt",
  "Dark Chocolate",
  "Avocado",
  "Almond Milk",
  "Peanut Butter",
];
