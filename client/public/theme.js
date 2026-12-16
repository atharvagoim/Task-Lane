// Runs before the app. src/theme.js saves the choice.
try {
  if (localStorage.getItem('theme') === 'dark') document.documentElement.dataset.theme = 'dark';
} catch { /* storage is blocked: stay light */ }
