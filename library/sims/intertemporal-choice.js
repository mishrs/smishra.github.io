'use strict';
// intertemporal choice (hazard discounting): $20 now or $30 after d days, if the friend's promise survives (failure hazard λ a day);
// waiting pays while 30·e^(−λd) > 20; drag the longest you'll wait; lever: how forgetful the friend is (λ)
LIB.sims['intertemporal-choice'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, DMAX = 90, NOW = 20, LATER = 30;
  const dx = K.lin(0, DMAX, 100, 900), sy = K.lin(0, 1, 320, 110);
  const r = rng(47), offers = []; for (let i = 0; i < N; i++) offers.push({d: 2 + Math.round(86 * r()), u: r(), j: r()});
  const surv = (d, lam) => Math.exp(-lam * d);
  const kept = (o, lam) => o.u < surv(o.d, lam);
  const dStar = lam => Math.log(LATER / NOW) / lam;
  const tally = (T, lam) => { let broke = 0, forgone = 0; for (const o of offers) { const wait = o.d <= T, k = kept(o, lam);
    if (wait && !k) broke++; if (!wait && k) forgone++; } return {broke, forgone}; };
  let E = {};
  return {
    counters: [{label: 'waited for nothing', sub: 'the promise fell through', col: COL.CORAL},
      {label: 'took $20 too soon', sub: 'the $30 would have come', col: COL.BLUE}],
    lever: {name: 'chance a day that the promise lapses', min: 0.004, max: 0.04, step: 0.002, fmt: v => (v * 100).toFixed(1) + '% a day'},
    init: {x: 80, lever: 0.012, show: false, curve: false, line: false, reveal: false, bench: false, slider: false},
    track: {x0: dx(0), x1: dx(DMAX), toX: s => dx(s.x), fromX: px => Math.round(clamp(dx.inv(px), 0, DMAX))},
    decision: {"key": "Longer delays run right. Height shows the chance of payment.", "step": 3, "label": "Longest wait days", "ask": "At a 60% chance of repayment, take $20 now or wait for $30?", "choices": ["Take $20", "Wait"], "why": "The later offer averages $18 at that probability. The break-even chance is two thirds."},
    beats: [
      {set: {show: true}, cap: 'Forty times a friend offers $20 now or $30 later. Each dot is one offer, by how long "later" is.'},
      {set: {curve: true}, cap: 'Promises lapse: each day there is a small chance your friend forgets. The curve is the chance the $30 still comes.'},
      {set: {line: true}, cap: 'Your rule: wait for the $30 if it comes within this many days; otherwise take the $20.'},
      {set: {reveal: true}, cap: "Filled promises came through, hollow ones lapsed. The outlines show hindsight losses. A sound bet can still lose."},
      {set: {bench: true}, cap: 'Under hazard discounting, waiting pays while the chance of the $30 times $30 beats $20: until that chance falls to two in three.'},
      {set: {x: 'best'}, cap: 'Impatience here is not weakness: a later reward really is less certain.'},
      {set: {slider: true}, cap: 'What if promises lapsed faster? Try the slider.'},
      {set: {lever: 0.03}, cap: 'With a forgetful friend, promises fade fast, and the best wait gets much shorter.'},
      {set: {x: 'best'}, cap: "A fixed daily hazard gives exponential survival. Here the break-even wait is about 13.5 days. If you must choose whole days, wait up to 13."},
      {explore: true, cap: "Find the longest worthwhile wait. Double the lapse rate and compare your deadline."}],
    resolve(s) { if (s.x === 'best') s.x = Math.floor(clamp(dStar(s.lever), 0, DMAX)); },
    probe: s => ({...tally(s.x, s.lever), dStar: dStar(s.lever), got: offers.reduce((a, o) => a + (o.d <= s.x ? (kept(o, s.lever) ? LATER : 0) : NOW), 0)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: dx(0), x1: dx(DMAX), y: 360, ticks: [0, 30, 60, 90].map(v => [dx(v), v + ' days']), title: 'how long until the $30'});
      E.two = K.hline(svg, {x0: dx(0), x1: dx(DMAX), label: 'two in three', dash: true});
      E.curve = K.curve(svg, {col: COL.MINT, w: 3});
      E.dots = K.dots(svg, N, 6.5);
      E.bench = K.marker(svg, {y: 386, label: 'best'});
      E.h = K.handle(svg, {y0: 100, y1: 352, label: '← wait', anchor: 'end', knobY: 360});
    },
    render(s) {
      const lam = s.lever, pts = []; for (let d = 0; d <= DMAX; d += 1) pts.push([dx(d), sy(surv(d, lam))]);
      E.curve.setAttribute('d', K.pathD(pts)); K.show(E.curve, s.curve); LIB.moveTo(E.two, 0, sy(NOW / LATER)); K.show(E.two, s.bench);
      offers.forEach((o, i) => { const k = kept(o, lam), wait = o.d <= s.x, wrong = s.reveal && ((wait && !k) || (!wait && k));
        LIB.moveTo(E.dots[i], dx(o.d), sy(0.05 + 0.9 * o.j));
        const c = E.dots[i].firstChild; c.setAttribute('fill', s.reveal ? (k ? COL.MID : '#FFFFFF') : COL.MID);
        c.setAttribute('stroke', s.reveal && !k ? COL.MID : COL.DARK); c.setAttribute('stroke-width', wrong ? 2.5 : (s.reveal && !k ? 1.5 : 0));
        E.dots[i].style.visibility = s.show ? 'visible' : 'hidden'; E.dots[i].style.opacity = s.reveal && !wrong ? 0.4 : 1; });
      K.show(E.axis, s.show); LIB.moveTo(E.h, dx(s.x), 0); K.show(E.h, s.line);
      LIB.moveTo(E.bench, dx(clamp(dStar(lam), 0, DMAX)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, lam), got = offers.reduce((a, o) => a + (o.d <= s.x ? (kept(o, lam) ? LATER : 0) : NOW), 0);
      return {counts: [t.broke, t.forgone], show: s.reveal, total: `you collect $${got} over forty offers`};
    }};
};
