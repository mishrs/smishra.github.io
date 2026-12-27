'use strict';
// indirect reciprocity (image scoring, Nowak & Sigmund 1998): forty requests to borrow your tools; each would be seen by the group with
// chance o (shown). Lending costs you 1; a loan that is seen raises your standing, and someone else later helps you, worth b (lever).
// You lend when o is at least k; lending pays on average when o × b > 1, so the cutoff is 1/b. Drag k
LIB.sims['indirect-reciprocity'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, C = 1;
  const ox = K.lin(0, 1, 100, 640), RX0 = 720, RX1 = 950, RY = 340, kx = K.lin(0, 1, RX0, RX1);
  const r = rng(173), reqs = []; for (let i = 0; i < N; i++) { const o = (i + 0.5) / N; reqs.push({o, seen: r() < o, j: r()}); }
  const tally = (k, b) => { let unseen = 0, missed = 0, net = 0; for (const q of reqs) { if (q.o >= k) { net += (q.seen ? b : 0) - C; if (!q.seen) unseen++; }
    else if (q.seen) missed++; } return {unseen, missed, net}; };
  let E = {};
  return {
    counters: [{label: 'loans nobody heard about', sub: 'no one will repay them', col: COL.CORAL},
      {label: 'refusals that people saw', sub: 'a loan there would have built your name', col: COL.BLUE}],
    lever: {name: 'what a good name brings back', min: 1.5, max: 8, step: 0.5, fmt: v => v + '× the cost of a loan'},
    init: {x: 0, lever: 3, show: false, ctl: false, seen: false, bench: false, slider: false},
    track: {x0: kx(0), x1: kx(1), toX: s => kx(s.x), fromX: px => Math.round(clamp(kx.inv(px), 0, 1) * 20) / 20},
    decision: {"key": "Further right means more neighbours hear about the loan.", "step": 3, "label": "Visibility cutoff %", "ask": "Could lending help a neighbour even if nobody sees you?", "choices": ["Yes", "No"], "why": "The borrower still benefits. This score measures the lender’s future returns through reputation."},
    beats: [
      {set: {show: true}, cap: 'Forty neighbours ask to borrow your tools. Each dot is a request, placed by how likely the neighbourhood group is to hear about it.'},
      {set: {seen: true}, cap: 'Ringed requests were seen. The neighbour you help rarely repays you; others who saw it do, later.'},
      {set: {ctl: true}, cap: 'This sets how likely a loan must be to be seen before you lend. Lend to everyone, and many loans go unseen: no one will ever repay them.'},
      {set: {x: 1}, cap: 'Lend to no one, and you pass up loans that would have built your name.'},
      {set: {bench: true}, cap: 'Under indirect reciprocity, lending pays when the chance it is seen, times what a good name brings back, beats its cost: here, from a one-in-three chance up.'},
      {set: {x: 0.35}, cap: 'Lend where you\'re likely to be seen. Who is watching decides whether helping pays.'},
      {set: {slider: true}, cap: 'What if a good name brought back more? Try the slider.'},
      {set: {lever: 7}, cap: 'Where reputation is worth more, even a small chance of being seen pays.'},
      {set: {x: 0.25}, cap: "Future lending returns can justify a lower cutoff. Help that goes unseen still benefits the borrower. That benefit is outside this score."},
      {explore: true, cap: "Lower the visibility cutoff. Separate help that goes unseen from help that earns a return."}],
    probe: s => ({...tally(s.x, s.lever), cut: C / s.lever}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: ox(0), x1: ox(1), y: 380, ticks: [[ox(0), 'nobody hears'], [ox(0.5), 'even odds'], [ox(1), 'everyone hears']], title: ''});
      E.dots = K.dots(svg, N, 7);
      E.cut = K.vline(svg, {y0: 120, y1: 380, label: 'pays from here', labelY: 112, dash: true});
      E.h = K.handle(svg, {y0: 136, y1: 372, label: 'lend →', knobY: 380});
      E.kaxis = K.axisX(svg, {x0: kx(0), x1: kx(1), y: RY, ticks: [[kx(0), 'lend to all'], [kx(1), 'lend to none']], title: 'chance of being seen you need'});
      E.h.trackX = p => kx(ox.inv(p));
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      reqs.forEach((q, i) => { const lend = q.o >= s.x;
        LIB.moveTo(E.dots[i], ox(q.o), 150 + q.j * 200);
        K.paint(E.dots[i], {fill: s.ctl ? (lend ? COL.MINT : COL.MID) : COL.MID, ring: s.seen && q.seen ? 2.5 : 0, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.cut, ox(C / s.lever), 0); K.show(E.cut, s.bench);
      LIB.moveTo(E.h, ox(s.x), 0); K.show(E.h, s.ctl);
      K.show([E.kaxis, E.knob], s.ctl); LIB.moveTo(E.knob, kx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      const t = tally(s.x, s.lever);
      return {counts: [t.unseen, t.missed], show: s.ctl, total: `net ${t.net.toFixed(1)} loans' worth`};
    }};
};
