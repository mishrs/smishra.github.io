// map: the home page. Every live principle as a card with a dot thumbnail, grouped by family,
// with four rows of chips that light up the principles they match (several rows combine).
// Colour means family and nothing else: chips are neutral, a match is ringed in dark.
'use strict';
LIB.thumb = (p, i) => {
  const {el, rng, gauss, clamp} = LIB, col = LIB.family(p.family).col, r = rng(i * 97 + 13);
  const s = el('svg', {viewBox: '0 0 140 60', class: 'thumb', 'aria-hidden': 'true'});
  const dot = (x, y, f, o = 1) => el('circle', {cx: x.toFixed(1), cy: y.toFixed(1), r: 3.4, fill: f, opacity: o}, s);
  // the sketch follows what you drag: a sequence if the problem unfolds over time, otherwise a cutoff between
  // two crowds, a curve for a parameter, two axes for an allocation, or an alternating row for a mix
  const kind = p.time === 'yes' ? 'sequence' : ({cutoff: 'crowds', parameter: 'curve', allocation: 'axes', mix: 'mix'})[p.drag] || 'crowds';
  if (kind === 'sequence') {
    for (let k = 0; k < 14; k++) dot(10 + k * 9, 30 + gauss(r) * 9, k < 9 ? col : LIB.COL.LIGHT);
  } else if (kind === 'curve') {
    let d = ''; for (let x = 0; x <= 120; x += 4) d += (x ? 'L' : 'M') + (10 + x) + ' ' + (52 - 40 * Math.sqrt(x / 120)).toFixed(1);
    el('path', {d, fill: 'none', stroke: col, 'stroke-width': 2.2}, s); dot(78, 52 - 40 * Math.sqrt(68 / 120), LIB.COL.DARK);
  } else if (kind === 'axes') {
    el('path', {d: 'M12 6 L12 54 L132 54', fill: 'none', stroke: LIB.COL.LIGHT}, s);
    for (let k = 0; k < 16; k++) dot(22 + r() * 105, 10 + r() * 38, col, 0.85);
    el('line', {x1: 20, y1: 50, x2: 128, y2: 10, stroke: LIB.COL.DARK, 'stroke-width': 1.4}, s);
  } else if (kind === 'mix') {
    for (let k = 0; k < 14; k++) dot(10 + k * 9, 30 + (r() - 0.5) * 14, r() < 0.4 ? col : LIB.COL.LIGHT);
  } else {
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
  status.appendChild(h('span', null, active.length ? `${n} of ${LIB.principles.length} principles match` : 'every principle, by family'));
  if (active.length) { const c = h('button', 'clear', 'clear'); c.onclick = () => onSelect({}); status.appendChild(c); }
  root.appendChild(status);

  LIB.families.forEach(fam => {
    const items = LIB.principles.filter(p => p.family === fam.id); if (!items.length) return;
    if (active.length && !items.some(matches)) return;                     // a family with no match folds away
    const sec = h('section', 'family'), t = h('h2');
    t.innerHTML = `<i style="background:${fam.col}"></i>${fam.id}<small>${fam.q}</small>`; sec.appendChild(t);
    const grid = h('div', 'cards');
    const live = p => !!LIB.sims[p.id];                                     // simulated principles first; the rest are greyed until they come online
    [...items.filter(live), ...items.filter(p => !live(p))].forEach(p => {
      const i = LIB.principles.indexOf(p), on = live(p), a = h(on ? 'a' : 'div', on ? 'card' : 'card soon');
      if (on) a.href = '#/p/' + p.id; else a.setAttribute('aria-disabled', 'true');
      const hit = matches(p);
      if (active.length) { a.classList.toggle('dim', !hit); a.classList.toggle('hit', hit); }
      a.appendChild(LIB.thumb(p, i));
      a.appendChild(h('div', 'cq' + (formal ? ' formal' : ''), formal ? p.name : p.question));
      a.appendChild(h('div', 'cn', formal ? p.model : p.name));
      a.appendChild(on ? h('span', 'tag plays', '▶ plays') : h('span', 'tag', 'coming'));
      grid.appendChild(a);
    });
    sec.appendChild(grid); root.appendChild(sec);
  });
};
