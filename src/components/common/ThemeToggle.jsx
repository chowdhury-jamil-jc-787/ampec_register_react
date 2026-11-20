import { useReducedMotionPreference as useReducedMotion } from '../../hooks/useMotionPreferences';
import { motion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

export function ThemeToggle({ compact = true }) {
  const { theme, toggleTheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const dark = theme === 'dark';

  return (
    <button
      type="button"
      className={`theme-toggle ${compact ? 'theme-toggle--compact' : ''}`}
      onClick={toggleTheme}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
    >
      <motion.span
        key={theme}
        initial={reduceMotion ? false : { opacity: 0, rotate: -25, scale: 0.82 }}
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        {dark ? <Sun size={17} /> : <Moon size={17} />}
      </motion.span>
      {!compact && <strong>{dark ? 'Light mode' : 'Dark mode'}</strong>}
    </button>
  );
}
