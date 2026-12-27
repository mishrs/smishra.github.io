'use strict';
// costly signaling (differential cost): forty phone shops, half reliable (2–8% of phones fail a year), half not (20–45%).
// Being trusted is worth a premium G per phone; a repair promise of w years costs a shop (failure rate) × $50 × w per phone,
// so each offers the longest promise it can afford, w = G / (rate × 50), up to 6 years. You trust promises of at least c years.
// Drag c; the honest range lies between the longest unreliable promise and the shortest reliable one; lever: G
LIB.sims['costly-signaling'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, REPAIR = 50, WMAX = 6;
  const wx = K.lin(0, WMAX, 100, 640), RX0 = 720, RX1 = 950, RY = 340, cx = K.lin(0, WMAX, RX0, RX1);
  const r = rng(149), shops = []; for (let i = 0; i < N; i++) { const good = i % 2 === 0;
    shops.push({good, rate: good ? 0.02 + 0.06 * r() : 0.2 + 0.25 * r(), j: r()}); }
  const promise = (sh, G) => clamp(G / (sh.rate * REPAIR), 0, WMAX);
  const band = G => ({lo: Math.max(...shops.filter(s => !s.good).map(s => promise(s, G))), hi: Math.min(...shops.filter(s => s.good).map(s => promise(s, G)))});
  const tally = (c, G) => { let fooled = 0, missed = 0; for (const sh of shops) { const t = promise(sh, G) >= c;
    if (t && !sh.good) fooled++; if (!t && sh.good) missed++; } return {fooled, missed}; };
  let E = {};
  return {
    counters: [{label: 'promises you trusted that anyone could make', sub: 'unreliable shops you bought from', col: COL.CORAL},
      {label: 'real promises you ignored', sub: 'reliable shops you passed over', col: COL.BLUE}],
    lever: {name: 'what being trusted is worth', min: 4, max: 30, step: 1, fmt: v => '$' + v + ' a phone'},
    init: {x: 0.5, lever: 12, show: false, ctl: false, kind: false, bench: false, slider: false},
    track: {x0: cx(0), x1: cx(WMAX), toX: s => cx(s.x), fromX: px => Math.round(clamp(cx.inv(px), 0, WMAX) * 4) / 4},
    decision: {"key": "Left means a shorter promise. Right means a longer warranty.", "step": 3, "label": "Warranty years", "ask": "Will making a warranty longer always help buyers tell quality apart?", "choices": ["Always", "Only up to a point"], "why": "A promise can become too costly even for a good seller."},
    beats: [
      {set: {show: true}, cap: 'Forty phone shops each promise free repairs for a number of years. Each dot is a shop at the promise it offers.'},
      {set: {kind: true}, cap: 'Green shops sell phones that rarely break; rust ones break often. You can\'t see this; you can see the promise.'},
      {set: {ctl: true}, cap: 'You trust promises at least this long. A short promise costs any shop little, so unreliable shops make it too.'},
      {set: {bench: true}, cap: 'This is the handicap principle: a long promise costs a shop whose phones break far more than one whose phones don\'t, so past a point only reliable shops can afford it.'},
      {set: {x: 2}, cap: 'Require a promise in the shaded range, and every promise you trust is honest: no unreliable shop can afford to make it.'},
      {set: {slider: true}, cap: 'What if being trusted were worth more to a shop? Try the slider.'},
      {set: {lever: 26}, cap: 'When trust pays more, unreliable shops can afford longer promises, and the old cutoff gets fooled.'},
      {set: {x: 4}, cap: 'The honest range moves up. What keeps a signal honest is that faking it costs more than it pays.'},
      {explore: true, cap: "Find the shortest warranty that keeps imitators out without losing genuine sellers."}],
    probe: s => ({...tally(s.x, s.lever), ...band(s.lever)}),
    build(svg) {
      E.shade = el('rect', {y: 120, height: 260, fill: COL.MINT, 'fill-opacity': 0.25, class: 'mv'}, svg);
      E.axis = K.axisX(svg, {x0: wx(0), x1: wx(WMAX), y: 380, ticks: K.range(0, WMAX, 1).map(v => [wx(v), v + ' yr']), title: ''});
      E.dots = K.dots(svg, N, 7);
      E.h = K.handle(svg, {y0: 130, y1: 372, label: 'trust from here →', knobY: 380});
      E.caxis = K.axisX(svg, {x0: cx(0), x1: cx(WMAX), y: RY, ticks: [0, 2, 4, 6].map(v => [cx(v), v + ' yr']), title: 'promise you require'});
      E.h.trackX = p => cx(wx.inv(p));
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const G = s.lever, b = band(G);
      shops.forEach((sh, i) => { const w = promise(sh, G), t = w >= s.x;
        LIB.moveTo(E.dots[i], wx(w), 150 + sh.j * 200);
        K.paint(E.dots[i], {fill: s.kind ? (sh.good ? COL.MINT : COL.CORAL) : COL.MID, ring: s.ctl && t ? 2.5 : 0, vis: s.show}); });
      K.show(E.axis, s.show);
      E.shade.setAttribute('x', wx(b.lo)); E.shade.setAttribute('width', Math.max(0, wx(b.hi) - wx(b.lo))); K.show(E.shade, s.bench);
      LIB.moveTo(E.h, wx(s.x), 0); K.show(E.h, s.ctl);
      K.show([E.caxis, E.knob], s.ctl); LIB.moveTo(E.knob, cx(s.x), 0); K.set(E.knob, s.x + ' yr');
      const t = tally(s.x, G);
      return {counts: [t.fooled, t.missed], show: s.ctl, total: ''};
    }};
};
