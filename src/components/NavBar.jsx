import { NavLink } from "react-router-dom";
import { Bookmark, GitCompareArrows, Search } from "lucide-react";

export default function NavBar({ savedCount, compareCount }) {
  return (
    <header className="navbar-wrap">
      <nav className="navbar" aria-label="Main navigation">
        <NavLink to="/" className="brand">
          <div className="brand-mark brand-logo-wrap">
            <img src="/nutrivue-logo.png?v=2" alt="NutriVue logo" className="brand-logo" />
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
      </nav>
    </header>
  );
}
