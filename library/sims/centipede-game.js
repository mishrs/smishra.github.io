'use strict';
// centipede game (Rosenthal 1981; McKelvey & Palfrey 1992): a shared tip jar starts at $4 and grows 30% each night it's left; whoever
// takes it keeps a share s (lever), the other gets the rest; both on the same night split it; untouched after night 10, it is split.
// Forty co-workers, each with the night they'd take it (mostly nights 3–6). Backward induction: take it on night 1. Drag your night
LIB.sims['centipede-game'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, NIGHTS = 10, GROW = 1.3;
  const nx = n => 100 + (n - 1) * 52, RX0 = 720, RX1 = 950, RY = 340, kx = K.lin(1, NIGHTS + 1, RX0, RX1);
  const pot = n => 4 * Math.pow(GROW, n - 1);
  const plan = [1, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 9, 9, 10, 11, 11, 11];
  const r = rng(181), mates = plan.map(j => ({j, o: r()})).sort((a, b) => a.o - b.o);
  // your night k (11 = never): earlier taker keeps share s of the pot that night
  const play = (m, k, s) => { const t = Math.min(k, m.j); if (t > NIGHTS) return {night: NIGHTS, you: pot(NIGHTS + 1) / 2, who: 'split'};
    if (k === m.j) return {night: t, you: pot(t) / 2, who: 'both'}; return k < m.j ? {night: t, you: s * pot(t), who: 'you'} : {night: t, you: (1 - s) * pot(t), who: 'them'}; };
  const tally = (k, s) => { let early = 0, late = 0, total = 0; for (const m of mates) { const p = play(m, k, s); total += p.you;
    if (p.who === 'you' && m.j >= k + 2) early++; if (p.who === 'them') late++; } return {early, late, total}; };
  const best = s => K.argbest(k => -tally(k, s).total, K.range(1, NIGHTS + 1, 1));
  let E = {};
  return {
    counters: [{label: 'took it while it was small', sub: 'they would have waited two more nights', col: COL.CORAL},
      {label: 'they took first', sub: 'across forty coworkers', col: COL.BLUE}],
    lever: {name: 'share the taker keeps', min: 0.55, max: 0.95, step: 0.05, fmt: v => Math.round(v * 100) + '%'},
    init: {x: 6, lever: 0.8, show: false, ctl: false, bench: false, slider: false},
    track: {x0: kx(1), x1: kx(NIGHTS + 1), toX: s => kx(s.x), fromX: px => Math.round(clamp(kx.inv(px), 1, NIGHTS + 1))},
    decision: {"key": "Each row is one coworker. The jar grows from left to right.", "step": 2, "label": "Night to take", "ask": "Would you take the jar tonight or risk letting it grow?", "choices": ["Take tonight", "Wait"], "why": "At 80%, taking immediately protects against a grab. Coworkers who wait can make a later night more profitable."},
    beats: [
      {set: {show: true}, cap: "In this centipede variant you secretly choose nights at the same time. The jar grows 30% nightly. First takes 80%. Ties split it."},
      {set: {ctl: true}, cap: 'You plan to take it on night six. Rust marks a coworker taking first, indigo marks you, and grey marks a split.'},
      {set: {x: 1}, cap: "At 80%, taking beats waiting on the last night even if they wait. Working backward with equally self-interested players brings you to night one."},
      {set: {x: NIGHTS + 1}, cap: "But these coworkers follow different plans. If you never take, 37 take first. Three wait with you and split the grown jar."},
      {set: {bench: true}, cap: 'Against people who let it grow, the best plan in this centipede game is to wait a few nights, then take it about when most of them would.'},
      {set: {x: 'best'}, cap: 'You lose some jars to early takers and take some too soon, but collect far more than on night one.'},
      {set: {slider: true}, cap: 'What if taking first earned less of the jar? Try the slider.'},
      {set: {lever: 0.55}, cap: "At 55%, if they wait on the final night, waiting gives you half of a 30% larger jar. That beats taking 55% now."},
      {set: {x: 'best'}, cap: "Waiting throughout earns the most against this group even though 37 coworkers take first."},
      {explore: true, cap: "At 80% compare nights one and five. Now try 55%. Is being first still worth as much?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.top = K.group(svg); for (let n = 1; n <= NIGHTS; n++) { const h = pot(n) * 0.22;
        el('rect', {x: nx(n), y: 100 - h, width: 40, height: h, rx: 2, fill: COL.LIGHT}, E.top); LIB.txt(E.top, nx(n) + 20, 114, 'n' + n, {size: 11, anchor: 'middle'}); }
      LIB.txt(E.top, nx(1), 80, 'the jar each night', {size: 12.5});
      E.rows = mates.map(() => { const g = K.group(svg); const cells = []; for (let n = 1; n <= NIGHTS; n++) cells.push(el('rect', {x: nx(n), y: 0, width: 40, height: 5, rx: 1}, g)); return {g, cells}; });
      E.kaxis = K.axisX(svg, {x0: kx(1), x1: kx(NIGHTS + 1), y: RY, ticks: [[kx(1), '1'], [kx(5), '5'], [kx(9), '9'], [kx(11), 'never']], title: 'night you take it'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      mates.forEach((m, i) => { const R = E.rows[i], p = play(m, s.ctl ? s.x : NIGHTS + 1, s.lever); LIB.moveTo(R.g, 0, 126 + i * 6);
        R.cells.forEach((c, n) => { const night = n + 1; K.show(c, night <= p.night);
          c.setAttribute('fill', night < p.night || !s.ctl ? COL.LIGHT : p.who === 'you' ? COL.PURPLE : p.who === 'them' ? COL.CORAL : COL.MID); });
        K.show(R.g, s.show); });
      K.show(E.top, s.show);
      K.show([E.kaxis, E.knob], s.ctl); LIB.moveTo(E.knob, kx(s.x), 0); K.set(E.knob, s.x > NIGHTS ? 'never' : 'night ' + s.x);
      LIB.moveTo(E.bench, kx(best(s.lever)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.early, t.late], show: s.ctl, total: `you collect $${Math.round(t.total)}`};
    }};
};
