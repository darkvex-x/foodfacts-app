import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Bookmark, Moon, Search, Sparkles, Sun } from "lucide-react";

export default function NavBar({ savedCount, theme, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="navbar-wrap">
      <nav className={`navbar ${scrolled ? "scrolled" : ""}`} aria-label="Main navigation">
        <NavLink to="/" className="brand">
          <div className="brand-mark">
            <Sparkles size={18} strokeWidth={2.4} />
          </div>
          <span>FoodFacts</span>
        </NavLink>

        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-pill ${isActive ? "active" : ""}`}>
            <Search size={15} />
            Explore
          </NavLink>
          <NavLink
            to="/saved"
            className={({ isActive }) => `nav-pill ${isActive ? "active" : ""}`}
          >
            <Bookmark size={15} />
            Saved
            <span key={savedCount} className={`nav-badge ${savedCount > 0 ? "bump" : ""}`}>
              {savedCount}
            </span>
          </NavLink>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </nav>
    </header>
  );
}
