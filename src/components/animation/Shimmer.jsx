export function Shimmer({ height = 90, className = '' }) {
  return <div className={`shimmer ${className}`} style={{ height }} aria-hidden="true" />;
}
