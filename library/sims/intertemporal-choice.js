'use strict';
// intertemporal choice (hazard discounting; Sozou 1998; Dasgupta & Maskin 2005), the plain version: thirty times Jake offers $20
// now or $30 after d days, d and each promise's luck fixed in the code. Each day there is a chance λ (the lever) the promise lapses,
// so the $30 comes with chance e^(−λd). Waiting pays while 30·e^(−λd) > 20, up to d* = ln(1.5)/λ. One counter: dollars collected.
LIB.sims['intertemporal-choice'] = () => {
  const {COL, rng, clamp} = LIB, K = LIB.kit;
  const N = 30, DMAX = 90, NOW = 20, LATER = 30;
  const dx = K.lin(0, DMAX, 100, 620), sy = K.lin(0, 1, 360, 120);
  const r = rng(47), offers = [];
  for (let i = 0; i < N; i++) offers.push({d: Math.round(3 + 84 * (i + 0.5) / N), u: (((i * 13) % N) + 0.5) / N, j: r()});
  const kept = (o, lam) => o.u < Math.exp(-lam * o.d);
  const got = s => offers.reduce((a, o) => a + (o.d <= s.x ? (kept(o, s.lever) ? LATER : 0) : NOW), 0);
  const best = lam => Math.round(clamp(Math.log(LATER / NOW) / lam, 0, DMAX));
  let E = {};
  return {
    counters: [{label: 'collected from thirty offers', sub: '', col: COL.MINT}],
    lever: {name: 'chance a day that Jake forgets', min: 0.002, max: 0.04, step: 0.002, fmt: v => (v * 100).toFixed(1) + '% a day'},
    init: {x: 90, lever: 0.016, show: false, curve: false, line: false, reveal: false, count: false},
    track: {x0: dx(0), x1: dx(DMAX), toX: s => dx(s.x), fromX: px => Math.round(clamp(dx.inv(px), 0, DMAX))},
    beats: [
      {set: {show: true}, cap: 'each dot is one time Jake offered $20 now or $30 later'},
      {set: {curve: true}, cap: 'the curve: the chance Jake still pays, the longer you wait'},
      {set: {line: true}, cap: 'your rule: always wait for the $30'},
      {set: {reveal: true}, cap: 'filled dots paid up; hollow ones never came'},
      {set: {count: true}, cap: 'always waiting, you collect $480 from thirty offers'},
      {set: {x: 0}, cap: 'always take the $20: $600'},
      {set: {x: 'best'}, cap: 'wait only when the $30 comes within 25 days: $650'},
      {set: {lever: 0.004}, cap: 'if Jake rarely forgot, that rule collects $680'},
      {set: {x: 'best'}, cap: 'then always waiting pays best: $750'},
      {explore: true, cap: 'how long to wait depends on how often they pay'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({got: got(s), best: best(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: dx(0), x1: dx(DMAX), y: 392, ticks: [0, 30, 60, 90].map(v => [dx(v), v + ' days']), title: 'how long until the $30', size: 17});
      E.curve = K.curve(svg, {col: COL.MINT, w: 3});
      E.dots = K.dots(svg, N, 8);
      E.h = K.handle(svg, {y0: 104, y1: 392, label: '← wait', anchor: 'end', knobY: 392}); E.h.lab.setAttribute('font-size', '17');
    },
    render(s) {
      offers.forEach((o, i) => { const k = kept(o, s.lever);
        LIB.moveTo(E.dots[i], dx(o.d), 150 + o.j * 200);
        K.paint(E.dots[i], {fill: s.reveal && !k ? 'none' : COL.MID, ring: s.reveal && !k ? 2.5 : 0, vis: s.show}); });
      K.show(E.axis, s.show);
      const pts = []; for (let d = 0; d <= DMAX; d += 2) pts.push([dx(d), sy(Math.exp(-s.lever * d))]);
      E.curve.setAttribute('d', K.pathD(pts)); K.show(E.curve, s.curve);
      LIB.moveTo(E.h, dx(s.x), 0); K.show(E.h, s.line);
      const near = s.x < 15;   // near the left edge the label sits right of the line, so it stays on the drawing
      E.h.lab.setAttribute('text-anchor', near ? 'start' : 'end'); E.h.lab.setAttribute('x', near ? 10 : -10);
      const legend = [];
      if (s.show) legend.push(s.reveal ? {mark: 'dot', col: COL.MID, label: 'Jake paid the $30'} : {mark: 'dot', col: COL.MID, label: 'one offer'});
      if (s.reveal) legend.push({mark: 'ring', col: COL.MID, label: 'Jake never paid'});
      if (s.curve) legend.push({mark: 'line', col: COL.MINT, label: 'chance he still pays'});
      if (s.line) legend.push({mark: 'line', col: COL.PURPLE, label: 'you wait, left of here'});
      return {counts: ['$' + got(s)], show: s.count, legend, slider: s.lever !== 0.016};
    }};
};
