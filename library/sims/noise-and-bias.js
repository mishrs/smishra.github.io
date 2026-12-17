'use strict';
// noise and bias, the plain version: thirty mornings weighing the same 1 kg bag of flour, each reading's wobble fixed in the
// code (bell-shaped, centred on zero). The scale reads 40 g heavy on average (bias) and wanders around that (noise). The typical
// miss is the root of the average squared error: offset squared plus scatter squared. Subtracting 40 g removes the bias;
// only a steadier scale removes the noise.
LIB.sims['noise-and-bias'] = () => {
  const {COL, rng, clamp} = LIB, K = LIB.kit;
  const TRUE = 1000, OFF = 40;
  const Q = [-2.13, -1.64, -1.38, -1.19, -1.04, -0.9, -0.78, -0.67, -0.57, -0.48, -0.39, -0.3, -0.21, -0.13, -0.04,
    0.04, 0.13, 0.21, 0.3, 0.39, 0.48, 0.57, 0.67, 0.78, 0.9, 1.04, 1.19, 1.38, 1.64, 2.13];
  const N = Q.length, xg = K.lin(900, 1120, 100, 900), cx = K.lin(0, 80, 640, 900), AX = 300, CY = 392;
  const r = rng(4), days = Q.map(e => ({e, j: r()}));
  const read = (d, s) => TRUE + OFF + s.lever * d.e - s.x;
  const stats = s => { const v = days.map(d => read(d, s)), m = v.reduce((a, b) => a + b, 0) / N;
    const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / N); return {m, off: m - TRUE, sd, miss: Math.hypot(m - TRUE, sd)}; };
  let E = {};
  return {
    counters: [{label: 'typical miss, in grams', sub: '', col: COL.CORAL}],
    lever: {name: 'how much the scale wanders', min: 4, max: 40, step: 1, fmt: v => '±' + v + ' g'},
    init: {x: 0, lever: 25, show: false, target: false, mean: false, miss: false},
    track: {x0: cx(0), x1: cx(80), toX: s => cx(s.x), fromX: px => Math.round(clamp(cx.inv(px), 0, 80) / 5) * 5},
    beats: [
      {set: {show: true}, cap: 'each dot is one morning\'s weighing of a 1 kg bag of flour'},
      {set: {target: true}, cap: 'the bag really weighs 1000 g; almost every reading misses'},
      {set: {mean: true}, cap: 'the readings centre on 1040: a steady 40 g too heavy'},
      {set: {miss: true}, cap: 'on a typical morning the scale misses by 47 g'},
      {set: {x: 40}, cap: 'take 40 g off every reading: the typical miss falls to 24 g'},
      {set: {lever: 6}, cap: 'a steadier scale cuts what is left to 6 g'},
      {explore: true, cap: 'a correction fixes the bias; only a steadier scale fixes noise'}],
    probe: s => stats(s),
    build(svg) {
      E.axis = K.axisX(svg, {x0: xg(900), x1: xg(1120), y: AX, ticks: [900, 950, 1000, 1050, 1100].map(v => [xg(v), v + ' g']), size: 17});
      E.target = K.vline(svg, {y0: 110, y1: AX, label: 'the real weight', labelY: 100});
      E.dots = K.dots(svg, N, 9);
      E.mean = K.vline(svg, {y0: 124, y1: AX, label: '', col: COL.CORAL, dash: true});
      E.caxis = K.axisX(svg, {x0: cx(0), x1: cx(80), y: CY, ticks: [[cx(0), 'take off 0 g'], [cx(80), '80 g']],
        title: 'what you take off every reading', size: 17});
      E.knob = K.knob(svg, {y: CY, label: ''});
    },
    render(s) {
      days.forEach((d, i) => { LIB.moveTo(E.dots[i], xg(clamp(read(d, s), 900, 1120)), 140 + d.j * 140);
        K.paint(E.dots[i], {fill: COL.MID, vis: s.show}); });
      const st = stats(s);
      K.show(E.axis, s.show); LIB.moveTo(E.target, xg(TRUE), 0); K.show(E.target, s.target);
      LIB.moveTo(E.mean, xg(st.m), 0); K.show(E.mean, s.mean);
      K.show([E.caxis, E.knob], s.x > 0); LIB.moveTo(E.knob, cx(s.x), 0);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: COL.MID, label: 'one morning\'s reading'});
      if (s.target) legend.push({mark: 'line', col: COL.DARK, label: 'the real weight'});
      if (s.mean) legend.push({mark: 'line', col: COL.CORAL, label: 'average reading'});
      return {counts: [Math.round(st.miss)], show: s.miss, legend, slider: s.lever !== 25};
    }};
};
