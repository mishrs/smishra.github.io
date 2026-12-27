'use strict';
// present bias (quasi-hyperbolic, Laibson 1997; O'Donoghue & Rabin 1999): a workout costs c on the day and gives benefit b later.
// Planned from Sunday, you go if δb > c; on Monday you go only if βδb > c. Plans with c between the two fold. Thirty Mondays by
// how hard the workout feels; drag β, the pull of now; lever: the workout's benefit b
LIB.sims['present-bias'] = () => {
  const {COL, rng, el} = LIB, K = LIB.kit;
  const N = 30, DELTA = 1;
  const cx = K.lin(0, 12, 100, 640), RX0 = 720, RX1 = 950, RY = 300, bx = K.lin(0.3, 1, RX0, RX1);
  const r = rng(79), days = []; for (let i = 0; i < N; i++) days.push({c: 0.5 + 11 * r(), j: r()});
  const tally = (beta, b) => { let fold = 0, notNeeded = 0; for (const d of days) { const plan = DELTA * b > d.c, go = beta * DELTA * b > d.c;
    if (plan && !go) fold++; if (go) notNeeded++; } return {fold, notNeeded}; };
  let E = {};
  return {
    counters: [{label: 'plans that fold on Monday', sub: 'worth it on Sunday, not on the day', col: COL.CORAL},
      {label: 'Mondays you\'d go anyway', sub: 'a commitment fee here buys nothing', col: COL.BLUE}],
    lever: {name: 'how much the workout is worth to you', min: 4, max: 11, step: 0.5, fmt: v => v.toFixed(1) + ' / 12'},
    init: {x: 1, lever: 8, show: false, plan: false, ctl: false, bench: false, slider: false},
    track: {x0: bx(0.3), x1: bx(1), toX: s => bx(s.x), fromX: px => Math.round(Math.min(1, Math.max(0.3, bx.inv(px))) * 20) / 20},
    decision: {"key": "Workouts get harder to the right. Compare Sunday with Monday.", "step": 2, "label": "Weight on later benefits", "ask": "Would you prepay on Sunday to make sure you go on Monday?", "choices": ["Prepay", "Stay flexible"], "why": "Prepaying helps when Monday’s temptation would break the plan. Other Mondays may need no pressure."},
    beats: [
      {set: {show: true}, cap: 'Thirty Mondays. Each dot is how hard that morning\'s workout feels, from easy to awful.'},
      {set: {plan: true}, cap: 'On Sunday you plan to go whenever the workout is worth more than it costs: every Monday left of this line.'},
      {set: {ctl: true}, cap: 'On Monday the cost is now and the benefit is later. This sets how much "now" pulls. With no pull, Sunday\'s plan holds.'},
      {set: {x: 0.6}, cap: 'Give "now" its usual pull: the line you act on moves left, and the Mondays between the two lines fold. Sunday you meant it; Monday you mean something else.'},
      {set: {bench: true}, cap: 'Without present bias, what you plan and what you do agree.'},
      {set: {slider: true}, cap: 'What if the workout were worth more to you? Try the slider.'},
      {set: {lever: 10}, cap: 'A workout worth more survives more Mondays, but the gap between plan and action stays.'},
      {set: {x: 0.4}, cap: 'A strong pull of now: many plans fold. Committing ahead (a prepaid class, a friend waiting) helps only on the Mondays that would fold, and costs on the rest.'},
      {explore: true, cap: "Find how many plans need support. What flexibility would you give up by committing every week?"}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.axis = K.axisX(svg, {x0: cx(0), x1: cx(12), y: 330, ticks: [[cx(0), 'easy'], [cx(12), 'awful']], title: 'how hard the workout feels'});
      E.gap = el('rect', {class: 'mv', y: 100, height: 230, fill: '#FBEFEA'}, svg);
      E.dots = K.dots(svg, N, 7);
      E.plan = K.vline(svg, {y0: 108, y1: 330, label: 'Sunday\'s plan', labelY: 100});
      E.act = K.vline(svg, {y0: 124, y1: 330, label: 'what you do Monday', labelY: 118, col: COL.PURPLE});
      E.baxis = K.axisX(svg, {x0: bx(0.3), x1: bx(1), y: RY, ticks: [[bx(0.3), 'strong'], [bx(1), 'none']], title: 'pull of now'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'no pull', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const b = s.lever, pl = DELTA * b, ac = s.x * DELTA * b;
      days.forEach((d, i) => { const plan = pl > d.c, go = ac > d.c;
        LIB.moveTo(E.dots[i], cx(d.c), 130 + d.j * 180);
        K.paint(E.dots[i], {fill: !s.ctl ? (s.plan && plan ? COL.MINT : COL.MID) : go ? COL.MINT : plan ? COL.CORAL : COL.MID, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.plan, cx(pl), 0); K.show(E.plan, s.plan);
      LIB.moveTo(E.act, cx(ac), 0); K.show(E.act, s.ctl);
      E.gap.setAttribute('x', cx(ac)); E.gap.setAttribute('width', Math.max(0, cx(pl) - cx(ac))); K.show(E.gap, s.ctl);
      K.show([E.baxis, E.knob], s.ctl); LIB.moveTo(E.knob, bx(s.x), 0); K.set(E.knob, s.x.toFixed(2));
      LIB.moveTo(E.bench, bx(1), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, b);
      return {counts: [t.fold, t.notNeeded], show: s.ctl, total: ''};
    }};
};
