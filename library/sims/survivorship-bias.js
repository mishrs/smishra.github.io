'use strict';
// survivorship bias: buildings of one era, weaker ones torn down sooner; drag the years that pass;
// the survivors' average quality rises though nothing was built better; lever: how much faster weak buildings fall
LIB.sims['survivorship-bias'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 60, YMAX = 120;
  const bx = i => 90 + i * 9.4, by = K.lin(0, 1, 330, 120), RX0 = 720, RX1 = 950, RY = 250, yx = K.lin(0, YMAX, RX0, RX1);
  const r = rng(41), bs = []; for (let i = 0; i < N; i++) bs.push({q: 0.15 + 0.8 * r(), u: r()});
  // each year a building of quality q is torn down with chance k·(1 − q); it survives Y years with probability exp(−k(1 − q)Y)
  const standing = (b, Y, k) => b.u < Math.exp(-k * (1 - b.q) * Y);
  const mean = a => a.reduce((t, b) => t + b.q, 0) / Math.max(1, a.length);
  const stats = s => { const up = bs.filter(b => standing(b, s.x, s.lever)); return {n: up.length, all: mean(bs), up: mean(up)}; };
  let E = {};
  return {
    counters: [{label: 'still standing', sub: 'of sixty built', col: COL.BLUE},
      {label: 'survivors\' quality edge', sub: 'points above all that were built', col: COL.PINK}],
    lever: {name: 'how much faster weak buildings come down', min: 0.005, max: 0.06, step: 0.005, fmt: v => (v * 100).toFixed(1) + '% a year at worst'},
    init: {x: 0, lever: 0.03, show: false, all: false, ctl: false, up: false, slider: false},
    track: {x0: yx(0), x1: yx(YMAX), toX: s => yx(s.x), fromX: px => Math.round(clamp(yx.inv(px), 0, YMAX) / 5) * 5},
    decision: {"key": "Compare the original buildings with those still standing.", "step": 2, "label": "Years elapsed", "ask": "If only strong performers remain, does that prove the original group improved?", "choices": ["Yes", "No"], "why": "The average can rise because weak performers disappear, even if no individual improves."},
    beats: [
      {set: {show: true}, cap: 'Sixty houses built in the same decade. Each bar is how well one was built.'},
      {set: {all: true}, cap: 'The dashed line is their average quality: middling, as builders always were.'},
      {set: {ctl: true}, cap: 'Weaker houses get torn down sooner. This sets how many years pass.'},
      {set: {x: 100}, cap: 'A century later, most of the weak ones are gone.'},
      {set: {up: true}, cap: 'The survivors (solid line) are far better built than the decade\'s average. "They don\'t build them like they used to" is survivorship bias: they never did; the rest fell down.'},
      {set: {slider: true}, cap: 'What if weak and strong houses came down at closer rates? Try the slider.'},
      {set: {lever: 0.01}, cap: 'When weak and strong fall at closer rates, survivors are a fairer sample, and the gap shrinks.'},
      {explore: true, cap: "Start at year zero and advance a century. Compare survivors with everyone who started."}],
    probe: s => stats(s),
    build(svg) {
      E.base = el('line', {x1: 84, x2: bx(N), y1: by(0), y2: by(0), stroke: COL.LIGHT, 'stroke-width': 2}, svg);
      E.bars = bs.map(() => el('rect', {class: 'mv', width: 7, rx: 1.5}, svg));
      E.all = K.hline(svg, {x0: 84, x1: bx(N), label: 'all built', dash: true});
      E.up = K.hline(svg, {x0: 84, x1: bx(N), label: 'still standing', col: COL.PINK});
      E.yaxis = K.axisX(svg, {x0: yx(0), x1: yx(YMAX), y: RY, ticks: [[yx(0), 'built'], [yx(YMAX), YMAX + ' years']], title: 'years that pass'});
      E.knob = K.knob(svg, {y: RY, label: ''});
      svg.appendChild(E.all); svg.appendChild(E.up);                       // the reference lines and their names sit above the bars
    },
    render(s) {
      bs.forEach((b, i) => { const R = E.bars[i], up = standing(b, s.x, s.lever);
        R.setAttribute('x', bx(i)); R.setAttribute('y', by(b.q)); R.setAttribute('height', by(0) - by(b.q));
        R.setAttribute('fill', up ? COL.MID : 'none'); R.setAttribute('stroke', up ? 'none' : COL.LIGHT); R.setAttribute('stroke-dasharray', up ? '' : '3 3');
        K.show(R, s.show); });
      K.show(E.base, s.show);
      const st = stats(s); LIB.moveTo(E.all, 0, by(st.all)); K.show(E.all, s.all); LIB.moveTo(E.up, 0, by(st.up)); K.show(E.up, s.up);
      K.show([E.yaxis, E.knob], s.ctl); LIB.moveTo(E.knob, yx(s.x), 0); K.set(E.knob, s.x + ' yrs');
      return {counts: [st.n, Math.round((st.up - st.all) * 100)], show: s.ctl, total: ''};
    }};
};
