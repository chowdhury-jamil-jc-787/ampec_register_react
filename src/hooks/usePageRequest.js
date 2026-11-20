import { useEffect, useRef } from 'react';
import { createPageRequestGate } from '../utils/pagedRecords';

export function usePageRequest() {
  const ref = useRef(null);
  if (!ref.current) ref.current = createPageRequestGate();
  useEffect(() => () => ref.current.invalidate(), []);
  return ref.current;
}
