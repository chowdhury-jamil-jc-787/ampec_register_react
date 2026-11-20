import { forwardRef, useId } from 'react';

export const Input = forwardRef(function Input(
  { label, error, hint, icon: Icon, right, className = '', id, ...props }, ref,
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const messageId = `${inputId}-message`;
  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`}>
      {label && <label className="field__label" htmlFor={inputId}>{label}</label>}
      <span className="field__control">
        {Icon && <Icon className="field__icon" size={18} aria-hidden="true" />}
        <input ref={ref} id={inputId} {...props} aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={error || hint ? messageId : props['aria-describedby']} />
        {right && <span className="field__right">{right}</span>}
      </span>
      {error ? <span className="field__error" id={messageId}>{error}</span>
        : hint ? <span className="field__hint" id={messageId}>{hint}</span> : null}
    </div>
  );
});
