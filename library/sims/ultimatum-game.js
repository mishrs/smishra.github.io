'use strict';
// ultimatum game: a $20 refund; forty proposers make offers; you accept anything at or above your minimum.
// The money-maximising minimum is $1 (solid); inequity aversion (Fehr & Schmidt 1999) rejects offers below 20α/(1 + 2α) (dashed);
// drag your minimum; lever: α, how much being behind hurts
LIB.sims['ultimatum-game'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, POT = 20;
  const ox = K.lin(0, 10, 100, 640), RY = 380;
  const r = rng(103), offers = []; for (let i = 0; i < N; i++) { const v = r(); offers.push({o: Math.round(v < 0.55 ? 6 + 4 * r() : 1 + 6 * r()), j: r()}); }
  const fs = a => POT * a / (1 + 2 * a);                  // the lowest offer an inequity-averse responder accepts
  const tally = (m, a) => { let lost = 0, unfair = 0; for (const f of offers) { if (f.o < m) lost += f.o; else if (f.o < fs(a)) unfair++; } return {lost, unfair}; };
  let E = {};
  return {
    counters: [{label: 'money turned down', sub: 'dollars, from offers below your minimum', col: COL.CORAL},
      {label: 'splits taken that felt unfair', sub: 'below what inequity aversion accepts', col: COL.BLUE}],
    lever: {name: 'how much being behind hurts', min: 0, max: 2, step: 0.1, fmt: v => 'α = ' + v.toFixed(1)},
    init: {x: 1, lever: 0.5, show: false, ctl: false, money: false, fair: false, slider: false},
    track: {x0: ox(0), x1: ox(10), toX: s => ox(s.x), fromX: px => Math.round(clamp(ox.inv(px), 0, 10))},
    decision: {"key": "Offers run from $0 to $10. The line sets the least you accept.", "step": 2, "label": "Minimum accepted $", "ask": "Would you reject a $1 offer if rejecting leaves you with nothing?", "choices": ["Accept", "Reject"], "why": "Accepting wins on cash alone. Rejecting can make sense if the unequal split itself costs you enough."},
    beats: [
      {set: {show: true}, cap: 'The ultimatum game: forty times, someone splits a $20 refund with you. They propose; you accept, or you both get nothing. Each dot is one offer to you.'},
      {set: {ctl: true}, cap: 'Your rule: accept anything at or above this. Accepting any dollar is more than nothing.'},
      {set: {money: true}, cap: 'For money alone, the best minimum is one dollar: every rejection throws money away.'},
      {set: {x: 6}, cap: "Suppose unequal splits bother you enough to demand $6. How much cash would you turn down to enforce that minimum?"},
      {set: {fair: true}, cap: 'Inequity aversion explains it: being far behind hurts. With this much aversion, offers below $5 feel worse than nothing.'},
      {set: {slider: true}, cap: 'What if being behind hurt more? Try the slider.'},
      {set: {lever: 1.5}, cap: 'With stronger aversion, only near-even splits are worth taking. The gap between the two lines is a preference, not a miscalculation.'},
      {explore: true, cap: "Compare your minimum with the cash-only rule. What does refusing unfair offers cost?"}],
    probe: s => ({...tally(s.x, s.lever), fs: fs(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: ox(0), x1: ox(10), y: RY, ticks: [0, 2, 4, 6, 8, 10].map(v => [ox(v), '$' + v]), title: 'offer to you (of $20)'});
      E.dots = K.dots(svg, N, 7);
      E.money = K.vline(svg, {y0: 110, y1: RY, label: 'money alone', labelY: 102});
      E.fair = K.vline(svg, {y0: 126, y1: RY, label: 'inequity aversion', labelY: 120, dash: true});
      E.h = K.handle(svg, {y0: 140, y1: RY - 8, label: 'accept →', knobY: RY});
    },
    render(s) {
      offers.forEach((f, i) => { const acc = f.o >= s.x;
        LIB.moveTo(E.dots[i], ox(f.o) + (f.j - 0.5) * 30, 150 + f.j * 200);
        K.paint(E.dots[i], {fill: s.ctl ? (acc ? COL.MINT : COL.MID) : COL.MID, op: s.ctl && !acc ? 0.5 : 1, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.money, ox(1), 0); K.show(E.money, s.money);
      LIB.moveTo(E.fair, ox(fs(s.lever)), 0); K.show(E.fair, s.fair);
      LIB.moveTo(E.h, ox(s.x), 0); K.show(E.h, s.ctl);
      const t = tally(s.x, s.lever);
      return {counts: [t.lost, t.unfair], show: s.ctl, total: `you collect $${offers.filter(f => f.o >= s.x).reduce((a, f) => a + f.o, 0)}`};
    }};
};
