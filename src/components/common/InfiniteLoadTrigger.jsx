import { useEffect, useRef } from 'react';
import { LoaderCircle } from 'lucide-react';

export function InfiniteLoadTrigger({
  hasMore,
  loading,
  onLoadMore,
  endLabel = 'You have reached the end.',
  loadingLabel = 'Loading more…',
  rootMargin = '280px 0px',
}) {
  const ref = useRef(null);
  const requestInFlight = useRef(false);

  useEffect(() => {
    if (!loading) requestInFlight.current = false;
  }, [loading]);

  useEffect(() => {
    const element = ref.current;
    if (!element || !hasMore || loading || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || requestInFlight.current) return;
        requestInFlight.current = true;
        Promise.resolve(onLoadMore?.()).finally(() => {
          requestInFlight.current = false;
        });
      },
      { rootMargin, threshold: 0.01 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [hasMore, loading, onLoadMore, rootMargin]);

  if (!hasMore && !loading) {
    return <div className="infinite-load infinite-load--end"><span>{endLabel}</span></div>;
  }

  return (
    <div className="infinite-load" ref={ref} aria-live="polite">
      {loading ? <><LoaderCircle className="spin" size={16} /><span>{loadingLabel}</span></> : <span>Scroll to load more</span>}
    </div>
  );
}
