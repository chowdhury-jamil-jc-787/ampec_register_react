import loadingIcon from '../../assets/images/loading_icon.svg';

/** Uses the original circular puzzle artwork supplied with AMPEC Register. */
export function LoadingMark({ size = 28, className = '' }) {
  return <span className={`innovation-mark ${className}`} style={{ '--mark-size': `${size}px` }} aria-hidden="true">
    <img src={loadingIcon} alt="" width={size} height={size} draggable="false" />
  </span>;
}

export function BrandLoader({ label = 'Preparing your workspace', compact = false }) {
  return (
    <div className={`innovation-loader ${compact ? 'innovation-loader--compact' : ''}`}
      role="status" aria-live="polite" aria-busy="true">
      <div className="innovation-loader__brand" aria-hidden="true">
        <span className="innovation-loader__text">Keep on <span>innovating</span></span>
        <LoadingMark size={compact ? 28 : 84} />
      </div>
      <span className="innovation-loader__label">{label}</span>
    </div>
  );
}
