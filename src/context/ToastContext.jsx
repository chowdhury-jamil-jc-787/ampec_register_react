import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppearance } from './AppearanceContext';
import { useReducedMotionPreference } from '../hooks/useMotionPreferences';

export const ToastContext = createContext(null);

function ToastItem({ toast, dismiss, reduceMotion }) {
  const [paused, setPaused] = useState(false);
  const hover = useRef(false);
  const focused = useRef(false);
  const remaining = useRef(toast.duration);
  useEffect(() => {
    if (paused || toast.duration === 0) return undefined;
    const started = Date.now();
    const timer = window.setTimeout(() => dismiss(toast.id), remaining.current);
    return () => { clearTimeout(timer); remaining.current = Math.max(0, remaining.current - (Date.now() - started)); };
  }, [paused, toast.id, toast.duration, dismiss]);
  const syncPause = () => setPaused(hover.current || focused.current);
  const Icon = toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? CircleAlert : Info;
  return <motion.div className={`toast toast--${toast.type}`} data-paused={paused}
    role={toast.type === 'error' ? 'alert' : 'status'} aria-atomic="true"
    initial={reduceMotion ? false : { opacity: 0, x: 28, y: -4 }}
    animate={{ opacity: 1, x: 0, y: 0 }} exit={{ opacity: 0, x: reduceMotion ? 0 : 20 }}
    transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
    onMouseEnter={() => { hover.current = true; syncPause(); }}
    onMouseLeave={() => { hover.current = false; syncPause(); }}
    onFocus={() => { focused.current = true; syncPause(); }}
    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) { focused.current = false; syncPause(); } }}>
    <span className="toast__glow" aria-hidden="true" />
    <span className="toast__icon-shell"><Icon size={18} aria-hidden="true" /></span>
    <div className="toast__copy">{toast.title && <strong>{toast.title}</strong>}<span>{toast.message}</span></div>
    <button type="button" className="toast__close" onClick={() => dismiss(toast.id)} aria-label="Dismiss notification">
      <X size={16} strokeWidth={2.2} aria-hidden="true" />
    </button>
    {toast.duration > 0 && <span className="toast__progress" style={{ '--toast-duration': `${toast.duration}ms` }} aria-hidden="true" />}
  </motion.div>;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const { preferences } = useAppearance();
  const notifications = useRef(preferences.notifications);
  notifications.current = preferences.notifications;
  const reduceMotion = useReducedMotionPreference();
  const dismiss = useCallback((id) => setToasts((items) => items.filter((item) => item.id !== id)), []);
  const showToast = useCallback((message, options = {}) => {
    if (!notifications.current && options.type !== 'error') return null;
    const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
    const duration = options.duration === 0 ? 0 : Math.max(1200, Number(options.duration) || (options.type === 'error' ? 6500 : 4200));
    const item = { id, message: String(message || ''), type: options.type || 'info', title: options.title || '', duration };
    setToasts((items) => [...items.slice(-3), item]);
    return id;
  }, []);
  const value = useMemo(() => ({ showToast, dismiss }), [showToast, dismiss]);
  const stack = <div className="toast-stack" aria-label="Notifications">
    <AnimatePresence initial={false}>{toasts.map((toast) => <ToastItem key={toast.id} toast={toast} dismiss={dismiss} reduceMotion={reduceMotion} />)}</AnimatePresence>
  </div>;
  return <ToastContext.Provider value={value}>{children}
    {typeof document === 'undefined' ? null : createPortal(stack, document.body)}
  </ToastContext.Provider>;
}
