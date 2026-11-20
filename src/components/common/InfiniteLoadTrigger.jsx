import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, RefreshCw } from 'lucide-react';
import { BrandLoader } from './BrandLoader';
import { Button } from './Button';

export function InfiniteLoadTrigger({
  hasMore,
  loading,
  error = '',
  onLoadMore,
  endLabel = 'You have reached the end.',
  loadingLabel = 'Loading more...',
  rootMargin = '280px 0px',
}) {
  const ref = useRef(null);
  const requestInFlight = useRef(false);
  const latest = useRef({ hasMore, loading, onLoadMore });
  latest.current = { hasMore, loading, onLoadMore };
  const mounted = useRef(false);
  const [localError, setLocalError] = useState('');
  const message = error || localError;

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const requestMore = useCallback(async () => {
    const current = latest.current;
    if (requestInFlight.current || current.loading || !current.hasMore || !current.onLoadMore) return;
    requestInFlight.current = true;
    setLocalError('');
    try { await current.onLoadMore(); }
    catch (reason) {
      if (mounted.current) setLocalError(reason?.message || 'Unable to load more records. Please retry.');
    } finally { requestInFlight.current = false; }
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element || !hasMore || loading || message || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) requestMore();
    }, { rootMargin, threshold: 0.01 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasMore, loading, message, requestMore, onLoadMore, rootMargin]);

  if (!hasMore && !loading) {
    return <div className="infinite-load infinite-load--end"><span>{endLabel}</span></div>;
  }

  return (
    <div className={`infinite-load ${message ? 'infinite-load--error' : ''}`} ref={ref} aria-live="polite">
      {loading ? <BrandLoader compact label={loadingLabel} /> : message ? (
        <>
          <span role="alert">{message}</span>
          <Button variant="soft" size="sm" icon={RefreshCw} onClick={requestMore}>Retry loading</Button>
        </>
      ) : (
        <Button variant="ghost" size="sm" icon={ArrowDown} onClick={requestMore}>Load more records</Button>
      )}
    </div>
  );
}
