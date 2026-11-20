import { useState } from 'react';
import { AlertTriangle, Crosshair, LocateFixed, MapPin, Maximize2, Radar } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { IconButton } from '../../../components/common/IconButton';
import { Modal } from '../../../components/common/Modal';
import { BrandLoader } from '../../../components/common/BrandLoader';
import { accuracyLabel, isApproximateLocation, isValidLocation } from '../../../utils/locationView';
import { formatCoordinate } from '../../../utils/formatters';
import { DeviceLocationMap } from './DeviceLocationMap';

export function LocationPanel({ location, loading, error, onRefresh }) {
  const [expanded, setExpanded] = useState(false);
  const [mapKey, setMapKey] = useState(0);
  const valid = isValidLocation(location);
  const approximate = isApproximateLocation(location);
  return <section className="location-panel location-panel--workspace" aria-labelledby="location-panel-title">
    <div className="location-panel__header">
      <div className="location-panel__heading"><span className="location-panel__icon"><MapPin size={19} /></span>
        <div><h2 id="location-panel-title">Your location</h2><p>{loading ? 'Updating your device reading' : 'Explore the area around your device'}</p></div>
      </div>
      <div className="location-panel__tools">
        <IconButton label="Recenter map" disabled={!valid} onClick={() => setMapKey((value) => value + 1)}><Crosshair size={18} /></IconButton>
        <IconButton label="Expand map" disabled={!valid} onClick={() => setExpanded(true)} aria-haspopup="dialog"><Maximize2 size={18} /></IconButton>
        <Button variant="soft" size="sm" icon={LocateFixed} loading={loading} onClick={onRefresh}>Refresh GPS</Button>
      </div>
    </div>
    {valid ? <DeviceLocationMap key={mapKey} location={location} /> : <div className="location-panel__empty">
      {loading ? <BrandLoader compact label="Waiting for device location" /> : <>
        <span className="location-panel__empty-icon"><MapPin size={30} /></span><h3>{error ? 'Location access needed' : 'Find your location'}</h3>
        <p>{error || 'Allow location access to display your device on the map.'}</p>
        <Button variant="soft" icon={LocateFixed} onClick={onRefresh}>Try location again</Button>
      </>}
    </div>}
    <div className="location-panel__metadata">
      <div className="location-reading"><span className={`location-dot ${approximate || error ? 'location-dot--warning' : ''}`} aria-hidden="true" />
        <div><span>{error && valid ? 'Previous GPS reading' : loading ? 'Requesting GPS' : valid ? approximate ? 'Approximate reading' : 'GPS reading available' : 'No location yet'}</span>
          <strong>{valid ? `${formatCoordinate(location.latitude)}, ${formatCoordinate(location.longitude)}` : 'Waiting for your device'}</strong></div>
      </div>
      <div className="location-accuracy"><Radar size={17} /><div><span>Reported accuracy</span><strong>{valid ? accuracyLabel(location.accuracy) : 'Not available'}</strong></div></div>
    </div>
    {valid && (error || approximate) && <div className="location-panel__notice" role="status"><AlertTriangle size={16} />
      <span>{error ? `${error} The map is showing the last available reading.` : 'This reading is approximate. Refresh GPS for a more precise position. Attendance acceptance is checked by the backend.'}</span>
    </div>}
    <Modal open={expanded} onClose={() => setExpanded(false)} title="Your device location" subtitle="Drag to explore or use the map zoom controls." size="map">
      {valid && <DeviceLocationMap location={location} expanded />}
    </Modal>
  </section>;
}
