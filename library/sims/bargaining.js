'use strict';
// bargaining (Rubinstein 1982): selling a couch; you'd take $100, buyers would pay up to $200. With per-round discount factors δ_you
// and δ_them, the alternating-offers split gives you (1 − δ_them)/(1 − δ_you δ_them) of the $100 gap. Forty buyers accept your demand
// if it is at most that share plus their own noise (sd 5%); drag your demand; lever: how costly waiting is for the buyer
LIB.sims['bargaining'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 40, GAP = 100, DYOU = 0.9;
  const sx = K.lin(0, 1, 100, 640), RX0 = 720, RX1 = 950, RY = 340, dx = K.lin(0, 1, RX0, RX1);
  const r = rng(139), buyers = []; for (let i = 0; i < N; i++) buyers.push({z: gauss(r), j: r()});
  const share = cost => { const dt = 1 - cost; return (1 - dt) / (1 - DYOU * dt); };
  const limit = (b, cost) => clamp(share(cost) + 0.05 * b.z, 0, 1);
  const tally = (d, cost) => { let given = 0, lost = 0, got = 0; for (const b of buyers) { const L = limit(b, cost);
    if (d <= L) { given += (L - d) * GAP; got += d * GAP; } else lost++; } return {given, lost, got}; };
  const best = cost => K.argbest(d => -tally(d, cost).got, K.range(0, 1, 0.01));
  let E = {};
  return {
    counters: [{label: 'surplus you gave away', sub: 'dollars buyers would have paid on top', col: COL.CORAL},
      {label: 'deals lost by holding out', sub: 'buyers who walked', col: COL.BLUE}],
    lever: {name: 'cost of waiting for the buyer', min: 0.05, max: 0.5, step: 0.01, fmt: v => Math.round(v * 100) + '% a round (yours: 10%)'},
    init: {x: 0.1, lever: 0.1, show: false, ctl: false, bench: false, slider: false},
    track: {x0: dx(0), x1: dx(1), toX: s => dx(s.x), fromX: px => Math.round(clamp(dx.inv(px), 0, 1) * 100) / 100},
    decision: {"key": "The seller needs $100. The buyer can pay $200.", "step": 3, "label": "Share demanded %", "ask": "If the buyer has to move tomorrow, would you ask for more or less?", "choices": ["More", "Less"], "why": "Delay is expensive for this buyer. Your bargaining position improves, but a particular buyer can still walk away."},
    beats: [
      {set: {show: true}, cap: 'You\'d sell your old couch for $100; forty buyers would each pay up to $200. The $100 between is the surplus. Each dot is the most of it a buyer will concede.'},
      {set: {ctl: true}, cap: 'This is the share of the surplus you demand. Ask for little and every buyer agrees, but you leave money with them.'},
      {set: {x: 0.9}, cap: 'Demand almost everything and most buyers walk.'},
      {set: {bench: true}, cap: 'If each round of haggling costs you both 10%, the classic answer for back-and-forth offers (Rubinstein\'s) gives you just over half: moving first is an edge.'},
      {set: {x: 'best'}, cap: 'Against these buyers, the demand that brings in the most money sits a little under that split, since some concede less.'},
      {set: {slider: true}, cap: 'What if waiting cost the buyer more than it costs you? Try the slider.'},
      {set: {lever: 0.35}, cap: 'A buyer who can\'t wait, moving next week, concedes more. Patience is bargaining power.'},
      {set: {x: 'best'}, cap: "At 35% waiting cost the bargaining model predicts about $184. Asking $175 earns the most across these 40 one-shot offers."},
      {explore: true, cap: "At 35% waiting cost compare asking $175 with $184. Who walks away?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever), rub: share(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: sx(0), x1: sx(1), y: 380, ticks: [[sx(0), '$100 (yours)'], [sx(0.5), '$150'], [sx(1), '$200 (theirs)']], title: ''});
      E.dots = K.dots(svg, N, 7);
      E.rub = K.vline(svg, {y0: 112, y1: 380, label: 'offers-and-counteroffers split', labelY: 104, dash: true});
      E.h = K.handle(svg, {y0: 130, y1: 372, label: 'your demand', knobY: 380});
      E.daxis = K.axisX(svg, {x0: dx(0), x1: dx(1), y: RY, ticks: [[dx(0), 'none'], [dx(0.5), 'half'], [dx(1), 'all']], title: 'share of the surplus you ask'});
      E.h.trackX = p => dx(sx.inv(p));
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      buyers.forEach((b, i) => { const L = limit(b, s.lever), ok = L >= s.x;
        LIB.moveTo(E.dots[i], sx(L), 150 + b.j * 200); K.paint(E.dots[i], {fill: s.ctl ? (ok ? COL.MINT : COL.MID) : COL.MID, op: s.ctl && !ok ? 0.5 : 1, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.rub, sx(share(s.lever)), 0); K.show(E.rub, s.bench);
      LIB.moveTo(E.h, sx(s.x), 0); K.show(E.h, s.ctl);
      K.show([E.daxis, E.knob], s.ctl); LIB.moveTo(E.knob, dx(s.x), 0); K.set(E.knob, '$' + Math.round(100 + s.x * GAP));
      const t = tally(s.x, s.lever);
      return {counts: [Math.round(t.given), t.lost], show: s.ctl, total: `ask $${Math.round(100+100*s.x)} · total surplus $${Math.round(t.got)}`};
    }};
};
