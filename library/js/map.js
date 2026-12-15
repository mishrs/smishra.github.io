// map: the home page. Every live principle as a card with a dot thumbnail, grouped by shelf,
// with four rows of chips that light up the principles they match (several rows combine).
// Colour means shelf and nothing else: chips are neutral, a match is ringed in dark.
'use strict';
LIB.thumb = (p, i) => {
  const {el, rng, gauss, clamp} = LIB, col = LIB.shelf(p.shelf).col, r = rng(i * 97 + 13);
  const s = el('svg', {viewBox: '0 0 140 60', class: 'thumb', 'aria-hidden': 'true'});
  const dot = (x, y, f, o = 1) => el('circle', {cx: x.toFixed(1), cy: y.toFixed(1), r: 3.4, fill: f, opacity: o}, s);
  const e = p.engine;
  if (/sequence|columns over time/.test(e)) {                                // dots arriving in order
    for (let k = 0; k < 14; k++) dot(10 + k * 9, 30 + gauss(r) * 9, k < 9 ? col : LIB.COL.LIGHT);
  } else if (/curve|urns/.test(e)) {                                         // a curve with levers
    let d = ''; for (let x = 0; x <= 120; x += 4) d += (x ? 'L' : 'M') + (10 + x) + ' ' + (52 - 40 * Math.sqrt(x / 120)).toFixed(1);
    el('path', {d, fill: 'none', stroke: col, 'stroke-width': 2.2}, s); dot(78, 52 - 40 * Math.sqrt(68 / 120), LIB.COL.DARK);
  } else if (/two-axis/.test(e)) {                                           // dots on two axes
    el('path', {d: 'M12 6 L12 54 L132 54', fill: 'none', stroke: LIB.COL.LIGHT}, s);
    for (let k = 0; k < 16; k++) dot(22 + r() * 105, 10 + r() * 38, col, 0.85);
    el('line', {x1: 20, y1: 50, x2: 128, y2: 10, stroke: LIB.COL.DARK, 'stroke-width': 1.4}, s);
  } else if (/one crowd/.test(e)) {                                          // one crowd and a line or window
    for (let k = 0; k < 18; k++) dot(clamp(70 + gauss(r) * 24, 8, 132), 30 + gauss(r) * 8, col, 0.85);
    el('rect', {x: 52, y: 8, width: 36, height: 44, fill: 'none', stroke: LIB.COL.DARK, 'stroke-width': 1.2}, s);
  } else {                                                                   // two crowds and a line
    for (let k = 0; k < 20; k++) { const b = k % 2; dot(clamp((b ? 88 : 52) + gauss(r) * 14, 8, 132), b ? 40 + r() * 12 : 10 + r() * 12, b ? col : LIB.COL.LIGHT); }
    el('line', {x1: 72, y1: 4, x2: 72, y2: 56, stroke: LIB.COL.DARK, 'stroke-width': 1.6}, s);
  }
  return s;
};

LIB.renderMap = (root, sel, formal, onSelect) => {
  const {h} = LIB;
  root.innerHTML = '';
  const head = h('header', 'maphead');
  head.appendChild(h('h1', null, 'Concept library'));
  head.appendChild(h('p', 'lede', `${LIB.principles.length} principles. Pick chips to light up what they cover.`));
  root.appendChild(head);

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
  root.appendChild(chipbox);

  const active = Object.entries(sel);
  const matches = p => active.every(([row, v]) => LIB.chipRows.find(r => r.id === row).of(p).includes(v));
  const n = LIB.principles.filter(matches).length;
  const status = h('div', 'filterline');
  status.appendChild(h('span', null, active.length ? `${n} of ${LIB.principles.length} principles match` : 'every principle, by shelf'));
  if (active.length) { const c = h('button', 'clear', 'clear'); c.onclick = () => onSelect({}); status.appendChild(c); }
  root.appendChild(status);

  LIB.shelves.forEach(shelf => {
    const items = LIB.principles.filter(p => p.shelf === shelf.id); if (!items.length) return;
    if (active.length && !items.some(matches)) return;                     // a shelf with no match folds away
    const sec = h('section', 'shelf'), t = h('h2');
    t.innerHTML = `<i style="background:${shelf.col}"></i>${shelf.id}<small>${shelf.q}</small>`; sec.appendChild(t);
    const grid = h('div', 'cards');
    items.forEach(p => {
      const i = LIB.principles.indexOf(p), a = h('a', 'card'); a.href = '#/p/' + p.id;
      const hit = matches(p);
      if (active.length) { a.classList.toggle('dim', !hit); a.classList.toggle('hit', hit); }
      a.appendChild(LIB.thumb(p, i));
      a.appendChild(h('div', 'cq' + (formal ? ' formal' : ''), formal ? p.name : p.question));
      a.appendChild(h('div', 'cn', formal ? p.model : p.name));
      if (LIB.sims[p.id]) a.appendChild(h('span', 'tag plays', '▶ plays'));
      grid.appendChild(a);
    });
    sec.appendChild(grid); root.appendChild(sec);
  });
};
