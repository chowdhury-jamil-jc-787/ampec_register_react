import { LocateFixed, MapPin, Radar } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '../../../components/common/Button';
import { formatCoordinate } from '../../../utils/formatters';
import { DeviceLocationMap } from './DeviceLocationMap';

export function LocationPanel({ location, loading, error, onRefresh }) {
  return (
    <div className="location-panel">
      {location ? <DeviceLocationMap location={location} /> : <div className="location-panel__visual" aria-hidden="true">
        <motion.span className="radar-ring radar-ring--1" animate={{ scale: [0.7, 1.2], opacity: [0.65, 0] }} transition={{ duration: 2.3, repeat: Infinity }} />
        <motion.span className="radar-ring radar-ring--2" animate={{ scale: [0.6, 1.28], opacity: [0.45, 0] }} transition={{ duration: 2.3, repeat: Infinity, delay: 0.75 }} />
        <span className="radar-centre"><MapPin size={24} /></span>
      </div>}
      <div className="location-panel__copy">
        <span className="eyebrow"><Radar size={14} /> Device location</span>
        <h3>{location ? 'Location ready' : error ? 'Location required' : 'Checking your location'}</h3>
        {location ? (
          <>
            <p>{formatCoordinate(location.latitude)}, {formatCoordinate(location.longitude)}</p>
            <small>Accuracy ± {Math.round(location.accuracy || 0)} m</small>
          </>
        ) : <p>{error || 'High-accuracy GPS is used for clock in/out geofence validation.'}</p>}
      </div>
      <Button variant="soft" size="sm" icon={LocateFixed} loading={loading} onClick={onRefresh}>Refresh</Button>
    </div>
  );
}
