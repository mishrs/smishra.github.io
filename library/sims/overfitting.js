'use strict';
// overfitting, the plain version: twelve days of last month's weather and a rule that predicts warmth from the morning wind.
// The rule gets more bends until it threads every day; then new days arrive and one counter shows how far the rule misses
// them. The payoff: the nine-bend rule, the straight line and the best rule. The slider (how much the weather jumps around)
// is left for exploring.
LIB.sims['overfitting'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 12, DMAX = 9;
  const px = K.lin(-1, 1, 90, 650), py = K.lin(-2.6, 2.6, 380, 96), RX0 = 720, RX1 = 950, RY = 250, dx = K.lin(0, DMAX, RX0, RX1);
  const truth = x => 1.3 * Math.sin(2.4 * x) + 0.3 * x;         // the real pattern in the weather
  const r = rng(19), train = [], test = [];
  for (let i = 0; i < N; i++) train.push({x: -1 + 2 * (i + 0.5) / N + 0.04 * gauss(r), e: gauss(r)});
  for (let i = 0; i < N; i++) test.push({x: -1 + 2 * (i + 0.25) / N, e: gauss(r)});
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
    counters: [{label: 'average miss on new days', sub: '', col: COL.PINK}],
    lever: {name: 'how much the weather jumps around', min: 0.1, max: 0.8, step: 0.05, fmt: v => v < 0.3 ? 'a little' : v < 0.55 ? 'some' : 'a lot'},
    init: {x: 1, lever: 0.35, show: false, curve: false, reveal: false, count: false},
    track: {x0: dx(0), x1: dx(DMAX), toX: s => dx(s.x), fromX: px2 => Math.round(clamp(dx.inv(px2), 0, DMAX))},
    beats: [
      {set: {show: true}, cap: 'each dot is a day last month: wind against warmth'},
      {set: {curve: true}, cap: 'the AI\'s model predicts warmth from wind: a straight line'},
      {set: {x: 3}, cap: 'give its model three bends and it follows the pattern'},
      {set: {x: 9}, cap: 'give it nine bends and it matches every day'},
      {set: {reveal: true}, cap: 'new days arrive from the same weather'},
      {set: {count: true}, cap: 'the nine-bend model misses new days by 3.9°'},
      {set: {x: 1}, cap: 'the straight line misses them by 2.7°'},
      {set: {x: 'best'}, cap: 'a model with three bends misses them least: 1.8°'},
      {explore: true, cap: 'a model that matches every past day predicts new ones worse'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...errs(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.axes = K.group(svg);
      el('line', {x1: px(-1), x2: px(1), y1: py(-2.6), y2: py(-2.6), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      LIB.txt(E.axes, px(1), py(-2.6) + 22, 'morning wind →', {size: 17, anchor: 'end'});
      LIB.txt(E.axes, px(-1), py(2.6) - 6, '↑ how warm', {size: 17});
      E.tr = K.dots(svg, N, 9); E.te = K.dots(svg, N, 9);
      E.curve = K.curve(svg, {col: COL.PURPLE, w: 4});
      E.daxis = K.axisX(svg, {x0: dx(0), x1: dx(DMAX), y: RY, ticks: K.range(0, DMAX, 3).map(d => [dx(d), String(d)]), title: 'bends in the rule', size: 15});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      train.forEach((p, i) => { LIB.moveTo(E.tr[i], px(p.x), py(clamp(yv(p, s.lever), -2.6, 2.6))); K.paint(E.tr[i], {fill: COL.DARK, vis: s.show}); });
      test.forEach((p, i) => { LIB.moveTo(E.te[i], px(p.x), py(clamp(yv(p, s.lever), -2.6, 2.6))); K.paint(E.te[i], {fill: COL.PINK, vis: s.reveal}); });
      K.show(E.axes, s.show);
      const f = fit(s.x, s.lever), pts = []; for (let x = -1; x <= 1.0001; x += 0.01) pts.push([px(x), py(clamp(f(x), -2.6, 2.6))]);
      E.curve.setAttribute('d', K.pathD(pts)); K.show(E.curve, s.curve);
      K.show([E.daxis, E.knob], s.curve); LIB.moveTo(E.knob, dx(s.x), 0); K.set(E.knob, String(s.x));
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: COL.DARK, label: 'a day last month'});
      if (s.curve) legend.push({mark: 'line', col: COL.PURPLE, label: 'the rule'});
      if (s.reveal) legend.push({mark: 'dot', col: COL.PINK, label: 'a new day'});
      const e = errs(s.x, s.lever);
      return {counts: [(5 * e.test).toFixed(1) + '°'], show: s.count, legend, slider: s.lever !== 0.35};
    }};
};
