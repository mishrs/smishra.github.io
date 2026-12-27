'use strict';
// El Farol: a hundred people each go to the bar with chance p; it is fun under 60. The symmetric equilibrium is the p at which
// going and staying home pay the same (the chance the others leave room is one half); drag p; lever: the fun line
LIB.sims['el-farol'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const POP = 100, NIGHTS = 40;
  const nx = i => 100 + i * 13.5, cy = K.lin(0, 100, 380, 110), RX0 = 720, RX1 = 950, RY = 340, px = K.lin(0, 1, RX0, RX1);
  const r = rng(107), U = []; for (let n = 0; n < NIGHTS; n++) { const u = []; for (let k = 0; k < POP; k++) u.push(r()); U.push(u); }
  const crowd = (n, p) => U[n].reduce((a, v) => a + (v < p ? 1 : 0), 0);
  // chance that at most cap − 2 of the other 99 go (binomial), so there is room for you
  const room = (p, cap) => { let s = 0, t = Math.pow(1 - p, 99); for (let k = 0; k < cap - 1; k++) { s += t; t *= (99 - k) / (k + 1) * p / (1 - p); } return s; };
  const pStar = cap => { let lo = 0.01, hi = 0.99; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (room(m, cap) > 0.5) lo = m; else hi = m; } return (lo + hi) / 2; };
  const tally = (p, cap) => { let packed = 0, fun = 0; for (let n = 0; n < NIGHTS; n++) { const c = crowd(n, p); if (c >= cap) packed++; else fun++; } return {packed, fun}; };
  let E = {};
  return {
    counters: [{label: 'packed nights', sub: 'everyone who went regretted it', col: COL.CORAL},
      {label: 'fun nights', sub: 'attendance below the line', col: COL.BLUE}],
    lever: {name: 'the fun line', min: 40, max: 80, step: 5, fmt: v => 'under ' + v + ' people'},
    init: {x: 0.3, lever: 60, show: false, line: false, ctl: false, bench: false, slider: false},
    track: {x0: px(0), x1: px(1), toX: s => px(s.x), fromX: p2 => Math.round(clamp(px.inv(p2), 0, 1) * 100) / 100},
    decision: {"key": "Taller bars mean more people that Friday.", "step": 2, "label": "Attendance chance %", "ask": "There are 59 people inside. With fun strictly below 60, should you enter?", "choices": ["Enter", "Stay out"], "why": "You would be number 60. Your own attendance changes the outcome."},
    beats: [
      {set: {show: true}, cap: 'A hundred people decide each Friday whether to go to the bar. Each bar is one night\'s crowd.'},
      {set: {line: true}, cap: "With fewer than 60 people it is fun. At 60 or more it is packed. Remember to count yourself."},
      {set: {ctl: true}, cap: 'This sets everyone\'s chance of going. At 30%, it\'s never packed, and those who stayed home always missed a good night.'},
      {set: {x: 0.8}, cap: 'If everyone reasons "it will be fun, so I\'ll go", it is packed almost every night. Any rule everyone follows defeats itself.'},
      {set: {bench: true}, cap: "At the symmetric equilibrium you have even odds of enjoying the night if you join. Count the other 99 first and add yourself."},
      {set: {x: 'best'}, cap: "This is the nearest whole percent to that balance. Forty actual Fridays can still lean either way."},
      {set: {slider: true}, cap: 'What if the bar were smaller? Try the slider.'},
      {set: {lever: 45}, cap: 'A smaller bar needs fewer to go.'},
      {set: {x: 'best'}, cap: 'The stable chance sits at about the share of people the bar can hold.'},
      {explore: true, cap: "Shrink the bar to 45. How often should each person go before a night out stops paying?"}],
    resolve(s) { if (s.x === 'best') s.x = Math.round(pStar(s.lever) * 100) / 100; },
    probe: s => ({...tally(s.x, s.lever), pStar: pStar(s.lever)}),
    build(svg) {
      E.base = el('line', {x1: 96, x2: nx(NIGHTS), y1: cy(0), y2: cy(0), stroke: COL.LIGHT, 'stroke-width': 2}, svg);
      E.bars = U.map(() => el('rect', {class: 'mv', width: 10, rx: 1.5}, svg));
      E.cap = K.hline(svg, {x0: 96, x1: nx(NIGHTS), label: 'fun line', dash: true});
      E.paxis = K.axisX(svg, {x0: px(0), x1: px(1), y: RY, ticks: [[px(0), 'nobody goes'], [px(1), 'everyone']], title: 'chance each person goes'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'stable', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      E.bars.forEach((b, n) => { const c = crowd(n, s.x); b.setAttribute('x', nx(n)); b.setAttribute('y', cy(c)); b.setAttribute('height', cy(0) - cy(c));
        b.setAttribute('fill', s.line ? (c >= s.lever ? COL.CORAL : COL.BLUE) : COL.MID); K.show(b, s.show); });
      K.show(E.base, s.show); LIB.moveTo(E.cap, 0, cy(s.lever)); K.show(E.cap, s.line);
      K.show([E.paxis, E.knob], s.ctl); LIB.moveTo(E.knob, px(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      LIB.moveTo(E.bench, px(pStar(s.lever)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.packed, t.fun], show: s.ctl, total: ''};
    }};
};
