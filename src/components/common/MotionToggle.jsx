import { Pause, Play } from 'lucide-react';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';

export function MotionToggle() {
  const { motionEnabled, toggleMotion, systemReducedMotion } = useMotionPreferences();
  const title = systemReducedMotion
    ? 'Reduced motion is enabled in your device settings'
    : motionEnabled ? 'Pause visual effects' : 'Enable visual effects';
  return (
    <button type="button" className="theme-toggle motion-toggle" onClick={toggleMotion}
      aria-label={title} title={title} aria-pressed={motionEnabled && !systemReducedMotion}
      disabled={systemReducedMotion}>
      {motionEnabled && !systemReducedMotion ? <Pause size={16} /> : <Play size={16} />}
    </button>
  );
}
