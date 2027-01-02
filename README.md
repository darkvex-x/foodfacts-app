# NutriVue 🌿

A clean, fast **daily nutrition explorer & meal logger** built with **React 19 + Vite** and powered by the live **OpenFoodFacts API**.

Search packaged foods, pick real servings (`piece`, `cup`, `tbsp`, `package serving`, or `grams`), log meals across **Breakfast, Lunch, Dinner, and Snacks**, inspect full macro & allergen breakdowns, and compare foods side-by-side — all in a calm, high-contrast light green interface.

---

## ✨ Key Features

- **Today's Summary Dashboard**: Instantly see **daily goal** (inline editable), **calories eaten**, **calories remaining**, progress bar, and **Protein / Carbs / Fat** totals.
- **Serving Picker & Meal Logging**: Click **Add** on any food to pick a meal slot and familiar serving unit with live gram conversion and nutrition preview before logging.
- **Edit & Remove with Undo**: Update serving sizes or remove logged foods anytime, with toast Undo recovery.
- **Quick-Add Suggestions Shelf**: Curated everyday staples (`Greek Yogurt`, `Fresh Banana`, `Rolled Oats`, `Ripe Avocado`, `Boiled Eggs`, `Roasted Almonds`) ready to log in one tap or search across brands.
- **Reliable OpenFoodFacts Search**: Trimmed fast API queries with a 10-second `AbortController` timeout, green-tinted skeleton loaders, recent searches, Nutri-Score filtering (`A–E`), sorting, and clear **Retry** / empty states.
- **Nutrition Label Flip Cards**: Flip any search result card to view a compact **per 100g** Nutrition Facts label, NOVA processing group, and allergen warnings.
- **Dedicated Side-by-Side Compare Tab**: Compare any two foods per 100g with automatic highlights for calories, protein, carbs, fat, sugar, and fiber.
- **Rich Product Detail View**: Animated SVG macro calorie breakdown donut, `Per 100g` ↔ `Per Serving` toggle, ingredients list, and allergen chips.
- **Local Persistence**: Logged meals, daily calorie goal, saved favorites, and recent searches are saved automatically in `localStorage`.

---

## 🎨 Design System

Single, calm, high-contrast **Light Green + Warm Off-White** theme:
- **Background**: Warm off-white `#F6F8F4` with subtle mint & terracotta wash
- **Surfaces**: Alternating light mint `#EDF4EC`, soft sage `#E2EDE1`, and crisp white `#FFFFFF`
- **Typography**: `Playfair Display` (editorial serif headings) + `Plus Jakarta Sans` (readable UI & tabular nutrition numerals)
- **Ink**: Deep Forest Pine `#18352B`
- **Progress**: Fresh Leaf Green `#3B8A5B`
- **Accent CTAs**: Warm Terracotta `#C96A42`

---

## 🛠️ Tech Stack

- **React 19** + **Vite 8**
- **React Router v7** (with `vercel.json` SPA rewrites)
- **Lucide React** (crisp line icons)
- **OpenFoodFacts API** (live food & nutrition database)

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Lint and build for production
npm run lint
npm run build
```

---

## 📁 Project Structure

```text
src/
├── components/
│   ├── DailyPlateBento.jsx     # Today's summary, macro progress & meal list
│   ├── FoodCard.jsx            # Product card with 3D flip nutrition label
│   ├── FoodList.jsx            # Grid & green-tinted skeleton loaders
│   ├── HeroFoodIllustration.jsx# Custom light-sage bowl illustration
│   ├── LogFoodModal.jsx        # Meal & serving picker (add/edit)
│   ├── NavBar.jsx              # Sticky light-mint navigation bar
│   ├── SearchBar.jsx           # Search input & clear control
│   └── SuggestedFoodsShelf.jsx # Curated quick-add food cards
├── data/
│   └── suggestedFoods.js       # Curated everyday food nutrition values
├── hooks/
│   └── useFoodSearch.js        # Abort-safe OpenFoodFacts search + timeout
├── pages/
│   ├── ComparePage.jsx         # Side-by-side comparison tool
│   ├── DetailPage.jsx          # Full product breakdown & macro donut
│   ├── HomePage.jsx            # Hero, Today dashboard, search & suggestions
│   └── SavedPage.jsx           # Locally saved favorites
└── utils/
    └── nutrition.js            # Serving conversions, formatters & badges
```

---

## 🌐 Deployment

Configured for **Vercel** via [vercel.json](./vercel.json) so direct navigation and refreshes on `/compare`, `/saved`, and `/food/:barcode` resolve cleanly.

---

## 📄 Data Attribution

Nutrition data is provided by [OpenFoodFacts](https://world.openfoodfacts.org/). Suggested staple values are approximate per-100g references for quick logging.
