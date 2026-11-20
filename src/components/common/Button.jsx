import { useReducedMotionPreference as useReducedMotion } from '../../hooks/useMotionPreferences';
import { LoadingMark } from './BrandLoader';
import { motion } from 'motion/react';

function textLabel(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textLabel).join('');
  if (node && typeof node === 'object' && node.props) return textLabel(node.props.children);
  return '';
}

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
  const label = props['aria-label'] || textLabel(children).trim();
  const interactive = !disabled && !loading && !reduceMotion;

  return (
    <motion.button
      type={type}
      className={`button button--${variant} button--${size} ${className}`}
      whileHover={interactive ? { y: -1 } : undefined}
      whileTap={interactive ? { scale: 0.98 } : undefined}
      transition={{ duration: reduceMotion ? 0 : 0.14 }}
      aria-label={label || undefined}
      title={props.title}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      {...props}
    >
      <span className="button__shine" aria-hidden="true" />
      {loading ? <LoadingMark size={19} /> : Icon ? <Icon size={18} /> : null}
      <span>{children}</span>
    </motion.button>
  );
}
