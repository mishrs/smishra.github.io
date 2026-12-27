'use strict';
// reference dependence and loss aversion (prospect theory, Tversky & Kahneman 1992: α = β = 0.88, λ = 2.25).
// You got 85. Twenty offers: ten coin-flip bets with positive expected value, ten long shots with negative expected value.
// Each is judged by value relative to the reference grade; drag the reference; lever: loss aversion λ
LIB.sims['reference-dependence-and-loss-aversion'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const NOW = 85, A = 0.88;
  const v = (x, lam) => x >= 0 ? Math.pow(x, A) : -lam * Math.pow(-x, A);
  const gx = K.lin(70, 100, 100, 640), vy = K.lin(-25, 12, 380, 100), RX0 = 700, RX1 = 950, RY = 300, rx = K.lin(80, 95, RX0, RX1);
  // offers: [win, lose, chance of winning]; the first ten have positive expected value, the last ten negative
  const OFF = [[6, 4, .5], [5, 3, .5], [7, 5, .5], [4, 2, .5], [8, 6, .5], [6, 3, .5], [5, 4, .5], [9, 6, .5], [3, 2, .5], [7, 4, .5],
    [5, 5.5, .5], [4, 4.5, .5], [5, 6, .5], [3, 3.5, .5], [5, 5.3, .5], [4, 5, .5], [5, 7, .45], [2, 2.4, .5], [5, 5.8, .48], [4, 4.3, .5]];
  const ev = o => o[2] * o[0] - (1 - o[2]) * o[1];
  const takes = (o, ref, lam) => o[2] * v(NOW + o[0] - ref, lam) + (1 - o[2]) * v(NOW - o[1] - ref, lam) > v(NOW - ref, lam);
  const tally = (ref, lam) => { let turned = 0, chased = 0; for (const o of OFF) { const t = takes(o, ref, lam);
    if (ev(o) > 0 && !t) turned++; if (ev(o) < 0 && t) chased++; } return {turned, chased}; };
  let E = {};
  return {
    counters: [{label: 'good bets turned down', sub: 'positive expected value, felt as a loss', col: COL.BLUE},
      {label: 'bad bets taken to get back', sub: 'negative expected value', col: COL.CORAL}],
    lever: {name: 'how much more a loss hurts than a gain pleases', min: 1, max: 3, step: 0.25, fmt: v => '×' + v.toFixed(2)},
    init: {x: 85, lever: 2.25, show: false, ref: false, offers: false, bench: false, slider: false},
    track: {x0: rx(80), x1: rx(95), toX: s => rx(s.x), fromX: px => Math.round(clamp(rx.inv(px), 80, 95))},
    decision: {"key": "The grade is 85. Move the expectation against it.", "step": 3, "label": "Expected grade", "ask": "If losses and gains carry equal weight, can someone still gamble to recover a shortfall?", "choices": ["Yes", "No"], "why": "The value curve still bends below the expected grade. That alone can make a recovery gamble attractive."},
    beats: [
      {set: {show: true}, cap: 'You got 85 on a test. The curve is how good each possible grade feels, measured from what you expected.'},
      {set: {ref: true}, cap: 'Gains feel good, losses hurt about twice as much, and both flatten out. Right now you expected 85, so 85 feels neutral.'},
      {set: {offers: true}, cap: 'Twenty offers to stake points on a regrade: ten coin flips worth taking, ten that lose a little on average. You turn down every good flip: the loss looms larger.'},
      {set: {x: 90}, cap: 'Now say you had expected 90. Your 85 is a loss, and in losses the curve bends the other way: losing flips that could get you back to 90 look attractive.'},
      {set: {bench: true}, cap: 'Judged by expected points, the good flips are worth taking and the losing ones are not, whatever you expected. Reference dependence makes the expectation matter.'},
      {set: {slider: true}, cap: 'What if a loss hurt no more than a gain pleases? Try the slider.'},
      {set: {lever: 1}, cap: 'With no loss aversion, the pull to gamble back to 90 remains: it comes from the curve\'s bend in losses, not from loss aversion.'},
      {explore: true, cap: "Keep the grade at 85. Change expectations from 80 to 90 with equal loss and gain weights."}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.axes = K.group(svg);
      el('line', {x1: gx(70), x2: gx(100), y1: vy(0), y2: vy(0), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      for (const g of [70, 75, 80, 85, 90, 95, 100]) LIB.txt(E.axes, gx(g), vy(0) + 18, String(g), {size: 12, anchor: 'middle'});
      LIB.txt(E.axes, gx(100), vy(12) + 4, 'feels good ↑', {size: 12.5, anchor: 'end'}); LIB.txt(E.axes, gx(100), vy(-25) - 4, 'feels bad ↓', {size: 12.5, anchor: 'end'});
      E.curve = K.curve(svg, {col: COL.PURPLE, w: 3});
      E.now = K.vline(svg, {y0: 100, y1: 380, label: 'you got 85', labelY: 96, dash: true});
      E.refl = K.vline(svg, {y0: 112, y1: 380, label: '', col: COL.PURPLE});
      E.list = OFF.map((o, i) => { const g = K.group(svg); el('rect', {x: 0, y: 0, width: 9, height: 9, rx: 2}, g); LIB.moveTo(g, 700 + (i % 10) * 24, i < 10 ? 120 : 160); return g; });
      E.l1 = K.label(svg, 700, 112, 'good flips', {size: 12}); E.l2 = K.label(svg, 700, 152, 'losing flips', {size: 12});
      E.raxis = K.axisX(svg, {x0: rx(80), x1: rx(95), y: RY, ticks: [80, 85, 90, 95].map(v => [rx(v), String(v)]), title: 'the grade you expected'});
      E.knob = K.knob(svg, {y: RY, label: ''});
      E.bench = K.label(svg, 700, 200, '', {size: 12.5, fill: COL.DARK});
    },
    render(s) {
      const pts = []; for (let g = 70; g <= 100; g += 0.25) pts.push([gx(g), vy(clamp(v(g - s.x, s.lever), -25, 12))]);
      E.curve.setAttribute('d', K.pathD(pts)); K.show([E.curve, E.axes], s.show); LIB.moveTo(E.now, gx(NOW), 0); K.show(E.now, s.show);
      LIB.moveTo(E.refl, gx(s.x), 0); K.show(E.refl, s.ref);
      OFF.forEach((o, i) => { const t = takes(o, s.x, s.lever), c = E.list[i].firstChild, wrong = (ev(o) > 0) !== t;
        c.setAttribute('fill', t ? (ev(o) > 0 ? COL.BLUE : COL.CORAL) : '#FFFFFF'); c.setAttribute('stroke', wrong ? COL.DARK : COL.LIGHT); c.setAttribute('stroke-width', wrong ? 2 : 1); });
      K.show([...E.list, E.l1, E.l2], s.offers);
      K.show([E.raxis, E.knob], s.offers); LIB.moveTo(E.knob, rx(s.x), 0); K.set(E.knob, String(s.x));
      K.set(E.bench, 'filled: taken · outlined: a mistake'); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.turned, t.chased], show: s.offers, total: ''};
    }};
};
