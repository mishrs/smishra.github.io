'use strict';
// adverse selection (Akerlof 1970): forty used phones; each seller knows what theirs is worth to them ($0–100); to a buyer a phone is
// worth m times that (lever). Only sellers worth at most the price sell, so buyers will pay m × the average value of what is for sale.
// Played in rounds from $100; with m < 2 the price keeps falling; drag the price
LIB.sims['adverse-selection'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40;
  const vx = K.lin(0, 100, 100, 640), RX0 = 720, RX1 = 950, RY = 340, px = K.lin(0, 100, RX0, RX1);
  const r = rng(163), phones = []; for (let i = 0; i < N; i++) phones.push({v: (i + 0.5) * 100 / N, j: r()});
  const offer = (p, m) => { const sold = phones.filter(ph => ph.v <= p); return sold.length ? Math.min(100, m * sold.reduce((a, ph) => a + ph.v, 0) / sold.length) : 0; };
  const round = (n, m) => { let p = 100; for (let i = 0; i < n; i++) p = offer(p, m); return Math.round(p); };
  const settle = m => round(40, m);
  const tally = (p, m) => { let over = 0, left = 0, sold = 0; for (const ph of phones) { if (ph.v <= p) { sold++; if (m * ph.v < p) over++; } else if (ph.v >= 50) left++; }
    return {over, left, sold, next: offer(p, m)}; };
  let E = {};
  return {
    counters: [{label: 'phones bought for more than they\'re worth', sub: 'average price, below-average phone', col: COL.CORAL},
      {label: 'good sellers who left', sub: 'better-than-average phones taken off the market', col: COL.BLUE}],
    lever: {name: 'what a phone is worth to a buyer', min: 1.1, max: 2.6, step: 0.1, fmt: v => v.toFixed(1) + '× its worth to the seller'},
    init: {x: 100, lever: 1.5, show: false, ctl: false, worth: false, bench: false, slider: false},
    track: {x0: px(0), x1: px(100), toX: s => px(s.x), fromX: p2 => Math.round(clamp(px.inv(p2), 0, 100))},
    decision: {"key": "Seller value runs from $0 to $100. Owners at or below the offer sell.", "step": 2, "label": "Phone offer $", "ask": "At $100, which owners have the most to gain by selling?", "choices": ["Low-value phones", "High-value phones"], "why": "Low-value owners gain the most. A lower offer drives the best phones out first."},
    beats: [
      {set: {show: true}, cap: 'Forty people selling used phones online. Each dot is what a phone is worth to its seller; only the seller knows.'},
      {set: {ctl: true}, cap: 'At $100 every seller would sell. Buyers value a phone at one and a half times what its seller does.'},
      {set: {worth: true}, cap: 'But buyers can\'t tell good from bad, so they pay what the average phone for sale is worth to them: $75.'},
      {set: {x: 'r1'}, cap: 'At $75, every seller whose phone is worth more leaves. The phones left are worse.'},
      {set: {x: 'r2'}, cap: 'So buyers offer less again, and the next-best sellers leave.'},
      {set: {x: 'r3'}, cap: "The good phones leave first. With visible quality, each phone could have its own price that benefits both sides."},
      {set: {bench: true}, cap: 'This is adverse selection: the market settles only where the price matches what is left, and here that is almost nothing.'},
      {set: {slider: true}, cap: 'What if a phone were worth much more to buyers than to its seller? Try the slider.'},
      {set: {lever: 2.2}, cap: 'When buyers value phones more than twice as much, the average is worth paying for even at the top.'},
      {set: {x: 100}, cap: "At this valuation the entire pool can trade at $100. Hidden quality alone need not unravel the market."},
      {explore: true, cap: "Start at $100. Follow the next offer twice. Can a higher buyer valuation stop the slide?"}],
    resolve(s) { if (typeof s.x === 'string') s.x = round(+s.x.slice(1), s.lever); },
    probe: s => ({...tally(s.x, s.lever), settle: settle(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: vx(0), x1: vx(100), y: 380, ticks: [0, 25, 50, 75, 100].map(v => [vx(v), '$' + v]), title: 'worth to the seller'});
      E.dots = K.dots(svg, N, 7);
      E.worth = K.vline(svg, {y0: 120, y1: 380, label: 'buyers will pay', labelY: 112, dash: true});
      E.h = K.handle(svg, {y0: 136, y1: 372, label: '← sell', anchor: 'end', knobY: 380});
      E.paxis = K.axisX(svg, {x0: px(0), x1: px(100), y: RY, ticks: [0, 50, 100].map(v => [px(v), '$' + v]), title: 'price'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'settles', up: false});
      E.h.trackX = p => px(vx.inv(p));
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const m = s.lever;
      phones.forEach((ph, i) => { const sells = ph.v <= s.x;
        LIB.moveTo(E.dots[i], vx(ph.v), 150 + ph.j * 200);
        K.paint(E.dots[i], {fill: s.ctl ? (sells ? COL.MINT : COL.MID) : COL.MID, op: s.ctl && !sells ? 0.35 : 1, vis: s.show}); });
      K.show(E.axis, s.show);
      LIB.moveTo(E.worth, vx(offer(s.x, m)), 0); K.show(E.worth, s.worth);
      LIB.moveTo(E.h, vx(s.x), 0); K.show(E.h, s.ctl);
      K.show([E.paxis, E.knob], s.ctl); LIB.moveTo(E.knob, px(s.x), 0); K.set(E.knob, '$' + s.x);
      LIB.moveTo(E.bench, px(settle(m)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, m);
      return {counts: [t.over, t.left], show: s.ctl, total: `${t.sold} phones for sale · next offer $${offer(s.x,s.lever).toFixed(2)}`};
    }};
};
