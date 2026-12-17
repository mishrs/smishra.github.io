'use strict';
// contingency learning (ΔP = P(thrive | water) − P(thrive | no water); Allan & Jenkins 1980; learned helplessness, Maier &
// Seligman 1976), the plain version: thirty days with your monstera. Each day's luck u is fixed in the code; the plant looks
// healthy if u < 0.75 + e·watered, where e (the lever) is what watering really does. If you water every day there are no dry days
// to compare, so the contingency cannot be seen. The drag is the share of days you skip.
LIB.sims['contingency-learning'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const N = 30, BASE = 0.75, COLS = 10, SZ = 40, GAP = 10, X0 = 110, Y0 = 130;
  const RX0 = 690, RX1 = 930, RY = 250, kx = K.lin(0, 0.5, RX0, RX1);
  // luck: watered and dry days get the same spread of luck, so any difference is watering's doing
  const days = Array.from({length: N}, (_, i) => ({u: (((i * 7) % N) + 0.5) / N}));
  const watered = (i, skip) => skip === 0 ? true : (i % Math.round(1 / skip)) !== 0;
  const healthy = (d, i, s) => d.u < BASE + s.lever * (watered(i, s.x) ? 1 : 0);
  const dp = s => { let hw = 0, nw = 0, hd = 0, nd = 0; days.forEach((d, i) => { if (watered(i, s.x)) { nw++; if (healthy(d, i, s)) hw++; } else { nd++; if (healthy(d, i, s)) hd++; } });
    return nd === 0 ? null : Math.round(100 * (hw / nw - hd / nd)); };
  let E = {};
  return {
    counters: [{label: 'more often healthy when watered', sub: '', col: COL.MINT}],
    lever: {name: 'what daily watering really does', min: 0, max: 0.25, step: 0.05, fmt: v => v === 0 ? 'nothing' : '+' + Math.round(v * 100) + '%'},
    init: {x: 0, lever: 0, show: false, drops: false, count: false},
    track: {x0: kx(0), x1: kx(0.5), toX: s => kx(s.x), fromX: px => { const v = clamp(kx.inv(px), 0, 0.5); return v < 0.12 ? 0 : v < 0.29 ? 0.25 : v < 0.42 ? 1 / 3 : 0.5; }},
    beats: [
      {set: {show: true}, cap: 'each square is a day: green when the monstera looked healthy'},
      {set: {drops: true}, cap: 'a dot marks the days you watered: every single one'},
      {set: {count: true}, cap: 'healthy most days, but with no dry days you can\'t compare'},
      {set: {x: 0.5}, cap: 'skip every other day: dry days look just as healthy: +0%'},
      {set: {lever: 0.25}, cap: 'if it really needed daily water, dry days would show it: +27%'},
      {explore: true, cap: 'you only learn what helps from the days you do without'}],
    probe: s => ({dp: dp(s)}),
    build(svg) {
      E.cells = days.map((d, i) => { const x = X0 + (i % COLS) * (SZ + GAP), y = Y0 + Math.floor(i / COLS) * (SZ + GAP + 18);
        const g = K.group(svg); el('rect', {x, y, width: SZ, height: SZ, rx: 4}, g);
        const drop = el('circle', {cx: x + SZ / 2, cy: y + SZ + 9, r: 5, fill: COL.BLUE}, g); return {g, drop}; });
      E.kaxis = K.axisX(svg, {x0: kx(0), x1: kx(0.5), y: RY, ticks: [[kx(0), 'water daily'], [kx(0.5), 'skip half']], title: 'days you skip watering', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      days.forEach((d, i) => { const c = E.cells[i];
        c.g.firstChild.setAttribute('fill', healthy(d, i, s) ? COL.MINT : COL.LIGHT); K.show(c.g, s.show); K.show(c.drop, s.drops && watered(i, s.x)); });
      K.show([E.kaxis, E.knob], s.x !== 0 || s.lever !== 0); LIB.moveTo(E.knob, kx(s.x), 0);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: COL.MINT, label: 'looked healthy'}, {mark: 'dot', col: COL.LIGHT, label: 'looked droopy'});
      if (s.drops) legend.push({mark: 'dot', col: COL.BLUE, label: 'you watered'});
      const v = dp(s);
      return {counts: [v === null ? 'can\'t tell' : (v >= 0 ? '+' : '') + v + '%'], show: s.count, legend, slider: s.lever !== 0};
    }};
};
