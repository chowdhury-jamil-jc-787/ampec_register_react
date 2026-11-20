export function isValidLocation(location) {
  if (location?.latitude == null || location?.longitude == null || location.latitude === '' || location.longitude === '') return false;
  const lat = Number(location.latitude); const lon = Number(location.longitude);
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
}
export function locationLinks(location) {
  if (!isValidLocation(location)) return null;
  const lat = Number(location.latitude); const lon = Number(location.longitude);
  const latCenter = Math.max(-85, Math.min(85, lat));
  const longitudeSpan = 0.0055 / Math.max(0.2, Math.cos(latCenter * Math.PI / 180));
  const box = [Math.max(-180, lon - longitudeSpan), Math.max(-85.05, latCenter - 0.004),
    Math.min(180, lon + longitudeSpan), Math.min(85.05, latCenter + 0.004)].join(',');
  return {
    embed: `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(box)}&layer=mapnik&marker=${encodeURIComponent(`${lat},${lon}`)}`,
    external: `https://www.openstreetmap.org/?mlat=${encodeURIComponent(lat)}&mlon=${encodeURIComponent(lon)}#map=16/${lat}/${lon}`,
  };
}
export function accuracyLabel(value) {
  if (value == null || value === '') return 'Not reported';
  const metres = Number(value);
  if (!Number.isFinite(metres) || metres < 0) return 'Not reported';
  if (metres >= 1000) return `\u00b1 ${(metres / 1000).toLocaleString('en-AU', { maximumFractionDigits: 1 })} km`;
  return `\u00b1 ${Math.round(metres)} m`;
}
/** Informational only. Geofence acceptance is always decided by the backend. */
export function isApproximateLocation(location) {
  return isValidLocation(location) && Number.isFinite(Number(location.accuracy)) && Number(location.accuracy) > 250;
}
