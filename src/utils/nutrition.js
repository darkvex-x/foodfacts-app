// Shared nutrition helpers, serving conversions & meal categories

export const MEALS = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snacks", label: "Snacks" },
];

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

export const parseServingGrams = (product) => {
  const sq = Number(product?.serving_quantity);
  if (!Number.isNaN(sq) && sq > 0) return sq;
  const match = String(product?.serving_size || "").match(/(\d+(\.\d+)?)\s*(g|ml)/i);
  if (match) return Number(match[1]);
  return null;
};

export const getServingOptions = (product) => {
  const pkgServing = parseServingGrams(product);
  const options = [
    { id: "g", label: "Grams (g)", gramsPerUnit: 1, defaultQty: 100 },
    { id: "piece", label: "Piece (approx. 100g)", gramsPerUnit: 100, defaultQty: 1 },
    { id: "cup", label: "Cup (approx. 240g)", gramsPerUnit: 240, defaultQty: 1 },
    { id: "tbsp", label: "Tablespoon (15g)", gramsPerUnit: 15, defaultQty: 1 },
  ];

  if (pkgServing) {
    options.unshift({
      id: "serving",
      label: `Package serving (${product?.serving_size || `${pkgServing}g`})`,
      gramsPerUnit: pkgServing,
      defaultQty: 1,
    });
  }

  return options;
};

export const scaleNutriments = (product, grams) => {
  const base = getNutriments(product, "100g");
  const factor = Math.max(0, Number(grams) || 0) / 100;
  const scale = (v) => (v === null ? null : v * factor);

  return {
    calories: scale(base.calories),
    protein: scale(base.protein),
    carbs: scale(base.carbs),
    fat: scale(base.fat),
    sugar: scale(base.sugar),
    fiber: scale(base.fiber),
    salt: scale(base.salt),
  };
};

export const getEntryGrams = (entry) => {
  if (typeof entry?.grams === "number" && !Number.isNaN(entry.grams)) {
    return entry.grams;
  }
  return 100;
};

export const formatEntryServing = (entry) => {
  const g = Math.round(getEntryGrams(entry));
  if (entry?.unitLabel && entry?.quantity !== undefined) {
    if (entry.unitId === "g") return `${g}g`;
    return `${entry.quantity} ${entry.unitId} (${g}g)`;
  }
  return `${g}g`;
};

export const getNutriScoreMeta = (grade) => {
  const g = String(grade || "").toLowerCase();
  const map = {
    a: { label: "A", desc: "Excellent", color: "#153d35", bg: "#e3eee9" },
    b: { label: "B", desc: "Good", color: "#3d6b47", bg: "#e6f1e6" },
    c: { label: "C", desc: "Fair", color: "#8a6212", bg: "#fbf1d8" },
    d: { label: "D", desc: "Caution", color: "#9c4e18", bg: "#f9e9dc" },
    e: { label: "E", desc: "Limit", color: "#9c2f24", bg: "#f9e4e2" },
  };
  return map[g] || null;
};

export const getNovaMeta = (group) => {
  const g = Number(group);
  const map = {
    1: { label: "NOVA 1", desc: "Minimally processed", color: "#153d35" },
    2: { label: "NOVA 2", desc: "Culinary ingredient", color: "#3d6b47" },
    3: { label: "NOVA 3", desc: "Processed food", color: "#8a6212" },
    4: { label: "NOVA 4", desc: "Ultra-processed", color: "#9c2f24" },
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
  "Eggs",
  "Avocado",
  "Almond Milk",
  "Peanut Butter",
];
