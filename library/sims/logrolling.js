'use strict';
// logrolling (gains from trade on differing priorities; Pareto frontier; Raiffa 1982), the plain version: eight hours of chores a
// week, four of dishes and four of vacuuming. You mind dishes 3 points an hour and vacuuming 1. Your roommate minds vacuuming h
// points an hour and dishes 4 − h (h, the lever: 3 means the reverse of you, 1 means the same as you). Alternating weeks gives
// each of you two hours of each; the drag swaps x of your dish hours for x of her vacuuming hours. One counter: both of you,
// misery points a week.
LIB.sims['logrolling'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const SZ = 56, GAP = 12, X0 = 110, YD = 150, YV = 270, RX0 = 690, RX1 = 930, RY = 250, sx = K.lin(0, 2, RX0, RX1);
  // which hours are yours: dishes hour i is yours if i < 2 − x; vacuuming hour i is yours if i < 2 + x
  const mine = (kind, i, x) => kind === 'd' ? i < 2 - x : i < 2 + x;
  const total = s => { let m = 0; for (let i = 0; i < 4; i++) { m += mine('d', i, s.x) ? 3 : 4 - s.lever; m += mine('v', i, s.x) ? 1 : s.lever; } return m; };
  let E = {};
  return {
    counters: [{label: 'misery for both of you, points a week', sub: '', col: COL.CORAL}],
    lever: {name: 'how much she minds vacuuming', min: 1, max: 3, step: 1, fmt: v => v === 3 ? 'she hates it' : v === 1 ? 'like you, barely' : 'somewhat'},
    init: {x: 0, lever: 3, show: false, who: false, count: false},
    track: {x0: sx(0), x1: sx(2), toX: s => sx(s.x), fromX: px => Math.round(clamp(sx.inv(px), 0, 2))},
    beats: [
      {set: {show: true}, cap: 'each square is an hour of chores a week: dishes, then vacuuming'},
      {set: {who: true}, cap: 'alternating weeks, you each do two hours of each'},
      {set: {count: true}, cap: 'you mind dishes 3 an hour, vacuuming 1; she is the reverse: 16'},
      {set: {x: 1}, cap: 'swap one of your dish hours for one of her vacuuming: 12'},
      {set: {x: 2}, cap: 'you do all the vacuuming, she does all the dishes: 8'},
      {set: {lever: 1}, cap: 'if she minded what you mind, the swap gains nothing: 16'},
      {explore: true, cap: 'trade so each of you does what you mind least'}],
    probe: s => ({total: total(s)}),
    build(svg) {
      E.cells = ['d', 'v'].map(k => [0, 1, 2, 3].map(i => el('rect', {x: X0 + i * (SZ + GAP), y: k === 'd' ? YD : YV, width: SZ, height: SZ, rx: 6}, svg)));
      E.labs = K.group(svg); LIB.txt(E.labs, X0, YD - 14, 'dishes', {size: 17}); LIB.txt(E.labs, X0, YV - 14, 'vacuuming', {size: 17});
      E.saxis = K.axisX(svg, {x0: sx(0), x1: sx(2), y: RY, ticks: [[sx(0), 'none'], [sx(2), 'two hours']], title: 'hours you swap', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      ['d', 'v'].forEach((k, j) => E.cells[j].forEach((c, i) => { c.setAttribute('fill', !s.who ? '#BDB6AF' : mine(k, i, s.x) ? COL.PURPLE : COL.BLUE); K.show(c, s.show); }));
      K.show(E.labs, s.show);
      K.show([E.saxis, E.knob], s.x !== 0 || s.lever !== 3); LIB.moveTo(E.knob, sx(s.x), 0);
      const legend = [];
      if (s.show && !s.who) legend.push({mark: 'dot', col: '#BDB6AF', label: 'an hour of chores'});
      if (s.who) legend.push({mark: 'dot', col: COL.PURPLE, label: 'your hour'}, {mark: 'dot', col: COL.BLUE, label: 'her hour'});
      return {counts: [total(s)], show: s.count, legend, slider: s.lever !== 3};
    }};
};
