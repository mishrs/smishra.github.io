'use strict';
// screening (Rothschild & Stiglitz 1976), the plain version: thirty drivers, half safe (claim chance 5–15% a year), half risky
// (30–50%), each with a dislike of risk a (30–70%), all fixed in the code. The insurer offers a plan $S a year cheaper (the
// lever) with a deductible D (the drag). A driver takes it when S > p·D·(1 + a). The choice sorts a driver correctly when safe
// drivers take the deductible and risky ones keep full cover. One counter: drivers sorted correctly.
LIB.sims['screening'] = () => {
  const {COL, rng, clamp} = LIB, K = LIB.kit;
  const N = 30, DMAX = 3000;
  const px = K.lin(0, 0.55, 100, 620), RX0 = 690, RX1 = 930, RY = 250, kx = K.lin(0, DMAX, RX0, RX1);
  const r = rng(191), drivers = [];
  for (let i = 0; i < N; i++) { const safe = i % 2 === 0, k = Math.floor(i / 2) / 14;
    drivers.push({safe, p: safe ? 0.05 + 0.1 * k : 0.3 + 0.2 * k, a: 0.3 + 0.4 * ((i * 7) % N) / N, j: r()}); }
  const takes = (d, s) => s.lever > d.p * s.x * (1 + d.a);
  const sorted = s => drivers.filter(d => takes(d, s) === d.safe).length;
  const best = S => K.argbest(D => -sorted({x: D, lever: S}), K.range(0, DMAX, 100));
  let E = {};
  return {
    counters: [{label: 'drivers the choice sorts correctly', sub: '', col: COL.MINT}],
    lever: {name: 'how much cheaper the deductible plan is', min: 100, max: 900, step: 50, fmt: v => '$' + v + ' a year'},
    init: {x: 1000, lever: 200, show: false, kind: false, pick: false, count: false},
    track: {x0: kx(0), x1: kx(DMAX), toX: s => kx(s.x), fromX: px2 => Math.round(clamp(kx.inv(px2), 0, DMAX) / 100) * 100},
    beats: [
      {set: {show: true}, cap: 'each dot is a driver, placed by their chance of a claim'},
      {set: {kind: true}, cap: 'mint drivers rarely claim, coral often: the insurer can\'t see'},
      {set: {pick: true}, cap: 'a $1,000 deductible saves $200 a year; takers move up'},
      {set: {count: true}, cap: 'that choice sorts 28 of the 30 drivers correctly'},
      {set: {x: 100}, cap: 'a $100 deductible: nearly everyone takes it, 15 sorted'},
      {set: {x: 'best'}, cap: 'a $600 deductible: safe drivers take it, risky ones don\'t: 30'},
      {set: {lever: 900}, cap: 'if it saved $900 a year, everyone takes it: only 15 sorted'},
      {explore: true, cap: 'a choice reveals who you are when it costs some people more'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({sorted: sorted(s), best: best(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: px(0), x1: px(0.55), y: 392, ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [px(v), Math.round(v * 100) + '%']), title: 'chance of a claim this year', size: 17});
      E.rows = K.group(svg); LIB.txt(E.rows, 100, 134, 'takes the deductible', {size: 15}); LIB.txt(E.rows, 100, 264, 'keeps full cover', {size: 15});
      E.dots = K.dots(svg, N, 8);
      E.kaxis = K.axisX(svg, {x0: kx(0), x1: kx(DMAX), y: RY, ticks: [[kx(0), '$0'], [kx(DMAX), '$3,000']], title: 'the deductible', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      drivers.forEach((d, i) => { const up = s.pick && takes(d, s);
        LIB.moveTo(E.dots[i], px(d.p), (up ? 150 : 280) + d.j * 80);
        K.paint(E.dots[i], {fill: s.kind ? (d.safe ? COL.MINT : COL.CORAL) : '#BDB6AF', vis: s.show}); });
      K.show(E.axis, s.show); K.show(E.rows, s.pick);
      K.show([E.kaxis, E.knob], s.x !== 1000 || s.lever !== 200); LIB.moveTo(E.knob, kx(s.x), 0);
      const legend = [];
      if (s.show && !s.kind) legend.push({mark: 'dot', col: '#BDB6AF', label: 'one driver'});
      if (s.kind) legend.push({mark: 'dot', col: COL.MINT, label: 'rarely claims'}, {mark: 'dot', col: COL.CORAL, label: 'often claims'});
      return {counts: [sorted(s)], show: s.count, legend, slider: s.lever !== 200};
    }};
};
