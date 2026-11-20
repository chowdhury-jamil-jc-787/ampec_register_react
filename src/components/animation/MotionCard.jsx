import { motion } from 'motion/react';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
import { useDepthTilt } from '../../hooks/useDepthTilt';
export function MotionCard({ children, className = '', delay = 0, onClick, as = 'div', hoverLift = true, depth = false, ...props }) {
  const { reducedMotion, motionLevel } = useMotionPreferences();
  const lighting = useDepthTilt({ enabled: depth || hoverLift, strength: 4 });
  const Component = motion[as] || motion.div;
  const expressive = motionLevel === 'expressive';
  function activate(event) {
    props.onKeyDown?.(event);
    if (!event.defaultPrevented && onClick && event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault(); onClick(event);
    }
  }
  return <Component {...props} {...lighting}
    className={`motion-card ${hoverLift || depth ? 'has-depth' : ''} ${hoverLift ? 'has-hover-lift' : ''} ${className}`}
    initial={reducedMotion ? false : { opacity: 0, y: expressive ? 16 : 8, rotateX: expressive ? 4 : 0, transformPerspective: 1000 }}
    whileInView={{ opacity: 1, y: 0, rotateX: 0, transitionEnd: { transform: 'none' } }}
    viewport={{ once: true, amount: .02 }}
    transition={{ duration: reducedMotion ? 0 : expressive ? .4 : .28, delay: Math.min(delay, .12), ease: [.22, 1, .36, 1] }}
    onClick={onClick} role={onClick && as !== 'button' ? 'button' : props.role}
    tabIndex={onClick && as !== 'button' ? 0 : props.tabIndex} onKeyDown={activate}>
    {(hoverLift || depth) && <span className="surface-depth" aria-hidden="true" />}
    {children}
  </Component>;
}
