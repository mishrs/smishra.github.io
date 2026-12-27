'use strict';
// Hotelling's law (fixed, equal prices): a 1,000 m beach, forty sunbathers spread evenly, two ice cream carts. Each sunbather walks to
// the nearer cart. Drag your cart; your rival's spot is the lever. Your best spot is right beside your rival on the longer side;
// when both do that, both end in the middle, and sunbathers walk farther than with carts at the quarter points
LIB.sims['hotellings-law'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const N = 40, L = 1000;
  const bx = K.lin(0, 1, 100, 640), RX0 = 720, RX1 = 950, RY = 340, cx = K.lin(0, 1, RX0, RX1);
  const people = Array.from({length: N}, (_, i) => (i + 0.5) / N);
  const ideal = people.reduce((a, q) => a + Math.min(Math.abs(q - 0.25), Math.abs(q - 0.75)), 0) * L;
  const tally = (x, rv) => { let mine = 0, walk = 0; for (const q of people) { const a = Math.abs(q - x), b = Math.abs(q - rv);
    walk += Math.min(a, b) * L; mine += a < b ? 1 : a === b ? 0.5 : 0; } return {lost: N - mine, extra: Math.max(0, walk - ideal), mine}; };
  const best = rv => K.argbest(x => -tally(x, rv).mine, K.range(0, 1, 0.01));
  let E = {};
  return {
    counters: [{label: 'extra walking for sunbathers', sub: 'metres, against carts at the quarter points', col: COL.CORAL},
      {label: 'customers who go to your rival', sub: 'of forty', col: COL.BLUE}],
    lever: {name: 'where your rival stands', min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * L) + ' m along'},
    init: {x: 0.75, lever: 0.25, show: false, ctl: false, bench: false, slider: false},
    track: {x0: cx(0), x1: cx(1), toX: s => cx(s.x), fromX: px => Math.round(clamp(cx.inv(px), 0, 1) * 100) / 100},
    decision: {"key": "The beach runs from 0 to 1,000 metres. Tied customers split.", "step": 2, "label": "Cart position m", "ask": "Would the most convenient locations for customers necessarily be stable for sellers?", "choices": ["Yes", "No"], "why": "Each cart can chase market share by moving inward even if customers at the ends walk farther."},
    beats: [
      {set: {show: true}, cap: 'Forty sunbathers along a beach, two ice cream carts at the same prices. Everyone walks to the nearer cart.'},
      {set: {ctl: true}, cap: 'You stand three-quarters of the way along, your rival a quarter. You split the beach, and nobody walks far.'},
      {set: {x: 0.4}, cap: 'Move toward your rival and you keep your end of the beach and take part of the middle.'},
      {set: {x: 'best'}, cap: 'Your best spot is right beside your rival, on the longer side.'},
      {set: {slider: true}, cap: 'What if your rival moved? Try the slider.'},
      {set: {lever: 0.5}, cap: 'Your rival reasons the same way and moves to the middle.'},
      {set: {x: 'best'}, cap: 'So do you. Now neither can gain by moving.'},
      {set: {bench: true}, cap: "With equal prices and buyers splitting ties, both carts can hold the middle. Customers at the ends still face a long walk."},
      {explore: true, cap: "Fix your rival at the centre. Can you gain buyers and reduce total walking at once?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.sand = el('rect', {x: bx(0), y: 300, width: bx(1) - bx(0), height: 30, rx: 6, fill: '#F4E7C5', class: 'mv'}, svg);
      E.axis = K.axisX(svg, {x0: bx(0), x1: bx(1), y: 380, ticks: [[bx(0), '0 m'], [bx(0.5), '500 m'], [bx(1), '1,000 m']], title: ''});
      E.dots = K.dots(svg, N, 6);
      E.rival = K.group(svg); el('rect', {x: -12, y: -14, width: 24, height: 28, rx: 4, fill: COL.CORAL}, E.rival); LIB.txt(E.rival, 0, -24, 'rival', {size: 12.5, anchor: 'middle', fill: COL.CORAL});
      E.you = K.group(svg); el('rect', {x: -12, y: -14, width: 24, height: 28, rx: 4, fill: COL.PURPLE}, E.you); LIB.txt(E.you, 0, -24, 'you', {size: 12.5, anchor: 'middle', fill: COL.PURPLE});
      E.caxis = K.axisX(svg, {x0: cx(0), x1: cx(1), y: RY, ticks: [[cx(0), '0'], [cx(0.5), 'middle'], [cx(1), '1,000 m']], title: 'your spot'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'equilibrium', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      people.forEach((q, i) => { const a = Math.abs(q - s.x), b = Math.abs(q - s.lever), toYou = a < b || (a === b && i % 2);
        LIB.moveTo(E.dots[i], bx(q), 315); K.paint(E.dots[i], {fill: s.ctl ? (toYou ? COL.PURPLE : COL.CORAL) : COL.MID, op: s.ctl ? 0.75 : 1, vis: s.show}); });
      K.show([E.sand, E.axis], s.show);
      LIB.moveTo(E.rival, bx(s.lever), 250); LIB.moveTo(E.you, bx(s.x), 200); K.show(E.rival, s.ctl); K.show(E.you, s.ctl);
      K.show([E.caxis, E.knob], s.ctl); LIB.moveTo(E.knob, cx(s.x), 0); K.set(E.knob, Math.round(s.x * L) + ' m');
      LIB.moveTo(E.bench, cx(0.5), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [Math.round(t.extra), t.lost], show: s.ctl, total: ''};
    }};
};
