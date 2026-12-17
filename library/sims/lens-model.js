'use strict';
// lens model (Brunswik 1956; Hammond 1955; Tucker 1964), the plain version: thirty AI answers, each with a true correctness q
// fixed by a seeded draw. Two clues: polish (detail and references) s = a·q + √(1 − a²)·e (how well it tracks correctness, the
// lever) and whether its sources back its claims k = c·q + √(1 − c²)·e (c = 0.85). You judge by w·s + (1 − w)·k and use an
// answer where the judgment is above zero.
// The regression-optimal weight on the sign is w* = a(1 − c²) / (a(1 − c²) + c(1 − a²)): each clue counts for what it adds.
LIB.sims['lens-model'] = () => {
  const {COL, rng, gauss, clamp} = LIB, K = LIB.kit;
  const N = 30, C = 0.85, SEED = 319;
  const sx = K.lin(-2.6, 2.6, 100, 620), RX0 = 700, RX1 = 940, RY = 250, wx = K.lin(0, 1, RX0, RX1);
  const r = rng(SEED), R = []; for (let i = 0; i < N; i++) R.push({q: gauss(r), e1: gauss(r), e2: gauss(r), j: r()});
  const cue = (p, a) => ({s: a * p.q + Math.sqrt(1 - a * a) * p.e1, k: C * p.q + Math.sqrt(1 - C * C) * p.e2});
  const judge = (p, w, a) => { const c = cue(p, a); return w * c.s + (1 - w) * c.k; };
  const wStar = a => a * (1 - C * C) / (a * (1 - C * C) + C * (1 - a * a));
  const wrong = (w, a) => R.filter(p => (judge(p, w, a) > 0) !== (p.q > 0)).length;
  let E = {};
  return {
    counters: [{label: 'answers you judge wrong', sub: '', col: COL.CORAL}],
    lever: {name: 'how well polish tracks being right', min: 0, max: 0.8, step: 0.05, fmt: v => v < 0.2 ? 'barely' : v < 0.5 ? 'a little' : 'well'},
    init: {x: 0.9, lever: 0.3, show: false, grade: false, cut: false},
    track: {x0: wx(0), x1: wx(1), toX: s => wx(s.x), fromX: px => Math.round(clamp(wx.inv(px), 0, 1) * 20) / 20},
    beats: [
      {set: {show: true}, cap: 'each dot is an AI answer, placed by how good it looks to you'},
      {set: {grade: true}, cap: 'mint ones turned out correct, coral ones wrong'},
      {set: {cut: true}, cap: 'you go mostly by detail and references: 14 judged wrong'},
      {set: {x: 0}, cap: 'go only by whether its sources back it: 5 wrong'},
      {set: {x: 'best'}, cap: 'give polish a little weight too: 4 wrong'},
      {set: {lever: 0.75}, cap: 'if polish tracked being right, that mix gets 3 wrong'},
      {set: {x: 'best'}, cap: 'then lean on polish more: 2 wrong'},
      {explore: true, cap: 'weigh each clue by how well it tracks being right'}],
    resolve(s) { if (s.x === 'best') s.x = Math.round(wStar(s.lever) * 20) / 20; },
    probe: s => ({wrong: wrong(s.x, s.lever), wStar: Math.round(wStar(s.lever) * 20) / 20}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: sx(-2.6), x1: sx(2.6), y: 392, ticks: [[sx(-2.2), 'looks poor'], [sx(2.2), 'looks good']], size: 17});
      E.dots = K.dots(svg, N, 9);
      E.cut = K.vline(svg, {y0: 120, y1: 392, label: 'you use it →', labelY: 110});
      E.waxis = K.axisX(svg, {x0: wx(0), x1: wx(1), y: RY, ticks: [[wx(0), 'sources'], [wx(1), 'polish']], title: 'which clue you go by', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      R.forEach((p, i) => { LIB.moveTo(E.dots[i], sx(clamp(judge(p, s.x, s.lever), -2.5, 2.5)), 140 + p.j * 230);
        K.paint(E.dots[i], {fill: s.grade ? (p.q > 0 ? COL.MINT : COL.CORAL) : '#BDB6AF', vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.cut, sx(0), 0); K.show(E.cut, s.cut);
      const moved = s.x !== 0.9 || s.lever !== 0.3;
      K.show([E.waxis, E.knob], moved); LIB.moveTo(E.knob, wx(s.x), 0);
      const legend = [];
      if (s.show && !s.grade) legend.push({mark: 'dot', col: '#BDB6AF', label: 'one answer'});
      if (s.grade) legend.push({mark: 'dot', col: COL.MINT, label: 'correct'}, {mark: 'dot', col: COL.CORAL, label: 'wrong'});
      if (s.cut) legend.push({mark: 'line', col: COL.DARK, label: 'where you start using them'});
      return {counts: [wrong(s.x, s.lever)], show: s.cut, legend, slider: s.lever !== 0.3};
    }};
};
