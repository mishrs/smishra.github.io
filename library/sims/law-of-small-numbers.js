'use strict';
// law of small numbers, the plain version: 30 restaurants, all truly 4 stars, each shown at its average rating.
// Few reviews scatter far from 4; many reviews sit close to it. Every step changes one thing, its caption is one
// sentence, and the legend names every mark on screen. The ratings are fixed, so the captions match the screen.
LIB.sims['law-of-small-numbers'] = () => {
  const {COL, el, clamp} = LIB, K = LIB.kit;
  const N = 30, TRUE = 4, SD = 0.9;
  const sx = K.lin(1, 5, 110, 930), AX = 350;
  // number of reviews behind each restaurant, and a fixed luck for each (in standard deviations)
  const REV = [1, 1, 2, 2, 3, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 180, 200, 250, 300, 400, 500, 600];
  const Z = [1.4, -2.3, -1.7, 1.2, 0.9, -1.1, 0.6, -0.8, 0.9, -0.5, 0.4, -1.3, 0.8, -0.3, 1.0, -0.9, 0.2, -0.6, 0.7, -0.2, 0.5, -1.0, 0.3, -0.4, 0.9, -0.7, 0.1, -0.1, 0.6, -0.5];
  const r = LIB.rng(11), ys = REV.map(() => 110 + r() * 200);
  const avg = (i, n) => clamp(TRUE + Z[i] * SD / Math.sqrt(n), 1, 5);
  const order = [...Array(N).keys()].sort((a, b) => avg(a, REV[a]) - avg(b, REV[b]));
  const EDGE = new Set([...order.slice(0, 3), ...order.slice(-3)]);     // the three lowest and three highest ratings
  const size = n => 7 + 3.5 * Math.log10(n + 1);   // 8 px for one review, 17 px for 600: big enough to see a ring
  let E = {};
  return {
    counters: [],
    lever: {name: 'reviews behind every restaurant', min: 1, max: 100, step: 1, fmt: v => v + (v === 1 ? ' review' : ' reviews')},
    init: {truth: false, show: false, sized: false, ring: false, same: false, lever: 50, slider: false},
    track: {x0: sx(1), x1: sx(5), toX: () => sx(TRUE), fromX: px => px},
    beats: [
      {set: {truth: true}, cap: 'suppose 30 restaurants are all equally good: 4★'},
      {set: {show: true}, cap: 'each dot is one restaurant\'s average google rating'},
      {set: {sized: true}, cap: 'bigger dots have more reviews behind them'},
      {set: {ring: true}, cap: 'the best and worst ratings all come from very few reviews'},
      {set: {same: true}, cap: 'with 50 reviews each, every restaurant lands near 4★'},
      {explore: true, cap: 'a rating deserves as much trust as its number of reviews'}],
    probe: s => ({edgeReviews: [...EDGE].map(i => REV[i])}),           // for tests: the reviews behind the ringed dots
    build(svg) {
      E.axis = K.axisX(svg, {x0: sx(1), x1: sx(5), y: AX, ticks: [1, 2, 3, 4, 5].map(v => [sx(v), v + '★']), size: 17});
      E.truth = K.group(svg); el('line', {x1: 0, x2: 0, y1: 84, y2: AX, stroke: COL.DARK, 'stroke-width': 2.5, 'stroke-dasharray': '7 6'}, E.truth);
      E.dots = K.dots(svg, N, 9);
    },
    render(s) {
      LIB.moveTo(E.truth, sx(TRUE), 0); K.show(E.truth, s.truth);
      for (let i = 0; i < N; i++) {
        const n = s.same ? s.lever : REV[i], c = E.dots[i].firstChild;
        LIB.moveTo(E.dots[i], sx(avg(i, n)), ys[i]);
        c.setAttribute('r', s.sized ? size(n) : 9);
        K.paint(E.dots[i], {fill: COL.BLUE, ring: s.ring && EDGE.has(i) ? 3 : 0, vis: s.show});
      }
      const legend = [];
      if (s.truth) legend.push({mark: 'line', col: COL.DARK, label: 'how good they all really are'});
      if (s.show) legend.push({mark: 'dot', col: COL.BLUE, label: s.sized ? 'one restaurant: bigger = more reviews' : 'one restaurant\'s average rating'});
      if (s.ring) legend.push({mark: 'ring', col: COL.DARK, label: 'highest and lowest ratings'});
      return {counts: [], show: false, legend, slider: s.same};
    }};
};
