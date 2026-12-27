'use strict';
// mental accounting (transaction utility, Thaler 1985): buy if (value − price) + τ·(fair price − price) > 0.
// Forty thirsty people, each valuing the drink differently; the price is $4; drag the price that feels fair; lever: τ
LIB.sims['mental-accounting'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, PRICE = 4;
  const vx = K.lin(0, 8, 100, 640), RX0 = 720, RX1 = 950, RY = 300, fx = K.lin(1, 8, RX0, RX1);
  const r = rng(83), ppl = []; for (let i = 0; i < N; i++) ppl.push({v: 0.5 + 7 * r(), j: r()});
  const buys = (p, fair, tau) => (p.v - PRICE) + tau * (fair - PRICE) > 0;
  const tally = (fair, tau) => { let over = 0, under = 0; for (const p of ppl) { const b = buys(p, fair, tau), worth = p.v > PRICE;
    if (b && !worth) over++; if (!b && worth) under++; } return {over, under}; };
  let E = {};
  return {
    counters: [{label: 'paid more than it was worth to them', sub: 'because the price felt fair', col: COL.CORAL},
      {label: 'passed on a drink worth the price', sub: 'because the price felt like a rip-off', col: COL.BLUE}],
    lever: {name: 'how much the deal itself matters', min: 0, max: 1.5, step: 0.1, fmt: v => v.toFixed(1)},
    init: {x: 4, lever: 0.6, show: false, price: false, ctl: false, bench: false, slider: false},
    track: {x0: fx(1), x1: fx(8), toX: s => fx(s.x), fromX: px => Math.round(clamp(fx.inv(px), 1, 8) * 2) / 2},
    decision: {"key": "The drink costs $4. Value runs from $0 to $8.", "step": 2, "label": "Fair price $", "ask": "Would you pay the same $4 at a resort and a corner store?", "choices": ["Same choice", "It depends on the shop"], "why": "The drink is identical. A different reference price changes the feeling of getting a deal."},
    beats: [
      {set: {show: true}, cap: 'Forty thirsty people at the beach. Each dot is what a cold drink is worth to one of them.'},
      {set: {price: true}, cap: "The drink costs $4. If only the drink matters, those to the right gain by buying. Those to the left pay more than the drink is worth to them."},
      {set: {ctl: true}, cap: 'People also feel whether the price is a good deal. This sets the price that feels fair. At $4, the deal feels neutral and everyone buys what is worth it to them.'},
      {set: {x: 7}, cap: 'At a fancy resort, $7 feels fair: $4 feels like a bargain, and people who value the drink at less than $4 buy it anyway.'},
      {set: {x: 1.5}, cap: 'At a run-down corner store, $1.50 feels fair: the same $4 drink feels like a rip-off, and people who would enjoy it pass.'},
      {set: {bench: true}, cap: 'Judged by the drink alone, only what it is worth and its price should matter. Mental accounting adds the feel of the deal.'},
      {set: {slider: true}, cap: 'What if the feel of a deal counted for less? Try the slider.'},
      {set: {lever: 0}, cap: 'When only the drink counts, the setting stops mattering, and the same choices follow wherever you buy it.'},
      {explore: true, cap: "Make the deal feeling count for nothing. Can the shop still change who buys?"}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.axis = K.axisX(svg, {x0: vx(0), x1: vx(8), y: 330, ticks: [0, 2, 4, 6, 8].map(v => [vx(v), '$' + v]), title: 'what the drink is worth to them'});
      E.dots = K.dots(svg, N, 7);
      E.price = K.vline(svg, {y0: 108, y1: 330, label: 'price $4', labelY: 100});
      E.cut = K.vline(svg, {y0: 124, y1: 330, label: 'who buys', labelY: 118, col: COL.PURPLE});
      E.faxis = K.axisX(svg, {x0: fx(1), x1: fx(8), y: RY, ticks: [1, 4, 8].map(v => [fx(v), '$' + v]), title: 'the price that feels fair'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'no deal feeling', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const cut = PRICE - s.lever * (s.x - PRICE);           // they buy when value is above this
      ppl.forEach((p, i) => { const b = buys(p, s.x, s.lever), worth = p.v > PRICE, wrong = s.ctl && b !== worth;
        LIB.moveTo(E.dots[i], vx(p.v), 130 + p.j * 180);
        K.paint(E.dots[i], {fill: s.ctl ? (b ? COL.MINT : COL.MID) : COL.MID, ring: wrong ? 2.5 : 0, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.price, vx(PRICE), 0); K.show(E.price, s.price);
      LIB.moveTo(E.cut, vx(clamp(cut, 0, 8)), 0); K.show(E.cut, s.ctl);
      K.show([E.faxis, E.knob], s.ctl); LIB.moveTo(E.knob, fx(s.x), 0); K.set(E.knob, '$' + s.x.toFixed(2));
      LIB.moveTo(E.bench, fx(PRICE), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.over, t.under], show: s.ctl, total: ''};
    }};
};
