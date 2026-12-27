// Light/dark toggle: the bulb in the header. Lit bulb (aria-pressed="true") = light theme.
// The theme is first set by the inline script in each page's <head> (saved choice, else light),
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

// The page link remains usable without scripting. Keep touch and keyboard independent of hover.
(function () {
  var menu = document.querySelector('.top .teaching-menu');
  if (!menu) return;
  var toggle = menu.querySelector('button'), panel = menu.querySelector('.sub');
  var open = false;
  function position() {
    if (!open) return;
    panel.style.marginLeft = '';
    var r = panel.getBoundingClientRect();
    var shift = Math.max(12 - r.left, Math.min(0, document.documentElement.clientWidth - r.right - 12));
    panel.style.marginLeft = shift + 'px';
  }
  function show(value) {
    open = value;
    toggle.setAttribute('aria-expanded', String(open));
    position();
  }
  toggle.hidden = false;
  toggle.addEventListener('click', function () { show(!open); });
  menu.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'mouse' && !open) show(true);
  });
  menu.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'mouse' && !panel.contains(document.activeElement)) show(false);
  });
  menu.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' && !panel.contains(e.target)) {
      e.preventDefault(); show(true); panel.querySelector('a').focus();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (open && e.key === 'Escape') {
      show(false);
      if (menu.contains(document.activeElement)) toggle.focus();
    }
  });
  function outside(e) { if (!menu.contains(e.target)) show(false); }
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
  panel.addEventListener('click', function () { show(false); });
  window.addEventListener('resize', position);
  window.addEventListener('pagehide', function () { show(false); });
})();
