'use strict';
// comparative judgment (Thurstone 1927; decision by sampling, Stewart, Chater & Brown 2006), the plain version: thirty pairs of
// wines whose true difference d is fixed in the code (δ·d, δ the lever). Side by side, the judged difference is
// δ·d + 0.1·z₁. Tasted w weeks apart, each wine is rated against a remembered standard that drifts with the gap, adding
// 0.5·√(2w) of noise: judged δ·d + 0.1·z₁ + 0.5·√(2w)·z₂. A pair is ranked the wrong way round when the judged difference has
// the wrong sign. One counter: pairs ranked wrong.
LIB.sims['comparative-judgment'] = () => {
  const {COL, rng, gauss, clamp} = LIB, K = LIB.kit;
  const N = 30, SP = 0.1, DRIFT = 0.5, WMAX = 4;
  const jx = K.lin(-3, 3, 100, 600), RX0 = 690, RX1 = 930, RY = 250, wx = K.lin(0, WMAX, RX0, RX1);
  // true differences evenly spread from small to large (alternating which wine is better); tasting noise from a seeded draw
  const r = rng(9), P = []; for (let i = 0; i < N; i++) { const k = (i * 7) % N; P.push({d: (i % 2 ? 1 : -1) * (0.1 + 1.4 * (k + 0.5) / N), z1: gauss(r), z2: gauss(r)}); }
  const judged = (p, s) => s.lever * p.d + SP * p.z1 + DRIFT * Math.sqrt(2 * s.x) * p.z2;
  const wrong = s => P.filter(p => Math.sign(judged(p, s)) !== Math.sign(p.d)).length;
  let E = {};
  return {
    counters: [{label: 'pairs ranked the wrong way round', sub: '', col: COL.CORAL}],
    lever: {name: 'how different the wines really are', min: 0.2, max: 2, step: 0.1, fmt: v => v < 0.6 ? 'barely' : v < 1.2 ? 'somewhat' : 'very'},
    init: {x: 2, lever: 0.5, show: false, truth: false, count: false},
    track: {x0: wx(0), x1: wx(WMAX), toX: s => wx(s.x), fromX: px => Math.round(clamp(wx.inv(px), 0, WMAX))},
    beats: [
      {set: {show: true}, cap: 'each dot is a pair of wines: right means you liked the first'},
      {set: {truth: true}, cap: 'coral pairs came out the wrong way round'},
      {set: {count: true}, cap: 'tasted two weeks apart, 10 of the 30 pairs come out wrong'},
      {set: {x: 0}, cap: 'taste each pair side by side: only 1 wrong'},
      {set: {x: 4}, cap: 'taste them a month apart: 12 wrong'},
      {set: {lever: 1.5}, cap: 'if the wines differed a lot, a month apart gets 7 wrong'},
      {explore: true, cap: 'compare side by side; memory blurs small differences'}],
    probe: s => ({wrong: wrong(s)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: jx(-3), x1: jx(3), y: 392, ticks: [[jx(-2.6), '← liked the second'], [jx(2.6), 'liked the first →']], size: 17});
      E.mid = K.vline(svg, {y0: 104, y1: 392, label: '', labelY: 98});
      E.dots = K.dots(svg, N, 7);
      E.waxis = K.axisX(svg, {x0: wx(0), x1: wx(WMAX), y: RY, ticks: [[wx(0), 'side by side'], [wx(WMAX), '4 weeks']],
        title: 'weeks between tastings', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      P.forEach((p, i) => { const j = judged(p, s), bad = Math.sign(j) !== Math.sign(p.d);
        LIB.moveTo(E.dots[i], jx(clamp(j, -2.9, 2.9)), 112 + i * 9.3);
        K.paint(E.dots[i], {fill: s.truth && bad ? COL.CORAL : COL.MID, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.mid, jx(0), 0); K.show(E.mid, s.show);
      K.show([E.waxis, E.knob], s.x !== 2 || s.lever !== 0.5); LIB.moveTo(E.knob, wx(s.x), 0);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: COL.MID, label: 'one pair of wines'});
      if (s.truth) legend.push({mark: 'dot', col: COL.CORAL, label: 'ranked the wrong way'});
      return {counts: [wrong(s)], show: s.count, legend, slider: s.lever !== 0.5};
    }};
};
