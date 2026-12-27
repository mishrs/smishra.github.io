'use strict';
// expected utility and risk premiums: with savings $2000 and a repair that costs $0 (70%) or $1000 (30%), a concave utility
// u(w) = w^(1−ρ)/(1−ρ) (log at ρ = 1) gives a certainty equivalent below the expected outcome; the gap is the risk premium,
// the most a fixed-price plan is worth above $300. Ten plans priced $300–$480; drag the curvature you act on; lever: your true curvature
LIB.sims['expected-utility-and-risk-premiums'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const W0 = 2000, LOSS = 1000, P = 0.3, PLANS = [300, 320, 340, 360, 380, 400, 420, 440, 460, 480];
  const u = (w, rho) => Math.abs(rho - 1) < 1e-6 ? Math.log(w) : Math.pow(w, 1 - rho) / (1 - rho);
  const uinv = (v, rho) => Math.abs(rho - 1) < 1e-6 ? Math.exp(v) : Math.pow(v * (1 - rho), 1 / (1 - rho));
  const ce = rho => uinv((1 - P) * u(W0, rho) + P * u(W0 - LOSS, rho), rho);   // certain wealth worth the same as the gamble
  const premium = rho => (W0 - P * LOSS) - ce(rho);                            // what certainty is worth above the expected cost
  const maxPay = rho => P * LOSS + premium(rho);
  const wx = K.lin(800, 2100, 100, 640), uy = rho => { const a = u(900, rho), b = u(2100, rho); return v => 380 - (v - a) / (b - a) * 270; };
  const RX0 = 720, RX1 = 950, RY = 300, rx = K.lin(0, 3, RX0, RX1);
  const tally = (act, truth) => { let over = 0, under = 0; for (const p of PLANS) { const buy = p <= maxPay(act), ought = p <= maxPay(truth);
    if (buy && !ought) over++; if (!buy && ought) under++; } return {over, under}; };
  let E = {};
  return {
    counters: [{label: 'plans bought above their worth to you', sub: 'priced above what certainty is worth', col: COL.CORAL},
      {label: 'plans refused below their worth', sub: 'protection worth its price, turned down', col: COL.BLUE}],
    lever: {name: 'your true dislike of risk', min: 0, max: 3, step: 0.25, fmt: v => v === 0 ? 'none' : 'ρ = ' + v.toFixed(2)},
    init: {x: 0, lever: 1, show: false, chord: false, ce: false, ctl: false, bench: false, slider: false},
    track: {x0: rx(0), x1: rx(3), toX: s => rx(s.x), fromX: px => Math.round(clamp(rx.inv(px), 0, 3) * 4) / 4},
    decision: {"key": "Wealth increases to the right. Height shows its value to you.", "step": 3, "label": "Assumed risk aversion", "ask": "Would you pay $380 to avoid this repair gamble under the opening curve?", "choices": ["Buy", "Decline"], "why": "The curve values full cover at about $375.50. At $380 you would give up slightly too much."},
    beats: [
      {set: {show: true}, cap: 'You have $2000 saved. The curve is how much each amount is worth to you: every extra dollar matters a little less than the one before.'},
      {set: {chord: true}, cap: 'A repair may cost nothing (seven times in ten) or $1000 (three in ten). On average it costs $300, leaving $1700: the dashed point.'},
      {set: {ce: true}, cap: 'But the gamble is worth only what the curve says: the same as a sure amount below $1700. The gap is your risk premium.'},
      {set: {ctl: true}, cap: "Consider ten separate offers for the same repair cover, from $300 to $480. Ignoring risk, you would accept only the $300 offer."},
      {set: {bench: true}, cap: 'Your true curve sets your risk premium: certainty is worth about $75 above the expected cost to you here.'},
      {set: {x: 3}, cap: 'Act far more cautious than you are: you buy plans that charge more for certainty than it is worth to you.'},
      {set: {x: 1}, cap: 'Act on your true curve: buy exactly the plans worth their price. Paying above the expected cost is not a mistake when certainty is worth it.'},
      {set: {slider: true}, cap: 'What if you disliked risk more? Try the slider.'},
      {set: {lever: 2.5}, cap: 'The more you dislike risk, the more certainty is worth, and the more plans are worth buying.'},
      {explore: true, cap: "Increase risk aversion until the $380 plan makes sense. What changed about the repair itself?"}],
    probe: s => ({...tally(s.x, s.lever), premium: premium(s.lever), maxPayAct: maxPay(s.x)}),
    build(svg) {
      E.axes = K.group(svg);
      el('line', {x1: wx(800), x2: wx(2100), y1: 380, y2: 380, stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      for (const v of [1000, 1500, 2000]) LIB.txt(E.axes, wx(v), 398, '$' + v, {size: 12, anchor: 'middle'});
      LIB.txt(E.axes, wx(800), 104, '↑ worth to you', {size: 12.5});
      E.curve = K.curve(svg, {col: COL.PURPLE, w: 3});
      E.chord = el('line', {class: 'mv', stroke: COL.DARK, 'stroke-width': 1.5, 'stroke-dasharray': '5 4'}, svg);
      E.ev = el('circle', {class: 'mv', r: 6, fill: '#FFFFFF', stroke: COL.DARK, 'stroke-width': 2}, svg);
      E.ce = el('circle', {class: 'mv', r: 6, fill: COL.PURPLE}, svg);
      E.prem = el('line', {class: 'mv', stroke: COL.CORAL, 'stroke-width': 4}, svg);
      E.plabel = K.label(svg, 0, 0, '', {size: 12.5, fill: COL.CORAL, anchor: 'middle'});
      E.plans = PLANS.map((p, i) => { const g = K.group(svg); el('rect', {width: 18, height: 18, rx: 3}, g); if (i % 3 === 0) LIB.txt(g, 9, 34, '$' + p, {size: 10.5, anchor: 'middle'});
        LIB.moveTo(g, 700 + i * 25, 120); return g; });
      E.raxis = K.axisX(svg, {x0: rx(0), x1: rx(3), y: RY, ticks: [[rx(0), 'risk-neutral'], [rx(3), 'cautious']], title: 'the curve you act on'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'your true curve', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const rho = s.x, Y = uy(rho), pts = []; for (let w = 850; w <= 2100; w += 10) pts.push([wx(w), Y(u(w, rho))]);
      E.curve.setAttribute('d', K.pathD(pts)); K.show([E.curve, E.axes], s.show);
      const a = [wx(W0 - LOSS), Y(u(W0 - LOSS, rho))], b = [wx(W0), Y(u(W0, rho))];
      E.chord.setAttribute('x1', a[0]); E.chord.setAttribute('y1', a[1]); E.chord.setAttribute('x2', b[0]); E.chord.setAttribute('y2', b[1]);
      const evw = W0 - P * LOSS, evu = (1 - P) * u(W0, rho) + P * u(W0 - LOSS, rho);
      E.ev.setAttribute('cx', wx(evw)); E.ev.setAttribute('cy', Y(evu)); K.show([E.chord, E.ev], s.chord);
      const c = ce(rho); E.ce.setAttribute('cx', wx(c)); E.ce.setAttribute('cy', Y(evu));
      E.prem.setAttribute('x1', wx(c)); E.prem.setAttribute('x2', wx(evw)); E.prem.setAttribute('y1', Y(evu) + 14); E.prem.setAttribute('y2', Y(evu) + 14);
      LIB.moveTo(E.plabel, (wx(c) + wx(evw)) / 2, Y(evu) + 32); K.set(E.plabel, `risk premium $${Math.round(premium(rho))}`);
      K.show([E.ce, E.prem, E.plabel], s.ce && rho > 0);
      E.plans.forEach((g, i) => { const p = PLANS[i], buy = p <= maxPay(s.x), ought = p <= maxPay(s.lever), r0 = g.firstChild;
        r0.setAttribute('fill', buy ? COL.MINT : '#FFFFFF'); r0.setAttribute('stroke', s.bench && buy !== ought ? COL.DARK : COL.LIGHT); r0.setAttribute('stroke-width', s.bench && buy !== ought ? 2.5 : 1.2); K.show(g, s.ctl); });
      K.show([E.raxis, E.knob], s.ctl); LIB.moveTo(E.knob, rx(s.x), 0); K.set(E.knob, s.x === 0 ? '0' : s.x.toFixed(2));
      LIB.moveTo(E.bench, rx(s.lever), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.over, t.under], show: s.bench, total: `plans bought: ${PLANS.filter(p => p <= maxPay(s.x)).length}`};
    }};
};
