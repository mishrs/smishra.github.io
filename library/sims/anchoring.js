'use strict';
// anchoring: estimate = asking price + adjustment × (your own read − asking price); drag the adjustment;
// the best adjustment weighs the two by how informative each is; lever: how informative asking prices are
LIB.sims['anchoring'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 30, SR = 40;                                   // your own read misses the true value by about $40k
  const vx = K.lin(300, 700, 90, 690), RX0 = 730, RX1 = 950, RY = 250, ax = K.lin(0, 1, RX0, RX1);
  const r = rng(19), hs = [];
  for (let i = 0; i < N; i++) hs.push({v: 380 + 240 * r(), a: gauss(r), s: gauss(r), j: r()});
  const ask = (h, sa) => h.v + sa * h.a, read = h => h.v + SR * h.s;
  const estimate = (h, k, sa) => ask(h, sa) + k * (read(h) - ask(h, sa));
  const miss = (k, sa) => hs.reduce((t, h) => t + Math.abs(estimate(h, k, sa) - h.v), 0) / N;
  const kStar = sa => sa * sa / (sa * sa + SR * SR);       // weight on your own read, by inverse variances
  let E = {};
  return {
    counters: [{label: 'average miss', sub: '$ thousands, your estimates', col: COL.PINK},
      {label: 'miss at model weight', sub: '$ thousands, on these 30 houses', col: COL.BLUE}],
    lever: {name: 'how far asking prices stray from value', min: 10, max: 120, step: 5, fmt: v => '±$' + v + 'k'},
    init: {x: 0.15, lever: 50, show: false, ask: false, est: false, ctl: false, bench: false, slider: false},
    track: {x0: ax(0), x1: ax(1), toX: s => ax(s.x), fromX: px => Math.round(clamp(ax.inv(px), 0, 1) * 20) / 20},
    decision: {"key": "Rings show value. Ticks show asking prices. Dots show estimates.", "step": 4, "label": "Adjustment %", "ask": "Which would you trust more if sellers began guessing wildly?", "choices": ["Asking price", "My own reading"], "why": "A noisier asking price deserves less weight when your own reading stays as reliable."},
    beats: [
      {set: {show: true}, cap: 'Thirty houses. Rings mark what each is really worth.'},
      {set: {ask: true}, cap: 'Ticks mark the asking prices. They stray from value, but they carry information about it.'},
      {set: {est: true}, cap: 'Dots are your estimates. You start at the asking price and adjust toward your own read of the house, but only a little.'},
      {set: {ctl: true}, cap: 'This sets how far you adjust away from the asking price.'},
      {set: {x: 1}, cap: 'Adjust all the way and ignore the asking price: you throw away what it tells you.'},
      {set: {bench: true}, cap: "The model balances two independent sources of error. The marker gives its long-run weight. These 30 houses can favour a different weight."},
      {set: {x: 'best'}, cap: "Here the model still uses the asking price. Giving it extra weight beyond that is anchoring."},
      {set: {slider: true}, cap: 'What if asking prices strayed further from value? Try the slider.'},
      {set: {lever: 110}, cap: "With noisier asking prices the marker moves right. Your adjustment is still 60%."},
      {explore: true, cap: "Set scatter to $120k. Try 80% and 90%. Does the model weight win on these 30 houses?"}],
    resolve(s) { if (s.x === 'best') s.x = Math.round(kStar(s.lever) * 20) / 20; },
    probe: s => ({miss: miss(s.x, s.lever), best: miss(kStar(s.lever), s.lever), kStar: kStar(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: vx(300), x1: vx(700), y: 300, ticks: [300, 400, 500, 600, 700].map(v => [vx(v), '$' + v + 'k'])});
      E.rows = hs.map(() => { const g = K.group(svg);
        const ln = el('line', {stroke: COL.LIGHT, 'stroke-width': 1.5}, g);
        const tick = el('line', {y1: -7, y2: 7, stroke: COL.CORAL, 'stroke-width': 2.5}, g);
        const ring = el('circle', {r: 6.5, fill: 'none', stroke: COL.DARK, 'stroke-width': 1.5}, g);
        const dot = el('circle', {r: 5, fill: COL.PURPLE}, g); return {g, ln, tick, ring, dot}; });
      E.aaxis = K.axisX(svg, {x0: ax(0), x1: ax(1), y: RY, ticks: [[ax(0), 'asking price'], [ax(1), 'your read']], title: 'how far you adjust'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'model', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      hs.forEach((h, i) => { const R = E.rows[i], y = 112 + h.j * 170, a = vx(clamp(ask(h, s.lever), 300, 700)),
        e = vx(clamp(estimate(h, s.x, s.lever), 300, 700)), v = vx(h.v);
        LIB.moveTo(R.g, 0, y); R.ring.setAttribute('cx', v); R.tick.setAttribute('x1', a); R.tick.setAttribute('x2', a);
        R.dot.setAttribute('cx', e); R.ln.setAttribute('x1', e); R.ln.setAttribute('x2', v);
        K.show(R.g, s.show); K.show(R.tick, s.ask); K.show([R.dot, R.ln], s.est); });
      K.show(E.axis, s.show);
      K.show([E.aaxis, E.knob], s.ctl); LIB.moveTo(E.knob, ax(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      LIB.moveTo(E.bench, ax(kStar(s.lever)), 0); K.show(E.bench, s.bench);
      return {counts: [miss(s.x, s.lever).toFixed(0), miss(kStar(s.lever), s.lever).toFixed(0)], show: s.est, total: ''};
    }};
};
