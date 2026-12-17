'use strict';
// marginal value theorem (Charnov 1976), the plain version: picking blueberries at one bush. Cups picked after t minutes follow
// g(t) = G(1 − e^(−t/τ)) (G = 1.5 cups, τ = 8 min): the ripe ones run out. The next bush is a walk of T minutes (the lever).
// Leaving after t minutes gives a long-run rate of g(t)/(t + T) cups a minute; the best t is where the bush's pace falls to that
// rate. Thirty dots mark the minutes at the bush. One counter: cups an hour.
LIB.sims['marginal-value-theorem'] = () => {
  const {COL, clamp} = LIB, K = LIB.kit;
  const G = 1.5, TAU = 8, TMAX = 30;
  const tx = K.lin(-20, TMAX, 100, 620), cy = K.lin(0, 1.6, 392, 120);
  const g = t => G * (1 - Math.exp(-t / TAU));
  const rate = s => 60 * g(s.x) / (s.x + s.lever);
  const best = T => K.argbest(t => -g(t) / (t + T), K.range(1, TMAX, 1));
  let E = {};
  return {
    counters: [{label: 'cups of blueberries an hour', sub: '', col: COL.PURPLE}],
    lever: {name: 'walk to the next bush', min: 1, max: 20, step: 1, fmt: v => v + ' min'},
    init: {x: 30, lever: 10, show: false, walk: false, line: false, count: false},
    track: {x0: tx(0), x1: tx(TMAX), toX: s => tx(s.x), fromX: px => Math.round(clamp(tx.inv(px), 1, TMAX))},
    beats: [
      {set: {show: true}, cap: 'each dot is a minute at this bush: cups picked so far'},
      {set: {walk: true}, cap: 'the next bush is a 10-minute walk away, drawn on the left'},
      {set: {line: true}, cap: 'the straight line is your pace if you leave at the purple mark'},
      {set: {count: true}, cap: 'picking this bush clean for 30 minutes: 2.2 cups an hour'},
      {set: {x: 3}, cap: 'leave after 3 minutes and you mostly walk: 2.2 again'},
      {set: {x: 'best'}, cap: 'leave after 10 minutes: 3.2 cups an hour, the most'},
      {set: {lever: 3}, cap: 'if the next bush were 3 minutes away, that pace is 4.9'},
      {set: {x: 'best'}, cap: 'then move on sooner, after 6 minutes: 5.3'},
      {explore: true, cap: 'move on once this bush gives less than moving on would'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({rate: rate(s), best: best(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: tx(-20), x1: tx(TMAX), y: 392, ticks: [[tx(-20), '← walking'], [tx(0), 'arrive'], [tx(TMAX), '30 min']], size: 17});
      E.walk = K.curve(svg, {col: COL.MID, w: 6});
      E.dots = K.dots(svg, TMAX, 6);
      E.line = K.curve(svg, {col: COL.PURPLE, w: 2.5, dash: true});
      E.h = K.handle(svg, {y0: 112, y1: 392, label: 'leave', knobY: 392}); E.h.lab.setAttribute('font-size', '17');
    },
    render(s) {
      for (let m = 1; m <= TMAX; m++) { LIB.moveTo(E.dots[m - 1], tx(m), cy(g(m))); K.paint(E.dots[m - 1], {fill: COL.BLUE, vis: s.show}); }
      K.show(E.axis, s.show);
      E.walk.setAttribute('d', K.pathD([[tx(-s.lever), cy(0)], [tx(0), cy(0)]])); K.show(E.walk, s.walk);
      E.line.setAttribute('d', K.pathD([[tx(-s.lever), cy(0)], [tx(s.x), cy(g(s.x))]])); K.show(E.line, s.line);
      LIB.moveTo(E.h, tx(s.x), 0); K.show(E.h, s.line);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: COL.BLUE, label: 'cups picked so far'});
      if (s.walk) legend.push({mark: 'line', col: COL.MID, label: 'walk to next bush'});
      if (s.line) legend.push({mark: 'line', col: COL.PURPLE, label: 'your overall pace'});
      return {counts: [rate(s).toFixed(1)], show: s.count, legend, slider: s.lever !== 10};
    }};
};
