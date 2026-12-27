'use strict';
// multiple comparisons: a threshold for a hit across many tests; two mistakes; lever: how many charms you test
LIB.sims['multiple-comparisons'] = () => {
  const {COL, rng, gauss, clamp} = LIB, K = LIB.kit;
  const MAX = 100, REAL = [3, 11], EFF = 2.8;              // two of the charms really help; the rest do nothing
  const xp = K.lin(-3, 6, 70, 950), AX = 330;
  const r = rng(21), ch = [];
  for (let i = 0; i < MAX; i++) ch.push({e: clamp(gauss(r), -2.9, 3.4), j: r()});
  const real = i => REAL.includes(i);
  const z = i => (real(i) ? EFF : 0) + ch[i].e;
  const tally = (x, m) => { let fa = 0, miss = 0; for (let i = 0; i < m; i++) { const h = z(i) > x;
    if (h && !real(i)) fa++; if (!h && real(i)) miss++; } return {fa, miss}; };
  const best = m => K.argbest(x => { const t = tally(x, m); return t.fa + t.miss; }, K.range(0, 6, 0.05));
  // the chance that at least one useless charm crosses the line, if each crosses with probability p
  const pAbove = x => 0.5 * (1 - erf(x / Math.SQRT2));
  function erf(v) { const t = 1 / (1 + 0.3275911 * Math.abs(v)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t
    - 0.284496736) * t + 0.254829592) * t * Math.exp(-v * v); return v >= 0 ? y : -y; }
  let E = {};
  return {
    counters: [{label: 'chance hits', sub: 'useless charms that crossed', col: COL.CYAN},
      {label: 'real effects missed', sub: 'charms that help, below the line', col: COL.PINK}],
    lever: {name: 'how many charms you test', min: 20, max: 100, step: 10, fmt: v => v + ' charms'},
    init: {x: 1.96, lever: 20, show: false, line: false, reveal: false, bench: false, slider: false},
    track: {x0: xp(-3), x1: xp(6), toX: s => xp(s.x), fromX: px => clamp(xp.inv(px), -3, 6)},
    decision: {"key": "Right means a larger apparent improvement on the exam.", "step": 3, "label": "Threshold z", "ask": "If you test 100 charms at the same cutoff, will flukes be easier to find?", "choices": ["Easier", "Harder"], "why": "Each useless charm gets another chance to cross the line. The chance of at least one fluke grows."},
    beats: [
      {set: {show: true}, cap: 'You test twenty lucky charms on your exam scores. Each dot is one charm: further right, a bigger boost.'},
      {set: {line: true}, cap: 'The usual rule calls a charm a hit past this line, where a useless charm lands one time in forty.'},
      {set: {reveal: true}, cap: 'Now the truth: two charms really help, in wine. The rest do nothing, and one still crossed the line.'},
      {set: {slider: true}, cap: 'What if you tested many more charms? Try the slider.'},
      {set: {lever: 100}, cap: 'Test a hundred: more useless charms cross the line by chance alone, and the hits fill with flukes.'},
      {set: {bench: true}, cap: "Knowing which charms work, we can minimize total mistakes in hindsight. A real study needs its error rule before the results arrive."},
      {set: {x: 'best'}, cap: "False hits fall from three to zero. One real effect is missed either way. A higher bar can cost real discoveries in other samples."},
      {explore: true, cap: "With 100 tests find a cutoff keeping the chance of any fluke below 5%. Which real effects survive?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    build(svg) {
      E.shade = LIB.el('rect', {class: 'mv', x: 0, y: 92, width: 0, height: AX - 92, fill: '#F7F1F4'}, svg);
      E.axis = K.axisX(svg, {x0: xp(-3), x1: xp(6), y: AX, ticks: [[xp(-3), 'worse'], [xp(0), 'no change'], [xp(6), 'much better']],
        title: 'how much the charm seemed to raise your score'});
      E.dots = K.dots(svg, MAX, 6.5);
      E.bench = K.marker(svg, {y: AX + 52, label: 'hindsight minimum'});
      E.line = K.handle(svg, {y0: 96, y1: AX + 6, label: 'hit →', knobY: AX + 6});
    },
    render(s) {
      ch.forEach((c, i) => { const on = i < s.lever, h = z(i) > s.x, wrong = s.reveal && s.line && h !== real(i);
        LIB.moveTo(E.dots[i], xp(z(i)), real(i) && s.reveal ? 290 : 110 + c.j * 160);
        K.paint(E.dots[i], {fill: s.reveal ? (real(i) ? COL.PINK : COL.CYAN) : COL.MID, ring: wrong ? 2 : 0,
          op: s.reveal && s.line && !wrong ? 0.35 : 1, vis: s.show && on}); });
      K.show(E.axis, s.show); LIB.moveTo(E.line, xp(s.x), 0); K.show(E.line, s.line);
      E.shade.setAttribute('x', xp(s.x)); E.shade.setAttribute('width', Math.max(0, xp(6) - xp(s.x))); K.show(E.shade, s.line);
      LIB.moveTo(E.bench, xp(best(s.lever)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever), p = 1 - Math.pow(1 - pAbove(s.x), s.lever - REAL.length);
      return {counts: [t.fa, t.miss], show: s.reveal,
        total: `independent normal tests · chance of a fluke: ${Math.round(p * 100)}%`};
    }};
};
