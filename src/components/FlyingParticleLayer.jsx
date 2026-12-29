import { AnimatePresence, motion } from "framer-motion";

export default function FlyingParticleLayer({ particles }) {
  return (
    <div className="particle-layer" aria-hidden="true">
      <AnimatePresence>
        {particles.map((p) => {
          const midX = (p.startX + p.endX) / 2 + (p.startX > p.endX ? 40 : -40);
          const midY = Math.min(p.startY, p.endY) - 110;

          return (
            <motion.span
              key={p.id}
              className="fly-particle"
              style={{
                background: p.color,
                boxShadow: `0 0 18px ${p.color}, 0 0 6px #fff`,
              }}
              initial={{ x: p.startX, y: p.startY, scale: 1.25, opacity: 1 }}
              animate={{
                x: [p.startX, midX, p.endX],
                y: [p.startY, midY, p.endY],
                scale: [1.25, 1.45, 0.35],
                opacity: [1, 1, 0.25],
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{
                duration: 0.68,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}
