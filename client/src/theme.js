// Dark mode is remembered on this device. public/theme.js applies it before the page is drawn.
const root = document.documentElement;

export const isDark = () => root.dataset.theme === 'dark';

export function setDark(dark) {
  const apply = () => { root.dataset.theme = dark ? 'dark' : 'light'; };
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch { /* storage is blocked: it lasts until the page is closed */ }
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !still) document.startViewTransition(apply);
  else apply();
}
