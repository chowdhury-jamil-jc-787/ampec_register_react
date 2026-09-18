import { useEffect, useMemo, useState } from 'react';
import { AUSTRALIAN_LOCALE, SYDNEY_TIME_ZONE } from '../config/apiConfig';

export function useSydneyClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return useMemo(() => {
    const time = new Intl.DateTimeFormat(AUSTRALIAN_LOCALE, {
      timeZone: SYDNEY_TIME_ZONE,
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(now);
    const date = new Intl.DateTimeFormat(AUSTRALIAN_LOCALE, {
      timeZone: SYDNEY_TIME_ZONE,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now);
    return { now, time, date };
  }, [now]);
}
