'use strict';
// survivorship bias, the plain version: thirty houses built in the same decade, each with a fixed build quality and a fixed
// share of luck. Weaker houses come down sooner. After a century the houses still standing look far better made than the
// decade's average, though nobody built better then; if weak houses lasted almost as long, the gap would mostly close.
LIB.sims['survivorship-bias'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 30, YMAX = 100;
  const bx = i => 100 + i * 17, by = K.lin(0, 100, 380, 130), RX0 = 690, RX1 = 930, RY = 250, yx = K.lin(0, YMAX, RX0, RX1);
  const r = rng(41), bs = [];
  for (let i = 0; i < N; i++) bs.push({q: 10 + 84 * (i + 0.5) / N, u: (((i * 11) % N) + 0.5) / N, key: r()});
  bs.sort((a, b) => a.key - b.key);
  // each year a house of quality q comes down with chance k·(1 − q/100); it is standing after Y years if its luck u is below the survival share
  const standing = (b, Y, k) => b.u < Math.exp(-k * (1 - b.q / 100) * Y);
  const mean = a => a.reduce((t, b) => t + b.q, 0) / Math.max(1, a.length);
  const stats = s => { const up = bs.filter(b => standing(b, s.x, s.lever)); return {n: up.length, all: mean(bs), up: mean(up)}; };
  let E = {};
  return {
    counters: [{label: 'how much better the survivors look', sub: '', col: COL.PINK}],
    lever: {name: 'how much sooner weak houses come down', min: 0.005, max: 0.05, step: 0.005, fmt: v => (v * 100).toFixed(1) + '% a year at worst'},
    init: {x: 0, lever: 0.03, show: false, all: false, up: false},
    track: {x0: yx(0), x1: yx(YMAX), toX: s => yx(s.x), fromX: px => Math.round(clamp(yx.inv(px), 0, YMAX) / 10) * 10},
    beats: [
      {set: {show: true}, cap: 'each bar is one house from the 1920s: how well it was built'},
      {set: {all: true}, cap: 'the dashed line is the decade\'s average house: 52'},
      {set: {x: 50}, cap: 'fifty years pass: half the houses have come down'},
      {set: {x: 100}, cap: 'a century on, 11 of the thirty are still standing'},
      {set: {up: true}, cap: 'the ones still standing average 66, not 52'},
      {set: {lever: 0.005}, cap: 'if weak houses lasted almost as long, survivors average 55'},
      {explore: true, cap: 'old things look better made because the rest fell down'}],
    probe: s => stats(s),
    build(svg) {
      E.base = el('line', {x1: 94, x2: bx(N), y1: by(0), y2: by(0), stroke: COL.LIGHT, 'stroke-width': 2}, svg);
      E.bars = bs.map(() => el('rect', {class: 'mv', width: 12, rx: 2}, svg));
      E.all = el('line', {x1: 94, x2: bx(N), stroke: COL.DARK, 'stroke-width': 3, 'stroke-dasharray': '8 6'}, svg);
      E.up = el('line', {x1: 94, x2: bx(N), stroke: COL.PINK, 'stroke-width': 4}, svg);
      E.yaxis = K.axisX(svg, {x0: yx(0), x1: yx(YMAX), y: RY, ticks: [[yx(0), 'built'], [yx(50), '50 years'], [yx(YMAX), '100 years']],
        title: 'years that pass', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      bs.forEach((b, i) => { const R = E.bars[i], up = standing(b, s.x, s.lever);
        R.setAttribute('x', bx(i)); R.setAttribute('y', by(b.q)); R.setAttribute('height', by(0) - by(b.q));
        R.setAttribute('fill', up ? COL.MID : 'none'); R.setAttribute('stroke', up ? 'none' : COL.LIGHT);
        R.setAttribute('stroke-width', 2); R.setAttribute('stroke-dasharray', up ? '' : '4 3');
        K.show(R, s.show); });
      K.show(E.base, s.show);
      const st = stats(s);
      [E.all, E.up].forEach((L, j) => { const y = by(j ? st.up : st.all); L.setAttribute('y1', y); L.setAttribute('y2', y); });
      K.show(E.all, s.all); K.show(E.up, s.up);
      K.show([E.yaxis, E.knob], s.x > 0); LIB.moveTo(E.knob, yx(s.x), 0);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: COL.MID, label: 'house still standing'});
      if (s.x > 0) legend.push({mark: 'dashring', col: COL.LIGHT, label: 'house torn down'});
      if (s.all) legend.push({mark: 'line', col: COL.DARK, label: 'average of all built'});
      if (s.up) legend.push({mark: 'line', col: COL.PINK, label: 'average still standing'});
      return {counts: [Math.round(st.up - st.all)], show: s.up, legend, slider: s.lever !== 0.03};
    }};
};
