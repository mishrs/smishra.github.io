'use strict';
// calibration (coverage and sharpness; Murphy 1973; Gneiting, Balabdaoui & Raftery 2007), the plain version: thirty past trips
// to meet friends, each arrival fixed in the code (bell-shaped around 7:15, spread the lever). The AI promises an 80% window
// centred on 7:15. Coverage is the share of trips that land inside it; a calibrated 80% window covers 24 of 30. The narrowest
// calibrated window is as sharp as your trips allow.
LIB.sims['calibration'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const Q = [-2.13, -1.64, -1.38, -1.19, -1.04, -0.9, -0.78, -0.67, -0.57, -0.48, -0.39, -0.3, -0.21, -0.13, -0.04,
    0.04, 0.13, 0.21, 0.3, 0.39, 0.48, 0.57, 0.67, 0.78, 0.9, 1.04, 1.19, 1.38, 1.64, 2.13];
  const N = Q.length, AIM = 24, MID = 15;                    // minutes after 7:00
  const tx = K.lin(-30, 60, 100, 620), RX0 = 690, RX1 = 930, RY = 250, wx = K.lin(10, 70, RX0, RX1);
  const r = rng(9), trips = Q.map(z => ({z, j: r()}));
  const at = (t, sd) => MID + sd * t.z;
  const inside = (t, s) => Math.abs(at(t, s.lever) - MID) <= s.x / 2;
  const hits = s => trips.filter(t => inside(t, s)).length;
  const best = sd => { for (let w = 10; w <= 70; w += 2) if (hits({x: w, lever: sd}) >= AIM) return w; return 70; };
  const clock = m => { const h = 7 + Math.floor(m / 60), mm = ((m % 60) + 60) % 60; return (m < 0 ? '6:' + String(60 + m).padStart(2, '0') : h + ':' + String(mm).padStart(2, '0')); };
  let E = {};
  return {
    counters: [{label: 'how often the window held', sub: '', col: COL.BLUE}],
    lever: {name: 'how much your trips vary', min: 4, max: 20, step: 1, fmt: v => '±' + v + ' min'},
    init: {x: 30, lever: 15, show: false, win: false, count: false},
    track: {x0: wx(10), x1: wx(70), toX: s => wx(s.x), fromX: px => Math.round(clamp(wx.inv(px), 10, 70) / 2) * 2},
    beats: [
      {set: {show: true}, cap: 'each dot is one past trip to meet friends: when you arrived'},
      {set: {win: true}, cap: 'the shaded band is the AI\'s 80% window: 7:00 to 7:30'},
      {set: {count: true}, cap: 'only 20 of 30 trips landed inside: 67%, not 80%'},
      {set: {x: 70}, cap: 'a 70-minute window always holds, and tells no one much'},
      {set: {x: 'best'}, cap: 'a 36-minute window holds 80%: an honest 80% promise'},
      {set: {lever: 8}, cap: 'if your trips varied less, that window would always hold'},
      {set: {x: 'best'}, cap: 'then an honest 80% window is only 20 minutes wide'},
      {explore: true, cap: 'an 80% promise should come true eight times in ten'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({hits: hits(s), pct: Math.round(100 * hits(s) / N), best: best(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: tx(-30), x1: tx(60), y: 392, ticks: [-30, 0, 30, 60].map(m => [tx(m), clock(m)]), size: 17});
      E.band = el('rect', {y: 104, height: 288, fill: COL.BLUE, 'fill-opacity': 0.16}, svg); svg.insertBefore(E.band, svg.firstChild);
      E.dots = K.dots(svg, N, 9);
      E.waxis = K.axisX(svg, {x0: wx(10), x1: wx(70), y: RY, ticks: [[wx(10), '10 min'], [wx(70), '70 min']], title: 'how wide the window is', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      trips.forEach((t, i) => { const inn = inside(t, s);
        LIB.moveTo(E.dots[i], tx(clamp(at(t, s.lever), -29, 59)), 130 + t.j * 230);
        K.paint(E.dots[i], {fill: s.count ? (inn ? COL.BLUE : COL.CORAL) : COL.MID, vis: s.show}); });
      K.show(E.axis, s.show);
      E.band.setAttribute('x', tx(MID - s.x / 2)); E.band.setAttribute('width', tx(MID + s.x / 2) - tx(MID - s.x / 2)); K.show(E.band, s.win);
      K.show([E.waxis, E.knob], s.x !== 30 || s.lever !== 15); LIB.moveTo(E.knob, wx(s.x), 0);
      const legend = [];
      if (s.show && !s.count) legend.push({mark: 'dot', col: COL.MID, label: 'one trip'});
      if (s.count) legend.push({mark: 'dot', col: COL.BLUE, label: 'arrived inside'}, {mark: 'dot', col: COL.CORAL, label: 'arrived outside'});
      if (s.win) legend.push({mark: 'line', col: COL.BLUE, label: 'the 80% window'});
      return {counts: [Math.round(100 * hits(s) / N) + '%'], show: s.count, legend, slider: s.lever !== 15};
    }};
};
