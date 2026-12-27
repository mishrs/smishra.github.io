'use strict';
// optimal stopping (secretary problem): look at the first k apartments, then take the first better than all of those;
// drag k; best near n/e; lever: how many apartments you'll see
LIB.sims['optimal-stopping'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const H = 30, NMAX = 20;                                  // thirty hunts shown
  const RX0 = 700, RX1 = 950, RY = 250;
  const r = rng(37), hunts = []; for (let i = 0; i < H; i++) { const q = []; for (let j = 0; j < NMAX; j++) q.push(r()); hunts.push(q); }
  const pick = (q, n, k) => { let seen = -1; for (let j = 0; j < k; j++) seen = Math.max(seen, q[j]);
    for (let j = k; j < n; j++) if (q[j] > seen) return j; return n - 1; };
  const isBest = (q, n, j) => q[j] === Math.max(...q.slice(0, n));
  // the exact chance of ending with the best of n when you look at the first k
  const pBest = (n, k) => { if (k === 0) return 1 / n; let s = 0; for (let i = k + 1; i <= n; i++) s += 1 / (i - 1); return k / n * s; };
  const best = n => K.argbest(k => -pBest(n, k), K.range(0, n - 1, 1));
  const tally = (n, k) => { let early = 0, passed = 0; for (const q of hunts) { const j = pick(q, n, k);
    const bi = q.slice(0, n).indexOf(Math.max(...q.slice(0, n))); if (bi < k) passed++; else if (!isBest(q, n, j)) early++; } return {early, passed}; };
  let E = {}, lastN = 10;                                   // the drag maps pixels to k for the n last drawn
  return {
    counters: [{label: 'settled too early', sub: 'took one before the best came', col: COL.CORAL},
      {label: 'passed the best', sub: 'it came while you were only looking', col: COL.BLUE}],
    lever: {name: 'apartments you will see', min: 5, max: 20, step: 1, fmt: v => v + ' apartments'},
    init: {x: 1, lever: 10, show: false, ctl: false, reveal: false, bench: false, slider: false},
    track: {x0: RX0, x1: RX1, toX: s => RX0 + (RX1 - RX0) * s.x / (s.lever - 1), fromX: px => Math.round(clamp((px - RX0) / (RX1 - RX0), 0, 1) * (lastN - 1))},
    decision: {"key": "Each row is one hunt. Taller bars mean better apartments.", "step": 3, "label": "Apartments to skip", "ask": "Ten places, random order, no return. How many would you use only to learn the market?", "choices": ["Three", "Seven"], "why": "Three gives the highest long-run chance here. Skipping seven often lets the winner slip away."},
    beats: [
      {set: {show: true}, cap: 'Apartment hunting: you\'ll see ten, in random order, and each must be taken or lost on the spot. Each row is one hunt; taller bars are better places.'},
      {set: {ctl: true}, cap: "You know the number of places, see only relative ranks and cannot go back. Skip a few, then take the next record. Only the very best wins."},
      {set: {reveal: true}, cap: 'Wine rings mark the best of each ten. Looking at only one, you jump too soon and usually miss it.'},
      {set: {x: 7}, cap: 'Look at seven: the best one has often already gone by while you were looking.'},
      {set: {bench: true}, cap: "With ten apartments skip three. The familiar 37% rule is a guide for large pools. Compare the exact probability with thirty actual hunts."},
      {set: {x: 'best'}, cap: 'Even the best rule finds the very best only about four hunts in ten. It wins by losing in the least bad way.'},
      {set: {slider: true}, cap: 'What if you had more apartments to see? Try the slider.'},
      {set: {lever: 20}, cap: 'With twenty to see, look at about seven first. The share stays near 37%.'},
      {set: {x: 'best'}, cap: 'Move to the new best. The rule assumes a known number of options, random order, no going back, and only the very best counts.'},
      {explore: true, cap: "With 20 places compare seven and ten. Does the long-run winner also win these thirty hunts?"}],
    normalize(s) { s.x = clamp(s.x,0,s.lever-1); },
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); s.x = clamp(s.x, 0, s.lever - 1); },
    probe: s => ({...tally(s.lever, s.x), best: best(s.lever), p: pBest(s.lever, s.x)}),
    build(svg) {
      E.rows = hunts.map(() => { const g = K.group(svg); const bars = []; for (let j = 0; j < NMAX; j++) bars.push(el('rect', {width: 10, rx: 1.5}, g));
        const ring = el('rect', {fill: 'none', stroke: COL.PINK, 'stroke-width': 2, rx: 2}, g); const look = el('rect', {fill: '#F4F2EF', rx: 2}, g);
        g.insertBefore(look, g.firstChild); return {g, bars, ring, look}; });
      E.axis = K.axisX(svg, {x0: RX0, x1: RX1, y: RY, ticks: [], title: 'apartments you only look at'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best (about 37%)', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const n = s.lever, k = clamp(s.x, 0, n - 1); lastN = n; const w = Math.min(28, 560 / n), bw = w - 3;
      hunts.forEach((q, i) => { const R = E.rows[i], y0 = 100 + i * 9.6; R.g.style.visibility = s.show ? 'visible' : 'hidden';
        const j = pick(q, n, k), bi = q.slice(0, n).indexOf(Math.max(...q.slice(0, n)));
        R.bars.forEach((b, t) => { const h = 2 + 6 * q[t]; b.setAttribute('x', 60 + t * w); b.setAttribute('y', y0 + 8 - h); b.setAttribute('height', h);
          b.setAttribute('width', bw); b.setAttribute('fill', s.ctl && t === j ? COL.PURPLE : t < k && s.ctl ? COL.LIGHT : COL.MID); b.style.display = t < n ? '' : 'none'; });
        R.look.setAttribute('x', 58); R.look.setAttribute('y', y0 - 0.5); R.look.setAttribute('width', s.ctl ? k * w : 0); R.look.setAttribute('height', 9);
        R.ring.setAttribute('x', 58 + bi * w); R.ring.setAttribute('y', y0 - 1); R.ring.setAttribute('width', w - 1); R.ring.setAttribute('height', 10.5);
        K.show(R.ring, s.reveal); });
      const kx = kk => RX0 + (RX1 - RX0) * kk / (n - 1);
      K.show([E.axis, E.knob], s.ctl); LIB.moveTo(E.knob, kx(k), 0); K.set(E.knob, k + ' of ' + n);
      LIB.moveTo(E.bench, kx(best(n)), 0); K.show(E.bench, s.bench);
      const t = tally(n, k);
      return {counts: [t.early, t.passed], show: s.reveal, total: `${(100*pBest(n,k)).toFixed(1)}% long-run chance · best found in ${H - t.early - t.passed} of ${H} hunts`};
    }};
};
