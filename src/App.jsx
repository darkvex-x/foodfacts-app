import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { GitCompareArrows, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import NavBar from "./components/NavBar";
import LogFoodModal from "./components/LogFoodModal";
import HomePage from "./pages/HomePage";
import DetailPage from "./pages/DetailPage";
import SavedPage from "./pages/SavedPage";
import ComparePage from "./pages/ComparePage";
import useFoodSearch from "./hooks/useFoodSearch";
import { MEALS } from "./utils/nutrition";

const SAVED_KEY = "nutrivue_saved_items";
const PLATE_KEY = "nutrivue_daily_plate";
const GOAL_KEY = "nutrivue_calorie_goal";

const loadJSON = (key, fallback, legacyKey) => {
  try {
    const raw = localStorage.getItem(key) ?? (legacyKey ? localStorage.getItem(legacyKey) : null);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const pageVariants = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -30 },
};

export default function App() {
  const searchState = useFoodSearch();
  const [saved, setSaved] = useState(() => loadJSON(SAVED_KEY, [], "foodfacts_saved_items"));
  const [plate, setPlate] = useState(() => loadJSON(PLATE_KEY, [], "foodfacts_daily_plate"));
  const [calorieGoal, setCalorieGoal] = useState(() => loadJSON(GOAL_KEY, 2000, "foodfacts_calorie_goal"));
  const [compare, setCompare] = useState([]);
  const [logTarget, setLogTarget] = useState(null);
  const [toasts, setToasts] = useState([]);

  const toastId = useRef(0);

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

  /* ---------- Keyboard shortcuts ---------- */
  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        e.target &&
        !(e.target.isContentEditable || false)
      ) {
        const active = document.activeElement;
        const isInput =
          active &&
          (active.tagName === "INPUT" || active.tagName === "TEXTAREA");
        if (!isInput) {
          e.preventDefault();
          const input = document.querySelector(".search-input");
          input?.focus();
        }
      }
      if (e.key === "Escape") {
        setLogTarget(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const savedCodes = useMemo(() => new Set(saved.map((i) => i.code)), [saved]);
  const compareCodes = useMemo(() => new Set(compare.map((i) => i.code)), [compare]);

  const pushToast = useCallback((message, undoAction = null) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-3), { id, message, undoAction }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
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
      <NavBar savedCount={saved.length} compareCount={compare.length} />

      <AnimatePresence mode="wait">
        <motion.div
          key={locationKey()}
          className="page-shell"
          initial="initial"
          animate="animate"
          exit="exit"
          variants={pageVariants}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        >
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
        </motion.div>
      </AnimatePresence>

      {compare.length === 2 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
          className="compare-dock"
        >
          <div className="compare-dock-inner glass-strong">
            <div className="compare-dock-left">
              <GitCompareArrows size={15} />
              <span>2 foods ready to compare</span>
            </div>
            <Link to="/compare" className="btn-primary">
              Open Compare
            </Link>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setCompare([])}
              aria-label="Clear compare list"
            >
              <X size={16} />
            </button>
          </div>
        </motion.div>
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
          <motion.div
            key={t.id}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
            className="toast"
          >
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
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function locationKey() {
  if (typeof window !== "undefined") {
    return window.location.pathname;
  }
  return "/";
}
