import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { GitCompareArrows, X } from "lucide-react";
import NavBar from "./components/NavBar";
import LogFoodModal from "./components/LogFoodModal";
import HomePage from "./pages/HomePage";
import DetailPage from "./pages/DetailPage";
import SavedPage from "./pages/SavedPage";
import ComparePage from "./pages/ComparePage";
import useFoodSearch from "./hooks/useFoodSearch";
import { MEALS } from "./utils/nutrition";

const SAVED_KEY = "foodfacts_saved_items";
const THEME_KEY = "nutrivue_theme_v2";
const PLATE_KEY = "foodfacts_daily_plate";
const GOAL_KEY = "foodfacts_calorie_goal";

const loadJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export default function App() {
  const searchState = useFoodSearch();
  const [saved, setSaved] = useState(() => loadJSON(SAVED_KEY, []));
  const [plate, setPlate] = useState(() => loadJSON(PLATE_KEY, []));
  const [calorieGoal, setCalorieGoal] = useState(() => loadJSON(GOAL_KEY, 2000));
  const [compare, setCompare] = useState([]);
  const [logTarget, setLogTarget] = useState(null); // { product, initialEntry }
  const [toasts, setToasts] = useState([]);

  const toastId = useRef(0);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    } catch {
      // ignore
    }
  }, [saved]);

  useEffect(() => {
    try {
      localStorage.setItem(PLATE_KEY, JSON.stringify(plate));
    } catch {
      // ignore
    }
  }, [plate]);

  useEffect(() => {
    try {
      localStorage.setItem(GOAL_KEY, JSON.stringify(calorieGoal));
    } catch {
      // ignore
    }
  }, [calorieGoal]);

  const savedCodes = useMemo(() => new Set(saved.map((i) => i.code)), [saved]);
  const compareCodes = useMemo(() => new Set(compare.map((i) => i.code)), [compare]);

  const pushToast = useCallback((message, undoAction = null) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-2), { id, message, undoAction }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const handleToggleSave = useCallback(
    (product) => {
      if (!product?.code) return;
      const exists = savedCodes.has(product.code);

      if (exists) {
        setSaved((prev) => prev.filter((p) => p.code !== product.code));
        pushToast(`Removed "${product.product_name}"`, () => {
          setSaved((prev) =>
            prev.some((p) => p.code === product.code) ? prev : [product, ...prev],
          );
        });
      } else {
        setSaved((prev) => [product, ...prev]);
        pushToast(`Saved "${product.product_name}"`);
      }
    },
    [savedCodes, pushToast],
  );

  const handleOpenAddModal = useCallback((product) => {
    if (!product?.code) return;
    setLogTarget({ product, initialEntry: null });
  }, []);

  const handleOpenEditModal = useCallback((entry) => {
    if (!entry?.code) return;
    setLogTarget({ product: entry, initialEntry: entry });
  }, []);

  const handleConfirmLog = useCallback(
    ({ entry }) => {
      const mealLabel = MEALS.find((m) => m.id === entry.meal)?.label || "Today";
      if (logTarget?.initialEntry) {
        setPlate((prev) =>
          prev.map((item) =>
            (item.entryId && item.entryId === entry.entryId) ||
            (!item.entryId && item.code === entry.code)
              ? entry
              : item,
          ),
        );
        pushToast(`Updated "${entry.product_name}" (${entry.grams}g)`);
      } else {
        const stamped = { ...entry, entryId: `${entry.code}-${Date.now()}` };
        setPlate((prev) => [stamped, ...prev]);
        pushToast(`Added ${entry.grams}g of "${entry.product_name}" to ${mealLabel}`);
      }
      setLogTarget(null);
    },
    [logTarget, pushToast],
  );

  const handleRemoveEntry = useCallback(
    (entryId) => {
      const removed = plate.find((item) => item.entryId === entryId);
      setPlate((prev) => prev.filter((item) => item.entryId !== entryId));
      if (removed) {
        pushToast(`Removed "${removed.product_name}"`, () => {
          setPlate((prev) => [removed, ...prev]);
        });
      }
    },
    [plate, pushToast],
  );

  const handleClearPlate = useCallback(() => {
    const backup = plate;
    setPlate([]);
    pushToast("Cleared today's log", () => setPlate(backup));
  }, [plate, pushToast]);

  const handleToggleCompare = useCallback(
    (product) => {
      if (!product?.code) return;
      setCompare((prev) => {
        if (prev.some((p) => p.code === product.code)) {
          return prev.filter((p) => p.code !== product.code);
        }
        if (prev.length >= 2) {
          pushToast("Replaced oldest compare item (max 2)");
          return [prev[1], product];
        }
        const next = [...prev, product];
        if (next.length === 2) {
          pushToast("2 foods ready in Compare tab");
        }
        return next;
      });
    },
    [pushToast],
  );

  const handleRemoveCompare = useCallback((code) => {
    setCompare((prev) => prev.filter((p) => p.code !== code));
  }, []);

  const handleClearSaved = useCallback(() => {
    const backup = saved;
    setSaved([]);
    pushToast("Cleared saved foods", () => setSaved(backup));
  }, [saved, pushToast]);

  return (
    <div className="app-shell">
      <NavBar
        savedCount={saved.length}
        compareCount={compare.length}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
      />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              searchState={searchState}
              savedCodes={savedCodes}
              compareCodes={compareCodes}
              plate={plate}
              calorieGoal={calorieGoal}
              onChangeGoal={setCalorieGoal}
              onEditEntry={handleOpenEditModal}
              onRemoveEntry={handleRemoveEntry}
              onClearPlate={handleClearPlate}
              onAddToPlate={handleOpenAddModal}
              onToggleSave={handleToggleSave}
              onToggleCompare={handleToggleCompare}
            />
          }
        />
        <Route
          path="/compare"
          element={
            <ComparePage
              items={compare}
              onRemove={handleRemoveCompare}
              onClear={() => setCompare([])}
            />
          }
        />
        <Route
          path="/food/:barcode"
          element={
            <DetailPage
              savedCodes={savedCodes}
              compareCodes={compareCodes}
              onToggleSave={handleToggleSave}
              onToggleCompare={handleToggleCompare}
              onAddToPlate={handleOpenAddModal}
            />
          }
        />
        <Route
          path="/saved"
          element={
            <SavedPage
              saved={saved}
              savedCodes={savedCodes}
              compareCodes={compareCodes}
              onToggleSave={handleToggleSave}
              onToggleCompare={handleToggleCompare}
              onAddToPlate={handleOpenAddModal}
              onClearAll={handleClearSaved}
            />
          }
        />
      </Routes>

      {compare.length === 2 && (
        <div className="compare-dock">
          <div className="compare-dock-names">
            <GitCompareArrows size={15} />
            <span>2 foods ready</span>
          </div>
          <Link to="/compare" className="btn-primary" style={{ padding: "7px 14px", fontSize: "0.82rem" }}>
            Open Compare
          </Link>
          <button
            type="button"
            className="search-clear"
            onClick={() => setCompare([])}
            aria-label="Clear compare list"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {logTarget && (
        <LogFoodModal
          product={logTarget.product}
          initialEntry={logTarget.initialEntry}
          onConfirm={handleConfirmLog}
          onClose={() => setLogTarget(null)}
        />
      )}

      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div className="toast" key={t.id}>
            <span>{t.message}</span>
            {t.undoAction && (
              <button
                type="button"
                className="toast-undo"
                onClick={() => {
                  t.undoAction();
                  setToasts((prev) => prev.filter((x) => x.id !== t.id));
                }}
              >
                Undo
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
