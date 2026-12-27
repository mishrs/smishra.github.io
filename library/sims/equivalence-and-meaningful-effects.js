'use strict';
// equivalence and meaningful effects: forty repeat studies of a new route, each a 95% interval for how much slower it is;
// drag the smallest difference that matters; lever: trips per study
LIB.sims['equivalence-and-meaningful-effects'] = () => {
  const {COL, rng, gauss, el} = LIB, K = LIB.kit;
  const S = 40, D = 1, SD = 6;                             // the new route really is one minute slower; one trip varies by ±6 min
  const mx = K.lin(-8, 8, 120, 640), RX0 = 720, RX1 = 950, RY = 250, gx = K.lin(0.5, 6, RX0, RX1);
  const r = rng(23), st = []; for (let i = 0; i < S; i++) st.push(gauss(r));
  const ci = (z, n) => { const se = SD * Math.sqrt(2 / n), m = D + z * se; return [m - 1.96 * se, m + 1.96 * se]; };
  const verdict = ([lo, hi], g) => ({sig: lo > 0 || hi < 0, inside: lo > -g && hi < g});
  const tally = (g, n) => { let unsure = 0, trivial = 0;
    for (const z of st) { const v = verdict(ci(z, n), g); if (!v.sig && !v.inside) unsure++; if (v.sig && v.inside) trivial++; } return {unsure, trivial}; };
  let E = {};
  return {
    counters: [{label: '"no difference" that proves nothing', sub: 'not significant, yet could be slower by more than matters', col: COL.CYAN},
      {label: '"significant" but too small to matter', sub: 'real, and inside your margin', col: COL.PINK}],
    lever: {name: 'trips per study', min: 5, max: 400, step: 5, fmt: v => v + ' trips each way'},
    init: {x: 3, lever: 10, show: false, zero: false, ctl: false, slider: false},
    track: {x0: gx(0.5), x1: gx(6), toX: s => gx(s.x), fromX: px => Math.round(Math.min(6, Math.max(0.5, gx.inv(px))) * 2) / 2},
    decision: {"key": "Faster on the left, slower on the right. Zero means equal mean time.", "step": 2, "label": "Meaningful gap min", "ask": "If an interval crosses zero, have you established the routes are close enough?", "choices": ["Yes", "Need a margin"], "why": "The interval might still include delays large enough to matter. Choose a tolerance before seeing more trips."},
    beats: [
      {set: {show: true}, cap: "Forty friends compare routes. Each times ten trips each way. Each bar is a 95% confidence interval for the difference in mean travel time."},
      {set: {zero: true}, cap: 'Most bars cross zero: "no significant difference". That does not show the routes are the same.'},
      {set: {ctl: true}, cap: 'Decide first what difference would matter to you. The shaded band is that margin: here, three minutes either way.'},
      {set: {x: 1}, cap: 'Care about one minute: almost no bar fits inside the band, so ten trips cannot show the routes are the same.'},
      {set: {slider: true}, cap: 'What if each friend timed many more trips? Try the slider.'},
      {set: {lever: 400}, cap: 'Four hundred trips: the bars shrink, most now exclude zero, and the new route is "significantly" slower, by about a minute.'},
      {set: {x: 3}, cap: "Thirty studies both exclude zero and fit inside ±3 minutes. A detectable mean delay can be small enough to ignore. Reliability is a separate question."},
      {explore: true, cap: "At 400 trips compare one and three minutes. Can a detectable difference be small enough to ignore?"}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.band = el('rect', {class: 'mv', y: 96, height: 290, fill: '#EEF4FB'}, svg);
      E.axis = K.axisX(svg, {x0: mx(-8), x1: mx(8), y: 386, ticks: [[mx(-8), '8 min faster'], [mx(0), 'same'], [mx(8), '8 min slower']]});
      E.zero = K.vline(svg, {y0: 100, y1: 386, label: '', col: COL.DARK});
      E.bars = st.map(() => el('line', {class: 'mv', 'stroke-width': 3, 'stroke-linecap': 'round'}, svg));
      E.gaxis = K.axisX(svg, {x0: gx(0.5), x1: gx(6), y: RY, ticks: [[gx(0.5), '½ min'], [gx(6), '6 min']], title: 'smallest difference that matters'});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      st.forEach((z, i) => { const [lo, hi] = ci(z, s.lever), v = verdict([lo, hi], s.x), b = E.bars[i], y = 104 + i * 7;
        b.setAttribute('x1', mx(Math.max(-8, lo))); b.setAttribute('x2', mx(Math.min(8, hi))); b.setAttribute('y1', y); b.setAttribute('y2', y);
        b.setAttribute('stroke', !s.ctl ? COL.MID : (!v.sig && !v.inside) ? COL.CYAN : (v.sig && v.inside) ? COL.PINK : COL.LIGHT);
        K.show(b, s.show); });
      K.show(E.axis, s.show); LIB.moveTo(E.zero, mx(0), 0); K.show(E.zero, s.zero);
      E.band.setAttribute('x', mx(-s.x)); E.band.setAttribute('width', mx(s.x) - mx(-s.x)); K.show(E.band, s.ctl);
      K.show([E.gaxis, E.knob], s.ctl); LIB.moveTo(E.knob, gx(s.x), 0); K.set(E.knob, s.x + ' min');
      const t = tally(s.x, s.lever);
      return {counts: [t.unsure, t.trivial], show: s.ctl, total: 'true difference: 1 min'};
    }};
};
