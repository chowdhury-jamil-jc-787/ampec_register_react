export function TextArea({ label, error, hint, className = '', ...props }) {
  return (
    <label className={`field ${error ? 'field--error' : ''} ${className}`}>
      {label && <span className="field__label">{label}</span>}
      <span className="field__control field__control--textarea"><textarea {...props} /></span>
      {error ? <span className="field__error">{error}</span> : hint ? <span className="field__hint">{hint}</span> : null}
    </label>
  );
}
