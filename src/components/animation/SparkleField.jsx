import { useReducedMotionPreference as useReducedMotion } from '../../hooks/useMotionPreferences';
import { motion } from 'motion/react';

function seeded(index, offset = 0) {
  const x = Math.sin((index + 1) * 97.31 + offset) * 43758.5453;
  return x - Math.floor(x);
}

export function SparkleField({ count = 12 }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="sparkle-field" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const left = seeded(index, 2) * 100;
        const top = seeded(index, 5) * 100;
        const size = 2 + seeded(index, 8) * 3;
        const delay = seeded(index, 12) * 0.8;

        return (
          <motion.span
            key={index}
            className="sparkle-field__dot"
            style={{ left: `${left}%`, top: `${top}%`, width: size, height: size }}
            initial={reduceMotion ? false : { opacity: 0.12, scale: 0.75 }}
            animate={reduceMotion ? undefined : { opacity: [0.12, 0.72, 0.2], scale: [0.75, 1.25, 0.9] }}
            transition={{ duration: 1.2, repeat: 1, delay, ease: 'easeInOut' }}
          />
        );
      })}
    </div>
  );
}
