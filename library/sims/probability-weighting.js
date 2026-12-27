'use strict';
// probability weighting (Prelec 1998): decision weight w(p) = exp(−(−ln p)^γ); drag the odds p (log scale);
// counters: what you'd overpay for a $1000 rare-event bet or insurance, and what you'd give up on a near-certain one; lever: γ
LIB.sims['probability-weighting'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const PRIZE = 1000;
  const w = (p, g) => Math.exp(-Math.pow(-Math.log(p), g));
  const px = K.lin(0, 1, 120, 520), py = K.lin(0, 1, 380, 100), lx = K.lin(-3, 0, 640, 950), RY = 300;
  const cross = g => { let lo = 0.01, hi = 0.99; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (w(m, g) > m) lo = m; else hi = m; } return (lo + hi) / 2; };
  let E = {};
  return {
    counters: [{label: 'paid above the odds', sub: '$, on a $1000 ticket or insurance', col: COL.CORAL},
      {label: 'given up below the odds', sub: '$, on a near-sure $1000', col: COL.BLUE}],
    lever: {name: 'how strongly odds are bent', min: 0.3, max: 1, step: 0.05, fmt: v => v === 1 ? 'not at all' : 'γ = ' + v.toFixed(2)},
    init: {x: -2, lever: 0.65, show: false, diag: false, ctl: false, bench: false, slider: false},
    track: {x0: lx(-3), x1: lx(0), toX: s => lx(s.x), fromX: px2 => Math.round(clamp(lx.inv(px2), -3, -0.0001) * 100) / 100},
    decision: {"key": "Right · actual chance. Higher · decision weight.", "step": 2, "label": "Probability %", "ask": "At a 1% chance of $1,000, what is the average payout?", "choices": ["$10", "About $67"], "why": "The mean is $10. A decision weight near 6.7% makes the ticket feel much more valuable."},
    beats: [
      {set: {show: true}, cap: 'The curve is how much weight people give a chance when they choose: across, the real odds; up, the weight they act on.'},
      {set: {diag: true}, cap: 'On the diagonal, a chance counts for exactly what it is. The curve sits above it for rare events and below it for likely ones.'},
      {set: {ctl: true}, cap: 'This sets the odds of a $1000 outcome. At one in a hundred, it is weighted like one in fifteen: so lottery tickets and insurance both feel worth more than they pay.'},
      {set: {x: -0.02}, cap: 'At 95%, the outcome is weighted like 87%: "almost certain" feels much less certain than it is, so people pay heavily to make it sure.'},
      {set: {bench: true}, cap: 'Where the probability-weighting curve crosses the diagonal, at about one in three, chances are weighted as they are.'},
      {set: {slider: true}, cap: 'What if odds were bent less? Try the slider.'},
      {set: {lever: 1}, cap: 'Without the bend, every chance counts for what it is, and both overpayments vanish. Buying insurance can still be sensible: it protects against a loss you cannot afford.'},
      {explore: true, cap: "Straighten the weighting curve. Can protecting against a large loss still be worth paying for?"}],
    probe: s => { const p = Math.pow(10, s.x), ww = w(p, s.lever); return {p, w: ww, over: Math.max(0, ww - p) * PRIZE, under: Math.max(0, p - ww) * PRIZE, cross: cross(s.lever)}; },
    build(svg) {
      E.axes = K.group(svg);
      el('rect', {x: px(0), y: py(1), width: px(1) - px(0), height: py(0) - py(1), fill: 'none', stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      LIB.txt(E.axes, px(1), py(0) + 20, 'real chance →', {size: 12.5, anchor: 'end'}); LIB.txt(E.axes, px(0) + 6, py(1) + 18, '↑ weight it gets', {size: 12.5});
      E.diag = el('line', {class: 'mv', x1: px(0), y1: py(0), x2: px(1), y2: py(1), stroke: COL.DARK, 'stroke-width': 1.5, 'stroke-dasharray': '5 4'}, svg);
      E.curve = K.curve(svg, {col: COL.PURPLE, w: 3});
      E.pt = el('circle', {class: 'mv', r: 7, fill: COL.PURPLE}, svg);
      E.gap = el('line', {class: 'mv', stroke: COL.CORAL, 'stroke-width': 4}, svg);
      E.cross = el('circle', {class: 'mv', r: 6, fill: 'none', stroke: COL.DARK, 'stroke-width': 2}, svg);
      E.laxis = K.axisX(svg, {x0: lx(-3), x1: lx(0), y: RY, ticks: [[lx(-3), '1 in 1000'], [lx(-2), '1 in 100'], [lx(-1), '1 in 10'], [lx(0), 'sure']], title: 'the odds'});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const g = s.lever, pts = []; for (let i = 1; i <= 400; i++) { const p = i / 400; pts.push([px(p), py(w(p, g))]); }
      E.curve.setAttribute('d', K.pathD([[px(0), py(0)], ...pts])); K.show([E.curve, E.axes], s.show); K.show(E.diag, s.diag);
      const p = Math.pow(10, s.x), ww = w(p, g);
      E.pt.setAttribute('cx', px(p)); E.pt.setAttribute('cy', py(ww));
      E.gap.setAttribute('x1', px(p)); E.gap.setAttribute('x2', px(p)); E.gap.setAttribute('y1', py(p)); E.gap.setAttribute('y2', py(ww));
      E.gap.setAttribute('stroke', ww > p ? COL.CORAL : COL.BLUE); K.show([E.pt, E.gap], s.ctl);
      const c = cross(g); E.cross.setAttribute('cx', px(c)); E.cross.setAttribute('cy', py(c)); K.show(E.cross, s.bench && g < 0.99);
      K.show([E.laxis, E.knob], s.ctl); LIB.moveTo(E.knob, lx(s.x), 0);
      K.set(E.knob, p < 0.1 ? '1 in ' + Math.round(1 / p) : Math.round(p * 100) + '%');
      return {counts: [Math.round(Math.max(0, ww - p) * PRIZE), Math.round(Math.max(0, p - ww) * PRIZE)], show: s.ctl,
        total: `acts like ${ww < 0.1 ? '1 in ' + Math.round(1 / ww) : Math.round(ww * 100) + '%'}`};
    }};
};
