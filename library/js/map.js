// map: the home page. Every live principle as a card with its own cover drawing, grouped by family,
// with rows of chips that show only the principles they match (several rows combine).
// Keep family pigments inside the illustrations.
'use strict';
LIB.thumb = p => {
  const s = LIB.el('svg', {viewBox: '0 0 140 60', class: 'thumb', 'aria-hidden': 'true'});
  LIB.cover(s, p.id, LIB.family(p.family).col);
  return s;
};

LIB.renderMap = (root, sel, formal, onSelect) => {
  const {h} = LIB;
  root.innerHTML = '';

  const title = text => text[0].toUpperCase()+text.slice(1);
  const chipbox = h('div', 'chiprows');
  const family = {id:'family', values:LIB.families.map(f => f.id), of:p => [p.family]};
  const filters = [family, ...LIB.chipRows];
  const active = filters.filter(row => row.values.includes(sel[row.id]));
  for (const row of filters) {
    const first = row === family;
    const line = h('div', first ? 'chiprow jumprow' : 'chiprow');
    line.setAttribute('role', 'group');
    line.setAttribute('aria-label', 'Filter by ' + row.id);
    if (!first) line.appendChild(h('span', 'rowname', title(row.id)));
    for (const v of row.values) {
      const b = h('button', first ? 'chip jump' : 'chip', first ? title(v) : v);
      const on = sel[row.id] === v;
      b.type = 'button';
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
      b.onclick = () => {
        const next = {...sel};
        if (on) delete next[row.id]; else next[row.id] = v;
        onSelect(next);
      };
      line.appendChild(b);
    }
    chipbox.appendChild(line);
  }
  root.appendChild(chipbox);

  const results = LIB.principles.filter(p => active.every(row => row.of(p).includes(sel[row.id])));
  if (active.length) {
    const status = h('div', 'filterline'), c = h('button', 'clear', 'Clear all');
    c.onclick = () => onSelect({});
    status.appendChild(c);
    root.appendChild(status);
  }
  if (!results.length) {
    const empty = h('p', 'no-results', 'No principles match these filters. ');
    empty.setAttribute('role', 'status');
    const reset = h('button', 'clear', 'Show all principles');
    reset.onclick = () => onSelect({});
    empty.appendChild(reset);
    root.appendChild(empty);
  }
  LIB.families.forEach(fam => {
    const items = results.filter(p => p.family === fam.id);
    if (!items.length) return;
    const sec = h('section', 'family'), t = h('h2');
    t.append(title(fam.id), h('small', '', title(fam.q))); sec.appendChild(t);
    const grid = h('div', 'cards');
    const live = p => !!LIB.sims[p.id] || !!LIB.hasModel?.(p.id);                                     // simulated principles first; an unbuilt simulation's sketch is greyed
    [...items.filter(live), ...items.filter(p => !live(p))].forEach((p, k) => {
      const on = live(p), a = h('a', on ? 'card' : 'card soon'); a.href = '#/p/' + p.id;
      if (!LIB.mapSeen) { a.classList.add('enter'); a.style.setProperty('--i', k); }   // first visit only: cards arrive in reading order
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
