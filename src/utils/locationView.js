export function isValidLocation(location) {
  if (
    location?.latitude == null ||
    location?.longitude == null ||
    location.latitude === '' ||
    location.longitude === ''
  )
    return false;
  const lat = Number(location.latitude);
  const lon = Number(location.longitude);
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
}
export function locationLinks(location) {
  if (!isValidLocation(location)) return null;
  const lat = Number(location.latitude);
  const lon = Number(location.longitude);
  const latCenter = Math.max(-85, Math.min(85, lat));
  const longitudeSpan = 0.0055 / Math.max(0.2, Math.cos((latCenter * Math.PI) / 180));
  const box = [
    Math.max(-180, lon - longitudeSpan),
    Math.max(-85.05, latCenter - 0.004),
    Math.min(180, lon + longitudeSpan),
    Math.min(85.05, latCenter + 0.004),
  ].join(',');
  return {
    embed: `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(box)}&layer=mapnik&marker=${encodeURIComponent(`${lat},${lon}`)}`,
    external: `https://www.openstreetmap.org/?mlat=${encodeURIComponent(lat)}&mlon=${encodeURIComponent(lon)}#map=16/${lat}/${lon}`,
  };
}
export function accuracyLabel(value) {
  if (value == null || value === '') return 'Not reported';
  const metres = Number(value);
  if (!Number.isFinite(metres) || metres < 0) return 'Not reported';
  if (metres >= 1000)
    return `\u00b1 ${(metres / 1000).toLocaleString('en-AU', { maximumFractionDigits: 1 })} km`;
  return `\u00b1 ${Math.round(metres)} m`;
}
/** Informational only. Geofence acceptance is always decided by the backend. */
export function isApproximateLocation(location) {
  return (
    isValidLocation(location) &&
    Number.isFinite(Number(location.accuracy)) &&
    Number(location.accuracy) > 250
  );
}

export function distanceMetres(a, b) {
  if (!isValidLocation(a) || !isValidLocation(b)) return null;
  const rad = Math.PI / 180;
  const h =
    Math.sin(((a.latitude - b.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) *
      Math.cos(b.latitude * rad) *
      Math.sin(((a.longitude - b.longitude) * rad) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
}
export function currentFix(position, now = Date.now()) {
  const { latitude, longitude, accuracy } = position.coords;
  const age = now - position.timestamp;
  if (!Number.isFinite(age) || age > 60000 || age < -15000) {
    throw Object.assign(Error('Refresh your location.'), { code: 'stale_location' });
  }
  return { latitude, longitude, accuracy, captured_at: new Date(position.timestamp).toISOString() };
}
