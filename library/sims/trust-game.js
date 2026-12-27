'use strict';
// trust game (Berg, Dickhaut & McCabe 1995): you have $10 for each of forty friends' market stalls. What you hand over triples,
// and the friend sends back a share of it. A share f (lever) keep everything; the rest return 30–70%. Backward induction says a
// selfish friend returns nothing, so send nothing (solid); against these friends you profit when the average share returned
// beats one third. Drag what you send
LIB.sims['trust-game'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, M = 10;
  const rx = K.lin(0, 0.75, 100, 640), RX0 = 720, RX1 = 950, RY = 340, xx = K.lin(0, M, RX0, RX1);
  const r = rng(179), fr = []; for (let i = 0; i < N; i++) fr.push({u: r(), share: 0.3 + 0.4 * r(), j: r()});
  const back = (f, keep) => f.u < keep ? 0 : f.share;
  const tally = (x, keep) => { let kept = 0, missed = 0, net = 0; for (const f of fr) { const s = back(f, keep), g = (3 * s - 1);
    net += g * x; if (g < 0) kept += -g * x; else missed += g * (M - x); } return {kept, missed, net}; };
  let E = {};
  return {
    counters: [{label: 'money handed to people who kept it', sub: 'dollars lost on friends who returned too little', col: COL.CORAL},
      {label: 'gains lost by holding back', sub: 'dollars the generous friends would have made you', col: COL.BLUE}],
    lever: {name: 'friends who keep everything', min: 0, max: 0.8, step: 0.05, fmt: v => Math.round(v * 100) + '%'},
    init: {x: 5, lever: 0.25, show: false, ctl: false, money: false, slider: false},
    track: {x0: xx(0), x1: xx(M), toX: s => xx(s.x), fromX: px => Math.round(clamp(xx.inv(px), 0, M))},
    decision: {"key": "Further right means a larger share sent back. A third breaks even.", "step": 1, "label": "Amount sent $", "ask": "You send $10 and it triples. How much must come back to break even?", "choices": ["$10", "$15"], "why": "Returning one third of $30 covers your original $10. Include friends who return zero in the average."},
    beats: [
      {set: {show: true}, cap: 'Forty friends each run a market stall. Money you put in triples, and the friend decides how much comes back. Each dot is the share one friend would return.'},
      {set: {ctl: true}, cap: 'This is what you hand each friend in the trust game, out of $10. Green friends return more than a third, so you come out ahead with them.'},
      {set: {money: true}, cap: 'Game theory says a selfish friend returns nothing, so you should hand over nothing. That is the solid line.'},
      {set: {x: 0}, cap: 'Hand over nothing and you lose nothing, but you forgo the gains from every friend who would have paid you back.'},
      {set: {x: M}, cap: "These friends return fixed shares. Including those who return zero, the mean exceeds one third. Sending the full $10 earns money here."},
      {set: {slider: true}, cap: 'What if more friends kept everything? Try the slider.'},
      {set: {lever: 0.6}, cap: 'When most keep everything, full trust loses money.'},
      {set: {x: 0}, cap: 'Whether trust pays is a fact about who you deal with, not a rule of the game.'},
      {explore: true, cap: "Compare sending $0 and $10. Change the share who keep everything until the sign of your gain flips."}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.axis = K.axisX(svg, {x0: rx(0), x1: rx(0.75), y: 380, ticks: [[rx(0), 'keeps it all'], [rx(1 / 3), 'a third: break even'], [rx(0.7), '70%']], title: 'share sent back'});
      E.even = K.vline(svg, {y0: 120, y1: 380, label: '', dash: true, col: COL.MID});
      E.dots = K.dots(svg, N, 7);
      E.money = K.label(svg, RX0, 200, 'game theory: hand over $0', {size: 13.5});
      E.xaxis = K.axisX(svg, {x0: xx(0), x1: xx(M), y: RY, ticks: [0, 5, 10].map(v => [xx(v), '$' + v]), title: 'what you hand over'});
      E.mline = K.vline(svg, {y0: RY - 40, y1: RY + 10, label: '', col: COL.DARK});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      fr.forEach((f, i) => { const sh = back(f, s.lever);
        LIB.moveTo(E.dots[i], rx(sh) + (sh === 0 ? (f.j - 0.5) * 24 : 0), 150 + f.j * 200);
        K.paint(E.dots[i], {fill: s.ctl ? (3 * sh > 1 ? COL.MINT : COL.CORAL) : COL.MID, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.even, rx(1 / 3), 0); K.show(E.even, s.ctl);
      K.show([E.money], s.money); LIB.moveTo(E.mline, xx(0), 0); K.show(E.mline, s.money);
      K.show([E.xaxis, E.knob], s.ctl); LIB.moveTo(E.knob, xx(s.x), 0); K.set(E.knob, '$' + s.x);
      const t = tally(s.x, s.lever);
      return {counts: [Math.round(t.kept), Math.round(t.missed)], show: s.ctl, total: `mean return ${(100*fr.reduce((a,f)=>a+back(f,s.lever),0)/N).toFixed(1)}% · net ${t.net >= 0 ? '+' : '−'}$${Math.abs(Math.round(t.net))}`};
    }};
};
