const root = document.documentElement;
const favicon = document.getElementById('favicon');
const colorScheme = matchMedia('(prefers-color-scheme: dark)');
let transitionTimeout;

function setTheme(theme, animate = false) {
  if (animate) {
    root.dataset.themeTransitioning = 'true';
    clearTimeout(transitionTimeout);
    transitionTimeout = setTimeout(() => {
      delete root.dataset.themeTransitioning;
    }, 560);
  }

  root.dataset.theme = theme;
  favicon.href = `assets/images/brand/favicon-${theme}.png`;
  window.dispatchEvent(new Event('themechange'));
}

window.setTheme = setTheme;
setTheme(colorScheme.matches ? 'dark' : 'light');
colorScheme.addEventListener('change', ({ matches }) => {
  setTheme(matches ? 'dark' : 'light', true);
});
