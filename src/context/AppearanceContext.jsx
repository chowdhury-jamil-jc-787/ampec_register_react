import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { APPEARANCE_STORAGE_KEY, DEFAULT_APPEARANCE, normaliseAppearance, readAppearance, activeAppearancePreset } from '../utils/appearancePreferences';

const AppearanceContext = createContext(null);
function readBrowserAppearance() {
  try { return readAppearance(window.localStorage); }
  catch { return { ...DEFAULT_APPEARANCE }; }
}

export function AppearanceProvider({ children }) {
  const [preferences, setPreferences] = useState(readBrowserAppearance);
  const updatePreference = useCallback((key, value) => {
    setPreferences((current) => normaliseAppearance({ ...current, [key]: value }));
  }, []);
  const updatePreferences = useCallback((patch) => {
    setPreferences((current) => normaliseAppearance({ ...current, ...patch }));
  }, []);
  const resetPreferences = useCallback(() => setPreferences((current) => ({ ...DEFAULT_APPEARANCE, notifications: current.notifications })), []);

  useEffect(() => {
    const html = document.documentElement;
    for (const key of ['accent', 'surface', 'density', 'corners', 'textSize', 'background', 'mapSize']) {
      html.dataset[key] = preferences[key];
    }
    html.dataset.designPreset = activeAppearancePreset(preferences);
    html.dataset.motionLevel = preferences.motion;
    html.dataset.pointerLight = String(preferences.pointerLight);
    html.dataset.ambientGlow = String(preferences.ambientGlow);
    try { window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(preferences)); }
    catch { /* Preferences still work when browser storage is unavailable. */ }
  }, [preferences]);

  useEffect(() => {
    function sync(event) {
      if (event.key === APPEARANCE_STORAGE_KEY || event.key === null) {
        setPreferences(readBrowserAppearance());
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const value = useMemo(() => ({ preferences, updatePreference, updatePreferences, resetPreferences }), [preferences, updatePreference, updatePreferences, resetPreferences]);
  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance() {
  const value = useContext(AppearanceContext);
  if (!value) throw new Error('useAppearance requires AppearanceProvider.');
  return value;
}
