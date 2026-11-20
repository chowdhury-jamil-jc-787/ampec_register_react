export function AnimatedBackground({ subtle = false }) {
  return <div className={`animated-bg silver-background ${subtle ? 'animated-bg--subtle' : ''}`} aria-hidden="true">
    <div className="silver-background__image" />
    <div className="silver-background__veil" />
    <div className="workspace-ambient" />
  </div>;
}
