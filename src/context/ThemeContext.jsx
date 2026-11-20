import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
export const ThemeContext = createContext(null);
const KEY = 'ampec-register-theme';
function initialTheme() {
  try { const value = localStorage.getItem(KEY); if (['light', 'dark', 'system'].includes(value)) return value; }
  catch { /* Optional storage. */ }
  return 'light';
}
export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(initialTheme);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const theme = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
  const setTheme = useCallback((next) => {
    setPreference((current) => {
      const value = typeof next === 'function' ? next(current) : next;
      return ['light', 'dark', 'system'].includes(value) ? value : current;
    });
  }, []);
  const toggleTheme = useCallback(() => setPreference(theme === 'dark' ? 'light' : 'dark'), [theme]);
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const change = (event) => setSystemDark(event.matches);
    query.addEventListener('change', change);
    const sync = (event) => { if (event.key === KEY || event.key === null) setPreference(initialTheme()); };
    window.addEventListener('storage', sync);
    return () => { query.removeEventListener('change', change); window.removeEventListener('storage', sync); };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem(KEY, preference); } catch { /* Optional storage. */ }
  }, [theme, preference]);
  const value = useMemo(() => ({ theme, preference, setTheme, toggleTheme }), [theme, preference, setTheme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
