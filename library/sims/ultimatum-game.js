'use strict';
// ultimatum game (Güth, Schmittberger & Schwarze 1982; inequity aversion, Fehr & Schmidt 1999), the plain version: you split $20
// with thirty classmates, one game each. You propose an offer x (the drag); a classmate accepts if x is at least their minimum,
// m = 20·α/(1 + 2α), where α (how much being behind bothers them) is fixed in the code, spread from 0 to 2L (L, the lever).
// A rejection leaves you both with nothing. One counter: dollars you keep over the thirty games.
LIB.sims['ultimatum-game'] = () => {
  const {COL, rng, clamp} = LIB, K = LIB.kit;
  const N = 30, POT = 20;
  const ox = K.lin(0, 10, 100, 620);
  const r = rng(103), cls = []; for (let i = 0; i < N; i++) cls.push({q: 2 * (((i * 11) % N) + 0.5) / N, j: r()});
  const minOf = (c, L) => { const a = L * c.q; return POT * a / (1 + 2 * a); };
  const keep = s => cls.reduce((t, c) => t + (s.x >= minOf(c, s.lever) ? POT - s.x : 0), 0);
  const best = L => K.argbest(x => -keep({x, lever: L}), K.range(1, 10, 1));
  let E = {};
  return {
    counters: [{label: 'dollars you keep over thirty games', sub: '', col: COL.MINT}],
    lever: {name: 'how much being behind bothers people', min: 0, max: 1, step: 0.1, fmt: v => v === 0 ? 'not at all' : v < 0.4 ? 'a little' : 'a lot'},
    init: {x: 5, lever: 0.5, show: false, line: false, count: false},
    track: {x0: ox(0), x1: ox(10), toX: s => ox(s.x), fromX: px => Math.round(clamp(ox.inv(px), 0, 10))},
    beats: [
      {set: {show: true}, cap: 'each dot is a classmate: the smallest offer they\'d accept'},
      {set: {line: true}, cap: 'you offer $5 of the $20: classmates left of the line say yes'},
      {set: {count: true}, cap: 'over thirty games, you keep $225'},
      {set: {x: 1}, cap: 'offer $1: almost everyone says no, and you keep $38'},
      {set: {x: 'best'}, cap: 'offer $7: you keep the most, $390'},
      {set: {lever: 0}, cap: 'if being behind bothered no one, $7 still keeps $390'},
      {set: {x: 'best'}, cap: 'then a $1 offer keeps the most: $570'},
      {explore: true, cap: 'a low offer only pays if the other person says yes'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({keep: keep(s), best: best(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: ox(0), x1: ox(10), y: 392, ticks: [0, 2, 4, 6, 8, 10].map(v => [ox(v), '$' + v]), title: 'smallest offer they\'d accept', size: 17});
      E.dots = K.dots(svg, N, 8);
      E.h = K.handle(svg, {y0: 104, y1: 392, label: 'your offer', knobY: 392}); E.h.lab.setAttribute('font-size', '17');
    },
    render(s) {
      cls.forEach((c, i) => { const m = minOf(c, s.lever), yes = s.x >= m;
        LIB.moveTo(E.dots[i], ox(clamp(m, 0, 10)), 130 + c.j * 230);
        K.paint(E.dots[i], {fill: s.line ? (yes ? COL.MINT : COL.CORAL) : '#BDB6AF', vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.h, ox(s.x), 0); K.show(E.h, s.line);
      const legend = [];
      if (s.show && !s.line) legend.push({mark: 'dot', col: '#BDB6AF', label: 'one classmate'});
      if (s.line) legend.push({mark: 'dot', col: COL.MINT, label: 'says yes'}, {mark: 'dot', col: COL.CORAL, label: 'says no: both get $0'});
      return {counts: ['$' + keep(s)], show: s.count, legend, slider: s.lever !== 0.5};
    }};
};
