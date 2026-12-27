'use strict';
// beauty contest (level-k, Nagel 1995): guess 2/3 of the average. Level 0 guesses at random (average 50); level k guesses
// 50·(2/3)^k. Forty co-workers with levels drawn from a Poisson(τ) (Camerer, Ho & Chong 2004); drag your level;
// the best level is the one whose guess lands nearest the actual target; lever: τ, the co-workers' average depth
LIB.sims['beauty-contest'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, KMAX = 8;
  const gx = K.lin(0, 100, 100, 640), RX0 = 720, RX1 = 950, RY = 340, kx = K.lin(0, KMAX, RX0, RX1);
  const pois = (k, t) => { let f = 1; for (let j = 2; j <= k; j++) f *= j; return Math.exp(-t) * Math.pow(t, k) / f; };
  const g = K.range(0, KMAX, 1).map(k => 50 * Math.pow(2 / 3, k)), guesses = () => g;
  const r = rng(109), pl = []; for (let i = 0; i < N; i++) pl.push({u: r(), noise: r(), j: r()});
  const level = (u, t) => { let c = 0; for (let k = 0; k <= KMAX; k++) { c += pois(k, t); if (u < c) return k; } return KMAX; };
  const guessOf = (p, t) => { const k = level(p.u, t), g = guesses(t); return k === 0 ? 100 * p.noise : clamp(g[k] + (p.noise - 0.5) * 6, 0, 100); };
  const target = t => 2 / 3 * pl.reduce((a, p) => a + guessOf(p, t), 0) / N;
  const best = t => { const g = guesses(t), tg = target(t); return K.argbest(k => Math.abs(g[k] - tg), K.range(0, KMAX, 1)); };
  let E = {};
  return {
    counters: [{label: 'too high', sub: 'points: you assumed others think less than they do', col: COL.CORAL},
      {label: 'too low', sub: 'points: you assumed others think more than they do', col: COL.BLUE}],
    lever: {name: 'how deeply your co-workers reason', min: 0.5, max: 4, step: 0.25, fmt: v => 'τ = ' + v.toFixed(2)},
    init: {x: 0, lever: 1.5, show: false, target: false, ctl: false, bench: false, slider: false},
    track: {x0: kx(0), x1: kx(KMAX), toX: s => kx(s.x), fromX: px => Math.round(clamp(kx.inv(px), 0, KMAX))},
    decision: {"key": "Guesses range from 0 to 100. Watch the group target.", "step": 3, "label": "Reasoning steps", "ask": "If colleagues barely reason ahead, should you go all eight steps?", "choices": ["Go all eight", "Stay near the group"], "why": "You need to land near two-thirds of this group’s average. A guess near zero can overshoot."},
    beats: [
      {set: {show: true}, cap: 'An office game: everyone guesses a number from 0 to 100, and the winner is closest to two-thirds of the average. Each dot is a co-worker\'s guess.'},
      {set: {target: true}, cap: 'The line is the winning number: two-thirds of their average.'},
      {set: {ctl: true}, cap: 'You reason in steps: "they\'ll guess about 50, so I\'ll say 33; but they\'ll think that too, so 22…". This sets how many steps. At zero steps you guess 50.'},
      {set: {x: KMAX}, cap: 'Reason all the way down and you head toward zero, the game-theory answer. Against real co-workers, that is far too low.'},
      {set: {bench: true}, cap: 'The winning guess comes from reasoning one or two steps beyond the typical co-worker. Economists call this level-k reasoning.'},
      {set: {x: 'best'}, cap: "Two steps bring you closest among these nine guesses. A different group can reward a different depth."},
      {set: {slider: true}, cap: 'What if your co-workers reasoned more deeply? Try the slider.'},
      {set: {lever: 3.5}, cap: 'Among deeper thinkers, the target drops, and the winning level rises.'},
      {set: {x: 'best'}, cap: 'The best guess tracks how this group thinks.'},
      {explore: true, cap: "Find the closest guess. Increase the group’s reasoning depth and try to keep your lead."}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({target: target(s.lever), yours: guesses(s.lever)[s.x], best: best(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: gx(0), x1: gx(100), y: 380, ticks: [0, 25, 50, 75, 100].map(v => [gx(v), String(v)]), title: ''});
      E.dots = K.dots(svg, N, 6.5);
      E.target = K.vline(svg, {y0: 110, y1: 380, label: '⅔ of the average', labelY: 102});
      E.you = K.vline(svg, {y0: 126, y1: 380, label: 'your guess', labelY: 120, col: COL.PURPLE});
      E.kaxis = K.axisX(svg, {x0: kx(0), x1: kx(KMAX), y: RY, ticks: K.range(0, KMAX, 1).map(k => [kx(k), String(k)]), title: 'steps of reasoning'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best here', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const t = s.lever, tg = target(t), mine = guesses(t)[s.x];
      pl.forEach((p, i) => { LIB.moveTo(E.dots[i], gx(guessOf(p, t)), 150 + p.j * 200); K.paint(E.dots[i], {fill: COL.MID, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.target, gx(tg), 0); K.show(E.target, s.target);
      LIB.moveTo(E.you, gx(mine), 0); K.show(E.you, s.ctl);
      K.show([E.kaxis, E.knob], s.ctl); LIB.moveTo(E.knob, kx(s.x), 0); K.set(E.knob, String(s.x));
      LIB.moveTo(E.bench, kx(best(t)), 0); K.show(E.bench, s.bench);
      const d = mine - tg;
      return {counts: [d > 0 ? d.toFixed(0) : '0', d < 0 ? (-d).toFixed(0) : '0'], show: s.ctl, total: `target ${tg.toFixed(0)}, you ${mine.toFixed(0)}`};
    }};
};
