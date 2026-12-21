import { useState } from 'react';
import { AlertTriangle, Crosshair, LocateFixed, MapPin, Maximize2, Radar } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { IconButton } from '../../../components/common/IconButton';
import { Modal } from '../../../components/common/Modal';

import { OFFICE } from '../../../config/apiConfig';
import { accuracyLabel, distanceMetres, isValidLocation } from '../../../utils/locationView';
import { formatCoordinate } from '../../../utils/formatters';
import { DeviceLocationMap } from './DeviceLocationMap';

export function LocationPanel({ location, loading, error, onRefresh }) {
  const [expanded, setExpanded] = useState(false);
  const [mapKey, setMapKey] = useState(0);
  const valid = isValidLocation(location);
  const approximate = valid && location.accuracy > OFFICE.accuracy;
  const distance = distanceMetres(location, OFFICE);
  return (
    <section className="location-panel location-panel--workspace" aria-labelledby="location-panel-title">
      <div className="location-panel__header">
        <div className="location-panel__heading">
          <span className="location-panel__icon">
            <MapPin size={19} />
          </span>
          <div>
            <h2 id="location-panel-title">Attendance map</h2>
            <p>{loading ? 'Updating your device reading' : 'AMPEC Lidcombe'}</p>
          </div>
        </div>
        <div className="location-panel__tools">
          <IconButton label="Recenter map" onClick={() => setMapKey((value) => value + 1)}>
            <Crosshair size={18} />
          </IconButton>
          <IconButton label="Expand map" onClick={() => setExpanded(true)} aria-haspopup="dialog">
            <Maximize2 size={18} />
          </IconButton>
          <Button variant="soft" size="sm" icon={LocateFixed} loading={loading} onClick={onRefresh}>
            Refresh GPS
          </Button>
        </div>
      </div>
      <DeviceLocationMap key={mapKey} location={valid ? location : null} />
      {!valid && error && <p role="alert">{error}</p>}
      {valid && (
        <strong className={error ? 'ws-warning' : distance <= OFFICE.radius ? 'ws-green' : 'ws-warning'}>
          {distance.toFixed(1)} m from office ·{' '}
          {error ? 'Previous reading' : distance <= OFFICE.radius ? 'Inside radius' : 'Outside radius'}
        </strong>
      )}
      <div className="location-panel__metadata">
        <div className="location-reading">
          <span
            className={`location-dot ${approximate || error ? 'location-dot--warning' : ''}`}
            aria-hidden="true"
          />
          <div>
            <span>
              {error && valid
                ? 'Previous GPS reading'
                : loading
                  ? 'Requesting GPS'
                  : valid
                    ? approximate
                      ? 'Approximate reading'
                      : 'GPS reading available'
                    : 'No location yet'}
            </span>
            <strong>
              {valid
                ? `${formatCoordinate(location.latitude)}, ${formatCoordinate(location.longitude)}`
                : 'Waiting for your device'}
            </strong>
          </div>
        </div>
        <div className="location-accuracy">
          <Radar size={17} />
          <div>
            <span>Reported accuracy</span>
            <strong>{valid ? accuracyLabel(location.accuracy) : 'Not available'}</strong>
          </div>
        </div>
      </div>
      {valid && (error || approximate) && (
        <div className="location-panel__notice" role="status">
          <AlertTriangle size={16} />
          <span>
            {error
              ? `${error} The map is showing the last available reading.`
              : 'Location accuracy must be within ' + OFFICE.accuracy + 'm.'}
          </span>
        </div>
      )}
      <Modal
        open={expanded}
        onClose={() => setExpanded(false)}
        title="Your device location"
        subtitle="Drag to explore or use the map zoom controls."
        size="map"
      >
        <DeviceLocationMap location={valid ? location : null} expanded />
      </Modal>
    </section>
  );
}
