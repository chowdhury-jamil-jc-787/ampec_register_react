import { motion, useReducedMotion } from 'motion/react';

export function MotionCard({
  children,
  className = '',
  delay = 0,
  onClick,
  as = 'div',
  hoverLift = true,
}) {
  const reduceMotion = useReducedMotion();
  const Component = motion[as] || motion.div;

  return (
    <Component
      className={`motion-card ${className}`}
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      whileHover={!reduceMotion && hoverLift ? { y: -2 } : undefined}
      whileTap={!reduceMotion && onClick ? { scale: 0.995 } : undefined}
      transition={{ duration: reduceMotion ? 0 : 0.24, delay, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
    >
      {children}
    </Component>
  );
}
