import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Bookmark, Moon, Search, Sparkles, Sun } from "lucide-react";

export default function NavBar({ savedCount, theme, onToggleTheme, savedBadgeRef }) {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const onHome = location.pathname === "/";
  const onSaved = location.pathname === "/saved";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="navbar-wrap">
      <nav className={`navbar ${scrolled ? "scrolled" : ""}`} aria-label="Main navigation">
        <NavLink to="/" viewTransition className="brand">
          <motion.div
            className="brand-mark"
            whileHover={{ rotate: 14, scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: "spring", stiffness: 360, damping: 18 }}
          >
            <Sparkles size={18} strokeWidth={2.4} />
          </motion.div>
          <span>FoodFacts</span>
        </NavLink>

        <div className="nav-links">
          <NavLink to="/" end viewTransition className={`nav-pill ${onHome ? "active" : ""}`}>
            {onHome && (
              <motion.span
                layoutId="nav-active-pill"
                className="nav-pill-bg"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <Search size={15} />
            Explore
          </NavLink>

          <NavLink
            to="/saved"
            viewTransition
            className={`nav-pill ${onSaved ? "active" : ""}`}
            ref={savedBadgeRef}
          >
            {onSaved && (
              <motion.span
                layoutId="nav-active-pill"
                className="nav-pill-bg"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <Bookmark size={15} />
            Saved
            <span key={savedCount} className={`nav-badge ${savedCount > 0 ? "bump" : ""}`}>
              {savedCount}
            </span>
          </NavLink>
        </div>

        <motion.button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          whileTap={{ scale: 0.88 }}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </motion.button>
      </nav>
    </header>
  );
}
