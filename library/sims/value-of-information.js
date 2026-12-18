'use strict';
// value of information, the plain version: thirty used bikes listed online, on one line from "looks bad" to "looks good".
// Buy right of the band, pass left of it, go and see the ones inside it (a viewing costs a weekend and shows the truth).
// Every step changes one thing and the caption names it. The payoff: one counter for the cost in weekends, the band at
// none, at nearly everything and at its best, then a costlier dud, which makes more looking worth it.
LIB.sims['value-of-information'] = () => {
  const {COL} = LIB, K = LIB.kit;
  const N = 30, PASS_GOOD = 2, VIEW = 1;
  const xp = K.lin(-3, 3, 90, 930), AX = 330;
  const r = LIB.rng(53), ls = [];
  // fixed positions: each group spread like a bell curve (its 15 quantiles) around +0.8 (sound) or -0.8 (duds),
  // so the counts never change and the two groups overlap in the middle
  const Q = [-1.83, -1.28, -0.97, -0.73, -0.52, -0.34, -0.17, 0, 0.17, 0.34, 0.52, 0.73, 0.97, 1.28, 1.83];
  Q.forEach(e => ls.push({good: true, z: 0.8 + e, y: 110 + r() * 190}));
  Q.forEach(e => ls.push({good: false, z: -0.8 + e, y: 110 + r() * 190}));
  const act = (l, h) => l.z > h ? 'buy' : l.z < -h ? 'pass' : 'look';
  const tally = s => { let duds = 0, looks = 0, passed = 0;
    for (const l of ls) { const a = act(l, s.x); if (a === 'look') looks++; else if (a === 'buy' && !l.good) duds++; else if (a === 'pass' && l.good) passed++; }
    return {duds, looks, passed, cost: s.lever * duds + PASS_GOOD * passed + VIEW * looks}; };
  const best = dud => K.argbest(h => tally({x: h, lever: dud}).cost, K.range(0, 2.6, 0.05));
  let E = {};
  return {
    counters: [{label: 'weekends\' worth lost', sub: '', col: COL.PINK}],
    lever: {name: 'what a dud costs you', min: 1, max: 12, step: 1, fmt: v => v + ' weekends'},
    init: {x: 0.2, lever: 6, show: false, reveal: false, band: false, ring: false, count: false},
    track: {x0: xp(0), x1: xp(2.6), toX: s => xp(s.x), fromX: px => Math.max(0, Math.min(2.6, xp.inv(px)))},
    beats: [
      {set: {show: true}, cap: 'each dot is a used bike: right means the AI rates it well'},
      {set: {reveal: true}, cap: 'half are sound bikes, half are duds'},
      {set: {band: true}, cap: 'buy right of the band, pass left, go see the ones inside'},
      {set: {ring: true}, cap: 'ringed bikes are mistakes a viewing would have caught'},
      {set: {count: true}, cap: 'duds, missed bikes and viewings cost 20 weekends'},
      {set: {x: 0}, cap: 'never go and see: 24 weekends lost'},
      {set: {x: 2.4}, cap: 'go and see almost every bike: 28'},
      {set: {x: 'best'}, cap: 'see only the bikes that could go either way: 18'},
      {set: {lever: 12}, cap: 'if a dud cost 12 weekends, guessing gets dearer: 24'},
      {set: {x: 'best'}, cap: 'then it pays to look at more bikes: 18'},
      {explore: true, cap: 'look only where seeing could change what you do'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s), best: best(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: xp(-3), x1: xp(3), y: AX, ticks: [[xp(-3), ''], [xp(3), '']]});
      LIB.txt(E.axis, xp(-3), AX + 34, '← looks bad', {size: 17}); LIB.txt(E.axis, xp(3), AX + 34, 'looks good →', {size: 17, anchor: 'end'});
      E.dots = K.dots(svg, N, 12);
      E.lo = K.handle(svg, {y0: 76, y1: AX + 4, label: '← pass', knobY: AX + 4, anchor: 'end'}); E.lo.lab.setAttribute('font-size', '17');
      E.hi = K.handle(svg, {y0: 76, y1: AX + 4, label: 'buy →', knobY: AX + 4}); E.hi.lab.setAttribute('font-size', '17');
      E.see = LIB.txt(K.group(svg), 0, 92, 'go see', {size: 17, anchor: 'middle', fill: COL.PURPLE}); E.seeg = E.see.parentNode;
    },
    render(s) {
      ls.forEach((l, i) => { const a = act(l, s.x), wrong = s.ring && s.band && ((a === 'buy' && !l.good) || (a === 'pass' && l.good));
        LIB.moveTo(E.dots[i], xp(l.z), l.y);
        K.paint(E.dots[i], {fill: s.reveal ? (l.good ? COL.BLUE : COL.CORAL) : '#BDB6AF', ring: wrong ? 3 : 0, vis: s.show}); });
      K.show(E.axis, s.show);
      LIB.moveTo(E.lo, xp(-s.x), 0); LIB.moveTo(E.hi, xp(s.x), 0); K.show([E.lo, E.hi], s.band);
      LIB.moveTo(E.seeg, xp(0), 0); K.show(E.seeg, s.band && s.x > 0.3);   // centred in the band (it sat at x = 0, off the drawing)
      const legend = [];
      if (s.show && !s.reveal) legend.push({mark: 'dot', col: '#BDB6AF', label: 'one bike for sale'});
      if (s.reveal) legend.push({mark: 'dot', col: COL.BLUE, label: 'sound bike'}, {mark: 'dot', col: COL.CORAL, label: 'dud'});
      if (s.band) legend.push({mark: 'line', col: COL.PURPLE, label: 'between the lines: go see (1 weekend)'});
      if (s.ring && s.band) legend.push({mark: 'ring', col: COL.DARK, label: `dud bought (${s.lever}) or good bike passed (2)`});
      const t = tally(s);
      return {counts: [t.cost], show: s.count, legend, slider: s.lever !== 6};
    }};
};
