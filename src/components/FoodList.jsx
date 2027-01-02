import { motion } from "framer-motion";
import FoodCard from "./FoodCard";

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

export function FoodSkeletonGrid({ count = 8 }) {
  return (
    <div className="food-grid" aria-busy="true" aria-label="Loading food results">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card">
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
    <motion.div
      initial="hidden"
      animate="visible"
      variants={listVariants}
      className="food-grid"
    >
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
    </motion.div>
  );
}
