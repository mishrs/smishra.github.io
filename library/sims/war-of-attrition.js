'use strict';
// war of attrition: each day the kitchen stays messy costs both roommates c; whoever cleans first gives up V.
// Against a roommate who holds out a random time (the stable strategy: exponential, mean V/c), every fixed deadline
// pays the same on average; drag your deadline; lever: how much it is worth not to be the one who cleans (V)
LIB.sims['war-of-attrition'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, C = 1, TMAX = 25;
  const tx = K.lin(0, TMAX, 100, 640), RX0 = 720, RX1 = 950, RY = 340, dx = K.lin(0, TMAX, RX0, RX1);
  // hold-outs at evenly spaced quantiles, in shuffled order, so forty weeks average out close to the expectation
  const r = rng(101), u = Array.from({length: N}, (_, i) => (i + 0.5) / N); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; }
  const theirs = (i, V) => -Math.log(1 - u[i]) * V / C;   // the roommate's hold-out, exponential with mean V/c
  const week = (i, T, V) => { const t = theirs(i, V); return t < T ? {mess: t, youClean: false, gain: V - C * t} : {mess: T, youClean: true, gain: -C * T}; };
  const tally = (T, V) => { let mess = 0, early = 0, pay = 0; for (let i = 0; i < N; i++) { const w = week(i, T, V); mess += w.mess; pay += w.gain;
    if (w.youClean && theirs(i, V) < T + 1) early++; } return {mess, early, pay: pay / N}; };
  let E = {};
  return {
    counters: [{label: 'days of mess lived with', sub: 'summed over forty weeks', col: COL.CORAL},
      {label: 'cleanings they\'d have done next day', sub: 'you blinked just before them', col: COL.BLUE}],
    lever: {name: 'how much not cleaning is worth', min: 2, max: 12, step: 1, fmt: v => v + ' days of mess'},
    init: {x: 2, lever: 6, show: false, ctl: false, avg: false, slider: false},
    track: {x0: dx(0), x1: dx(TMAX), toX: s => dx(s.x), fromX: px => Math.round(clamp(dx.inv(px), 0, TMAX))},
    decision: {"key": "Each bar shows how long the other person would wait.", "step": 2, "label": "Deadline in days", "ask": "Against this random roommate, does holding out longer reliably earn more?", "choices": ["Yes", "No"], "why": "Longer waits buy a greater chance of avoiding the cleaning at the cost of more mess."},
    beats: [
      {set: {show: true}, cap: 'Forty weeks of a messy kitchen. Each bar is how long your roommate would hold out before cleaning; it varies from week to week.'},
      {set: {ctl: true}, cap: 'Your rule: clean after this many days if they haven\'t. Wine bars end with you cleaning; blue with them.'},
      {set: {x: 20}, cap: 'Hold out twenty days: they usually crack first, and you both live with a lot of mess.'},
      {set: {avg: true}, cap: 'Your score each week: not being the one who cleans is worth six days of mess, minus the days of mess you sat through. The number is your average.'},
      {set: {x: 5}, cap: 'Hold out five days: you clean more often and live with less mess. The average comes out about the same.'},
      {set: {x: 12}, cap: 'Twelve days: still close to zero. Against someone who holds out a random time, the mess you wait through uses up what winning is worth, whatever your deadline.'},
      {set: {slider: true}, cap: 'What if winning were worth more? Try the slider.'},
      {set: {lever: 11}, cap: 'The more winning is worth, the longer both hold out on average. In a war of attrition, the stable strategy is a random holding time, not a fixed one.'},
      {explore: true, cap: "Compare five days with twelve. Track the average gain as well as who cleans."}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.axis = K.axisX(svg, {x0: tx(0), x1: tx(TMAX), y: 390, ticks: [0, 5, 10, 15, 20, 25].map(v => [tx(v), v + ' d']), title: ''});
      E.bars = u.map(() => el('rect', {class: 'mv', height: 5.5, rx: 2}, svg));
      E.line = K.vline(svg, {y0: 100, y1: 390, label: 'you clean', labelY: 94, col: COL.PURPLE});
      E.avg = K.label(svg, 720, 150, '', {size: 15, fill: COL.DARK});
      E.daxis = K.axisX(svg, {x0: dx(0), x1: dx(TMAX), y: RY, ticks: [[dx(0), '0 days'], [dx(TMAX), TMAX + ' days']], title: 'your deadline'});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      u.forEach((_, i) => { const t = theirs(i, s.lever), w = week(i, s.x, s.lever), b = E.bars[i];
        b.setAttribute('x', tx(0)); b.setAttribute('y', 104 + i * 7); b.setAttribute('width', tx(clamp(s.ctl ? w.mess : t, 0, TMAX)) - tx(0));
        b.setAttribute('fill', s.ctl ? (w.youClean ? COL.PINK : COL.BLUE) : COL.MID); K.show(b, s.show); });
      K.show(E.axis, s.show); LIB.moveTo(E.line, tx(s.x), 0); K.show(E.line, s.ctl);
      const t = tally(s.x, s.lever); K.set(E.avg, `you net ${t.pay.toFixed(1)} days a week`); K.show(E.avg, s.avg);
      K.show([E.daxis, E.knob], s.ctl); LIB.moveTo(E.knob, dx(s.x), 0); K.set(E.knob, s.x + ' days');
      return {counts: [Math.round(t.mess), t.early], show: s.ctl, total: s.avg ? `Average net gain · ${t.pay.toFixed(2)} days per week` : ''};
    }};
};
