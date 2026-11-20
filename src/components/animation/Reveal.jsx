import { motion } from 'motion/react';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
export function Reveal({ children, delay = 0, className = '' }) {
  const { reducedMotion, motionLevel } = useMotionPreferences();
  return <motion.div className={`scroll-reveal ${className}`} initial={reducedMotion ? false : { opacity: 0, y: motionLevel === 'expressive' ? 16 : 8 }}
    whileInView={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }} viewport={{ once: true, amount: .02 }}
    transition={{ duration: reducedMotion ? 0 : .35, delay: Math.min(delay, .12), ease: [.22,1,.36,1] }}>{children}</motion.div>;
}
