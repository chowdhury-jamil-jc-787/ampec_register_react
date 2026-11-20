import { useReducedMotionPreference as useReducedMotion } from '../../hooks/useMotionPreferences';
import { useState } from 'react';
import { LayoutDashboard } from 'lucide-react';
import { motion } from 'motion/react';
import icon from '../../assets/images/icon.png';

export function AppIcon({ size = 'md', className = '', animated = true }) {
  const reduceMotion = useReducedMotion();
  const [imageFailed, setImageFailed] = useState(false);
  const shouldAnimate = animated && !reduceMotion;

  return (
    <motion.span
      className={['app-icon', `app-icon--${size}`, className].filter(Boolean).join(' ')}
      whileHover={shouldAnimate ? { y: -1, scale: 1.035 } : undefined}
      whileTap={shouldAnimate ? { scale: 0.98 } : undefined}
      transition={{ duration: reduceMotion ? 0 : 0.14, ease: [0.2, 0.8, 0.2, 1] }}
      aria-hidden="true"
    >
      {imageFailed ? (
        <span className="app-icon__fallback">
          <LayoutDashboard size={size === 'lg' ? 28 : size === 'sm' ? 18 : 22} strokeWidth={1.9} />
        </span>
      ) : (
        <img
          src={icon}
          alt=""
          draggable="false"
          onError={() => setImageFailed(true)}
        />
      )}
    </motion.span>
  );
}
