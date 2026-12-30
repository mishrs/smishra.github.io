// The tab belongs to the browser and can differ from the page theme.
(() => {
  const icons = [...document.querySelectorAll('link[rel="icon"][data-dark-icon]')];
  if (!icons.length) return;
  const light = icons.map(icon => icon.getAttribute('href'));
  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  function syncIcons() {
    icons.forEach((icon, i) => {
      const href = scheme.matches ? icon.dataset.darkIcon : light[i];
      if (icon.getAttribute('href') !== href) icon.href = href;
    });
  }
  syncIcons();
  scheme.addEventListener('change', syncIcons);
})();
