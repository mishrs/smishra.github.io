'use strict';
// overfitting: a polynomial through last month's days, tested on new days from the same weather; drag its complexity; lever: day-to-day noise
LIB.sims['overfitting'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 12, DMAX = 9;
  const px = K.lin(-1, 1, 90, 650), py = K.lin(-2.6, 2.6, 380, 96), RX0 = 720, RX1 = 950, RY = 250, dx = K.lin(0, DMAX, RX0, RX1);
  const truth = x => Math.sin(1.6 * x) + 0.3 * x;          // the real pattern in the weather
  const r = rng(19), train = [], test = [];
  for (let i = 0; i < N; i++) train.push({x: -1 + 2 * (i + 0.5) / N + 0.04 * gauss(r), e: gauss(r)});
  for (let i = 0; i < N; i++) test.push({x: -1 + 2 * (i + 0.25) / N, e: gauss(r)});
  const sample = seed => {const random=rng(seed);return Array.from({length:120},()=>({x:2*random()-1,e:gauss(random)}))};
  let nextSample=1900;
  const yv = (p, sd) => truth(p.x) + sd * p.e;
  // least squares on 1, x, …, x^d (normal equations with a tiny ridge, solved by Gaussian elimination)
  const fit = (d, sd) => { const m = d + 1, A = Array.from({length: m}, () => Array(m + 1).fill(0));
    for (const p of train) { const pw = []; for (let k = 0; k < m; k++) pw.push(p.x ** k);
      for (let i = 0; i < m; i++) { for (let j = 0; j < m; j++) A[i][j] += pw[i] * pw[j]; A[i][m] += pw[i] * yv(p, sd); } }
    for (let i = 0; i < m; i++) A[i][i] += 1e-9;
    for (let c = 0; c < m; c++) { let piv = c; for (let i = c + 1; i < m; i++) if (Math.abs(A[i][c]) > Math.abs(A[piv][c])) piv = i;
      [A[c], A[piv]] = [A[piv], A[c]];
      for (let i = 0; i < m; i++) if (i !== c) { const f = A[i][c] / A[c][c]; for (let j = c; j <= m; j++) A[i][j] -= f * A[c][j]; } }
    const b = A.map((row, i) => row[m] / row[i]); return x => b.reduce((t, bk, k) => t + bk * x ** k, 0); };
  const rmse = (f, pts, sd) => Math.sqrt(pts.reduce((t, p) => t + (f(p.x) - yv(p, sd)) ** 2, 0) / pts.length);
  const errs = (d, sd) => { const f = fit(d, sd); return {train: rmse(f, train, sd), test: rmse(f, test, sd)}; };
  const best = sd => K.argbest(d => errs(d, sd).test, K.range(0, DMAX, 1));
  let E = {};
  return {
    counters: [{label: 'miss on last month', sub: 'the days the rule was fitted to', col: COL.BLUE},
      {label: 'validation error', sub: 'wine dots · days used to choose', col: COL.PINK}],
    lever: {name: 'how noisy each day is', min: 0.1, max: 0.8, step: 0.05, fmt: v => '±' + v.toFixed(2)},
    init: {x: 1, lever: 0.35, show: false, curve: false, ctl: false, reveal: false, bench: false, slider: false},
    track: {x0: dx(0), x1: dx(DMAX), toX: s => dx(s.x), fromX: px2 => Math.round(clamp(dx.inv(px2), 0, DMAX))},
    decision: {"key": "Right · stronger morning wind. Higher · warmer day.", "step": 3, "label": "Polynomial degree", "ask": "Will a curve closer to last month’s days predict new days better?", "choices": ["Always", "Sometimes"], "why": "A flexible curve can fit random weather that will not repeat. Look at the validation days next."},
    beats: [
      {set: {show: true}, cap: 'Last month\'s weather: each dot is one day, how warm it was against the morning wind.'},
      {set: {curve: true}, cap: 'A rule predicts warmth from the wind. This one is a straight line: simple, and it misses the bend.'},
      {set: {ctl: true}, cap: "Degree controls flexibility. Zero gives a flat line and one a straight slope. Higher degrees let the curve turn."},
      {set: {x: 9}, cap: "Degree nine fits last month closely. Can this much detail survive a change of days?"},
      {set: {reveal: true}, cap: "Wine days are a validation sample. The curve learned some quirks of last month that fail here."},
      {set: {bench: true}, cap: "Degree three gives the smallest error on the validation days. Once we use them to choose, we need independent days to judge the choice."},
      {set: {x: 'best'}, cap: 'Fitting the past better is not predicting the future better. Past a point, extra detail learns the noise.'},
      {set: {slider: true}, cap: 'What if each day were noisier? Try the slider.'},
      {set: {lever: 0.75}, cap: 'With noisier days there is more noise to learn, and an even simpler rule does best.'},
      {explore: true, cap: "Compare degree 1 with 9. Pick using the validation days, then test that choice on fresh days."}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    check: (degree,noise) => rmse(fit(degree,noise),sample(++nextSample),noise),
    probe: s => ({...errs(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.axes = K.group(svg);
      el('line', {x1: px(-1), x2: px(1), y1: py(-2.6), y2: py(-2.6), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      LIB.txt(E.axes, px(1), py(-2.6) + 20, 'morning wind →', {size: 12.5, anchor: 'end'});
      LIB.txt(E.axes, px(-1), py(2.6) - 4, '↑ how warm', {size: 12.5});
      E.tr = K.dots(svg, N, 6.5); E.te = K.dots(svg, N, 6.5);
      E.curve = K.curve(svg, {col: COL.PURPLE, w: 3});
      E.daxis = K.axisX(svg, {x0: dx(0), x1: dx(DMAX), y: RY, ticks: K.range(0, DMAX, 3).map(d => [dx(d), String(d)]), title: 'polynomial degree'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best on validation days', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      train.forEach((p, i) => { LIB.moveTo(E.tr[i], px(p.x), py(clamp(yv(p, s.lever), -2.6, 2.6))); K.paint(E.tr[i], {fill: COL.BLUE, vis: s.show}); });
      test.forEach((p, i) => { LIB.moveTo(E.te[i], px(p.x), py(clamp(yv(p, s.lever), -2.6, 2.6))); K.paint(E.te[i], {fill: COL.PINK, vis: s.reveal}); });
      K.show(E.axes, s.show);
      const f = fit(s.x, s.lever), pts = []; for (let x = -1; x <= 1.0001; x += 0.01) pts.push([px(x), py(clamp(f(x), -2.6, 2.6))]);
      E.curve.setAttribute('d', K.pathD(pts)); K.show(E.curve, s.curve);
      K.show([E.daxis, E.knob], s.ctl); LIB.moveTo(E.knob, dx(s.x), 0); K.set(E.knob, String(s.x));
      LIB.moveTo(E.bench, dx(best(s.lever)), 0); K.show(E.bench, s.bench);
      const e = errs(s.x, s.lever);
      return {counts: [e.train.toFixed(2), e.test.toFixed(2)], show: s.reveal, total: s.slider ? 'Choose a degree using validation before checking a new sample.' : ''};
    }};
};
