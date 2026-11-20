const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
/** Viewport-constrained coordinates. Animate the inner surface, never this anchor. */
export function floatingPosition(anchor, size, viewport, { placement = 'top', gap = 10, padding = 10, align = 'center' } = {}) {
  const leftEdge = viewport.left || 0;
  const topEdge = viewport.top || 0;
  const bottomEdge = topEdge + viewport.height;
  const width = Math.min(size.width, Math.max(0, viewport.width - padding * 2));
  const height = Math.min(size.height, Math.max(0, viewport.height - padding * 2));
  const above = anchor.top - topEdge - gap - padding;
  const below = bottomEdge - anchor.bottom - gap - padding;
  let side = placement;
  if (side === 'top' && above < height && below > above) side = 'bottom';
  if (side === 'bottom' && below < height && above > below) side = 'top';
  const desiredX = align === 'start' ? anchor.left : anchor.left + anchor.width / 2 - width / 2;
  return {
    left: clamp(desiredX, leftEdge + padding, leftEdge + viewport.width - width - padding),
    top: clamp(side === 'top' ? anchor.top - height - gap : anchor.bottom + gap, topEdge + padding, bottomEdge - height - padding),
    placement: side,
  };
}
export function browserViewport() {
  const v = window.visualViewport;
  return { width: v?.width || window.innerWidth, height: v?.height || window.innerHeight,
    left: v?.offsetLeft || 0, top: v?.offsetTop || 0 };
}
