import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { GitCompareArrows, X } from "lucide-react";
import NavBar from "./components/NavBar";
import CompareModal from "./components/CompareModal";
import FlyingParticleLayer from "./components/FlyingParticleLayer";
import HomePage from "./pages/HomePage";
import DetailPage from "./pages/DetailPage";
import SavedPage from "./pages/SavedPage";
import useFoodSearch from "./hooks/useFoodSearch";

const SAVED_KEY = "foodfacts_saved_items";
const THEME_KEY = "foodfacts_theme";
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
  const [compareOpen, setCompareOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [particles, setParticles] = useState([]);

  const toastId = useRef(0);
  const particleId = useRef(0);
  const savedBadgeRef = useRef(null);
  const plateRingRef = useRef(null);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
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

  const spawnParticle = useCallback((sourceEl, targetEl, color = "#f43f5e") => {
    if (!sourceEl || !targetEl) return;
    const sRect = sourceEl.getBoundingClientRect();
    const tRect = targetEl.getBoundingClientRect();
    const id = ++particleId.current;

    const particle = {
      id,
      startX: sRect.left + sRect.width / 2,
      startY: sRect.top + sRect.height / 2,
      endX: tRect.left + tRect.width / 2,
      endY: tRect.top + tRect.height / 2,
      color,
    };

    setParticles((prev) => [...prev, particle]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 760);
  }, []);

  const pushToast = useCallback((message, undoAction = null) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-2), { id, message, undoAction }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const handleToggleSave = useCallback(
    (product, sourceEl) => {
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
        spawnParticle(sourceEl, savedBadgeRef.current, "#f43f5e");
        pushToast(`Saved "${product.product_name}"`);
      }
    },
    [savedCodes, pushToast, spawnParticle],
  );

  const handleAddToPlate = useCallback(
    (product, sourceEl) => {
      if (!product?.code) return;
      setPlate((prev) => [product, ...prev]);
      spawnParticle(sourceEl, plateRingRef.current || savedBadgeRef.current, "#10b981");
      pushToast(`Logged 100g of "${product.product_name}"`);
    },
    [pushToast, spawnParticle],
  );

  const handleRemovePlateItem = useCallback((index) => {
    setPlate((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleClearPlate = useCallback(() => {
    const backup = plate;
    setPlate([]);
    pushToast("Reset today's plate", () => setPlate(backup));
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
          pushToast("2 foods ready — click Compare!");
        }
        return next;
      });
    },
    [pushToast],
  );

  const handleClearSaved = useCallback(() => {
    const backup = saved;
    setSaved([]);
    pushToast("Cleared saved foods", () => setSaved(backup));
  }, [saved, pushToast]);

  return (
    <div className="app-shell">
      <div className="aurora-bg" aria-hidden="true">
        <div className="aurora-blob b1" />
        <div className="aurora-blob b2" />
        <div className="aurora-blob b3" />
      </div>
      <div className="grid-overlay" aria-hidden="true" />

      <FlyingParticleLayer particles={particles} />

      <NavBar
        savedCount={saved.length}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        savedBadgeRef={savedBadgeRef}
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
              plateRingRef={plateRingRef}
              onChangeGoal={setCalorieGoal}
              onRemovePlateItem={handleRemovePlateItem}
              onClearPlate={handleClearPlate}
              onAddToPlate={handleAddToPlate}
              onToggleSave={handleToggleSave}
              onToggleCompare={handleToggleCompare}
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
              onAddToPlate={handleAddToPlate}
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
              onAddToPlate={handleAddToPlate}
              onClearAll={handleClearSaved}
            />
          }
        />
      </Routes>

      {compare.length > 0 && (
        <div className="compare-dock">
          <div className="compare-dock-names">
            <GitCompareArrows size={16} color="#38bdf8" />
            {compare.map((item) => (
              <span className="dock-pill" key={item.code}>
                {item.product_name}
              </span>
            ))}
          </div>

          {compare.length === 2 ? (
            <button type="button" className="btn-primary" onClick={() => setCompareOpen(true)}>
              Compare
            </button>
          ) : (
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", whiteSpace: "nowrap" }}>
              Pick 1 more
            </span>
          )}

          <button
            type="button"
            className="search-clear"
            onClick={() => setCompare([])}
            aria-label="Clear compare list"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {compareOpen && (
        <CompareModal items={compare} onClose={() => setCompareOpen(false)} />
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
