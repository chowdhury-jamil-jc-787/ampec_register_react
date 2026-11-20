import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { floatingPosition, browserViewport } from '../../utils/floatingPosition';

/** Select-only combobox: native value/event contract with a viewport-aware listbox. */
export function Select({ label, options = [], error, hint, className = '', value, defaultValue,
  onChange, onBlur, onFocus, disabled = false, required = false, placeholder = 'Select an option',
  name, id, ...props }) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const listId = `${inputId}-options`;
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value ?? '');
  const selectedValue = value !== undefined ? value : internal;
  const selected = options.findIndex((option) => String(option.value) === String(selectedValue));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(0, selected));
  const [position, setPosition] = useState(null);
  const trigger = useRef(null);
  const list = useRef(null);
  const typeahead = useRef({ text: '', at: 0 });
  function close() { setOpen(false); setPosition(null); }
  function openList() {
    if (disabled || !options.length) return;
    const firstEnabled = options.findIndex((o) => !o.disabled);
    setActive(selected >= 0 ? selected : Math.max(0, firstEnabled)); setOpen(true);
  }
  function choose(index) {
    const option = options[index];
    if (!option || option.disabled) return;
    setInternal(option.value);
    const target = { name: name || '', value: String(option.value) };
    onChange?.({ target, currentTarget: target, type: 'change' });
    close(); trigger.current?.focus({ preventScroll: true });
  }
  function move(direction) {
    if (!options.length) return;
    let index = active;
    for (let count = 0; count < options.length; count += 1) {
      index = (index + direction + options.length) % options.length;
      if (!options[index].disabled) { setActive(index); return; }
    }
  }
  function keyDown(event) {
    if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(event.key)) event.preventDefault();
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!open) openList(); else move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (!open) openList(); else choose(active);
    } else if (event.key === 'Home') { if (!open) openList(); setActive(Math.max(0, options.findIndex((o) => !o.disabled))); }
    else if (event.key === 'End') { if (!open) openList(); for (let i = options.length - 1; i >= 0; i -= 1) if (!options[i].disabled) { setActive(i); break; } }
    else if (event.key === 'Tab') close();
    else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      const text = (now - typeahead.current.at > 700 ? '' : typeahead.current.text) + event.key.toLocaleLowerCase();
      typeahead.current = { text, at: now };
      const found = options.findIndex((o) => !o.disabled && String(o.label).toLocaleLowerCase().startsWith(text));
      if (found >= 0) { if (!open) openList(); setActive(found); }
    }
  }
  useLayoutEffect(() => {
    if (!open || !list.current || !trigger.current) return;
    const anchor = trigger.current.getBoundingClientRect();
    const viewport = browserViewport();
    const width = Math.min(anchor.width, viewport.width - 20);
    list.current.style.width = `${width}px`;
    const height = Math.min(list.current.scrollHeight, Math.max(80, Math.min(304, viewport.height - 24)));
    setPosition({ ...floatingPosition(anchor, { width, height }, viewport, { placement: 'bottom', gap: 7, align: 'start' }), width, maxHeight: height });
  }, [open, options.length]);
  useEffect(() => {
    if (open) list.current?.querySelector(`[data-option-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);
  useEffect(() => {
    if (!open) return undefined;
    const outside = (event) => { if (!trigger.current?.contains(event.target) && !list.current?.contains(event.target)) close(); };
    const escape = (event) => { if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); close(); trigger.current?.focus({ preventScroll: true }); } };
    const scroll = (event) => { if (!list.current?.contains(event.target)) close(); };
    document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', escape, true);
    window.addEventListener('resize', close); window.addEventListener('scroll', scroll, { capture: true, passive: true });
    return () => { document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', escape, true);
      window.removeEventListener('resize', close); window.removeEventListener('scroll', scroll, true); };
  }, [open]);
  useEffect(() => { if (disabled) close(); }, [disabled]);
  return <div className={`field field--select ${error ? 'field--error' : ''} ${className}`}>
    {label && <label id={`${inputId}-label`} className="field__label" htmlFor={inputId}>{label}</label>}
    <span className="field__control field__control--select" data-open={open}>
      <button {...props} ref={trigger} id={inputId} type="button" className="select-trigger" role="combobox"
        aria-label={label ? undefined : props['aria-label'] || placeholder} aria-labelledby={label ? `${inputId}-label` : undefined}
        aria-haspopup="listbox" aria-controls={listId} aria-expanded={open}
        aria-activedescendant={open && options[active] ? `${listId}-${active}` : undefined}
        aria-required={required || undefined} aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${inputId}-message` : props['aria-describedby']}
        disabled={disabled} onClick={() => open ? close() : openList()} onKeyDown={keyDown}
        onFocus={onFocus} onBlur={onBlur}>
        <span className={selected < 0 ? 'select-trigger__placeholder' : ''}>{selected >= 0 ? options[selected].label : placeholder}</span>
        <ChevronDown size={17} aria-hidden="true" />
      </button>
    </span>
    {name && <input type="hidden" name={name} value={selectedValue ?? ''} disabled={disabled} />}
    {(error || hint) && <span id={`${inputId}-message`} className={error ? 'field__error' : 'field__hint'}>{error || hint}</span>}
    {open && createPortal(<div ref={list} id={listId} className="select-options" role="listbox" aria-label={label || placeholder}
      style={{ left: position?.left ?? 0, top: position?.top ?? 0, width: position?.width,
        maxHeight: position?.maxHeight, visibility: position ? 'visible' : 'hidden' }}>
      {options.map((option, index) => <div key={`${option.value}-${index}`} id={`${listId}-${index}`} role="option"
        aria-selected={String(option.value) === String(selectedValue)} aria-disabled={option.disabled || undefined}
        data-option-index={index} className={`select-option ${index === active ? 'is-active' : ''}`}
        onMouseDown={(event) => event.preventDefault()} onMouseMove={() => !option.disabled && setActive(index)} onClick={() => choose(index)}>
        <span>{option.label}</span>{String(option.value) === String(selectedValue) && <Check size={16} aria-hidden="true" />}
      </div>)}
    </div>, document.body)}
  </div>;
}
