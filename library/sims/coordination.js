'use strict';
// coordination (threshold models; Granovetter 1978; Schelling 1978), the plain version: thirty guests at your party, each with a
// fixed threshold: how many people must already be dancing before they join, t = L·(3 + ⌊i/2⌋) rounded (L, the lever: how shy
// the room is). k people start together (the drag); then everyone whose threshold is met joins, round after round. One counter:
// people dancing by the end.
LIB.sims['coordination'] = () => {
  const {COL, rng, clamp} = LIB, K = LIB.kit;
  const N = 30;
  const tx = K.lin(0, 25, 100, 620), RX0 = 690, RX1 = 930, RY = 250, kx = K.lin(0, 6, RX0, RX1);
  const r = rng(5), guests = Array.from({length: N}, (_, i) => ({b: 3 + Math.floor(i / 2), j: r()}));
  const th = (g, L) => Math.round(L * g.b);
  const final = s => { let d = s.x, prev = -1; while (d !== prev) { prev = d; d = s.x + guests.filter(g => th(g, s.lever) <= d).length; } return Math.min(d, N + s.x); };
  const joined = (g, s) => th(g, s.lever) <= final(s);
  let E = {};
  return {
    counters: [{label: 'people dancing by the end', sub: '', col: COL.PINK}],
    lever: {name: 'how shy the room is', min: 0.5, max: 2, step: 0.25, fmt: v => v < 1 ? 'outgoing' : v < 1.5 ? 'average' : 'shy'},
    init: {x: 0, lever: 1, show: false, line: false, count: false},
    track: {x0: kx(0), x1: kx(6), toX: s => kx(s.x), fromX: px => Math.round(clamp(kx.inv(px), 0, 6))},
    beats: [
      {set: {show: true}, cap: 'each dot is a guest: how many must be dancing before they join'},
      {set: {line: true}, cap: 'nobody joins an empty floor; the shyest wait for 17'},
      {set: {count: true}, cap: 'everyone waits for someone else, so nobody dances: 0'},
      {set: {x: 1}, cap: 'you get up alone: no one is ready for one dancer, 1'},
      {set: {x: 3}, cap: 'you and two friends start: guests join in waves, 33'},
      {set: {lever: 1.5}, cap: 'in a shyer room, three starters are not enough: 3'},
      {set: {x: 5}, cap: 'then it takes five to get things going: 35'},
      {explore: true, cap: 'when everyone waits for others, someone has to go first'}],
    probe: s => ({dancing: final(s)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: tx(0), x1: tx(25), y: 392, ticks: [0, 5, 10, 15, 20, 25].map(v => [tx(v), String(v)]), title: 'dancers a guest waits for', size: 17});
      E.dots = K.dots(svg, N, 8);
      E.h = K.handle(svg, {y0: 104, y1: 392, label: 'dancing now', knobY: 392}); E.h.lab.setAttribute('font-size', '17');
      E.kaxis = K.axisX(svg, {x0: kx(0), x1: kx(6), y: RY, ticks: [[kx(0), 'nobody'], [kx(6), 'six']], title: 'how many start together', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const f = final(s);
      guests.forEach((g, i) => { LIB.moveTo(E.dots[i], tx(clamp(th(g, s.lever), 0, 25)), 130 + g.j * 230);
        K.paint(E.dots[i], {fill: s.count && joined(g, s) ? COL.PINK : '#BDB6AF', vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.h, tx(clamp(f, 0, 25)), 0); K.show(E.h, s.count);
      K.show([E.kaxis, E.knob], s.x !== 0 || s.lever !== 1); LIB.moveTo(E.knob, kx(s.x), 0);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: '#BDB6AF', label: 'a guest still waiting'});
      if (s.count) legend.push({mark: 'dot', col: COL.PINK, label: 'a guest dancing'}, {mark: 'line', col: COL.PURPLE, label: 'dancers by the end'});
      return {counts: [f], show: s.count, legend, slider: s.lever !== 1};
    }};
};
