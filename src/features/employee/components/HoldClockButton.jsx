import { useEffect, useRef, useState } from 'react';
import { Clock3, LoaderCircle, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { attendanceApi } from '../../../api/attendanceApi';
import { HOLD_TO_CLOCK_MS } from '../../../config/apiConfig';
import { getCurrentLocation } from '../../../hooks/useGeolocation';
import { useToast } from '../../../hooks/useToast';

export function HoldClockButton({ checkedIn, onChanged, compact = false }) {
  const { showToast } = useToast();
  const [holding, setHolding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const frameRef = useRef(null);
  const startRef = useRef(0);

  function stopHold() {
    window.clearTimeout(timerRef.current);
    cancelAnimationFrame(frameRef.current);
    setHolding(false);
    setProgress(0);
  }

  async function submit() {
    stopHold();
    setBusy(true);
    try {
      const location = await getCurrentLocation();
      const response = checkedIn
        ? await attendanceApi.checkOut(location)
        : await attendanceApi.checkIn(location);
      onChanged?.(!checkedIn, response.message);
    } catch (error) {
      showToast(error.message || 'Attendance action failed.', { type: 'error', title: 'Unable to continue' });
    } finally {
      setBusy(false);
    }
  }

  function animateProgress() {
    const elapsed = performance.now() - startRef.current;
    setProgress(Math.min(1, elapsed / HOLD_TO_CLOCK_MS));
    if (elapsed < HOLD_TO_CLOCK_MS) frameRef.current = requestAnimationFrame(animateProgress);
  }

  function startHold(event) {
    if (busy) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setHolding(true);
    startRef.current = performance.now();
    frameRef.current = requestAnimationFrame(animateProgress);
    timerRef.current = window.setTimeout(submit, HOLD_TO_CLOCK_MS);
  }

  useEffect(() => () => stopHold(), []);

  return (
    <motion.button
      type="button"
      className={`hold-clock ${checkedIn ? 'is-clocked-in' : ''} ${compact ? 'hold-clock--compact' : ''}`}
      style={{ '--hold-progress': `${progress * 360}deg` }}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerCancel={stopHold}
      onPointerLeave={() => holding && stopHold()}
      disabled={busy}
      whileHover={{ scale: 1.055, y: -3 }}
      whileTap={{ scale: 0.96 }}
      aria-label={`Hold to ${checkedIn ? 'clock out' : 'clock in'}`}
    >
      <span className="hold-clock__ring" />
      <span className="hold-clock__inner">
        {busy ? <LoaderCircle className="spin" size={compact ? 21 : 30} /> : checkedIn ? <Clock3 size={compact ? 21 : 30} /> : <MapPin size={compact ? 21 : 30} />}
      </span>
      {!compact && <span className="hold-clock__label">{holding ? 'Keep holding…' : `Hold to ${checkedIn ? 'Clock Out' : 'Clock In'}`}</span>}
    </motion.button>
  );
}
