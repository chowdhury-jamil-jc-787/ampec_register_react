import { useCallback, useEffect, useRef } from 'react';
import { useAppearance } from '../context/AppearanceContext';
import { useMotionPreferences } from './useMotionPreferences';
/** Pointer updates are capped at one frame. Only the decorative depth plane tilts. */
export function useDepthTilt({ enabled = true, strength = 3 } = {}) {
  const { preferences } = useAppearance();
  const { reducedMotion } = useMotionPreferences();
  const ref = useRef(null);
  const frame = useRef(0);
  const pointer = useRef(null);
  const active = enabled && preferences.pointerLight && preferences.surface === 'sculpted' && !reducedMotion;
  const reset = useCallback(() => {
    cancelAnimationFrame(frame.current); frame.current = 0; pointer.current = null;
    if (!ref.current) return;
    for (const name of ['--depth-x', '--depth-y', '--light-x', '--light-y']) ref.current.style.removeProperty(name);
    ref.current.removeAttribute('data-pointer-active');
  }, []);
  useEffect(() => { reset(); return reset; }, [active, reset]);
  const onPointerMove = (event) => {
    if (!active || event.pointerType !== 'mouse' || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    if (ref.current?.contains(document.activeElement) && document.activeElement?.matches('input,select,textarea,[role="combobox"]')) return;
    pointer.current = [event.clientX, event.clientY];
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const element = ref.current; const point = pointer.current;
      if (!element || !point || document.hidden) return;
      const box = element.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x = Math.max(0, Math.min(1, (point[0] - box.left) / box.width));
      const y = Math.max(0, Math.min(1, (point[1] - box.top) / box.height));
      const amount = preferences.motion === 'expressive' ? strength : strength * .45;
      element.style.setProperty('--depth-x', `${((.5 - y) * amount).toFixed(2)}deg`);
      element.style.setProperty('--depth-y', `${((x - .5) * amount).toFixed(2)}deg`);
      element.style.setProperty('--light-x', `${Math.round(x * 100)}%`);
      element.style.setProperty('--light-y', `${Math.round(y * 100)}%`);
      element.dataset.pointerActive = 'true';
    });
  };
  return { ref, onPointerMove, onPointerLeave: reset, onPointerCancel: reset, onFocusCapture: reset };
}
