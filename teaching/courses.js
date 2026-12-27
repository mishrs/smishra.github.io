// Topic links work without scripts. Reuse the library's artwork and family colours.
(function () {
  'use strict';
  if (!window.LIB || !LIB.cover || !LIB.family) return;
  const index = new Map(LIB.principles.map(p => [p.id, p]));
  document.querySelectorAll('.sim-list a').forEach(link => {
    const principle = index.get(link.hash.slice(4));
    if (!principle) return;
    const art = LIB.el('svg', {viewBox:'0 0 140 60', 'aria-hidden':'true'});
    LIB.cover(art, principle.id, LIB.family(principle.family).col);
    link.prepend(art);
  });
})();
