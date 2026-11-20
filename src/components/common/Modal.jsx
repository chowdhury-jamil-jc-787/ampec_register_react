import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useReducedMotionPreference } from '../../hooks/useMotionPreferences';
import { IconButton } from './IconButton';

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
let openModals = 0;
let originalOverflow = '';

export function Modal({ open, onClose, title, subtitle, children, size = 'md', footer }) {
  const reduceMotion = useReducedMotionPreference();
  const panel = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    if (openModals++ === 0) {
      originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    const frame = requestAnimationFrame(() => {
      panel.current?.focus({ preventScroll: true });
    });
    function handleKey(event) {
      // Only the foremost dialog handles Escape and focus trapping.
      const dialogs = document.querySelectorAll('[data-ampec-dialog]');
      if (dialogs[dialogs.length - 1] !== panel.current) return;
      if (event.key === 'Escape' && !event.defaultPrevented) { event.preventDefault(); closeRef.current?.(); }
      if (event.key !== 'Tab') return;
      const nodes = [...(panel.current?.querySelectorAll(FOCUSABLE) || [])].filter((node) => node.getClientRects().length);
      const first = nodes[0]; const last = nodes[nodes.length - 1];
      if (!first) { event.preventDefault(); panel.current?.focus(); return; }
      if (event.shiftKey && (document.activeElement === first || !panel.current?.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.current?.contains(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKey);
      if (--openModals === 0) document.body.style.overflow = originalOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && <motion.div className="modal-backdrop"
        initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }}
        exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.18 }}
        onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.(); }}>
        <motion.section ref={panel} data-ampec-dialog tabIndex={-1}
          className={`modal modal--${size}`} role="dialog" aria-modal="true"
          aria-labelledby={titleId} aria-describedby={subtitle ? descriptionId : undefined}
          initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1, transitionEnd: { transform: 'none' } }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.985 }}
          transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}>
          <div className="modal__header">
            <div><h2 id={titleId}>{title}</h2>{subtitle && <p id={descriptionId}>{subtitle}</p>}</div>
            <IconButton label="Close" tooltipPlacement="bottom" onClick={onClose}><X size={19} /></IconButton>
          </div>
          <div className="modal__body">{children}</div>
          {footer && <div className="modal__footer">{footer}</div>}
        </motion.section>
      </motion.div>}
    </AnimatePresence>, document.body,
  );
}
