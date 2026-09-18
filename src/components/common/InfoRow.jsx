export function InfoRow({ label, value, icon: Icon }) {
  return (
    <div className="info-row">
      {Icon && <span className="info-row__icon"><Icon size={17} /></span>}
      <span>{label}</span>
      <strong>{value ?? '—'}</strong>
    </div>
  );
}
