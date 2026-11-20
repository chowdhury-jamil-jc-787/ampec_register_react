import { useCallback, useEffect, useRef } from 'react';

export function useResponsiveTable(columnCount) {
  const observerRef = useRef(null);
  const cleanupRef = useRef(null);
  const ref = useCallback((element) => {
    observerRef.current?.disconnect();
    cleanupRef.current?.();
    cleanupRef.current = null;
    if (!element) return;
    const threshold = Math.max(560, Math.min(1080, columnCount * 112));
    function update() {
      const next = element.clientWidth < threshold ? 'cards' : 'table';
      if (element.dataset.layout !== next) element.dataset.layout = next;
    }
    update();
    if (typeof ResizeObserver !== 'undefined') {
      observerRef.current = new ResizeObserver(update);
      observerRef.current.observe(element);
    } else {
      window.addEventListener('resize', update);
      cleanupRef.current = () => window.removeEventListener('resize', update);
    }
  }, [columnCount]);
  useEffect(() => () => { observerRef.current?.disconnect(); cleanupRef.current?.(); }, []);
  return ref;
}
