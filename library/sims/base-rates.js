'use strict';
// base rates: an alarm line over a rare crowd and a common crowd; two mistakes; lever: how common fraud is
LIB.sims['base-rates'] = () => {
  const {COL, rng, gauss, clamp} = LIB, K = LIB.kit;
  const N = 120, D = 1.8, CMISS = 4;                       // a missed fraud costs four needless freezes
  const xp = K.lin(-3, 5.2, 70, 950), AX = 330;
  const r = rng(32), dots = [];
  for (let i = 0; i < N; i++) dots.push({e: clamp(gauss(r), -2.8, 2.8), j: r()});
  const nF = s => Math.round(s.lever * N);
  const fraud = (i, s) => i < nF(s);
  const z = (i, s) => (fraud(i, s) ? D : 0) + dots[i].e;
  const tally = (x, s) => { let fa = 0, miss = 0, hit = 0;
    for (let i = 0; i < N; i++) { const a = z(i, s) > x, f = fraud(i, s); if (a && !f) fa++; if (!a && f) miss++; if (a && f) hit++; }
    return {fa, miss, hit}; };
  const best = s => K.argbest(x => { const t = tally(x, s); return t.fa + CMISS * t.miss; }, K.range(-3, 5.2, 0.05));
  let E = {};
  return {
    counters: [{label: 'needless freezes', sub: 'your own payments flagged', col: COL.CYAN},
      {label: 'fraud missed', sub: 'costs four freezes each', col: COL.PINK}],
    lever: {name: 'how common fraud is', min: 0.02, max: 0.4, step: 0.01, fmt: v => Math.round(v * 100) + '% of payments'},
    init: {x: 1, lever: 0.05, show: false, reveal: false, line: false, bench: false, slider: false},
    track: {x0: xp(-3), x1: xp(5.2), toX: s => xp(s.x), fromX: px => xp.inv(px)},
    decision: {"key": "Top row · legitimate payments. Bottom · fraud. Oddity increases to the right.", "step": 3, "label": "Alert threshold", "ask": "Will lowering the line to −0.4 catch the sixth fraud?", "choices": ["Yes", "No"], "why": "The sixth fraud still looks ordinary. Sixty more legitimate payments just froze."},
    beats: [
      {set: {show: true}, cap: 'Your bank scores every card payment for how odd it looks. Each dot is one payment this year.'},
      {set: {reveal: true}, cap: 'Most are yours. The wine ones are fraud: they tend to look odder, but only one payment in twenty is fraud.'},
      {set: {line: true}, cap: 'Past this line an alert freezes your card. Outlined dots are mistakes.'},
      {set: {x: -0.4}, cap: "You froze 60 more legitimate payments. The same fraud slipped through. Can you spot it to the left of the line?"},
      {set: {bench: true}, cap: "A miss costs four freezes. The marker minimizes that cost on these 120 payments. In a new case you would need the odds of fraud given the score."},
      {set: {x: 'best'}, cap: "At this line 12 of 17 alerts are legitimate. With only six frauds even a few false alarms can dominate."},
      {set: {slider: true}, cap: 'What if fraud were more common? Try the slider.'},
      {set: {lever: 0.3}, cap: 'Make fraud common: the same odd payment is now often fraud, and the best line moves left.'},
      {set: {x: 'best'}, cap: 'Move to the new best line. The same alert means more when the thing it warns of is common.'},
      {explore: true, cap: "Set fraud to 5%. Find the missed payment. How many false freezes buy all six catches?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s); },
    fraudScores: () => dots.slice(0,6).map(d=>D+d.e),
    probe: s => ({...tally(s.x, s), best: best(s)}),          // for tests: the counts behind a state
    build(svg) {
      E.shade = LIB.el('rect', {class: 'mv', x: 0, y: 92, width: 0, height: AX - 92, fill: '#F7F1F4'}, svg);
      E.rowA = K.label(svg, 60, 108, 'your payments', {size: 13}); E.rowB = K.label(svg, 60, 262, 'fraud', {size: 13});
      E.axis = K.axisX(svg, {x0: xp(-3), x1: xp(5.2), y: AX, ticks: [[xp(-3), ''], [xp(5.2), '']]});
      LIB.txt(E.axis, xp(-3), AX + 20, 'looks ordinary', {size: 12.5}); LIB.txt(E.axis, xp(5.2), AX + 20, 'looks odd', {size: 12.5, anchor: 'end'});
      E.dots = K.dots(svg, N, 6.5);
      E.bench = K.marker(svg, {y: AX + 30, label: 'fewest costly mistakes'});
      E.line = K.handle(svg, {y0: 96, y1: AX + 6, label: 'alert →', knobY: AX + 6});
    },
    render(s) {
      dots.forEach((d, i) => { const f = fraud(i, s), zz = z(i, s), a = zz > s.x, wrong = s.line && s.reveal && a !== f;
        LIB.moveTo(E.dots[i], xp(zz), f && s.reveal ? 274 + d.j * 40 : 118 + d.j * 130);
        K.paint(E.dots[i], {fill: s.reveal ? (f ? COL.PINK : COL.CYAN) : COL.LIGHT, ring: wrong ? 2 : 0,
          op: s.line && s.reveal && !wrong ? 0.35 : 1, vis: s.show}); });
      K.show([E.rowA, E.rowB], s.reveal); K.show(E.axis, s.show);
      LIB.moveTo(E.line, xp(s.x), 0); K.show(E.line, s.line);
      E.shade.setAttribute('x', xp(s.x)); E.shade.setAttribute('width', Math.max(0, xp(5.2) - xp(s.x))); K.show(E.shade, s.line);
      LIB.moveTo(E.bench, xp(best(s)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s), alerts = t.fa + t.hit;
      return {counts: [t.fa, t.miss], show: s.line && s.reveal,
        total: `${alerts} alerts · ${t.hit} of ${nF(s)} frauds caught · cost ${t.fa+CMISS*t.miss} freezes`};
    }};
};
