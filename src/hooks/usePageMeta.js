import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageMeta } from '../config/pageMeta';

export function usePageMeta() {
  const location = useLocation();

  const meta = useMemo(
    () => getPageMeta(location.pathname),
    [location.pathname],
  );

  useEffect(() => {
    document.title = `${meta.title} | AMPEC Register`;
  }, [meta.title]);

  return meta;
}
