import { useCallback, useEffect, useRef, useState } from 'react';
export function getCurrentLocation(options = {}) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('Location services are not supported by this browser.')); return; }
    navigator.geolocation.getCurrentPosition((position) => resolve({
      latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: position.coords.accuracy,
    }), (error) => {
      const messages = { 1: 'Location permission is required for attendance.', 2: 'Your current location could not be determined.', 3: 'Location request timed out. Please try again.' };
      reject(new Error(messages[error.code] || error.message || 'Unable to read your location.'));
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0, ...options });
  });
}
export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const generation = useRef(0);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; generation.current += 1; }; }, []);
  const refresh = useCallback(async () => {
    const request = ++generation.current;
    setLoading(true); setError('');
    try {
      const next = await getCurrentLocation();
      if (mounted.current && request === generation.current) setLocation(next);
      return next;
    } catch (err) {
      if (mounted.current && request === generation.current) setError(err.message || 'Location unavailable.');
      throw err;
    } finally { if (mounted.current && request === generation.current) setLoading(false); }
  }, []);
  return { location, loading, error, refresh };
}
