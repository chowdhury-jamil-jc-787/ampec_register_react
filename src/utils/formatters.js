export function safeText(value, fallback = '—') {
  const text = value == null ? '' : String(value).trim();
  return text || fallback;
}

export function titleCase(value) {
  return safeText(value, '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatMetres(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return `${number < 10 ? number.toFixed(1) : Math.round(number)} m`;
}

export function formatCoordinate(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number.toFixed(6) : '—';
}

export function initials(name) {
  const parts = safeText(name, 'AM').split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((item) => item[0]?.toUpperCase()).join('') || 'AM';
}

export function compactNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return new Intl.NumberFormat('en-AU', { notation: 'compact', maximumFractionDigits: 1 }).format(number);
}
