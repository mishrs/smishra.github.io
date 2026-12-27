'use strict';
// marginal value theorem: berries picked at one bush rise with diminishing returns, g(t) = G(1 − e^(−t/τ));
// long-run rate = g(t) / (t + travel); leave where the line from −travel touches the curve; lever: travel time between bushes
LIB.sims['marginal-value-theorem'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const G = 60, TAU = 4, TMAX = 16;
  const g = t => G * (1 - Math.exp(-t / TAU)), rate = (t, T) => g(t) / (t + T);
  const tx = K.lin(-10, TMAX, 90, 690), gy = K.lin(0, 66, 360, 100);
  const best = T => K.argbest(t => -rate(t, T), K.range(0.2, TMAX, 0.1));
  const lost = (t, T) => { const b = best(T); return Math.max(0, rate(b, T) - rate(t, T)) * 60; };   // berries an hour
  let E = {};
  return {
    counters: [{label: 'lost by staying too long', sub: 'berries an hour', col: COL.CORAL},
      {label: 'lost by leaving too soon', sub: 'berries an hour', col: COL.BLUE}],
    lever: {name: 'walk to the next bush', min: 1, max: 10, step: 0.5, fmt: v => v + ' min'},
    init: {x: 2, lever: 4, show: false, travel: false, line: false, bench: false, slider: false},
    track: {x0: tx(0.2), x1: tx(TMAX), toX: s => tx(s.x), fromX: px => Math.round(clamp(tx.inv(px), 0.2, TMAX) * 10) / 10},
    decision: {"key": "Time runs right. Height counts berries. Walking earns none.", "step": 3, "label": "Minutes per bush", "ask": "If the next bush is farther away, should you leave this one earlier or later?", "choices": ["Earlier", "Later"], "why": "Long travel lowers the average return from moving on. A slower minute here can still pay."},
    beats: [
      {set: {show: true}, cap: 'Picking berries at one bush: the curve is how many you have after each minute. The easy ones go first, so it bends over.'},
      {set: {travel: true}, cap: 'Moving on costs a walk to the next bush, drawn to the left of zero: minutes with no berries.'},
      {set: {line: true}, cap: 'Your rule: leave after this many minutes. The slope of the indigo line is your berries per minute, walking included.'},
      {set: {x: 14}, cap: 'Stay fourteen minutes: you strip the bush, and the slope falls. The last minutes yield less than the path\'s average.'},
      {set: {bench: true}, cap: 'The steepest line just touches the curve. The marginal value theorem says leave when your picking rate falls to the path\'s average rate.'},
      {set: {x: 'best'}, cap: 'Leave here. Before this point the bush still beats the path; after it, the path beats the bush.'},
      {set: {slider: true}, cap: 'What if the walk to the next bush were longer? Try the slider.'},
      {set: {lever: 9}, cap: 'A longer walk makes leaving costly, so it pays to stay longer at each bush.'},
      {set: {x: 'best'}, cap: 'The further apart the bushes, the more you take from each one.'},
      {explore: true, cap: "Compare one more minute picking with the hourly rate including travel. Then increase travel time."}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({rate: rate(s.x, s.lever) * 60, best: best(s.lever), lost: lost(s.x, s.lever)}),
    build(svg) {
      E.axes = K.group(svg);
      el('line', {x1: tx(-10), x2: tx(TMAX), y1: gy(0), y2: gy(0), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      el('line', {x1: tx(0), x2: tx(0), y1: gy(0), y2: gy(66), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      LIB.txt(E.axes, tx(TMAX), gy(0) + 20, 'minutes at this bush →', {size: 12.5, anchor: 'end'});
      LIB.txt(E.axes, tx(0) - 6, gy(66) - 14, '↑ berries picked', {size: 12.5});
      E.curve = K.curve(svg, {col: COL.MINT, w: 3.5});
      E.walk = el('line', {class: 'mv', y1: gy(0), y2: gy(0), stroke: COL.DARK, 'stroke-width': 5, 'stroke-linecap': 'round'}, svg);
      E.walktxt = K.label(svg, 0, gy(0) + 20, 'the walk', {size: 12.5, anchor: 'middle'});
      E.tan = el('line', {class: 'mv', stroke: COL.DARK, 'stroke-width': 1.5, 'stroke-dasharray': '6 5'}, svg);
      E.ray = el('line', {class: 'mv', stroke: COL.PURPLE, 'stroke-width': 3}, svg);
      E.bench = K.marker(svg, {y: gy(0) + 30, label: 'best'});
      E.h = K.handle(svg, {y0: gy(66), y1: gy(0), label: 'leave', knobY: gy(0) + 8});
    },
    render(s) {
      const T = s.lever, pts = []; for (let t = 0; t <= TMAX; t += 0.2) pts.push([tx(t), gy(g(t))]);
      E.curve.setAttribute('d', K.pathD(pts)); K.show([E.curve, E.axes], s.show);
      E.walk.setAttribute('x1', tx(-T)); E.walk.setAttribute('x2', tx(0)); LIB.moveTo(E.walktxt, tx(-T / 2), 0); K.show([E.walk, E.walktxt], s.travel);
      E.ray.setAttribute('x1', tx(-T)); E.ray.setAttribute('y1', gy(0)); E.ray.setAttribute('x2', tx(s.x)); E.ray.setAttribute('y2', gy(g(s.x)));
      K.show([E.ray, E.h], s.line); LIB.moveTo(E.h, tx(s.x), 0);
      const b = best(T); E.tan.setAttribute('x1', tx(-T)); E.tan.setAttribute('y1', gy(0));
      const ext = TMAX; E.tan.setAttribute('x2', tx(ext)); E.tan.setAttribute('y2', gy(clamp(rate(b, T) * (ext + T), 0, 66)));
      LIB.moveTo(E.bench, tx(b), 0); K.show([E.bench, E.tan], s.bench);
      const l = lost(s.x, T), over = s.x > b;
      return {counts: [over ? l.toFixed(0) : '0', over ? '0' : l.toFixed(0)], show: s.line, total: `${(rate(s.x, T) * 60).toFixed(0)} berries an hour`};
    }};
};
