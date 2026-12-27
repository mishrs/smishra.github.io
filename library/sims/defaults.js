'use strict';
// defaults (active choice, Carroll et al. 2009): employees' ideal retirement contributions differ; a default d is filled in.
// Each person switches only if their misfit (|ideal − d|, in points) is worth more than the effort of deciding k;
// drag d; costs: misfit left on those who stay, and effort spent by those who switch; lever: how much people differ
LIB.sims['defaults'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 50, KEFF = 3, MEAN = 7;                         // deciding costs as much as a 3-point misfit; ideals centre on 7%
  const ix = K.lin(0, 16, 100, 640), RX0 = 720, RX1 = 950, RY = 300, dx = K.lin(0, 16, RX0, RX1);
  const r = rng(89), emp = []; for (let i = 0; i < N; i++) emp.push({z: gauss(r), j: r()});
  const ideal = (e, sd) => clamp(MEAN + sd * e.z, 0, 16);
  const costs = (d, sd) => { let misfit = 0, effort = 0, sw = 0; for (const e of emp) { const m = Math.abs(ideal(e, sd) - d);
    if (m > KEFF) { effort += KEFF; sw++; } else misfit += m; } return {misfit, effort, sw}; };
  const total = (d, sd) => { const c = costs(d, sd); return c.misfit + c.effort; };
  const best = sd => K.argbest(d => total(d, sd), K.range(0, 16, 0.5));
  let E = {};
  return {
    counters: [{label: 'misfit of those who stay', sub: 'points, summed over everyone at the default', col: COL.BLUE},
      {label: 'effort of those who switch', sub: 'points\' worth, summed', col: COL.CORAL}],
    lever: {name: 'how much people\'s needs differ', min: 0.5, max: 6, step: 0.5, fmt: v => '±' + v + ' points'},
    init: {x: 0, lever: 2, show: false, ctl: false, bench: false, slider: false},
    track: {x0: dx(0), x1: dx(16), toX: s => dx(s.x), fromX: px => Math.round(clamp(dx.inv(px), 0, 16) * 2) / 2},
    decision: {"key": "Each dot marks an ideal contribution, from 0% to 16%.", "step": 2, "label": "Default saving %", "ask": "Does requiring an active choice eliminate every cost?", "choices": ["Yes", "No"], "why": "Choosing takes effort. A default saves that effort for people already near their preferred rate."},
    beats: [
      {set: {show: true}, cap: 'Fifty new employees. Each dot is the share of pay one of them ideally saves for retirement.'},
      {set: {ctl: true}, cap: 'The form comes with a contribution filled in. Changing it takes effort, so people far from it switch and people close to it stay. Here the default is zero.'},
      {set: {x: 3}, cap: 'A default of 3%: more people stay, each carrying the gap between 3% and what fits them.'},
      {set: {bench: true}, cap: 'Counting both the misfit of stayers and the effort of switchers, the best default sits near the middle of what people need.'},
      {set: {x: 'best'}, cap: 'A good default spares most people the effort and leaves them close to what fits.'},
      {set: {slider: true}, cap: 'What if people\'s needs differed more? Try the slider.'},
      {set: {lever: 6}, cap: 'When needs differ widely, no default fits many people, and most must decide anyway.'},
      {set: {x: 'best'}, cap: 'Then asking everyone to choose costs little extra. When people are alike and put things off, a good default does more.'},
      {explore: true, cap: "Find a default cheaper overall than active choice. Who is still saving the wrong amount?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...costs(s.x, s.lever), best: best(s.lever), activeChoice: N * KEFF}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: ix(0), x1: ix(16), y: 330, ticks: [0, 4, 8, 12, 16].map(v => [ix(v), v + '%']), title: 'ideal contribution'});
      E.band = el('rect', {class: 'mv', y: 100, height: 230, fill: '#F1F6EF'}, svg);
      E.dots = K.dots(svg, N, 7);
      E.def = K.vline(svg, {y0: 108, y1: 330, label: 'the default', labelY: 100, col: COL.PURPLE});
      E.daxis = K.axisX(svg, {x0: dx(0), x1: dx(16), y: RY, ticks: [0, 8, 16].map(v => [dx(v), v + '%']), title: 'default contribution'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      emp.forEach((e, i) => { const v = ideal(e, s.lever), stay = Math.abs(v - s.x) <= KEFF;
        LIB.moveTo(E.dots[i], ix(v), 130 + e.j * 180); K.paint(E.dots[i], {fill: s.ctl ? (stay ? COL.BLUE : COL.CORAL) : COL.MID, vis: s.show}); });
      K.show(E.axis, s.show);
      E.band.setAttribute('x', ix(Math.max(0, s.x - KEFF))); E.band.setAttribute('width', ix(Math.min(16, s.x + KEFF)) - ix(Math.max(0, s.x - KEFF)));
      LIB.moveTo(E.def, ix(s.x), 0); K.show([E.def, E.band], s.ctl);
      K.show([E.daxis, E.knob], s.ctl); LIB.moveTo(E.knob, dx(s.x), 0); K.set(E.knob, s.x + '%');
      LIB.moveTo(E.bench, dx(best(s.lever)), 0); K.show(E.bench, s.bench);
      const c = costs(s.x, s.lever);
      return {counts: [Math.round(c.misfit), c.effort], show: s.ctl, total: `${Math.round(c.misfit+c.effort)} total cost · ${c.sw} switch · making all ${N} choose costs ${N * KEFF}`};
    }};
};
