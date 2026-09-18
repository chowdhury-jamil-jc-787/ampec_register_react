import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export function IconButton({
  children,
  label,
  className = '',
  tooltipPlacement = 'top',
  disabled = false,
  ...props
}) {
  const reduceMotion = useReducedMotion();
  const buttonRef = useRef(null);
  const hideTimerRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);

  useEffect(() => () => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
  }, []);

  function showTooltip() {
    if (!label || disabled || !buttonRef.current || typeof window === 'undefined') return;

    const rect = buttonRef.current.getBoundingClientRect();
    const isBottom = tooltipPlacement === 'bottom';

    setTooltip({
      x: rect.left + (rect.width / 2),
      y: isBottom ? rect.bottom + 9 : rect.top - 9,
      placement: isBottom ? 'bottom' : 'top',
    });
  }

  function scheduleHide() {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => setTooltip(null), 70);
  }

  return (
    <>
      <motion.button
        ref={buttonRef}
        type="button"
        className={`icon-button ${className}`}
        aria-label={label}
        disabled={disabled}
        onMouseEnter={showTooltip}
        onMouseLeave={scheduleHide}
        onFocus={showTooltip}
        onBlur={scheduleHide}
        whileHover={!disabled && !reduceMotion ? { y: -1, scale: 1.045 } : undefined}
        whileTap={!disabled && !reduceMotion ? { scale: 0.95 } : undefined}
        transition={{ duration: reduceMotion ? 0 : 0.14, ease: [0.2, 0.8, 0.2, 1] }}
        {...props}
      >
        {children}
      </motion.button>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {tooltip && (
            <motion.div
              className={`ui-tooltip ui-tooltip--${tooltip.placement}`}
              role="tooltip"
              style={{ left: tooltip.x, top: tooltip.y }}
              initial={reduceMotion ? false : { opacity: 0, y: tooltip.placement === 'top' ? 3 : -3, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: tooltip.placement === 'top' ? 2 : -2, scale: 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.14, ease: [0.22, 1, 0.36, 1] }}
            >
              {label}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
