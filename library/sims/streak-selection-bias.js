'use strict';
// streak-selection bias: in a finite run of fair throws, the hit rate measured right after a streak sits below 50%;
// drag the number of throws and the average closes in; lever: the streak length you condition on
LIB.sims['streak-selection-bias'] = () => {
  const {COL, rng, clamp} = LIB, K = LIB.kit;
  const N = 60, TMAX = 120;
  const xr = K.lin(0, 1, 110, 890), tx = K.lin(10, TMAX, 300, 700), AX = 300, TY = 372;
  const r = rng(29), th = [];
  for (let i = 0; i < N; i++) { const h = []; for (let t = 0; t < TMAX; t++) h.push(r() < 0.5); th.push({h, j: r()}); }
  // the share of hits among throws that come right after k hits in a row, within the first T throws (null if none)
  const after = (h, T, k) => { let n = 0, hit = 0;
    for (let t = k; t < T; t++) { let run = true; for (let u = 1; u <= k; u++) if (!h[t - u]) { run = false; break; }
      if (run) { n++; if (h[t]) hit++; } } return n ? hit / n : null; };
  const rates = s => th.map(d => after(d.h, s.x, s.lever));
  let E = {};
  return {
    counters: [{label: 'look cold after a streak', sub: 'below 50%', col: COL.CYAN},
      {label: 'look hot after a streak', sub: 'above 50%', col: COL.PINK}],
    lever: {name: 'the streak you look after', min: 1, max: 4, step: 1, fmt: v => v + (v > 1 ? ' hits' : ' hit') + ' in a row'},
    init: {x: 20, lever: 3, show: false, truth: false, avg: false, ctl: false, slider: false},
    track: {x0: tx(10), x1: tx(TMAX), toX: s => tx(s.x), fromX: px => Math.round(clamp(tx.inv(px), 10, TMAX) / 5) * 5},
    decision: {"key": "After-streak hit rates run from 0% to 100%. Halfway is even odds.", "step": 2, "label": "Throws per person", "ask": "After three hits, is the next dart from a fair thrower less likely to hit?", "choices": ["Less likely", "Still 50%"], "why": "The next dart remains fair. Averaging each player’s short record after selecting streaks changes the statistic."},
    beats: [
      {set: {show: true}, cap: 'Sixty friends throw twenty darts each. Each dot is one friend\'s hit rate on the throw right after three hits in a row.'},
      {set: {truth: true}, cap: 'Every one of them is a fair thrower: each dart hits half the time, streak or no streak.'},
      {set: {avg: true}, cap: 'Yet their average after a streak sits well below 50%. Measured this way, fair throwers look as if they go cold: streak-selection bias.'},
      {set: {ctl: true}, cap: "Each qualifying player gets equal weight even when one has only a single follow-up dart. Players with no follow-up drop out."},
      {set: {x: 120}, cap: "With 120 throws the average is 46%. More chances per player tend to reduce the selection effect."},
      {set: {x: 10}, cap: "With ten throws the average is 39%. It is below 46% but above the 37% at twenty. A single sample need not move smoothly."},
      {set: {slider: true}, cap: 'What if you looked after a shorter streak? Try the slider.'},
      {set: {lever: 1}, cap: "After a single hit the sample average rounds to 50%. The next dart was fair under both rules."},
      {explore: true, cap: "Compare 10, 20 and 120 throws. How many players actually contribute a rate at each length?"}],
    build(svg) {
      E.axis = K.axisX(svg, {x0: xr(0), x1: xr(1), y: AX, ticks: [0, 0.25, 0.5, 0.75, 1].map(v => [xr(v), Math.round(v * 100) + '%'])});
      E.truth = K.vline(svg, {y0: 104, y1: AX, label: 'every thrower\'s real rate', labelY: 96});
      E.dots = K.dots(svg, N, 6.5);
      E.avg = K.vline(svg, {y0: 120, y1: AX, label: '', col: COL.PURPLE, dash: true});
      E.avgtxt = K.label(svg, 0, 0, '', {size: 13, fill: COL.PURPLE, anchor: 'middle'});
      E.none = K.label(svg, 900, 140, '', {size: 12.5, anchor: 'end'});
      E.taxis = K.axisX(svg, {x0: tx(10), x1: tx(TMAX), y: TY, ticks: [[tx(10), '10 throws'], [tx(TMAX), TMAX + ' throws']]});
      E.knob = K.knob(svg, {y: TY, label: ''});
    },
    render(s) {
      const rs = rates(s), ok = rs.filter(v => v != null), m = ok.reduce((a, b) => a + b, 0) / Math.max(1, ok.length);
      th.forEach((d, i) => { const v = rs[i];
        LIB.moveTo(E.dots[i], xr(v == null ? 0.5 : v), 128 + d.j * 160);
        K.paint(E.dots[i], {fill: v == null ? COL.LIGHT : v < 0.5 ? COL.CYAN : v > 0.5 ? COL.PINK : COL.MID, vis: s.show && v != null}); });
      K.show(E.axis, s.show); LIB.moveTo(E.truth, xr(0.5), 0); K.show(E.truth, s.truth);
      LIB.moveTo(E.avg, xr(m), 0); LIB.moveTo(E.avgtxt, xr(m), 114); K.set(E.avgtxt, `average ${Math.round(m * 100)}%`);
      K.show([E.avg, E.avgtxt], s.avg);
      const none = rs.length - ok.length; K.set(E.none, none ? `${none} without a follow-up` : ''); K.show(E.none, s.show);
      K.show([E.taxis, E.knob], s.ctl); LIB.moveTo(E.knob, tx(s.x), 0); K.set(E.knob, s.x + ' throws');
      return {counts: [ok.filter(v => v < 0.5).length, ok.filter(v => v > 0.5).length], show: s.avg, total: `${ok.length} of 60 contribute · mean of individual rates ${Math.round(m*100)}%`};
    }};
};
