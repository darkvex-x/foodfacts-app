import { NavLink } from "react-router-dom";
import { Bookmark, GitCompareArrows, Leaf, Moon, Search, Sun } from "lucide-react";

export default function NavBar({ savedCount, compareCount, theme, onToggleTheme }) {
  return (
    <header className="navbar-wrap">
      <nav className="navbar" aria-label="Main navigation">
        <NavLink to="/" className="brand">
          <div className="brand-mark">
            <Leaf size={17} strokeWidth={2.4} />
          </div>
          <span>NutriVue</span>
        </NavLink>

        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-pill ${isActive ? "active" : ""}`}>
            <Search size={14} />
            <span>Explore</span>
          </NavLink>

          <NavLink
            to="/compare"
            className={({ isActive }) => `nav-pill ${isActive ? "active" : ""}`}
          >
            <GitCompareArrows size={14} />
            <span>Compare</span>
            {compareCount > 0 && <span className="nav-badge">{compareCount}</span>}
          </NavLink>

          <NavLink
            to="/saved"
            className={({ isActive }) => `nav-pill ${isActive ? "active" : ""}`}
          >
            <Bookmark size={14} />
            <span>Saved</span>
            {savedCount > 0 && <span className="nav-badge">{savedCount}</span>}
          </NavLink>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </nav>
    </header>
  );
}
