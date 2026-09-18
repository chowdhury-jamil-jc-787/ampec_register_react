import { LoaderCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  className = '',
  type = 'button',
  disabled,
  ...props
}) {
  const reduceMotion = useReducedMotion();
  const interactive = !disabled && !loading && !reduceMotion;

  return (
    <motion.button
      type={type}
      className={`button button--${variant} button--${size} ${className}`}
      whileHover={interactive ? { y: -1 } : undefined}
      whileTap={interactive ? { scale: 0.98 } : undefined}
      transition={{ duration: reduceMotion ? 0 : 0.14 }}
      disabled={disabled || loading}
      {...props}
    >
      <span className="button__shine" aria-hidden="true" />
      {loading ? <LoaderCircle className="spin" size={18} /> : Icon ? <Icon size={18} /> : null}
      <span>{children}</span>
    </motion.button>
  );
}
