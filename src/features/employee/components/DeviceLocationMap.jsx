import { memo, useEffect, useRef, useState } from 'react';
import { ExternalLink, MapPinned, RefreshCw, WifiOff } from 'lucide-react';
import { locationLinks } from '../../../utils/locationView';
import { BrandLoader } from '../../../components/common/BrandLoader';
import { Button } from '../../../components/common/Button';

export const DeviceLocationMap = memo(function DeviceLocationMap({ location, expanded = false }) {
  const links = locationLinks(location);
  const src = links?.embed;
  const timerRef = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [slow, setSlow] = useState(false);
  const [offline, setOffline] = useState(() => navigator.onLine === false);
  useEffect(() => {
    setLoading(true); setSlow(false);
    timerRef.current = window.setTimeout(() => { setLoading(false); setSlow(true); }, 14000);
    return () => window.clearTimeout(timerRef.current);
  }, [src, attempt]);
  useEffect(() => {
    const online = () => { setOffline(false); setAttempt((value) => value + 1); };
    const off = () => setOffline(true);
    window.addEventListener('online', online); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', online); window.removeEventListener('offline', off); };
  }, []);
  // Invalid readings are never used to build external URLs.
  if (!links) return null;
  return <div className={`device-map device-map--workspace ${expanded ? 'device-map--expanded' : ''}`}>
    <div className="device-map__viewport">
      <iframe key={`${src}-${attempt}`} title={expanded ? 'Expanded device location map' : 'Current device location map'}
        src={src} scrolling="no" loading="eager" referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => { window.clearTimeout(timerRef.current); setLoading(false); setSlow(false); }}
        onError={() => { setLoading(false); setSlow(true); }} />
      {loading && !offline && <div className="map-frame-loading" role="status"><BrandLoader compact label="Loading your map" /></div>}
      {(offline || slow) && <div className="map-frame-error" role="status">
        <WifiOff size={18} /><span>{offline ? 'You are offline. Map imagery is unavailable.' : 'Map taking too long? Retry or open it in a new tab.'}</span>
        <Button variant="soft" size="sm" icon={RefreshCw} onClick={() => setAttempt((value) => value + 1)}>Retry map</Button>
      </div>}
    </div>
    <div className="device-map__bar">
      <span><MapPinned size={14} /> OpenStreetMap</span>
      <span className="device-map__help">Drag to explore. Use + / - to zoom.</span>
      <a href={links.external} target="_blank" rel="noopener noreferrer">Open map <ExternalLink size={14} /></a>
    </div>
  </div>;
});
