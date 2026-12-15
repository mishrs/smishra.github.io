// map: the home page. Every live principle as a card with its own cover drawing, grouped by family,
// with four rows of chips that light up the principles they match (several rows combine).
// Colour means family and nothing else: chips are neutral, a match is ringed in dark.
'use strict';
LIB.thumb = p => {
  const s = LIB.el('svg', {viewBox: '0 0 140 60', class: 'thumb', 'aria-hidden': 'true'});
  LIB.cover(s, p.id, LIB.family(p.family).col);
  return s;
};

LIB.renderMap = (root, sel, formal, onSelect) => {
  const {h} = LIB;
  root.innerHTML = '';

  const chipbox = h('div', 'chiprows');
  for (const row of LIB.chipRows) {
    const line = h('div', 'chiprow'); line.appendChild(h('span', 'rowname', row.id));
    for (const v of row.values) {
      const b = h('button', 'chip', v); const on = sel[row.id] === v;
      if (on) b.classList.add('on');
      b.setAttribute('aria-pressed', on);
      b.onclick = () => { const next = Object.assign({}, sel); if (on) delete next[row.id]; else next[row.id] = v; onSelect(next); };
      line.appendChild(b);
    }
    chipbox.appendChild(line);
  }
  const jumps = h('nav', 'jumps'); jumps.setAttribute('aria-label', 'Jump to a family');   // buttons, because the hash belongs to the router
  root.append(jumps, chipbox);

  const active = Object.entries(sel);
  const matches = p => active.every(([row, v]) => LIB.chipRows.find(r => r.id === row).of(p).includes(v));
  const n = LIB.principles.filter(matches).length;
  const status = h('div', 'filterline');
  status.appendChild(h('span', null, active.length ? `${n} of ${LIB.principles.length} principles match` : `${LIB.principles.length} principles, by family; ${LIB.principles.filter(p => LIB.sims[p.id]).length} simulated so far`));
  if (active.length) { const c = h('button', 'clear', 'clear'); c.onclick = () => onSelect({}); status.appendChild(c); }
  root.appendChild(status);

  LIB.families.forEach(fam => {
    const items = LIB.principles.filter(p => p.family === fam.id); if (!items.length) return;
    if (active.length && !items.some(matches)) return;                     // a family with no match folds away
    const sec = h('section', 'family'), t = h('h2'), jump = h('button', 'jump', fam.id);
    jump.type = 'button'; jump.style.background = fam.col + '40'; jump.style.borderColor = fam.col;
    jump.onclick = () => sec.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    jumps.appendChild(jump);
    t.innerHTML = `<i style="background:${fam.col}"></i>${fam.id}<small>${fam.q}</small>`; t.style.borderBottomColor = fam.col; sec.appendChild(t);
    const grid = h('div', 'cards');
    const live = p => !!LIB.sims[p.id];                                     // simulated principles first; an unbuilt simulation's sketch is greyed
    [...items.filter(live), ...items.filter(p => !live(p))].forEach((p, k) => {
      const on = live(p), a = h('a', on ? 'card' : 'card soon'); a.href = '#/p/' + p.id;
      if (!LIB.mapSeen) { a.classList.add('enter'); a.style.setProperty('--i', k); }   // first visit only: cards arrive in reading order
      const hit = matches(p);
      if (active.length) { a.classList.toggle('dim', !hit); a.classList.toggle('hit', hit); }
      a.appendChild(LIB.thumb(p));
      a.appendChild(h('div', 'cq' + (formal ? ' formal' : ''), formal ? p.name : p.question));
      a.appendChild(h('div', 'cn', formal ? p.model : p.name));
      if (!on) a.appendChild(h('span', 'tag', 'simulation coming'));
      grid.appendChild(a);
    });
    requestAnimationFrame(() => { LIB.mapSeen = true; });
    sec.appendChild(grid); root.appendChild(sec);
  });
};
