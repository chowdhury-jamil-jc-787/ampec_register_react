import { forwardRef, useId } from 'react';

export const TextArea = forwardRef(function TextArea({ label, error, hint, className = '', id, ...props }, ref) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const messageId = `${inputId}-message`;
  return <div className={`field ${error ? 'field--error' : ''} ${className}`}>
    {label && <label className="field__label" htmlFor={inputId}>{label}</label>}
    <span className="field__control field__control--textarea">
      <textarea {...props} ref={ref} id={inputId} aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={error || hint ? messageId : props['aria-describedby']} />
    </span>
    {error ? <span className="field__error" id={messageId}>{error}</span>
      : hint ? <span className="field__hint" id={messageId}>{hint}</span> : null}
  </div>;
});
