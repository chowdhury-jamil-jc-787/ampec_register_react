export function Select({ label, options = [], error, className = '', ...props }) {
  return (
    <label className={`field ${error ? 'field--error' : ''} ${className}`}>
      {label && <span className="field__label">{label}</span>}
      <span className="field__control field__control--select">
        <select {...props}>
          {options.map((option) => (
            <option key={String(option.value)} value={option.value}>{option.label}</option>
          ))}
        </select>
      </span>
      {error && <span className="field__error">{error}</span>}
    </label>
  );
}
