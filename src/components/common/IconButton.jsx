import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { floatingPosition, browserViewport } from '../../utils/floatingPosition';

export function IconButton({ children, label, className = '', tooltipPlacement = 'top', disabled = false,
  onMouseEnter, onMouseLeave, onFocus, onBlur, onPointerDown, ...props }) {
  const buttonRef = useRef(null);
  const tooltipRef = useRef(null);
  const showTimer = useRef(null);
  const hideTimer = useRef(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const cancelTimers = useCallback(() => { clearTimeout(showTimer.current); clearTimeout(hideTimer.current); }, []);
  const close = useCallback(() => { cancelTimers(); setOpen(false); setPosition(null); }, [cancelTimers]);
  useEffect(() => () => cancelTimers(), [cancelTimers]);
  useEffect(() => { if (disabled) close(); }, [disabled, close]);
  const show = () => {
    if (!label || disabled || !window.matchMedia('(hover: hover)').matches) return;
    cancelTimers();
    showTimer.current = setTimeout(() => setOpen(true), 380);
  };
  const hideSoon = () => { cancelTimers(); hideTimer.current = setTimeout(close, 110); };
  useLayoutEffect(() => {
    if (!open || !buttonRef.current || !tooltipRef.current) return;
    const anchor = buttonRef.current.getBoundingClientRect();
    const size = tooltipRef.current.getBoundingClientRect();
    setPosition(floatingPosition(anchor, size, browserViewport(), { placement: tooltipPlacement }));
  }, [open, label, tooltipPlacement]);
  useEffect(() => {
    if (!open) return undefined;
    const key = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); close(); }
    };
    document.addEventListener('keydown', key, true);
    window.addEventListener('scroll', close, { capture: true, passive: true });
    window.addEventListener('resize', close);
    return () => { document.removeEventListener('keydown', key, true);
      window.removeEventListener('scroll', close, true); window.removeEventListener('resize', close); };
  }, [open, close]);
  return <>
    <button ref={buttonRef} type="button" {...props} className={`icon-button ${className}`} aria-label={label}
      aria-describedby={open ? id : props['aria-describedby']} disabled={disabled}
      onMouseEnter={(event) => { show(); onMouseEnter?.(event); }}
      onMouseLeave={(event) => { hideSoon(); onMouseLeave?.(event); }}
      onFocus={(event) => {
        if (event.currentTarget.matches(':focus-visible') && label && !disabled) {
          cancelTimers(); showTimer.current = setTimeout(() => setOpen(true), 380);
        }
        onFocus?.(event);
      }}
      onBlur={(event) => { close(); onBlur?.(event); }}
      onPointerDown={(event) => { close(); onPointerDown?.(event); }}>
      {children}
    </button>
    {open && typeof document !== 'undefined' && createPortal(
      <div ref={tooltipRef} id={id} className="ui-tooltip" role="tooltip" data-placement={position?.placement || tooltipPlacement}
        style={{ left: position?.left ?? 0, top: position?.top ?? 0, visibility: position ? 'visible' : 'hidden' }}
        onMouseEnter={cancelTimers} onMouseLeave={hideSoon}>
        <span className="ui-tooltip__surface">{label}</span>
      </div>, document.body)}
  </>;
}
