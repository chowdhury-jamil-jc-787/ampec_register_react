import { useContext } from 'react';
import { MotionPreferencesContext } from '../context/MotionPreferencesContext';

export function useMotionPreferences() {
  const value = useContext(MotionPreferencesContext);
  if (!value) throw new Error('useMotionPreferences requires MotionPreferencesProvider.');
  return value;
}

export function useReducedMotionPreference() {
  return useMotionPreferences().reducedMotion;
}
