import { useReducedMotionPreference as useReducedMotion } from '../../hooks/useMotionPreferences';
import { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { motion } from 'motion/react';
import logo from '../../assets/images/ampec_logo.png';

export function AppLogo({ compact = false, animated = true }) {
  const reduceMotion = useReducedMotion();
  const [imageFailed, setImageFailed] = useState(false);
  const shouldAnimate = animated && !reduceMotion;

  return (
    <motion.div
      className={`app-logo ${compact ? 'app-logo--compact' : 'app-logo--full'}`}
      whileHover={shouldAnimate ? { y: -1, scale: 1.015 } : undefined}
      transition={{ duration: reduceMotion ? 0 : 0.14, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {imageFailed ? (
        <span className="app-logo__fallback">
          <span className="app-logo__fallback-mark"><BadgeCheck size={20} /></span>
          <span>AMPEC Register</span>
        </span>
      ) : (
        <img
          src={logo}
          alt="AMPEC Technologies"
          draggable="false"
          onError={() => setImageFailed(true)}
        />
      )}
    </motion.div>
  );
}
