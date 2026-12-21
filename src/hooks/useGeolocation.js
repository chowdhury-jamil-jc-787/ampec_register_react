import { useCallback, useEffect, useRef, useState } from 'react';
import { currentFix } from '../utils/locationView';

const precise = { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 };
function unavailable(e) {
  return Error(e?.code === 3 ? 'Location timed out. Try again.' : 'Please enable location.');
}
export function getCurrentLocation(options = {}) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(unavailable());
    navigator.geolocation.getCurrentPosition(
      (position) => {
        try {
          const fix = currentFix(position);
          window.dispatchEvent(new CustomEvent('ampec:fix', { detail: fix }));
          resolve(fix);
        } catch (e) {
          reject(e);
        }
      },
      (e) => reject(unavailable(e)),
      { ...options, ...precise },
    );
  });
}

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const generation = useRef(0);
  useEffect(() => {
    function update({ detail }) {
      setLocation((prev) => (prev?.captured_at > detail.captured_at ? prev : detail));
      setError('');
    }
    window.addEventListener('ampec:fix', update);
    const gps = navigator.geolocation;
    const watch = gps?.watchPosition?.(
      (pos) => {
        try {
          update({ detail: currentFix(pos) });
        } catch (e) {
          setError(e.message);
        }
      },
      (e) => setError(unavailable(e).message),
      precise,
    );
    return () => {
      generation.current++;
      if (watch != null) gps.clearWatch(watch);
      window.removeEventListener('ampec:fix', update);
    };
  }, []);
  const refresh = useCallback(async () => {
    const n = ++generation.current;
    setLoading(true);
    try {
      return await getCurrentLocation();
    } catch (e) {
      if (n === generation.current) setError(e.message);
      throw e;
    } finally {
      if (n === generation.current) setLoading(false);
    }
  }, []);
  return { location, loading, error, refresh };
}
