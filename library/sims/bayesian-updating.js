'use strict';
// Bayesian updating, the plain version: one restaurant on a 1-5 star line. You'd heard 3 stars; a friend says 5.
// Where you land = what you'd heard + trust × (the review − what you'd heard). Every step changes one thing, its
// caption is one sentence, and the legend names every mark on screen.
LIB.sims['bayesian-updating'] = () => {
  const {COL, el} = LIB, K = LIB.kit;
  const PRIOR = 3, REVIEW = 5;
  const sx = K.lin(1, 5, 150, 900), BEFORE = 170, NOW = 290, AX = 350;
  const land = s => PRIOR + s.lever * (REVIEW - PRIOR);
  let E = {};
  return {
    counters: [],
    lever: {name: 'how much you trust your friend', min: 0, max: 1, step: 0.05, fmt: v => Math.round(v * 100) + '%'},
    init: {show: false, review: false, belief: false, lever: 1, slider: false},
    track: {x0: sx(1), x1: sx(5), toX: s => sx(land(s)), fromX: px => px},
    beats: [
      {set: {show: true}, cap: 'imagine you\'d heard a new restaurant was 3★'},
      {set: {review: true}, cap: 'a friend who went says it\'s 5★'},
      {set: {belief: true}, cap: 'if you believe your friend completely, you move to 5★'},
      {set: {lever: 0}, cap: 'if you ignore your friend, you stay at 3★'},
      {set: {lever: 0.5}, cap: 'if you weigh both equally, you land at 4★'},
      {set: {lever: 0.15}, cap: 'if you barely trust your friend, you move only to 3.3★'},
      {set: {lever: 0.85}, cap: 'if you trust your friend a lot, you move to 4.7★'},
      {explore: true, cap: 'a new fact should move you as far as you trust it'}],
    probe: s => ({land: land(s)}),                                       // for tests
    build(svg) {
      E.axis = K.axisX(svg, {x0: sx(1), x1: sx(5), y: AX, ticks: [1, 2, 3, 4, 5].map(v => [sx(v), v + '★']), size: 17});
      E.rowB = K.label(svg, 60, BEFORE + 6, 'before', {size: 17}); E.rowN = K.label(svg, 60, NOW + 6, 'now', {size: 17});
      E.prior = K.group(svg); el('circle', {r: 14, fill: '#BDB6AF'}, E.prior);
      E.review = K.group(svg); el('rect', {x: -4, y: -22, width: 8, height: 44, rx: 3, fill: COL.PINK}, E.review);
      E.belief = K.group(svg); el('circle', {r: 14, fill: COL.DARK}, E.belief);
      E.label = K.label(svg, 0, NOW - 26, '', {size: 18, anchor: 'middle', fill: COL.DARK});
    },
    render(s) {
      const x = land(s);
      LIB.moveTo(E.prior, sx(PRIOR), BEFORE); LIB.moveTo(E.review, sx(REVIEW), BEFORE); LIB.moveTo(E.belief, sx(x), NOW);
      LIB.moveTo(E.label, sx(x), 0); K.set(E.label, x.toFixed(1) + '★');
      K.show([E.axis, E.prior, E.rowB], s.show); K.show(E.review, s.review);
      K.show([E.belief, E.label, E.rowN], s.belief);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: '#BDB6AF', label: 'what you\'d heard'});
      if (s.review) legend.push({mark: 'line', col: COL.PINK, label: 'your friend\'s review'});
      if (s.belief) legend.push({mark: 'dot', col: COL.DARK, label: 'what you believe now'});
      return {counts: [], show: false, legend};
    }};
};
