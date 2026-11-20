import { useReducedMotionPreference as useReducedMotion } from '../../hooks/useMotionPreferences';
import { useEffect, useRef, useState } from 'react';


export function CountUpNumber({ value, duration = 620 }) {
  const reduceMotion = useReducedMotion();
  const target = Number(value);
  const [display, setDisplay] = useState(Number.isFinite(target) ? target : value);
  const previous = useRef(Number.isFinite(target) ? target : 0);

  useEffect(() => {
    if (!Number.isFinite(target)) {
      setDisplay(value);
      return undefined;
    }

    if (reduceMotion) {
      previous.current = target;
      setDisplay(target);
      return undefined;
    }

    const startValue = Number(previous.current) || 0;
    const start = performance.now();
    let frame;

    const tick = (time) => {
      const progress = Math.min(1, (time - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startValue + (target - startValue) * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        previous.current = target;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, value, reduceMotion]);

  return <>{display}</>;
}
