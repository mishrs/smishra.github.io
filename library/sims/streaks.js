'use strict';
// streaks: forty friends throw twenty darts each; half throw at chance throughout, half change form partway.
// The cutoff is the run of hits at which you call someone hot; two mistakes; lever: how much better the form gets.
LIB.sims['streaks-hot-hand-and-gamblers-fallacy'] = () => {
  const {COL, rng, clamp, el, txt, moveTo} = LIB;
  const N = 40, T = 20, P0 = 0.5, KMIN = 2, KMAX = 12;
  const r = rng(17), rows = [];
  for (let i = 0; i < N; i++) {                         // each throw is a fixed random draw; hit if it falls under the thrower's rate
    const u = []; for (let t = 0; t < T; t++) u.push(r());
    rows.push({form: i % 2 === 1, u, sw: 6 + Math.floor(r() * 9), key: r()});
  }
  rows.sort((a, b) => a.key - b.key);                    // chance and changed form, mixed
  const hits = (row, p1) => row.u.map((v, t) => v < (row.form && t >= row.sw ? p1 : P0));
  const runs = h => { const out = []; let s = -1; h.forEach((x, t) => { if (x && s < 0) s = t; if ((!x || t === T - 1) && s >= 0) {
    out.push([s, x ? t : t - 1]); s = -1; } }); return out; };
  const longest = h => Math.max(0, ...runs(h).map(([a, b]) => b - a + 1));
  const tally = (k, p1) => { let fa = 0, miss = 0; for (const row of rows) { const hot = longest(hits(row, p1)) >= k;
    if (hot && !row.form) fa++; if (!hot && row.form) miss++; } return [fa, miss]; };
  const best = p1 => { let lo = Infinity, ks = []; for (let k = KMIN; k <= KMAX; k++) { const [a, b] = tally(k, p1), c = a + b;
    if (c < lo) { lo = c; ks = [k]; } else if (c === lo) ks.push(k); } return ks[Math.floor((ks.length - 1) / 2)]; };
  // layout: two columns of twenty rows; the cutoff ruler sits on the right
  const CW = 13.5, RH = 15.4, Y0 = 98, COLX = [60, 372], RX0 = 724, RX1 = 964, RY = 250;
  const kx = k => RX0 + (k - KMIN) / (KMAX - KMIN) * (RX1 - RX0), xk = x => Math.round(KMIN + (x - RX0) / (RX1 - RX0) * (KMAX - KMIN));
  const pos = i => ({x: COLX[i < 20 ? 0 : 1], y: Y0 + (i % 20) * RH});
  let E = {};
  return {
    counters: [{label: 'chance called hot', sub: 'seeing a streak in luck', col: COL.CYAN},
      {label: 'real change missed', sub: 'missing a change in form', col: COL.PINK}],
    lever: {name: 'form after the change', min: 0.55, max: 0.95, step: 0.05, fmt: v => Math.round(v * 100) + '% hits'},
    init: {x: 3, lever: 0.8, one: false, all: false, line: false, hot: false, reveal: false, bench: false, slider: false},
    track: {x0: RX0, x1: RX1, toX: s => kx(s.x), fromX: px => clamp(xk(px), KMIN, KMAX)},
    decision: {"key": "Read each row across 20 throws. Filled squares are hits.", "step": 3, "label": "Hits in a row", "ask": "A known fair player hits four in a row. Is the next dart due to miss?", "choices": ["Due to miss", "Still even odds"], "why": "The next dart is independent. An unknown player’s streak raises a different question about whether their skill changed."},
    beats: [
      {set: {one: true}, cap: 'A friend throws twenty darts at the pub. Dark squares are hits, pale squares misses.'},
      {set: {all: true}, cap: 'Forty friends, twenty throws each. Some are on a run of form, some are just lucky. Which is which?'},
      {set: {line: true}, cap: 'Your rule: call someone hot once they hit this many in a row. It starts at three.'},
      {set: {hot: true}, cap: 'Indigo bars mark the runs that meet it. At three in a row, almost everyone looks hot: the hot hand, seen everywhere.'},
      {set: {reveal: true}, cap: 'Now the truth. Teal friends threw at a steady 50% all night; wine friends got better partway through. Outlined rows are your mistakes.'},
      {set: {x: 8}, cap: 'Raise the rule to eight in a row: luck is rarely called hot, and most real changes in form go unnoticed.'},
      {set: {bench: true}, cap: "In these 40 records, a cutoff of five minimizes total mistakes. A different group or a different cost for missing real changes could move it."},
      {set: {x: 'best'}, cap: 'At five, some luck still looks hot and some real form still slips by. A streak is evidence, never proof.'},
      {explore: true, cap: "Find a cutoff that catches more real changes. How many lucky players does it flag?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    build(svg) {
      E.rows = rows.map((row, i) => { const g = el('g', {class: 'mv'}, svg), p = pos(i);
        moveTo(g, p.x, p.y);
        const cells = []; for (let t = 0; t < T; t++) cells.push(el('rect', {x: t * CW, y: 0, width: CW - 2.5, height: RH - 6, rx: 1.5}, g));
        const frame = el('rect', {x: -3.5, y: -2.5, width: T * CW + 4.5, height: RH - 0.5, rx: 3, fill: 'none', stroke: COL.DARK, 'stroke-width': 2}, g);
        const bars = el('g', {}, g);
        return {g, cells, frame, bars}; });
      // the cutoff ruler
      E.ruler = el('g', {class: 'mv'}, svg);
      el('line', {x1: RX0, x2: RX1, y1: RY, y2: RY, stroke: COL.LIGHT, 'stroke-width': 2}, E.ruler);
      for (let k = KMIN; k <= KMAX; k++) { el('line', {x1: kx(k), x2: kx(k), y1: RY - 5, y2: RY + 5, stroke: COL.LIGHT}, E.ruler);
        txt(E.ruler, kx(k), RY + 24, String(k), {size: 13, anchor: 'middle'}); }
      txt(E.ruler, (RX0 + RX1) / 2, RY - 62, 'hits in a row before', {size: 13, anchor: 'middle'});
      txt(E.ruler, (RX0 + RX1) / 2, RY - 45, 'you call someone hot', {size: 13, anchor: 'middle'});
      E.bench = el('g', {class: 'mv'}, svg); el('path', {d: `M0,${RY + 34} l-6,10 h12 z`, fill: COL.DARK}, E.bench);
      txt(E.bench, 0, RY + 62, 'fewest mistakes', {size: 12.5, anchor: 'middle', fill: COL.DARK});
      E.line = el('g', {class: 'mv handle'}, svg);
      el('rect', {x: -16, y: RY - 30, width: 32, height: 46, fill: 'transparent'}, E.line);
      el('circle', {cx: 0, cy: RY, r: 11, fill: COL.PURPLE}, E.line);
      E.val = txt(E.line, 0, RY - 20, '', {size: 15, anchor: 'middle', fill: COL.PURPLE});
    },
    render(s) {
      rows.forEach((row, i) => { const R = E.rows[i], h = hits(row, s.lever), hot = longest(h) >= s.x;
        R.g.style.visibility = (i === 0 ? s.one : s.all) ? 'visible' : 'hidden';
        R.cells.forEach((c, t) => c.setAttribute('fill', h[t] ? (s.reveal ? (row.form ? COL.PINK : COL.CYAN) : COL.DARK) : COL.LIGHT));
        while (R.bars.firstChild) R.bars.removeChild(R.bars.firstChild);
        if (s.hot) for (const [a, b] of runs(h)) if (b - a + 1 >= s.x)
          el('rect', {x: a * CW, y: RH - 5, width: (b - a + 1) * CW - 2.5, height: 3, rx: 1.5, fill: COL.PURPLE}, R.bars);
        const wrong = s.reveal && s.hot && hot !== row.form;
        R.frame.style.opacity = wrong ? 1 : 0;
        R.g.style.opacity = s.reveal && s.hot && !wrong ? 0.38 : 1; });
      moveTo(E.line, kx(s.x), 0); E.line.style.opacity = s.line ? 1 : 0; E.val.textContent = s.x;
      E.ruler.style.opacity = s.line ? 1 : 0;
      moveTo(E.bench, kx(best(s.lever)), 0); E.bench.style.opacity = s.bench ? 1 : 0;
      const [fa, miss] = tally(s.x, s.lever);
      return {counts: [fa, miss], show: s.reveal && s.hot, total: `${fa + miss} mistakes`};
    }};
};
