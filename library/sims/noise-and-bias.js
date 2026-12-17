'use strict';
// noise and bias, the plain version: thirty drives to class, each dot how far off Maps' estimate was (minutes, + = longer than
// Maps said). Each drive's wobble is fixed in the code (bell-shaped, centred on zero). Maps runs 5 minutes short on average
// (bias) and traffic swings around that (noise); yesterday's 10-minute miss is the biggest of the thirty. The typical miss is
// the root of the average squared miss: bias squared plus scatter squared. Adding 5 minutes removes the bias; only a steadier
// route removes the noise.
LIB.sims['noise-and-bias'] = () => {
  const {COL, rng, clamp} = LIB, K = LIB.kit;
  const OFF = 5;
  const Q = [-2.13, -1.64, -1.38, -1.19, -1.04, -0.9, -0.78, -0.67, -0.57, -0.48, -0.39, -0.3, -0.21, -0.13, -0.04,
    0.04, 0.13, 0.21, 0.3, 0.39, 0.48, 0.57, 0.67, 0.78, 0.9, 1.04, 1.19, 1.38, 1.64, 2.13];
  const N = Q.length, xg = K.lin(-6, 16, 100, 900), cx = K.lin(0, 10, 640, 900), AX = 300, CY = 392;
  const r = rng(4), days = Q.map((e, i) => ({e, j: r(), yday: i === N - 1}));
  const miss = (d, s) => OFF + s.lever * d.e - s.x;
  const stats = s => { const v = days.map(d => miss(d, s)), m = v.reduce((a, b) => a + b, 0) / N;
    const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / N); return {m, sd, typical: Math.hypot(m, sd), yday: miss(days[N - 1], s)}; };
  let E = {};
  return {
    counters: [{label: 'typical miss, in minutes', sub: '', col: COL.CORAL}],
    lever: {name: 'how much traffic varies', min: 0.5, max: 4, step: 0.05, fmt: v => '±' + v.toFixed(1) + ' min'},
    init: {x: 0, lever: 2.35, show: false, target: false, yday: false, mean: false, miss: false},
    track: {x0: cx(0), x1: cx(10), toX: s => cx(s.x), fromX: px => Math.round(clamp(cx.inv(px), 0, 10))},
    beats: [
      {set: {show: true}, cap: 'each dot is one drive to class: how far off Maps was'},
      {set: {target: true}, cap: 'right of the line, the drive took longer than Maps said'},
      {set: {yday: true}, cap: 'yesterday took 10 minutes longer: the biggest miss of all'},
      {set: {mean: true}, cap: 'on average Maps is 5 minutes short: a steady bias'},
      {set: {miss: true}, cap: 'on a typical drive, Maps misses by 5.5 minutes'},
      {set: {x: 5}, cap: 'add 5 minutes to every estimate: the miss falls to 2.3'},
      {set: {lever: 1}, cap: 'on a steadier route, what is left falls to 1 minute'},
      {explore: true, cap: 'add the usual miss; leave a buffer for the day-to-day swing'}],
    probe: s => stats(s),
    build(svg) {
      E.axis = K.axisX(svg, {x0: xg(-6), x1: xg(16), y: AX, ticks: [-5, 0, 5, 10, 15].map(v => [xg(v), (v > 0 ? '+' : '') + v + ' min']), size: 17});
      E.target = K.vline(svg, {y0: 110, y1: AX, label: 'Maps was right', labelY: 100});
      E.dots = K.dots(svg, N, 9);
      E.mean = K.vline(svg, {y0: 124, y1: AX, label: '', col: COL.CORAL, dash: true});
      E.caxis = K.axisX(svg, {x0: cx(0), x1: cx(10), y: CY, ticks: [[cx(0), 'add 0 min'], [cx(10), '10 min']],
        title: 'minutes you add to Maps\' estimate', size: 17});
      E.knob = K.knob(svg, {y: CY, label: ''});
    },
    render(s) {
      days.forEach((d, i) => { LIB.moveTo(E.dots[i], xg(clamp(miss(d, s), -6, 16)), 140 + d.j * 140);
        K.paint(E.dots[i], {fill: d.yday && s.yday ? COL.PINK : COL.MID, ring: d.yday && s.yday ? 3 : 0, vis: s.show}); });
      const st = stats(s);
      K.show(E.axis, s.show); LIB.moveTo(E.target, xg(0), 0); K.show(E.target, s.target);
      LIB.moveTo(E.mean, xg(st.m), 0); K.show(E.mean, s.mean);
      K.show([E.caxis, E.knob], s.x > 0); LIB.moveTo(E.knob, cx(s.x), 0);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: COL.MID, label: 'one drive'});
      if (s.yday) legend.push({mark: 'dot', col: COL.PINK, label: 'yesterday'});
      if (s.target) legend.push({mark: 'line', col: COL.DARK, label: 'Maps exactly right'});
      if (s.mean) legend.push({mark: 'line', col: COL.CORAL, label: 'average miss'});
      return {counts: [st.typical.toFixed(1)], show: s.miss, legend, slider: s.lever !== 2.35};
    }};
};
