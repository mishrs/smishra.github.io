'use strict';
// learning from feedback (delta rule): guess += rate × (outcome − guess); drag the learning rate; lever: how much one avocado varies
LIB.sims['learning-from-feedback'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const T = 40, TRUE = 4, START = 9;                      // ripe in four days on average; you start out guessing nine
  const tx = K.lin(0, T, 90, 690), dy = K.lin(0, 10, 300, 100), RX0 = 730, RX1 = 950, RY = 250;
  const ax = K.lin(0.02, 1, RX0, RX1);
  const r = rng(7), z = []; for (let t = 0; t < T; t++) z.push(clamp(gauss(r), -2.5, 2.5));
  const outcome = (t, sd) => TRUE + sd * z[t];
  const path = (a, sd) => { const g = [START]; for (let t = 0; t < T; t++) g.push(g[t] + a * (outcome(t, sd) - g[t])); return g; };
  const errs = (a, sd) => { const g = path(a, sd); let early = 0, late = 0;
    for (let t = 0; t < T; t++) { const e = Math.abs(g[t] - TRUE); if (t < 10) early += e; else late += e; } return {early: early / 10, late: late / 30}; };
  const best = sd => K.argbest(a => { const e = errs(a, sd); return e.early * 10 + e.late * 30; }, K.range(0.02, 1, 0.02));
  let E = {};
  return {
    counters: [{label: 'miss while learning', sub: 'average days off, first ten avocados', col: COL.CYAN},
      {label: 'miss once learned', sub: 'average days off, the next thirty', col: COL.PINK}],
    lever: {name: 'how much one avocado varies', min: 0.3, max: 3, step: 0.1, fmt: v => '±' + v.toFixed(1) + ' days'},
    init: {x: 0.1, lever: 1.5, show: false, guess: false, truth: false, ctl: false, bench: false, slider: false},
    track: {x0: ax(0.02), x1: ax(1), toX: s => ax(s.x), fromX: px => Math.round(clamp(ax.inv(px), 0.02, 1) * 50) / 50},
    decision: {"key": "Each step right is another avocado. Height shows days to ripen.", "step": 3, "label": "Learning rate %", "ask": "One avocado ripens unusually early. Replace your estimate with that day?", "choices": ["Replace it", "Adjust partly"], "why": "A large update corrects a poor starting guess quickly but follows the noise too."},
    beats: [
      {set: {show: true}, cap: 'You buy forty avocados, one at a time. Each dot is how many days one took to ripen.'},
      {set: {guess: true}, cap: 'The line is your guess before each one. You start out guessing nine days.'},
      {set: {truth: true}, cap: 'They take four days on average. Each cut-open avocado tells you how wrong your last guess was.'},
      {set: {ctl: true}, cap: 'After each one you move your guess part of the way toward what happened. This sets how far: your learning rate.'},
      {set: {x: 0.9}, cap: 'Move nearly all the way: you learn fast, then chase every odd avocado up and down.'},
      {set: {bench: true}, cap: "The marker minimizes total days off the hidden four-day mean across forty guesses. Each avocado can still ripen earlier or later."},
      {set: {x: 'best'}, cap: 'Fast enough to leave a wrong start behind, slow enough not to chase noise.'},
      {set: {slider: true}, cap: 'What if avocados varied less? Try the slider.'},
      {set: {lever: 0.4}, cap: 'With steady avocados each one tells you more, and the best rate rises.'},
      {explore: true, cap: "Compare the first ten guesses with the next thirty. When do large updates start hurting?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...errs(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.axes = K.axisX(svg, {x0: tx(0), x1: tx(T), y: 300, ticks: [[tx(0), 'first'], [tx(T), 'fortieth avocado']]});
      E.yax = K.axisY(svg, {x: tx(0) - 8, y0: dy(0), y1: dy(10), ticks: [0, 4, 8].map(v => [dy(v), v + ' d'])});
      E.truth = K.hline(svg, {x0: tx(0), x1: tx(T), label: 'four days on average', dash: true});
      E.dots = K.dots(svg, T, 5);
      E.guess = K.curve(svg, {col: COL.PURPLE, w: 3});
      E.raxis = K.axisX(svg, {x0: ax(0.02), x1: ax(1), y: RY, ticks: [[ax(0.02), 'barely'], [ax(1), 'all the way']], title: 'learning rate'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      for (let t = 0; t < T; t++) { LIB.moveTo(E.dots[t], tx(t + 0.5), dy(clamp(outcome(t, s.lever), 0, 10))); K.paint(E.dots[t], {fill: COL.MID, vis: s.show}); }
      K.show([E.axes, E.yax], s.show);
      const g = path(s.x, s.lever); E.guess.setAttribute('d', K.pathD(g.slice(0, T).map((v, t) => [tx(t + 0.5), dy(clamp(v, 0, 10))]))); K.show(E.guess, s.guess);
      LIB.moveTo(E.truth, 0, dy(TRUE)); K.show(E.truth, s.truth);
      K.show([E.raxis, E.knob], s.ctl); LIB.moveTo(E.knob, ax(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      LIB.moveTo(E.bench, ax(best(s.lever)), 0); K.show(E.bench, s.bench);
      const e = errs(s.x, s.lever);
      return {counts: [e.early.toFixed(1), e.late.toFixed(1)], show: s.ctl, total: ''};
    }};
};
