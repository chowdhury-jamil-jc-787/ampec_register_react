import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { OFFICE } from '../../../config/apiConfig';
import { locationLinks } from '../../../utils/locationView';

export function DeviceLocationMap({ location, expanded }) {
  const host = useRef(null);
  const layers = useRef(null);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const map = L.map(host.current, { scrollWheelZoom: true, attributionControl: true });
    const office = [OFFICE.latitude, OFFICE.longitude];
    map.setView(office, 18);
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    })
      .on('tileerror', () => setOffline(true))
      .on('tileload', () => setOffline(false))
      .addTo(map);
    L.circle(office, { radius: OFFICE.radius, color: '#00834f', fillOpacity: 0.14, weight: 2 }).addTo(
      map,
    );
    L.marker(office, {
      title: 'AMPEC Lidcombe',
      icon: L.divIcon({
        className: 'ws-pin',
        iconSize: [22, 22],
        iconAnchor: [11, 24],
        html: '<i></i>',
      }),
    })
      .addTo(map)
      .bindTooltip('AMPEC Lidcombe');
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(host.current);
    const state = { map, manual: false, fitting: false };
    // Preserve a manual zoom until the user chooses Recenter.
    map.on('zoomstart dragstart', () => {
      if (!state.fitting) state.manual = true;
    });
    layers.current = state;
    return () => {
      observer.disconnect();
      tiles.off();
      map.remove();
      layers.current = null;
    };
  }, []);
  useEffect(() => {
    const state = layers.current;
    const { map } = state;
    const bounds = L.latLng(OFFICE.latitude, OFFICE.longitude).toBounds(OFFICE.radius * 2);
    if (location) {
      const here = [location.latitude, location.longitude];
      if (!state.marker)
        state.marker = L.circleMarker(here, {
          color: 'white',
          fillColor: '#176aff',
          fillOpacity: 1,
          radius: 8,
          weight: 3,
        })
          .addTo(map)
          .bindTooltip('Your current location');
      state.marker.setLatLng(here);
      bounds.extend(here);
    }
    if (!state.manual && (!state.started || !map.getBounds().contains(bounds))) {
      state.fitting = true;
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 19, animate: false });
      state.fitting = false;
    }
    state.started = true;
  }, [location]);
  return (
    <div className={'ws-map ' + (expanded ? 'expanded' : '')}>
      <div
        className="ws-map-canvas"
        ref={host}
        role="region"
        aria-label="Office boundary and device location"
      />
      <div className="ws-actions">
        <span className="ws-blue">● Your location</span>
        <span>📍 AMPEC Lidcombe</span>
        <span className="ws-green">◯ {OFFICE.radius} m boundary</span>
        <a href={locationLinks(location || OFFICE).external} target="_blank" rel="noreferrer">
          Open map ↗
        </a>
      </div>
      {offline && <small>Street tiles unavailable. Location markers still use GPS coordinates.</small>}
    </div>
  );
}
