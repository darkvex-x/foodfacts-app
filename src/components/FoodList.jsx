import FoodCard from "./FoodCard";

export function FoodSkeletonGrid({ count = 8 }) {
  return (
    <div className="food-grid" aria-busy="true" aria-label="Loading food results">
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton-card" key={i}>
          <div className="skel skel-img" />
          <div className="skel skel-sm" />
          <div className="skel skel-lg" />
          <div className="skel skel-bar" />
          <div className="skel skel-bar" />
          <div className="skel skel-bar" />
        </div>
      ))}
    </div>
  );
}

export default function FoodList({
  products,
  savedCodes,
  compareCodes,
  onToggleSave,
  onToggleCompare,
  onAddToPlate,
}) {
  return (
    <div className="food-grid">
      {products.map((product, index) => (
        <FoodCard
          key={product.code}
          product={product}
          index={index}
          isSaved={savedCodes.has(product.code)}
          isComparing={compareCodes.has(product.code)}
          onToggleSave={onToggleSave}
          onToggleCompare={onToggleCompare}
          onAddToPlate={onAddToPlate}
        />
      ))}
    </div>
  );
}
