import { useReducedMotionPreference as useReducedMotion } from '../../hooks/useMotionPreferences';
import { motion } from 'motion/react';
import { initials } from '../../utils/formatters';

export function UserAvatar({
  name,
  size = 'md',
  className = '',
  animated = true,
}) {
  const reduceMotion = useReducedMotion();
  const displayName = name?.trim() || 'AMPEC User';
  const avatarInitials = initials(displayName) || 'AU';
  const shouldAnimate = animated && !reduceMotion;

  return (
    <motion.div
      className={['user-avatar', `user-avatar--${size}`, className].filter(Boolean).join(' ')}
      title={displayName}
      aria-label={`${displayName} profile`}
      initial={shouldAnimate ? { opacity: 0, scale: 0.92 } : false}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={shouldAnimate ? { y: -1, scale: 1.04 } : undefined}
      whileTap={shouldAnimate ? { scale: 0.97 } : undefined}
      transition={{ duration: shouldAnimate ? 0.18 : 0, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <span className="user-avatar__initials" aria-hidden="true">{avatarInitials}</span>
      <span className="user-avatar__shine" aria-hidden="true" />
    </motion.div>
  );
}
