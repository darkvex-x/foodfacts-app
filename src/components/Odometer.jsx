import { useEffect, useRef, useState } from "react";

export default function Odometer({ value, decimals = 0, suffix = "", duration = 620, fallback = "—" }) {
  const numeric = value !== null && value !== undefined && !Number.isNaN(Number(value))
    ? Number(value)
    : null;

  const [display, setDisplay] = useState(numeric ?? 0);
  const prevRef = useRef(numeric ?? 0);

  useEffect(() => {
    if (numeric === null) return;

    const from = prevRef.current;
    const to = numeric;
    prevRef.current = to;

    if (from === to) {
      return;
    }

    let frameId;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Ease out expo for crisp odometer settle
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(from + (to - from) * eased);
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [numeric, duration]);

  if (numeric === null) return <span>{fallback}</span>;

  const shown = decimals === 0 ? Math.round(display) : display.toFixed(decimals);
  return (
    <span className="odometer-num">
      {shown}
      {suffix}
    </span>
  );
}
