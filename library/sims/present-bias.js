'use strict';
// present bias (quasi-hyperbolic discounting; Laibson 1997; O'Donoghue & Rabin 1999), the plain version: thirty Mondays, each
// with a fixed effort cost c (how hard that morning's workout feels, 0–12). The workout is worth b = 8 later. On Sunday you plan
// to go whenever b > c; on Monday the benefit is discounted by β (the lever, the pull of now) and you go only if β·b + f > c, where
// f is what you prepaid and lose by skipping (the drag). Wrong Mondays: planned but skipped, or dragged out when Sunday-you would
// have stayed home. The best prepayment is f* = (1 − β)·b.
LIB.sims['present-bias'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 30, B = 8, FMAX = 8;
  const cx = K.lin(0, 12, 100, 620), RX0 = 690, RX1 = 930, RY = 250, fx = K.lin(0, FMAX, RX0, RX1);
  const r = rng(79), days = []; for (let i = 0; i < N; i++) days.push({c: 0.2 + 11.6 * ((((i * 11) % N) + 0.5) / N), j: r()});
  const plan = d => B > d.c, go = (d, s) => s.lever * B + s.x > d.c;
  const wrong = s => days.filter(d => plan(d) !== go(d, s)).length;
  const best = beta => Math.round((1 - beta) * B * 2) / 2;
  let E = {};
  return {
    counters: [{label: 'Mondays that go against your plan', sub: '', col: COL.CORAL}],
    lever: {name: 'how hard "now" pulls', min: 0.3, max: 1, step: 0.05, fmt: v => v > 0.95 ? 'not at all' : v > 0.75 ? 'a little' : 'a lot'},
    init: {x: 0, lever: 0.6, show: false, plan: false, act: false, count: false},
    track: {x0: fx(0), x1: fx(FMAX), toX: s => fx(s.x), fromX: px => Math.round(clamp(fx.inv(px), 0, FMAX) * 2) / 2},
    beats: [
      {set: {show: true}, cap: 'each dot is a Monday: how hard that morning\'s workout feels'},
      {set: {plan: true}, cap: 'on Sunday you plan to go every Monday left of this line'},
      {set: {act: true}, cap: 'on Monday, "now" pulls: you only go left of the purple line'},
      {set: {count: true}, cap: '8 of the thirty Mondays go against Sunday\'s plan'},
      {set: {x: 8}, cap: 'prepay a lot: you drag yourself in on awful mornings too: 10'},
      {set: {x: 'best'}, cap: 'prepay just enough to cover the pull: none go wrong'},
      {set: {lever: 0.9}, cap: 'if "now" barely pulled, that prepayment overshoots: 6'},
      {set: {x: 'best'}, cap: 'then a small prepayment is enough: 1'},
      {explore: true, cap: 'commit ahead by about as much as "now" will pull you'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({wrong: wrong(s), best: best(s.lever)}),
    build(svg) {
      E.gap = el('rect', {y: 104, height: 288, fill: '#FBEFEA'}, svg); svg.insertBefore(E.gap, svg.firstChild);
      E.axis = K.axisX(svg, {x0: cx(0), x1: cx(12), y: 392, ticks: [[cx(0.6), 'easy'], [cx(11.4), 'awful']], size: 17});
      E.dots = K.dots(svg, N, 8);
      E.plan = K.vline(svg, {y0: 112, y1: 392, label: 'Sunday\'s plan', labelY: 104});
      E.act = K.vline(svg, {y0: 130, y1: 392, label: 'what you do', labelY: 124, col: COL.PURPLE});
      E.faxis = K.axisX(svg, {x0: fx(0), x1: fx(FMAX), y: RY, ticks: [[fx(0), 'nothing'], [fx(FMAX), 'a lot']], title: 'how much you prepay', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const pl = B, ac = clamp(s.lever * B + s.x, 0, 12);
      days.forEach((d, i) => { const bad = plan(d) !== go(d, s);
        LIB.moveTo(E.dots[i], cx(d.c), 140 + d.j * 220);
        K.paint(E.dots[i], {fill: s.count && bad ? COL.CORAL : s.act && go(d, s) ? COL.MINT : COL.MID, vis: s.show}); });
      K.show(E.axis, s.show);
      LIB.moveTo(E.plan, cx(pl), 0); K.show(E.plan, s.plan); LIB.moveTo(E.act, cx(ac), 0); K.show(E.act, s.act);
      E.gap.setAttribute('x', cx(Math.min(pl, ac))); E.gap.setAttribute('width', Math.abs(cx(pl) - cx(ac))); K.show(E.gap, s.act);
      K.show([E.faxis, E.knob], s.x !== 0 || s.lever !== 0.6); LIB.moveTo(E.knob, fx(s.x), 0);
      const legend = [];
      if (s.show && !s.act) legend.push({mark: 'dot', col: COL.MID, label: 'one Monday'});
      if (s.act) legend.push({mark: 'dot', col: COL.MINT, label: 'you go'});
      if (s.count) legend.push({mark: 'dot', col: COL.CORAL, label: 'against your plan'});
      if (s.plan) legend.push({mark: 'line', col: COL.DARK, label: 'Sunday\'s plan'});
      if (s.act) legend.push({mark: 'line', col: COL.PURPLE, label: 'what you do Monday'});
      return {counts: [wrong(s)], show: s.count, legend, slider: s.lever !== 0.6};
    }};
};
