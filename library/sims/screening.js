'use strict';
// screening (Rothschild & Stiglitz 1976): a car insurer offers full cover, or a plan that is S cheaper (lever) with deductible D (drag).
// Forty drivers: half safe (5–15% chance of a claim a year), half risky (30–50%); each dislikes risk by a loading a (30–70%).
// A driver takes the cheap plan when S > p·D·(1 + a), so each has a deductible at which they switch: S / (p(1 + a)).
// A menu screens when D lies between the highest switch point among risky drivers and the lowest among safe ones
LIB.sims['screening'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, DMAX = 3000;
  const dx = K.lin(0, DMAX, 100, 640), RX0 = 720, RX1 = 950, RY = 340, kx = K.lin(0, DMAX, RX0, RX1);
  const r = rng(191), drivers = []; for (let i = 0; i < N; i++) { const safe = i % 2 === 0;
    drivers.push({safe, p: safe ? 0.05 + 0.1 * r() : 0.3 + 0.2 * r(), a: 0.3 + 0.4 * r(), j: r()}); }
  const sw = (d, S) => S / (d.p * (1 + d.a));
  const band = S => ({lo: Math.max(...drivers.filter(d => !d.safe).map(d => sw(d, S))), hi: Math.min(...drivers.filter(d => d.safe).map(d => sw(d, S)))});
  const tally = (D, S) => { let risky = 0, safeOut = 0; for (const d of drivers) { const cheap = D < sw(d, S);
    if (cheap && !d.safe) risky++; if (!cheap && d.safe) safeOut++; } return {risky, safeOut}; };
  let E = {};
  return {
    counters: [{label: 'risky drivers on the cheap plan', sub: 'the menu let them hide', col: COL.CORAL},
      {label: 'safe drivers pushed to full cover', sub: 'priced for the risky ones, so they leave', col: COL.BLUE}],
    lever: {name: 'how much cheaper the cheap plan is', min: 150, max: 600, step: 25, fmt: v => '$' + v + ' a year'},
    init: {x: 200, lever: 300, show: false, kind: false, ctl: false, bench: false, slider: false},
    track: {x0: kx(0), x1: kx(DMAX), toX: s => kx(s.x), fromX: px => Math.round(clamp(kx.inv(px), 0, DMAX) / 50) * 50},
    decision: {"key": "A driver to the right of the deductible prefers the cheaper plan.", "step": 2, "label": "Deductible $", "ask": "If you keep raising the deductible, will only risky drivers leave the cheaper plan?", "choices": ["Only risky drivers", "Both types eventually"], "why": "The deductible costs risky drivers more in expectation. A high enough one deters safe drivers too."},
    beats: [
      {set: {show: true}, cap: 'Forty drivers choose between full cover and a plan $300 a year cheaper with a deductible. Each dot is the deductible at which that driver stops wanting the cheap plan.'},
      {set: {kind: true}, cap: 'Green drivers rarely claim; rust ones often do. The insurer can\'t tell them apart.'},
      {set: {ctl: true}, cap: 'This is the deductible. Drivers to its right take the cheap plan. At $200, everyone does, risky drivers included.'},
      {set: {bench: true}, cap: 'A risky driver expects to pay the deductible often, so a high one scares them off long before it scares off safe drivers. A menu built on that difference screens them.'},
      {set: {x: 1000}, cap: 'In the shaded range, each driver\'s choice reveals their type: safe drivers take the deductible, risky ones pay for full cover.'},
      {set: {x: 2500}, cap: 'Set it too high and safe drivers balk too, left with cover priced for the risky.'},
      {set: {slider: true}, cap: 'What if the cheap plan were cheaper still? Try the slider.'},
      {set: {lever: 500}, cap: 'A bigger discount tempts risky drivers at higher deductibles: the screening range moves up.'},
      {set: {x: 1600}, cap: 'The test works because it costs one type more than the other.'},
      {explore: true, cap: "Find both ends of the separating range. Which driver switches first at each end?"}],
    probe: s => ({...tally(s.x, s.lever), ...band(s.lever)}),
    build(svg) {
      E.shade = el('rect', {y: 120, height: 260, fill: COL.MINT, 'fill-opacity': 0.25, class: 'mv'}, svg);
      E.axis = K.axisX(svg, {x0: dx(0), x1: dx(DMAX), y: 380, ticks: [0, 1000, 2000, 3000].map(v => [dx(v), '$' + v.toLocaleString('en-US')]), title: 'deductible'});
      E.dots = K.dots(svg, N, 7);
      E.h = K.handle(svg, {y0: 136, y1: 372, label: 'cheap plan →', knobY: 380});
      E.kaxis = K.axisX(svg, {x0: kx(0), x1: kx(DMAX), y: RY, ticks: [0, 1500, 3000].map(v => [kx(v), '$' + v.toLocaleString('en-US')]), title: 'the deductible you set'});
      E.h.trackX = p => kx(dx.inv(p));
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const S = s.lever, b = band(S);
      drivers.forEach((d, i) => { const v = sw(d, S), cheap = s.x < v;
        LIB.moveTo(E.dots[i], dx(clamp(v, 0, DMAX)), 150 + d.j * 200);
        K.paint(E.dots[i], {fill: s.kind ? (d.safe ? COL.MINT : COL.CORAL) : COL.MID, ring: s.ctl && cheap ? 2.5 : 0, vis: s.show}); });
      K.show(E.axis, s.show);
      E.shade.setAttribute('x', dx(b.lo)); E.shade.setAttribute('width', Math.max(0, dx(Math.min(b.hi, DMAX)) - dx(b.lo))); K.show(E.shade, s.bench);
      LIB.moveTo(E.h, dx(s.x), 0); K.show(E.h, s.ctl);
      K.show([E.kaxis, E.knob], s.ctl); LIB.moveTo(E.knob, kx(s.x), 0); K.set(E.knob, '$' + s.x.toLocaleString('en-US'));
      const t = tally(s.x, S);
      return {counts: [t.risky, t.safeOut], show: s.ctl, total: ''};
    }};
};
