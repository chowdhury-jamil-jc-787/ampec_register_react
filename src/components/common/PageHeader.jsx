import { useReducedMotionPreference as useReducedMotion } from '../../hooks/useMotionPreferences';
import { motion } from 'motion/react';

export function PageHeader({ eyebrow, title, subtitle, actions, children }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.header
      className="page-header page-header--secondary"
      initial={reduceMotion ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="page-header__copy">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
        {children}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </motion.header>
  );
}
