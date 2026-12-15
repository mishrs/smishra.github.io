'use strict';
// law of small numbers: the number of visits before you judge; wrong verdicts against visits spent; lever: how much one visit varies
LIB.sims['law-of-small-numbers'] = () => {
  const {COL, rng, gauss, clamp} = LIB, K = LIB.kit;
  const N = 30, MAXV = 12, GOOD = 3.5, WCOST = 4;          // a wrong verdict costs as much as four visits
  const xs = K.lin(1, 5, 110, 890), vx = K.lin(1, MAXV, 300, 700), AX = 300, VY = 372;
  const r = rng(357), rs = [];
  for (let i = 0; i < N; i++) { const q = 1.6 + 3 * r(); const e = []; for (let v = 0; v < MAXV; v++) e.push(gauss(r));
    rs.push({q, e, j: r()}); }
  const avg = (d, n, sd) => { let t = 0; for (let v = 0; v < n; v++) t += d.q + sd * d.e[v]; return clamp(t / n, 1, 5); };
  const wrong = (n, sd) => rs.filter(d => (avg(d, n, sd) >= GOOD) !== (d.q >= GOOD)).length;
  const cost = (n, sd) => WCOST * wrong(n, sd) + n * N / 10;
  const best = sd => K.argbest(n => cost(n, sd), K.range(1, MAXV, 1));
  let E = {};
  return {
    counters: [{label: 'wrong verdicts', sub: 'good places dropped, poor ones kept', col: COL.PINK},
      {label: 'visits spent', sub: 'across all thirty places', col: COL.BLUE}],
    lever: {name: 'how much one visit varies', min: 0.3, max: 2, step: 0.1, fmt: v => '±' + v.toFixed(1) + ' stars'},
    init: {x: 1, lever: 1.2, show: false, truth: false, ctl: false, bench: false, slider: false},
    track: {x0: vx(1), x1: vx(MAXV), toX: s => vx(s.x), fromX: px => Math.round(clamp(vx.inv(px), 1, MAXV))},
    beats: [
      {set: {show: true}, cap: 'Thirty new restaurants, one visit each. Each dot is how good a place seemed, in stars.'},
      {set: {truth: true}, cap: 'Rings show how good each place really is. One visit scatters far from it: a good night or a bad one.'},
      {set: {ctl: true}, cap: 'You go back to places that average three and a half stars or more. This sets how many visits you judge from.'},
      {set: {x: 6}, cap: 'Judge from six visits: the dots close in on the rings, and fewer verdicts are wrong.'},
      {set: {x: 12}, cap: 'Twelve visits: barely more right, at twice the cost in dinners.'},
      {set: {bench: true}, cap: 'If a wrong verdict costs four dinners, the best number of visits sits here, well above the single visit the law of small numbers tempts you to trust.'},
      {set: {x: 'best'}, cap: 'A few visits tell you most of what many would. One visit tells you much less than it feels like.'},
      {set: {slider: true}, cap: 'What if one visit varied less from a place\'s real standard? Try the slider.'},
      {set: {lever: 0.4}, cap: 'Make visits steady: now one or two are nearly enough.'},
      {explore: true, cap: 'Your turn: drag the visits and the slider.'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    build(svg) {
      E.goodzone = LIB.el('rect', {class: 'mv', x: xs(GOOD), y: 96, width: xs(5) - xs(GOOD) + 14, height: AX - 100, fill: '#F1F6EF'}, svg);
      E.goodlab = K.label(svg, xs(GOOD) + 8, 110, 'worth going back', {size: 12.5});
      E.axis = K.axisX(svg, {x0: xs(1), x1: xs(5), y: AX, ticks: [1, 2, 3, 4, 5].map(v => [xs(v), v + '★'])});
      E.links = rs.map(() => LIB.el('line', {class: 'mv', stroke: COL.LIGHT, 'stroke-width': 1.5}, svg));
      E.rings = rs.map(() => { const g = K.group(svg); LIB.el('circle', {r: 7, fill: 'none', stroke: COL.DARK, 'stroke-width': 1.5}, g); return g; });
      E.dots = K.dots(svg, N, 6.5);
      E.vaxis = K.axisX(svg, {x0: vx(1), x1: vx(MAXV), y: VY, ticks: [[vx(1), '1 visit'], [vx(MAXV), MAXV + ' visits']]});
      E.bench = K.marker(svg, {y: VY - 30, label: 'best', up: false});
      E.knob = K.knob(svg, {y: VY, label: ''});
    },
    render(s) {
      rs.forEach((d, i) => { const y = 124 + d.j * 160, a = avg(d, s.x, s.lever), w = s.truth && (a >= GOOD) !== (d.q >= GOOD);
        LIB.moveTo(E.dots[i], xs(a), y); K.paint(E.dots[i], {fill: d.q >= GOOD && s.truth ? COL.MINT : COL.MID, ring: w ? 2.5 : 0, vis: s.show});
        LIB.moveTo(E.rings[i], xs(d.q), y); K.show(E.rings[i], s.truth);
        E.links[i].setAttribute('x1', xs(a)); E.links[i].setAttribute('x2', xs(d.q)); E.links[i].setAttribute('y1', y); E.links[i].setAttribute('y2', y);
        K.show(E.links[i], s.truth); });
      K.show([E.axis, E.goodzone, E.goodlab], s.show); K.show([E.vaxis, E.knob], s.ctl);
      LIB.moveTo(E.knob, vx(s.x), 0); K.set(E.knob, s.x + (s.x > 1 ? ' visits' : ' visit'));
      LIB.moveTo(E.bench, vx(best(s.lever)), 0); K.show(E.bench, s.bench);
      return {counts: [wrong(s.x, s.lever), s.x * N], show: s.ctl, total: ''};
    }};
};
