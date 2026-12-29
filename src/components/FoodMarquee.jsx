const TICKER_ITEMS = [
  { query: "Avocado", badge: "A", color: "#10b981", note: "Healthy Fats" },
  { query: "Greek Yogurt", badge: "A", color: "#10b981", note: "High Protein" },
  { query: "Oats", badge: "A", color: "#10b981", note: "Slow Energy" },
  { query: "Dark Chocolate", badge: "C", color: "#f59e0b", note: "Antioxidants" },
  { query: "Almond Milk", badge: "B", color: "#84cc16", note: "Plant Based" },
  { query: "Peanut Butter", badge: "B", color: "#84cc16", note: "Protein Dense" },
  { query: "Blueberries", badge: "A", color: "#10b981", note: "Vitamins" },
  { query: "Quinoa", badge: "A", color: "#10b981", note: "Complete Protein" },
  { query: "Banana", badge: "A", color: "#10b981", note: "Potassium" },
  { query: "Salmon", badge: "A", color: "#10b981", note: "Omega-3" },
];

export default function FoodMarquee({ onSelect }) {
  const loop = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div className="marquee-wrap" aria-label="Trending nutrition searches ticker">
      <div className="marquee-track">
        {loop.map((item, idx) => (
          <button
            key={`${item.query}-${idx}`}
            type="button"
            className="marquee-pill"
            onClick={() => onSelect(item.query)}
          >
            <span className="marquee-grade" style={{ background: item.color }}>
              {item.badge}
            </span>
            <strong>{item.query}</strong>
            <span className="marquee-note">{item.note}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
