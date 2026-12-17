'use strict';
// learning from feedback (the delta rule; Rescorla & Wagner 1972), the plain version: thirty avocados from one store, bought one
// at a time, each one's ripening time fixed by a seeded draw around three days (the first is fixed at two). Your guess starts at
// the AI's general answer, four days; after each avocado you move part of the way toward what happened:
// guess += rate × (outcome − guess). A slow rate keeps the wrong start; a fast one chases every odd avocado.
LIB.sims['learning-from-feedback'] = () => {
  const {COL, rng, gauss, clamp} = LIB, K = LIB.kit;
  const T = 30, TRUE = 3, START = 4, FIRST = 2;
  const tx = K.lin(0, T, 110, 620), dy = K.lin(0, 7, 392, 120), RX0 = 700, RX1 = 940, RY = 250;
  const ax = K.lin(0, 1, RX0, RX1);
  const r = rng(7), z = []; for (let t = 0; t < T; t++) z.push(clamp(gauss(r), -2.5, 2.5));
  const outcome = (t, sd) => t === 0 ? FIRST : TRUE + sd * z[t];
  const path = (a, sd) => { const g = [START]; for (let t = 0; t < T; t++) g.push(g[t] + a * (outcome(t, sd) - g[t])); return g; };
  const off = (a, sd) => { const g = path(a, sd); let e = 0; for (let t = 0; t < T; t++) e += Math.abs(g[t] - TRUE); return e / T; };
  const best = sd => K.argbest(a => off(a, sd), K.range(0.1, 1, 0.1).map(v => Math.round(v * 10) / 10));
  let E = {};
  return {
    counters: [{label: 'hours your guess is from the real average', sub: '', col: COL.PURPLE}],
    lever: {name: 'how much avocados vary', min: 0.1, max: 2.5, step: 0.1, fmt: v => '±' + v.toFixed(1) + ' days'},
    init: {x: 1, lever: 1, show: false, first: false, guess: false, truth: false, miss: false},
    track: {x0: ax(0), x1: ax(1), toX: s => ax(s.x), fromX: px => Math.round(clamp(ax.inv(px), 0.1, 1) * 10) / 10},
    beats: [
      {set: {show: true}, cap: 'each dot is how many days one avocado took to ripen'},
      {set: {first: true}, cap: 'the first one you bought was ready in two days'},
      {set: {guess: true}, cap: 'your guess: start at the AI\'s four, then jump to each result'},
      {set: {truth: true}, cap: 'avocados from this store really take three days on average'},
      {set: {miss: true}, cap: 'jumping to each result, your guess is off by 21 hours'},
      {set: {x: 0.1}, cap: 'barely moving, you stay near four for weeks: 9 hours'},
      {set: {x: 'best'}, cap: 'move 20% of the way: off by only 7 hours'},
      {set: {lever: 0.1}, cap: 'if avocados varied less, that rate is off by 3 hours'},
      {set: {x: 'best'}, cap: 'then it pays to move 50% of the way: 2 hours'},
      {explore: true, cap: 'move as far as one result deserves, not all the way'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({off: off(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.axes = K.axisX(svg, {x0: tx(0), x1: tx(T), y: 392, ticks: [[tx(0.5), 'first'], [tx(T - 0.5), 'thirtieth avocado']], size: 17});
      E.yax = K.axisY(svg, {x: tx(0) - 8, y0: dy(0), y1: dy(7), ticks: [0, 2, 4, 6].map(v => [dy(v), v + ' days'])});
      E.truth = K.hline(svg, {x0: tx(0), x1: tx(T), label: '', dash: true});
      E.dots = K.dots(svg, T, 8);
      E.guess = K.curve(svg, {col: COL.PURPLE, w: 4});
      E.raxis = K.axisX(svg, {x0: ax(0), x1: ax(1), y: RY, ticks: [[ax(0), 'barely move'], [ax(1), 'all the way']],
        title: 'how far you move your guess', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      for (let t = 0; t < T; t++) { LIB.moveTo(E.dots[t], tx(t + 0.5), dy(clamp(outcome(t, s.lever), 0, 7))); K.paint(E.dots[t], {fill: t === 0 && s.first ? COL.PINK : COL.MID, ring: t === 0 && s.first ? 3 : 0, vis: s.show}); }
      K.show([E.axes, E.yax], s.show);
      const g = path(s.x, s.lever); E.guess.setAttribute('d', K.pathD(g.slice(0, T).map((v, t) => [tx(t + 0.5), dy(clamp(v, 0, 7))]))); K.show(E.guess, s.guess);
      LIB.moveTo(E.truth, 0, dy(TRUE)); K.show(E.truth, s.truth);
      K.show([E.raxis, E.knob], s.x !== 1); LIB.moveTo(E.knob, ax(s.x), 0);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: COL.MID, label: 'days one avocado took'});
      if (s.first) legend.push({mark: 'dot', col: COL.PINK, label: 'your first avocado'});
      if (s.guess) legend.push({mark: 'line', col: COL.PURPLE, label: 'your guess'});
      if (s.truth) legend.push({mark: 'line', col: COL.DARK, label: 'the real average'});
      return {counts: [Math.round(off(s.x, s.lever) * 24)], show: s.miss, legend, slider: s.lever !== 1};
    }};
};
