import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  { label, error, hint, icon: Icon, right, className = '', ...props },
  ref,
) {
  return (
    <label className={`field ${error ? 'field--error' : ''} ${className}`}>
      {label && <span className="field__label">{label}</span>}
      <span className="field__control">
        {Icon && <Icon className="field__icon" size={18} />}
        <input ref={ref} {...props} />
        {right && <span className="field__right">{right}</span>}
      </span>
      {error ? <span className="field__error">{error}</span> : hint ? <span className="field__hint">{hint}</span> : null}
    </label>
  );
});
