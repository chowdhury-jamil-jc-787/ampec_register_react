import { useReducedMotionPreference as useReducedMotion } from '../../hooks/useMotionPreferences';
import { motion } from 'motion/react';

export function LiveOrb({ tone = 'success', label = 'Live' }) {
  const reduceMotion = useReducedMotion();

  return (
    <span className={`live-orb live-orb--${tone}`}>
      <span className="live-orb__dot-wrap">
        {!reduceMotion && (
          <motion.span
            className="live-orb__pulse"
            animate={{ scale: [1, 2], opacity: [0.5, 0] }}
            transition={{ duration: 1.25, repeat: 1, ease: 'easeOut' }}
          />
        )}
        <span className="live-orb__dot" />
      </span>
      {label}
    </span>
  );
}
