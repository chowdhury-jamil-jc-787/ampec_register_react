import { createContext, useCallback, useMemo, useState } from 'react';
import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const reduceMotion = useReducedMotion();

  const dismiss = useCallback((id) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((message, options = {}) => {
    const id = crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`;
    const item = {
      id,
      message,
      type: options.type || 'info',
      title: options.title || '',
      duration: options.duration || 4200,
    };
    setToasts((items) => [...items.slice(-3), item]);
    window.setTimeout(() => dismiss(id), item.duration);
    return id;
  }, [dismiss]);

  const value = useMemo(() => ({ showToast, dismiss }), [showToast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        <AnimatePresence initial={false}>
          {toasts.map((toast, index) => {
            const Icon = toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? CircleAlert : Info;
            return (
              <motion.div
                key={toast.id}
                className={`toast toast--${toast.type}`}
                initial={reduceMotion ? false : { opacity: 0, x: 42, y: -6, scale: 0.965 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, x: 38, scale: 0.975 }}
                transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1], delay: reduceMotion ? 0 : index * 0.025 }}
              >
                <span className="toast__glow" aria-hidden="true" />
                <span className="toast__icon-shell"><Icon size={18} /></span>
                <div className="toast__copy">
                  {toast.title && <strong>{toast.title}</strong>}
                  <span>{toast.message}</span>
                </div>
                <button type="button" className="toast__close" onClick={() => dismiss(toast.id)} aria-label="Dismiss notification">
                  <X size={16} strokeWidth={2.2} />
                </button>
                <motion.span
                  className="toast__progress"
                  initial={reduceMotion ? false : { scaleX: 1 }}
                  animate={reduceMotion ? undefined : { scaleX: 0 }}
                  transition={{ duration: reduceMotion ? 0 : toast.duration / 1000, ease: 'linear' }}
                  aria-hidden="true"
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
