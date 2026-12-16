'use strict';
// Bayesian updating, the plain version: one restaurant on a 1-5 star line. You'd heard 3 stars; a friend says 5.
// Where you land = what you'd heard + trust × (the review − what you'd heard). Every step changes one thing, its
// caption is one sentence, and the legend names every mark on screen.
LIB.sims['bayesian-updating'] = () => {
  const {COL, el} = LIB, K = LIB.kit;
  const PRIOR = 3, REVIEW = 5;
  const sx = K.lin(1, 5, 150, 900), BEFORE = 170, NOW = 290, AX = 350;
  const land = s => PRIOR + s.lever * (REVIEW - PRIOR);
  // the payoff: thirty restaurants like this one. True quality = 3 + 0.8 z, a friend's review = quality + 1.0 e, so a
  // review is a little less reliable than what you'd heard and the best trust is 0.8² / (0.8² + 1²) ≈ 0.4. Fixed draws,
  // so the captions' numbers are the counter's.
  const ZQ = [0.38, 2.29, 0.2, -0.07, 0.91, -1.3, -0.06, -0.13, 0.46, -0.86, 0.43, -1.16, 0.11, -1.61, -0.79, 1.26, 2.07, -0.41, 0.39, -0.25, -1.23, -1.5, -0.1, 0.29, -0.01, -1.29, 0.75, -0.16, 1.11, 0.7];
  const ZR = [0.81, -1.2, 0.72, 0.56, 0.71, 0.73, 0.19, -1.08, -0.7, -0.16, -3.01, -0.33, -0.69, 0.5, -0.76, -1.94, 1.34, 0.5, -1.1, -0.81, -1.51, -0.12, 0.45, -0.62, 0.34, 0.45, -0.71, -0.24, -1.21, 0.21];
  const miss = w => ZQ.reduce((t, a, i) => t + Math.abs(w * (0.8 * a + 1.0 * ZR[i]) - 0.8 * a), 0) / ZQ.length;
  let E = {};
  return {
    counters: [{label: 'average miss over 30 restaurants', sub: '', col: COL.DARK}],
    lever: {name: 'how much you trust your friend', min: 0, max: 1, step: 0.05, fmt: v => Math.round(v * 100) + '%'},
    init: {show: false, review: false, belief: false, count: false, lever: 1, slider: false},
    track: {x0: sx(1), x1: sx(5), toX: s => sx(land(s)), fromX: px => px},
    beats: [
      {set: {show: true}, cap: 'you\'d heard the new taco place was about 3★'},
      {set: {review: true}, cap: 'your friend says it\'s easily 5★'},
      {set: {belief: true}, cap: 'if you believe your friend completely, you move to 5★'},
      {set: {lever: 0}, cap: 'if you ignore your friend, you stay at 3★'},
      {set: {lever: 0.5}, cap: 'if you weigh both equally, you land at 4★'},
      {set: {lever: 0.15}, cap: 'if you barely trust your friend, you move only to 3.3★'},
      {set: {lever: 0.85}, cap: 'if you trust your friend a lot, you move to 4.7★'},
      {set: {count: true}, cap: 'over 30 restaurants like this, that much trust misses by 0.7★'},
      {set: {lever: 1}, cap: 'believing your friend completely misses by 0.8★'},
      {set: {lever: 0}, cap: 'ignoring your friend misses by 0.6★'},
      {set: {lever: 0.4}, cap: 'trusting your friend 40% lands you at 3.8★ and misses by only 0.5★'},
      {explore: true, cap: 'a new fact should move you as far as you trust it'}],
    probe: s => ({land: land(s), miss: miss(s.lever)}),                                       // for tests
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
      return {counts: [miss(s.lever).toFixed(1) + '★'], show: s.count, legend, slider: s.belief};
    }};
};
