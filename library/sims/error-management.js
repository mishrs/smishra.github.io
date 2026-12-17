'use strict';
// error management, the plain version: thirty times your lunch went missing from the work fridge, on one line from "looked innocent" to
// "looked deliberate", and a line past which you call it taking. Every step changes one thing and the caption names it.
// Then the payoff: one counter for what your mistakes cost (a false accusation costs 2, a missed taking 1), the line at
// each extreme and at its best, and finally a clearer view, which is the only thing that cuts both mistakes.
LIB.sims['error-management'] = () => {
  const {COL} = LIB, K = LIB.kit;
  const N0 = 20, N1 = 10, CFA = 2, CMISS = 1;        // 20 innocent losses, 10 takings
  const xp = K.lin(-4, 4, 90, 930), AX = 330;
  const r = LIB.rng(11), dots = [];
  // fixed spread inside each group (evenly spaced quantiles, shuffled), so the counts are the same every time
  const q = n => Array.from({length: n}, (_, i) => -1.9 + 3.8 * (i + 0.5) / n);
  q(N0).forEach(e => dots.push({taken: false, e, y: 110 + r() * 200}));
  q(N1).forEach(e => dots.push({taken: true, e, y: 110 + r() * 200}));
  const z = (d, D) => (d.taken ? D / 2 : -D / 2) + d.e;          // D: how far apart the two groups look
  const tally = s => { let fa = 0, miss = 0;
    for (const d of dots) { const acc = z(d, s.lever) > s.x; if (acc && !d.taken) fa++; if (!acc && d.taken) miss++; }
    return {fa, miss, cost: fa * CFA + miss * CMISS}; };
  // the best line: lowest cost on these dots; among ties, the middle of the tied range
  const best = D => K.argbest(x => tally({x, lever: D}).cost, K.range(-4, 4, 0.05));
  let E = {};
  return {
    counters: [{label: 'what your mistakes cost', sub: '', col: COL.PINK}],
    lever: {name: 'how clearly you can tell', min: 1, max: 4, step: 0.1, fmt: v => v < 2 ? 'blurry' : v < 3 ? 'fair' : 'clear'},
    init: {x: 0, lever: 1.6, show: false, reveal: false, line: false, ring: false, count: false},
    track: {x0: xp(-4), x1: xp(4), toX: s => xp(s.x), fromX: px => xp.inv(px)},
    beats: [
      {set: {show: true}, cap: 'each dot is one time your lunch went missing at work'},
      {set: {reveal: true}, cap: 'ten were taken; twenty were tossed by mistake'},
      {set: {line: true}, cap: 'right of the line, you call it taking'},
      {set: {ring: true}, cap: 'ringed dots are your mistakes'},
      {set: {count: true}, cap: 'an accusation costs 2, a missed taking 1: 15 in all'},
      {set: {x: -1.6}, cap: 'move the line left: you accuse more people, cost 28'},
      {set: {x: 2.6}, cap: 'move it right: you miss more taking, cost 10'},
      {set: {x: 'best'}, cap: 'the best line sits right of centre: cost 6'},
      {set: {lever: 3.4}, cap: 'see more clearly: the groups pull apart, cost 4'},
      {set: {x: 'best'}, cap: 'with a clearer view the best line costs only 1'},
      {explore: true, cap: 'moving the line trades mistakes; seeing better cuts both'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s), best: best(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: xp(-4), x1: xp(4), y: AX, ticks: [[xp(-4), ''], [xp(4), '']]});
      LIB.txt(E.axis, xp(-4), AX + 22, '← looked innocent', {size: 17}); LIB.txt(E.axis, xp(4), AX + 22, 'looked deliberate →', {size: 17, anchor: 'end'});
      E.dots = K.dots(svg, N0 + N1, 12);
      E.line = K.handle(svg, {y0: 76, y1: AX + 4, label: 'taking →', knobY: AX + 4}); E.line.lab.setAttribute('font-size', '17');
    },
    render(s) {
      dots.forEach((d, i) => { const acc = z(d, s.lever) > s.x, wrong = s.ring && s.line && acc !== d.taken;
        LIB.moveTo(E.dots[i], xp(Math.max(-3.9, Math.min(3.9, z(d, s.lever)))), d.y);
        K.paint(E.dots[i], {fill: s.reveal ? (d.taken ? COL.PINK : COL.CYAN) : '#BDB6AF', ring: wrong ? 3 : 0, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.line, xp(s.x), 0); K.show(E.line, s.line);
      const legend = [];
      if (s.show && !s.reveal) legend.push({mark: 'dot', col: '#BDB6AF', label: 'lunch went missing'});
      if (s.reveal) legend.push({mark: 'dot', col: COL.PINK, label: 'taken'}, {mark: 'dot', col: COL.CYAN, label: 'tossed by mistake'});
      if (s.line) legend.push({mark: 'line', col: COL.PURPLE, label: 'past it, you call it taking'});
      if (s.ring && s.line) legend.push({mark: 'ring', col: COL.DARK, label: 'your mistake'});
      const t = tally(s);
      return {counts: [t.cost], show: s.count, legend, slider: s.lever !== 1.6};
    }};
};
