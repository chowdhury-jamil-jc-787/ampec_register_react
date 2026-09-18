import { motion } from 'motion/react';

export function FilterChip({ active, children, onClick }) {
  return (
    <motion.button
      type="button"
      className={`filter-chip ${active ? 'is-active' : ''}`}
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
    >
      {children}
    </motion.button>
  );
}
