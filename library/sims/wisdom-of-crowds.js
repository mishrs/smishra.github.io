'use strict';
// wisdom of crowds: blend your guess with three friends'; drag the weight on your own; lever: how much the friends copy each other
LIB.sims['wisdom-of-crowds'] = () => {
  const {COL, rng, gauss, clamp} = LIB, K = LIB.kit;
  const F = 40, TRUE = 40, SD = 6, BAD = 5;               // forty fairs; each guess misses by about 6 kg; off by more than 5 kg is bad
  const xs = K.lin(20, 60, 90, 690), RX0 = 730, RX1 = 950, RY = 250, wx = K.lin(0, 1, RX0, RX1);
  const r = rng(12), fairs = [];
  for (let i = 0; i < F; i++) fairs.push({you: gauss(r), shared: gauss(r), own: [gauss(r), gauss(r), gauss(r)], j: r()});
  // friends' errors share a common part: corr c means each friend = √c·shared + √(1−c)·own
  const est = (f, w, c) => { const fr = f.own.map(o => TRUE + SD * (Math.sqrt(c) * f.shared + Math.sqrt(1 - c) * o));
    const avg = fr.reduce((a, b) => a + b, 0) / 3; return w * (TRUE + SD * f.you) + (1 - w) * avg; };
  const stats = (w, c) => { let bad = 0, m = 0; for (const f of fairs) { const e = Math.abs(est(f, w, c) - TRUE); m += e; if (e > BAD) bad++; } return {bad, miss: m / F}; };
  // the weight that minimises expected squared error: your variance 1 against the friends' average variance (c + (1 − c)/3)
  const wStar = c => { const vf = c + (1 - c) / 3; return vf / (1 + vf); };
  let E = {};
  return {
    counters: [{label: 'fairs badly off', sub: 'more than 5 kg from the truth', col: COL.PINK},
      {label: 'average miss', sub: 'kilograms', col: COL.BLUE}],
    lever: {name: 'how much your friends copy each other', min: 0, max: 0.95, step: 0.05, fmt: v => Math.round(v * 100) + '% shared'},
    init: {x: 1, lever: 0, show: false, truth: false, ctl: false, bench: false, slider: false},
    track: {x0: wx(0), x1: wx(1), toX: s => wx(s.x), fromX: px => Math.round(clamp(wx.inv(px), 0, 1) * 20) / 20},
    decision: {"key": "The pumpkin weighs 40 kg. Left guesses are low, right guesses high.", "step": 2, "label": "Weight on your guess %", "ask": "If friends share some errors, is their average still useful?", "choices": ["Yes", "No"], "why": "The independent part of each guess still helps. More copying makes each extra guess worth less."},
    beats: [
      {set: {show: true}, cap: 'Forty fall fairs, one pumpkin each. Each dot is your guess of its weight, relative to the truth.'},
      {set: {truth: true}, cap: 'The line is the true weight. Your guesses scatter widely around it.'},
      {set: {ctl: true}, cap: 'Three friends guess too. This sets how much weight your own guess gets against their average.'},
      {set: {x: 0}, cap: 'Use only their average: three independent guesses cancel each other\'s errors, and the dots tighten.'},
      {set: {bench: true}, cap: 'The best blend counts your guess as one voice among four.'},
      {set: {x: 'best'}, cap: 'Averaging works because independent errors point in different directions.'},
      {set: {slider: true}, cap: 'What if your friends copied each other before guessing? Try the slider.'},
      {set: {lever: 0.8}, cap: 'When they copy, their errors move together, three guesses act like one, and your own guess deserves more weight.'},
      {set: {x: 'best'}, cap: "Shared errors survive averaging. At 80% shared error, averaging three friends still cuts variance by about 13% compared with one friend."},
      {explore: true, cap: "At 80% shared error compare trusting yourself completely with giving yourself about half the weight."}],
    resolve(s) { if (s.x === 'best') s.x = Math.round(wStar(s.lever) * 20) / 20; },
    probe: s => ({...stats(s.x, s.lever), wStar: wStar(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: xs(20), x1: xs(60), y: 300, ticks: [20, 30, 40, 50, 60].map(v => [xs(v), v + ' kg'])});
      E.truth = K.vline(svg, {y0: 104, y1: 300, label: 'the true weight', labelY: 96});
      E.dots = K.dots(svg, F, 6.5);
      E.waxis = K.axisX(svg, {x0: wx(0), x1: wx(1), y: RY, ticks: [[wx(0), 'their average'], [wx(1), 'your guess']], title: 'weight on your own guess'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      fairs.forEach((f, i) => { const v = est(f, s.x, s.lever), bad = Math.abs(v - TRUE) > BAD;
        LIB.moveTo(E.dots[i], xs(clamp(v, 20, 60)), 120 + f.j * 160);
        K.paint(E.dots[i], {fill: s.truth && bad ? COL.PINK : COL.MID, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.truth, xs(TRUE), 0); K.show(E.truth, s.truth);
      K.show([E.waxis, E.knob], s.ctl); LIB.moveTo(E.knob, wx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      LIB.moveTo(E.bench, wx(wStar(s.lever)), 0); K.show(E.bench, s.bench);
      const st = stats(s.x, s.lever);
      return {counts: [st.bad, st.miss.toFixed(1)], show: s.truth, total: ''};
    }};
};
