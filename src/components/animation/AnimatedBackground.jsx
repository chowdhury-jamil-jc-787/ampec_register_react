export function AnimatedBackground({ subtle = false }) {
  return (
    <div className={`animated-bg ${subtle ? 'animated-bg--subtle' : ''}`} aria-hidden="true">
      <div className="animated-bg__image" />
      <div className="animated-bg__wash" />
      <span className="animated-bg__accent animated-bg__accent--one" />
      <span className="animated-bg__accent animated-bg__accent--two" />
    </div>
  );
}
