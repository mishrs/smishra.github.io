'use strict';
// contingency learning (Rescorla 1968; Rescorla & Wagner 1972; Allan 1980; Alloy & Abramson 1979): on forty days you water a plant (half
// the days) or not; it thrives with chance b + ΔP after watering and b without (b, the lever; ΔP, the drag). Real control is ΔP.
// Learned control is the Rescorla–Wagner strength of the watering cue after forty days, with an always-present context cue
// (learning rate 0.1), averaged over 300 learners. Early in learning, frequent good outcomes inflate it (the outcome-density effect); rare ones deflate it
LIB.sims['contingency-learning'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const D = 40, L = 300, ALPHA = 0.1, DMAX = 0.5;
  const RX0 = 720, RX1 = 950, RY = 340, dx = K.lin(0, DMAX, RX0, RX1);
  const r = rng(239), U = []; for (let k = 0; k < L; k++) { const d = []; for (let t = 0; t < D; t++) d.push([r(), r()]); U.push(d); }
  const days = (k, dp, b) => U[k].map(([ua, uo], t) => { const act = t % 2 === 0, p = clamp(b + (act ? dp : 0), 0, 1); return {act, good: uo < p}; });
  const learn = (dp, b) => { let sum = 0; for (let k = 0; k < L; k++) { let vc = 0, va = 0;
      for (const d of days(k, dp, b)) { const pred = vc + (d.act ? va : 0), err = (d.good ? 1 : 0) - pred; vc += ALPHA * err; if (d.act) va += ALPHA * err; }
      sum += va; } return sum / L; };
  const real = (dp, b) => clamp(b + dp, 0, 1) - b;
  const cell = (i, n) => [190 + (i % 2) * 230 + (n % 8) * 22, 150 + (i >> 1) * 120 + Math.floor(n / 8) * 22];
  let E = {};
  return {
    counters: [{label: 'control you have learned', sub: 'points of difference watering seems to make', col: COL.CORAL},
      {label: 'control you really have', sub: 'points: thriving days with it, minus without (ΔP)', col: COL.BLUE}],
    lever: {name: 'how often the plant thrives anyway', min: 0.1, max: 0.85, step: 0.05, fmt: v => Math.round(v * 100) + '% of days'},
    init: {x: 0.3, lever: 0.4, show: false, ctl: false, bench: false, slider: false},
    track: {x0: dx(0), x1: dx(DMAX), toX: s => dx(s.x), fromX: p => Math.round(clamp(dx.inv(p), 0, DMAX) * 20) / 20},
    decision: {"key": "Left · watered. Right · no water. Top · thriving.", "step": 2, "label": "Watering benefit pts", "ask": "If plants thrive almost every day, can watering feel more helpful than it is?", "choices": ["Yes", "No"], "why": "Frequent good days can reinforce watering while the learner is still figuring out the background rate."},
    beats: [
      {set: {show: true}, cap: 'Forty days of watering a plant or not, and the plant thriving or not. Each square is a day, sorted into the four combinations.'},
      {set: {ctl: true}, cap: "The squares show one 40-day history. Learned control averages 300 simulated learners. Compare what they learn with the actual change in success."},
      {set: {bench: true}, cap: 'Real control is how much more often the plant thrives when watered than when not: the gap between the two columns. Animals and people learn this gap, called contingency.'},
      {set: {x: 0}, cap: 'Make watering useless: both columns thrive at about the same rate, yet after forty days you have still learned a little control that isn\'t there.'},
      {set: {slider: true}, cap: 'What if the plant thrived most days anyway? Try the slider.'},
      {set: {lever: 0.8}, cap: 'When thriving is common, useless watering is followed by many good days, and learning credits it with control it lacks.'},
      {set: {x: 0.15}, cap: 'With a little real control on a sea of good days, you learn more than you have: an illusion of control. Where good outcomes are rare, the error runs the other way, and real control goes unnoticed.'},
      {explore: true, cap: "At 80% background success try adding 50 points. How much room is really left?"}],
    probe: s => ({learned: learn(s.x, s.lever), real: real(s.x, s.lever)}),
    build(svg) {
      E.grid = K.group(svg);
      LIB.txt(E.grid, 190 + 80, 118, 'watered', {size: 13.5, anchor: 'middle'}); LIB.txt(E.grid, 420 + 80, 118, 'didn\'t', {size: 13.5, anchor: 'middle'});
      LIB.txt(E.grid, 176, 190, 'thrived', {size: 13.5, anchor: 'end'}); LIB.txt(E.grid, 176, 310, 'didn\'t', {size: 13.5, anchor: 'end'});
      el('line', {x1: 180, x2: 600, y1: 255, y2: 255, stroke: COL.LIGHT}, E.grid); el('line', {x1: 400, x2: 400, y1: 130, y2: 380, stroke: COL.LIGHT}, E.grid);
      E.sq = Array.from({length: D}, () => el('rect', {class: 'mv', width: 17, height: 17, rx: 3}, svg));
      E.rate = K.label(svg, 190, 400, '', {size: 13});
      E.daxis = K.axisX(svg, {x0: dx(0), x1: dx(DMAX), y: RY, ticks: [[dx(0), 'none'], [dx(0.25), '25 pts'], [dx(0.5), '50 pts']], title: 'real control (ΔP)'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'no control', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const ds = days(0, s.x, s.lever), n = [0, 0, 0, 0];
      ds.forEach((d, t) => { const i = (d.good ? 0 : 2) + (d.act ? 0 : 1), [x, y] = cell(i, n[i]++); LIB.moveTo(E.sq[t], x, y);
        E.sq[t].setAttribute('fill', d.good ? COL.MINT : COL.LIGHT); K.show(E.sq[t], s.show); });
      K.show(E.grid, s.show);
      const ga = ds.filter(d => d.act && d.good).length, gn = ds.filter(d => !d.act && d.good).length;
      K.set(E.rate, `thrived: ${ga} of 20 days watered, ${gn} of 20 not`); K.show(E.rate, s.bench);
      K.show([E.daxis, E.knob], s.ctl); LIB.moveTo(E.knob, dx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + ' pts');
      LIB.moveTo(E.bench, dx(0), 0); K.show(E.bench, s.bench);
      return {counts: [Math.round(learn(s.x, s.lever) * 100), Math.round(real(s.x, s.lever) * 100)], show: s.ctl, total: s.x+s.lever>1.00001 ? 'Success reaches 100%. The actual gain stops here.' : 'One plant shown · learning averaged over 300 histories'};
    }};
};
