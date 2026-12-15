// app: routes between the map (#/ with optional chips) and a principle page (#/p/<id>), and owns the bowtie toggle
'use strict';
(() => {
  const root = document.getElementById('main'), bow = document.getElementById('bowtie');
  let formal = LIB.store.get('library-formal') === '1', cleanup = null;
  const encode = sel => Object.entries(sel).map(([r, v]) => encodeURIComponent(r) + '=' + encodeURIComponent(v)).join('&');
  const decode = s => Object.fromEntries((s || '').split('&').filter(Boolean).map(kv => kv.split('=').map(decodeURIComponent)));
  const go = hash => { if (location.hash === hash) route(); else location.hash = hash; };

  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    const m = location.hash.match(/^#\/p\/([\w-]+)/);
    const p = m && LIB.principles.find(x => x.id === m[1]);
    document.body.classList.toggle('onpage', !!p);                          // a principle page keeps the intro's title and drops its description
    if (p) { cleanup = LIB.renderPage(root, p, formal, (row, v) => go('#/?' + encode({[row]: v}))); document.title = p.name + ' | Concept library | Sandeep Mishra'; }
    else { const sel = decode((location.hash.split('?')[1]) || ''); LIB.renderMap(root, sel, formal, next => go('#/?' + encode(next)));
      document.title = 'Concept library | Sandeep Mishra'; }
    placeBow();
    window.scrollTo(0, 0);
  }
  // the casual/formal pill sits with the other pills: a row of its own on the map, the chip line on a principle page
  function placeBow() {
    let spot = root.querySelector('.chips');
    const rows = root.querySelector('.chiprows');
    if (rows) { spot = LIB.h('div', 'chiprow'); spot.appendChild(LIB.h('span', 'rowname', 'wording')); rows.appendChild(spot); }
    (spot || document.querySelector('.kickrow')).appendChild(bow);
  }
  function setBow() { bow.setAttribute('aria-pressed', formal); bow.querySelector('span').textContent = formal ? 'formal' : 'casual'; }
  bow.onclick = () => { formal = !formal; LIB.store.set('library-formal', formal ? '1' : '0'); setBow(); route(); };
  window.addEventListener('hashchange', route);
  setBow(); route();
})();
