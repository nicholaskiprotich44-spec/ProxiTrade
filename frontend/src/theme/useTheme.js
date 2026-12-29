import { useSyncExternalStore } from 'react';
import '../styles/proxitrade-light.css';

// ProxiTrade theme: one switch for the whole app.
// The "pt-light" class goes on <html>, so every page and every component (modals, portals too) follows it.
// Import this file once in src/main.jsx so the saved theme is applied before the first paint.

const KEY = 'pt-theme';
const BG = { light: '#f1f5f3', dark: '#020617' };
const listeners = new Set();

const read = () => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch (e) { /* storage unavailable */ }
  return 'dark';
};

let current = read();

const apply = (theme, animate) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  // switch instantly: turn transitions off for the frame where the colours change
  root.classList.add('pt-instant');
  root.classList.toggle('pt-light', theme === 'light');
  root.style.colorScheme = theme;
  root.style.backgroundColor = BG[theme];
  if (document.body) document.body.style.backgroundColor = BG[theme];
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('pt-instant')));
};

const set = (theme, animate = true) => {
  if (theme !== 'light' && theme !== 'dark') return;
  current = theme;
  try { localStorage.setItem(KEY, theme); } catch (e) { /* ignore */ }
  apply(theme, animate);
  listeners.forEach((l) => l());
};

apply(current, false);

// keep other open tabs in sync
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark') && e.newValue !== current) {
      current = e.newValue;
      apply(current, true);
      listeners.forEach((l) => l());
    }
  });
}

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
const getSnapshot = () => current;
const getServerSnapshot = () => 'dark';

export const useTheme = () => {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    theme,
    isLight: theme === 'light',
    setTheme: set,
    toggleTheme: () => set(current === 'light' ? 'dark' : 'light'),
  };
};

export default useTheme;