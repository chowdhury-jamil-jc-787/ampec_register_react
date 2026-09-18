import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { IconButton } from './IconButton';

function normaliseSuggestion(item, index) {
  if (typeof item === 'string' || typeof item === 'number') {
    return { id: `${item}-${index}`, title: String(item), subtitle: '' };
  }
  return {
    id: item?.id ?? `${item?.title || item?.value || 'suggestion'}-${index}`,
    title: item?.title ?? item?.label ?? item?.value ?? '',
    subtitle: item?.subtitle ?? item?.meta ?? '',
    value: item?.value ?? item?.title ?? item?.label ?? '',
    raw: item,
  };
}

export function SearchBox({
  value,
  onChange,
  placeholder = 'Search…',
  suggestions = [],
  onSuggestion,
  autoFocus = false,
}) {
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const rootRef = useRef(null);

  const options = useMemo(
    () => suggestions.map(normaliseSuggestion).filter((item) => item.title),
    [suggestions],
  );

  const filtered = useMemo(() => {
    const q = String(value || '').trim().toLowerCase();
    if (!q) return options.slice(0, 8);
    return options
      .filter((item) => `${item.title} ${item.subtitle}`.toLowerCase().includes(q))
      .slice(0, 8);
  }, [options, value]);

  const showMenu = open && options.length > 0;

  useEffect(() => {
    function handlePointer(event) {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
        setFocused(false);
      }
    }
    function handleKey(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  function choose(item) {
    const next = item.value || item.title;
    onChange(next);
    onSuggestion?.(item.raw ?? item);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className={`search-box search-box--suggest ${focused ? 'is-focused' : ''} ${showMenu ? 'is-open' : ''}`}>
      <Search size={18} />
      <input
        value={value}
        onChange={(event) => { onChange(event.target.value); setOpen(true); }}
        onFocus={() => { setFocused(true); if (options.length) setOpen(true); }}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete="off"
        aria-expanded={showMenu}
        aria-haspopup="listbox"
      />

      {value && (
        <IconButton
          label="Clear search"
          className="icon-button--tiny search-box__clear"
          onClick={() => { onChange(''); setOpen(Boolean(options.length)); }}
        >
          <X size={14} />
        </IconButton>
      )}

      <button
        type="button"
        className="search-box__toggle"
        aria-label="Show search suggestions"
        aria-expanded={showMenu}
        disabled={!options.length}
        onClick={() => setOpen((current) => !current)}
      >
        <ChevronDown size={16} />
      </button>

      {showMenu && (
        <div className="search-box__suggestions" role="listbox">
          <div className="search-box__suggestions-head">
            <span>Suggestions</span>
            <small>{filtered.length}</small>
          </div>
          {filtered.length ? filtered.map((item) => (
            <button type="button" key={item.id} onClick={() => choose(item)} role="option">
              <span className="search-box__suggestion-check"><Check size={13} /></span>
              <span className="search-box__suggestion-copy">
                <strong>{item.title}</strong>
                {item.subtitle && <span>{item.subtitle}</span>}
              </span>
            </button>
          )) : (
            <div className="search-box__no-suggestion">No matching suggestion</div>
          )}
        </div>
      )}
    </div>
  );
}
