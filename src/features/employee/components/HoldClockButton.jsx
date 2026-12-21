import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { LogIn, LogOut } from 'lucide-react';
import { LoadingMark } from '../../../components/common/BrandLoader';
import { attendanceApi } from '../../../api/attendanceApi';
import { OFFICE, HOLD_TO_CLOCK_MS } from '../../../config/apiConfig';
import { getCurrentLocation } from '../../../hooks/useGeolocation';
import { useToast } from '../../../hooks/useToast';
import { attendanceActionLock } from '../../../utils/attendanceActionLock';
import { createHoldController } from '../../../utils/holdController';


function getAttendanceError(error) {
  const messages = {
    outside_geofence:'You must be within '+(error.details?.allowed_radius_meters || OFFICE.radius)+'m of the office.',
    gps_accuracy_too_low:'Location accuracy must be within '+(error.details?.max_accuracy_meters || OFFICE.accuracy)+'m.',
    invalid_location:'Please enable location.',
    stale_location:'Refresh your location.',
    no_scheduled_shift:'No shift scheduled today.',
    too_early_to_clock_in:"Your shift hasn't started yet."
  };
  return {title:'Attendance',message:messages[error.code] || error.message};
}

export function HoldClockButton({
  checkedIn,
  onChanged,
  compact = false,
  disabled = false,
}) {
  const { showToast } = useToast();
  const [holding, setHolding] = useState(false);
  const [busy, setBusy] = useState(false);

  const busyRef = useRef(false);
  const sharedBusy = useSyncExternalStore(
    attendanceActionLock.subscribe,
    attendanceActionLock.getSnapshot,
    attendanceActionLock.getSnapshot
  );

  const displayBusy = busy || sharedBusy;
  const mounted = useRef(true);
  const actionRef = useRef(null);
  const controller = useRef(null);
  const hintId = useId();

  if (!controller.current) {
    controller.current = createHoldController({
      duration: HOLD_TO_CLOCK_MS,
      onComplete: () => actionRef.current?.(),
    });
  }

  const cancel = useCallback(() => {
    controller.current.cancel();
    if (mounted.current) setHolding(false);
  }, []);

  actionRef.current = async () => {
    if (
      busyRef.current ||
      disabled ||
      !attendanceActionLock.acquire()
    ) {
      cancel();
      return;
    }

    busyRef.current = true;
    setHolding(false);
    setBusy(true);

    try {
      // Always obtain a fresh, high-accuracy GPS reading.
      // Never reuse a previous map location for attendance.
      const location = await getCurrentLocation({
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000,
      });

      if (!mounted.current) return;

      if (
        !location ||
        !Number.isFinite(location.latitude) ||
        !Number.isFinite(location.longitude) ||
        Math.abs(location.latitude) > 90 ||
        Math.abs(location.longitude) > 180
      ) {
        throw Object.assign(
          new Error('A valid GPS reading is required.'),
          { code: 'invalid_location' }
        );
      }

      // The backend is the authoritative geofence validator.
      // Office coordinates, radius and accuracy thresholds
      // remain controlled by the backend environment.
      const response = checkedIn
        ? await attendanceApi.checkOut(location)
        : await attendanceApi.checkIn(location);

      if (mounted.current) {
        onChanged?.(!checkedIn, response.message);
      }
    } catch (error) {
      if (mounted.current) {
        const feedback = getAttendanceError(error);

        showToast(feedback.message, {
          type: 'error',
          title: feedback.title,
        });
      }
    } finally {
      busyRef.current = false;
      attendanceActionLock.release();

      if (mounted.current) {
        setBusy(false);
      }
    }
  };

  useEffect(() => {
    mounted.current = true;

    const pause = () => {
      if (document.hidden) cancel();
    };

    window.addEventListener('blur', cancel);
    document.addEventListener('visibilitychange', pause);

    return () => {
      mounted.current = false;
      controller.current.cancel();

      window.removeEventListener('blur', cancel);
      document.removeEventListener('visibilitychange', pause);
    };
  }, [cancel]);

  useEffect(() => {
    cancel();
  }, [checkedIn, disabled, sharedBusy, cancel]);

  function start(event) {
    if (
      disabled ||
      sharedBusy ||
      busyRef.current ||
      (event.button != null && event.button !== 0)
    ) {
      return;
    }

    if (controller.current.start()) {
      if (typeof event.pointerId === 'number') {
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }

      setHolding(true);
    }
  }

  const title = checkedIn ? 'Clock out' : 'Clock in';
  const Icon = checkedIn ? LogOut : LogIn;

  return (
    <div className={`clock-control ${compact ? 'clock-control--compact' : ''}`}>
      <button
        type="button"
        className={`hold-action ${checkedIn ? 'is-clocked-in' : ''} ${holding ? 'is-holding' : ''}`}
        style={{ '--hold-duration': `${HOLD_TO_CLOCK_MS}ms` }}
        disabled={disabled || displayBusy}
        aria-busy={displayBusy}
        aria-label={`Hold to ${title.toLowerCase()}`}
        aria-describedby={hintId}
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onPointerMove={(event) => {
          if (!controller.current.holding) return;

          const box = event.currentTarget.getBoundingClientRect();

          if (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
          ) {
            cancel();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            if (!event.repeat) start(event);
          }

          if (event.key === 'Escape') cancel();
        }}
        onKeyUp={(event) => {
          if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            cancel();
          }
        }}
        onBlur={cancel}
      >
        <span
          className="hold-action__progress"
          aria-hidden="true"
        />

        <span
          className="hold-action__icon"
          aria-hidden="true"
        >
          {displayBusy
            ? <LoadingMark size={20} />
            : <Icon size={20} />}
        </span>

        {!compact && (
          <span className="hold-action__text">
            {displayBusy
              ? 'Confirming...'
              : holding
                ? 'Keep holding...'
                : `Hold to ${title.toLowerCase()}`}
          </span>
        )}
      </button>

      <span
        id={hintId}
        className={compact ? 'sr-only' : 'clock-control__hint'}
        aria-live="polite"
      >
        {displayBusy
          ? 'Verifying your GPS location and saving attendance.'
          : `Hold for ${HOLD_TO_CLOCK_MS / 1000} seconds. Release to cancel.`}
      </span>
    </div>
  );
}