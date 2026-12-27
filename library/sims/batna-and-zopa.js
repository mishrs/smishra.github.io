'use strict';
// BATNA and ZOPA: buying a lamp at a garage sale. Your alternative: the same lamp for $40 at the next sale, plus the drive (lever),
// so your BATNA is $40 + drive. Forty sellers each have a lowest price; a deal exists when it is below your BATNA (the zone).
// Haggling lands at the seller's lowest plus 40% of the way to your walk-away price. Drag your walk-away price; best = BATNA
LIB.sims['batna-and-zopa'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, ALT = 40;
  const px = K.lin(20, 80, 100, 640), RX0 = 720, RX1 = 950, RY = 340, wx = K.lin(20, 80, RX0, RX1);
  const r = rng(157), sellers = []; for (let i = 0; i < N; i++) sellers.push({min: 25 + 45 * r(), j: r()});
  const batna = drive => ALT + drive;
  const price = (sl, w) => sl.min + 0.4 * (w - sl.min);
  const tally = (w, drive) => { let walked = 0, worse = 0, paid = 0, deals = 0; const b = batna(drive);
    for (const sl of sellers) { if (sl.min <= w) { deals++; const p = price(sl, w); paid += p; if (p > b) worse++; } else if (sl.min <= b) walked++; }
    return {walked, worse, deals, paid}; };
  let E = {};
  return {
    counters: [{label: 'good deals you walked from', sub: 'inside the zone, but past your walk-away', col: COL.BLUE},
      {label: 'deals worse than your alternative', sub: 'you paid more than driving on', col: COL.CORAL}],
    lever: {name: 'cost of the drive to the next sale', min: 0, max: 30, step: 1, fmt: v => '$' + v},
    init: {x: 35, lever: 10, show: false, ctl: false, bench: false, slider: false},
    track: {x0: wx(20), x1: wx(80), toX: s => wx(s.x), fromX: p2 => Math.round(clamp(wx.inv(p2), 20, 80))},
    decision: {"key": "Each seller has a minimum from $20 to $80.", "step": 2, "label": "Walk-away price $", "ask": "If a better outside option costs less, what happens to your maximum price here?", "choices": ["It falls", "It rises"], "why": "A cheaper equivalent alternative lowers the most you should pay."},
    beats: [
      {set: {show: true}, cap: 'Forty garage sales have the lamp you want. Each dot is the lowest price that seller would take.'},
      {set: {ctl: true}, cap: 'Your walk-away price: you haggle with sellers below it and leave the rest. Set too low, you walk from deals worth taking.'},
      {set: {bench: true}, cap: 'Your best alternative to a negotiated agreement (BATNA) is the same lamp for $40 at the next sale, plus a $10 drive. Any deal under $50 beats it: that is the zone of possible agreement (ZOPA).'},
      {set: {x: 50}, cap: 'Walk away exactly at your alternative, and you take every deal in the zone and none outside it.'},
      {set: {x: 70}, cap: 'Set it higher to feel flexible, and you pay more than driving on would have cost.'},
      {set: {slider: true}, cap: 'What if the drive to the next sale cost more? Try the slider.'},
      {set: {lever: 25}, cap: 'A worse alternative widens the zone: more deals are worth taking, and sellers can ask more.'},
      {set: {x: 65}, cap: "The alternative now costs $65 in total. For the same lamp on otherwise equal terms, that sets your ceiling."},
      {explore: true, cap: "Move the alternative and match it. What delivery charge would make two equal sticker prices different?"}],
    probe: s => ({...tally(s.x, s.lever), batna: batna(s.lever)}),
    build(svg) {
      E.zone = el('rect', {y: 120, height: 260, fill: COL.MINT, 'fill-opacity': 0.25, class: 'mv'}, svg);
      E.axis = K.axisX(svg, {x0: px(20), x1: px(80), y: 380, ticks: [20, 40, 60, 80].map(v => [px(v), '$' + v]), title: ''});
      E.dots = K.dots(svg, N, 7);
      E.batna = K.vline(svg, {y0: 120, y1: 380, label: 'your alternative', labelY: 112, dash: true});
      E.h = K.handle(svg, {y0: 136, y1: 372, label: '← haggle', anchor: 'end', knobY: 380});
      E.waxis = K.axisX(svg, {x0: wx(20), x1: wx(80), y: RY, ticks: [20, 50, 80].map(v => [wx(v), '$' + v]), title: 'your walk-away price'});
      E.h.trackX = p => wx(px.inv(p));
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const b = batna(s.lever);
      sellers.forEach((sl, i) => { const deal = sl.min <= s.x;
        LIB.moveTo(E.dots[i], px(s.ctl && deal ? price(sl, s.x) : sl.min), 150 + sl.j * 200);
        K.paint(E.dots[i], {fill: s.ctl ? (deal ? (price(sl, s.x) > b ? COL.CORAL : COL.MINT) : COL.MID) : COL.MID, op: s.ctl && !deal ? 0.5 : 1, vis: s.show}); });
      K.show(E.axis, s.show);
      E.zone.setAttribute('x', px(20)); E.zone.setAttribute('width', px(b) - px(20)); K.show(E.zone, s.bench);
      LIB.moveTo(E.batna, px(b), 0); K.show(E.batna, s.bench);
      LIB.moveTo(E.h, px(s.x), 0); K.show(E.h, s.ctl);
      K.show([E.waxis, E.knob], s.ctl); LIB.moveTo(E.knob, wx(s.x), 0); K.set(E.knob, '$' + s.x);
      const t = tally(s.x, s.lever);
      return {counts: [t.walked, t.worse], show: s.ctl, total: `${t.deals} deals`};
    }};
};
