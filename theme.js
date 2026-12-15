// Light/dark toggle: the bulb in the header. Lit bulb (aria-pressed="true") = light theme.
// The theme is first set by the inline script in each page's <head> (saved choice, else the system setting),
// so the page never flashes the wrong colours. Printing always uses the light theme.
(function () {
  var root = document.documentElement;
  function current() { return root.dataset.theme === 'dark' ? 'dark' : 'light'; }
  function apply(t, save) {
    root.dataset.theme = t;
    var b = document.querySelector('.theme');
    if (b) b.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
    if (save) { try { localStorage.setItem('theme', t); } catch (e) {} }
    document.dispatchEvent(new Event('themechange'));
  }
  apply(current(), false);
  var btn = document.querySelector('.theme');
  if (btn) btn.addEventListener('click', function () { apply(current() === 'dark' ? 'light' : 'dark', true); });
  var before = null;
  window.addEventListener('beforeprint', function () { before = current(); root.dataset.theme = 'light'; });
  window.addEventListener('afterprint', function () { if (before) root.dataset.theme = before; before = null; });
})();
