import { createContext, useCallback, useEffect, useMemo } from 'react';
import { MotionConfig, useReducedMotion } from 'motion/react';
import { useAppearance } from './AppearanceContext';

export const MotionPreferencesContext = createContext(null);

export function MotionPreferencesProvider({ children }) {
  const systemReducedMotion = useReducedMotion();
  const { preferences, updatePreference } = useAppearance();
  const motionEnabled = preferences.motion !== 'off';
  const reducedMotion = Boolean(systemReducedMotion) || !motionEnabled;
  const setMotionEnabled = useCallback((next) => {
    const enabled = typeof next === 'function' ? next(motionEnabled) : next;
    updatePreference('motion', enabled ? 'subtle' : 'off');
  }, [motionEnabled, updatePreference]);
  const toggleMotion = useCallback(() => setMotionEnabled(!motionEnabled), [motionEnabled, setMotionEnabled]);

  useEffect(() => {
    document.documentElement.classList.toggle('motion-off', reducedMotion);
    try { window.localStorage.setItem('ampec-register-motion', motionEnabled ? 'on' : 'off'); } catch { /* Optional storage. */ }
  }, [motionEnabled, reducedMotion]);
  useEffect(() => {
    const visibility = () => { document.documentElement.dataset.motionPaused = String(document.hidden); };
    visibility();
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, []);
  const value = useMemo(() => ({
    motionEnabled, setMotionEnabled, toggleMotion, reducedMotion,
    systemReducedMotion: Boolean(systemReducedMotion), motionLevel: preferences.motion,
  }), [motionEnabled, setMotionEnabled, toggleMotion, reducedMotion, systemReducedMotion, preferences.motion]);
  return <MotionPreferencesContext.Provider value={value}>
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'} transition={{ duration: 0.2 }}>
      {children}
    </MotionConfig>
  </MotionPreferencesContext.Provider>;
}
