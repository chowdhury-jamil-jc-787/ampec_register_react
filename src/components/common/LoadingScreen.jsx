import { motion, useReducedMotion } from 'motion/react';
import { AppLogo } from './AppLogo';

export function LoadingScreen({ label = 'Loading AMPEC Register…' }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="loading-screen">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <AppLogo />
      </motion.div>
      <div className="loading-screen__dots"><i /><i /><i /></div>
      <span>{label}</span>
    </div>
  );
}
