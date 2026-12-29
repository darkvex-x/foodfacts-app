import { Link } from "react-router-dom";
import { Bookmark, Compass, Trash2 } from "lucide-react";
import FoodList from "../components/FoodList";

export default function SavedPage({
  saved,
  savedCodes,
  compareCodes,
  onToggleSave,
  onToggleCompare,
  onAddToPlate,
  onClearAll,
}) {
  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1>
            Saved <span className="gradient-text">Favorites</span>
          </h1>
          <p>
            {saved.length === 0
              ? "Bookmark any product while exploring to build your personal list."
              : `${saved.length} saved item${saved.length === 1 ? "" : "s"} stored locally in your browser.`}
          </p>
        </div>

        {saved.length > 0 && (
          <button type="button" className="btn-secondary" onClick={onClearAll}>
            <Trash2 size={15} />
            Clear all
          </button>
        )}
      </div>

      {saved.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Bookmark size={26} />
          </div>
          <h3>Nothing saved yet</h3>
          <p>Tap the heart icon on any food card to keep it handy or compare it later.</p>
          <Link to="/" viewTransition className="btn-primary">
            <Compass size={16} />
            Explore foods
          </Link>
        </div>
      ) : (
        <FoodList
          products={saved}
          savedCodes={savedCodes}
          compareCodes={compareCodes}
          onToggleSave={onToggleSave}
          onToggleCompare={onToggleCompare}
          onAddToPlate={onAddToPlate}
        />
      )}
    </main>
  );
}
