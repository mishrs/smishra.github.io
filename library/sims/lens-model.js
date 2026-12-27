'use strict';
// lens model (Brunswik 1956; Hammond 1955; Tucker 1964): forty restaurants with a true quality q (standard normal). Two cues:
// a polished sign s = a·q + √(1 − a²)·e (validity a, the lever) and a glimpse of the kitchen k = c·q + √(1 − c²)·e (validity c = 0.85).
// You judge by w·s + (1 − w)·k and call a place good when the judgment is above zero. Drag w. The regression-optimal share on the sign
// is w* = a(1 − c²) / (a(1 − c²) + c(1 − a²)): weights that follow each cue's validity, net of what the other cue already says
LIB.sims['lens-model'] = () => {
  const {COL, rng, gauss, clamp} = LIB, K = LIB.kit;
  const N = 40, C = 0.85;
  const sx = K.lin(-2.6, 2.6, 100, 640), RX0 = 720, RX1 = 950, RY = 340, wx = K.lin(0, 1, RX0, RX1);
  const r = rng(211), R = []; for (let i = 0; i < N; i++) R.push({q: gauss(r), e1: gauss(r), e2: gauss(r), j: r()});
  const cue = (p, a) => ({s: a * p.q + Math.sqrt(1 - a * a) * p.e1, k: C * p.q + Math.sqrt(1 - C * C) * p.e2});
  const judge = (p, w, a) => { const c = cue(p, a); return w * c.s + (1 - w) * c.k; };
  const wStar = a => a * (1 - C * C) / (a * (1 - C * C) + C * (1 - a * a));
  const tally = (w, a) => { let up = 0, down = 0; for (const p of R) { const j = judge(p, w, a) > 0, good = p.q > 0;
    if (j && !good) up++; if (!j && good) down++; } return {up, down}; };
  let E = {};
  return {
    counters: [{label: 'poor places judged good', sub: 'you trusted a cue that misled you', col: COL.CORAL},
      {label: 'good places judged poor', sub: 'the telling cue was there, underused', col: COL.BLUE}],
    lever: {name: 'how well a polished sign tracks quality', min: 0, max: 0.8, step: 0.05, fmt: v => 'validity ' + v.toFixed(2)},
    init: {x: 0.9, lever: 0.3, show: false, grade: false, ctl: false, bench: false, slider: false},
    track: {x0: wx(0), x1: wx(1), toX: s => wx(s.x), fromX: px => Math.round(clamp(wx.inv(px), 0, 1) * 20) / 20},
    decision: {"key": "Judgments run from poor to good. Compare with the inspection grade.", "step": 3, "label": "Weight on sign %", "ask": "A glossy sign and a messy kitchen disagree. Which cue deserves weight?", "choices": ["The vivid one", "The predictive one"], "why": "The useful cue is the one linked to actual grades. Its appearance can mislead."},
    beats: [
      {set: {show: true}, cap: 'Forty restaurants. You read each from two cues: a polished sign out front and a glimpse of the kitchen. Each dot is where a place lands in your judgment.'},
      {set: {grade: true}, cap: 'Now the inspection grades: green passed, rust failed. Right of the line is what you judged good.'},
      {set: {ctl: true}, cap: 'This sets how much you lean on the sign rather than the kitchen. The sign is vivid and easy to read, so you lean on it heavily.'},
      {set: {x: 0}, cap: 'Go by the kitchen alone: most grades come out right, because the kitchen tracks quality closely.'},
      {set: {bench: true}, cap: 'The lens model: good judgment weighs each cue by how well it tracks what you want to know. The sign adds a little; the kitchen carries the weight.'},
      {set: {x: 'best'}, cap: 'At these weights each cue counts as much as it predicts, and the mistakes left are what neither cue can tell.'},
      {set: {slider: true}, cap: 'What if the sign tracked quality better? Try the slider.'},
      {set: {lever: 0.75}, cap: 'A sign that tracks quality deserves more weight: it now tells you something the kitchen doesn\'t.'},
      {set: {x: 'best'}, cap: "The marker reflects the predictive value of each cue in the model. The best classification count in these 40 restaurants can differ."},
      {explore: true, cap: "Make the sign less reliable. Can the weight that works on average still miss this restaurant?"}],
    resolve(s) { if (s.x === 'best') s.x = Math.round(wStar(s.lever) * 20) / 20; },
    probe: s => ({...tally(s.x, s.lever), wStar: wStar(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: sx(-2.6), x1: sx(2.6), y: 380, ticks: [[sx(-2.6), 'looks poor'], [sx(2.6), 'looks good']], title: 'your judgment'});
      E.dots = K.dots(svg, N, 7);
      E.cut = K.vline(svg, {y0: 120, y1: 380, label: 'judged good →', labelY: 112});
      E.waxis = K.axisX(svg, {x0: wx(0), x1: wx(1), y: RY, ticks: [[wx(0), 'kitchen'], [wx(0.5), 'half'], [wx(1), 'sign']], title: 'what you lean on'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'by validity', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      R.forEach((p, i) => { LIB.moveTo(E.dots[i], sx(clamp(judge(p, s.x, s.lever), -2.5, 2.5)), 140 + p.j * 220);
        K.paint(E.dots[i], {fill: s.grade ? (p.q > 0 ? COL.MINT : COL.CORAL) : COL.MID, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.cut, sx(0), 0); K.show(E.cut, s.grade);
      K.show([E.waxis, E.knob], s.ctl); LIB.moveTo(E.knob, wx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '% sign');
      LIB.moveTo(E.bench, wx(wStar(s.lever)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.up, t.down], show: s.ctl, total: `${N - t.up - t.down} of ${N} grades judged right`};
    }};
};
