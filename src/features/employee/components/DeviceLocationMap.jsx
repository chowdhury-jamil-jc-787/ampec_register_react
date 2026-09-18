import { ExternalLink, MapPinned } from 'lucide-react';

function bounds(latitude, longitude) {
  const latSpan = 0.0048;
  const lonSpan = 0.0062;
  return `${longitude - lonSpan},${latitude - latSpan},${longitude + lonSpan},${latitude + latSpan}`;
}

export function DeviceLocationMap({ location }) {
  if (location?.latitude == null || location?.longitude == null) return null;
  const lat = Number(location.latitude);
  const lon = Number(location.longitude);
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bounds(lat, lon))}&layer=mapnik&marker=${encodeURIComponent(`${lat},${lon}`)}`;
  const mapLink = `https://www.openstreetmap.org/?mlat=${encodeURIComponent(lat)}&mlon=${encodeURIComponent(lon)}#map=17/${encodeURIComponent(lat)}/${encodeURIComponent(lon)}`;

  return (
    <div className="device-map">
      <iframe title="Current device location map" src={embed} loading="lazy" referrerPolicy="no-referrer" />
      <div className="device-map__bar">
        <span><MapPinned size={13}/> OpenStreetMap</span>
        <a href={mapLink} target="_blank" rel="noreferrer">Open map <ExternalLink size={12}/></a>
      </div>
    </div>
  );
}
