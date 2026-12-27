'use strict';
// comparative judgment (Thurstone 1927; decision by sampling, Stewart, Chater & Brown 2006): forty pairs of wines differing in true
// quality by d ~ N(0, δ) (δ, the lever). Tasted side by side, the judged difference is d + 0.3·z₁. Tasted alone, a week apart, each wine
// is rated against a remembered standard that drifts with sd m (the drag), adding √2·m of noise: judged d + 0.3·z₁ + √2·m·z₂.
// A pair is misranked when the judged difference has the wrong sign
LIB.sims['comparative-judgment'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 40, SP = 0.3, MMAX = 1.5;
  const ax = K.lin(-4, 4, 110, 350), bx = K.lin(-4, 4, 400, 640), RX0 = 720, RX1 = 950, RY = 340, mx = K.lin(0, MMAX, RX0, RX1);
  const r = rng(233), P = []; for (let i = 0; i < N; i++) P.push({d: gauss(r), z1: gauss(r), z2: gauss(r)});
  const side = (p, dl) => dl * p.d + SP * p.z1, alone = (p, dl, m) => dl * p.d + SP * p.z1 + Math.SQRT2 * m * p.z2;
  const tally = (m, dl) => { let a = 0, b = 0; for (const p of P) { if (Math.sign(alone(p, dl, m)) !== Math.sign(p.d)) a++; if (Math.sign(side(p, dl)) !== Math.sign(p.d)) b++; } return {a, b}; };
  let E = {};
  return {
    counters: [{label: 'pairs misranked, tasted alone', sub: 'judged against what you remember', col: COL.CORAL},
      {label: 'pairs misranked, side by side', sub: 'judged against each other', col: COL.BLUE}],
    lever: {name: 'how different the wines really are', min: 0.2, max: 1.5, step: 0.1, fmt: v => '± ' + v.toFixed(1) + ' points'},
    init: {x: 0.6, lever: 0.8, show: false, truth: false, ctl: false, bench: false, slider: false},
    track: {x0: mx(0), x1: mx(MMAX), toX: s => mx(s.x), fromX: p => Math.round(clamp(mx.inv(p), 0, MMAX) * 20) / 20},
    decision: {"key": "Left panel · tasted apart. Right · tasted together.", "step": 2, "label": "Memory drift", "ask": "Which tasting will suffer more as memory fades?", "choices": ["A week apart", "Side by side"], "why": "A delayed comparison depends on remembering the first glass. A simultaneous one keeps both available."},
    beats: [
      {set: {show: true}, cap: 'Forty pairs of wines. Left: each wine tasted alone, a week apart. Right: the same pair tasted side by side. Each dot is how much better you judged the first wine; one row per pair.'},
      {set: {truth: true}, cap: 'Rust dots ranked the pair the wrong way round. Far more of them sit on the left.'},
      {set: {ctl: true}, cap: 'This sets how much your memory of a wine drifts. Tasting alone, you compare each wine with what you remember, and memory adds noise.'},
      {set: {x: 0}, cap: 'With a perfect memory, tasting alone would be as good as tasting side by side.'},
      {set: {x: MMAX}, cap: 'With a fuzzy memory, many pairs flip when tasted alone. Side by side, nothing changes.'},
      {set: {bench: true}, cap: 'Every judgment is a comparison (Thurstone\'s law of comparative judgment). Tasting alone, the comparison is with a memory, and memory adds its own noise.'},
      {set: {slider: true}, cap: 'What if the wines differed more? Try the slider.'},
      {set: {lever: 1.5}, cap: 'Large differences survive a fuzzy memory; small ones need the other glass beside you.'},
      {explore: true, cap: "Increase drift while holding wine differences fixed. Which error count stays put?"}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.heads = K.group(svg); LIB.txt(E.heads, ax(0), 96, 'tasted alone', {size: 13.5, anchor: 'middle'}); LIB.txt(E.heads, bx(0), 96, 'side by side', {size: 13.5, anchor: 'middle'});
      for (const f of [ax, bx]) el('line', {x1: f(0), x2: f(0), y1: 104, y2: 384, stroke: COL.LIGHT, 'stroke-width': 1.5}, E.heads);
      LIB.txt(E.heads, ax(-4), 400, '← second better', {size: 12}); LIB.txt(E.heads, ax(4), 400, 'first better →', {size: 12, anchor: 'end'});
      LIB.txt(E.heads, bx(-4), 400, '← second better', {size: 12}); LIB.txt(E.heads, bx(4), 400, 'first better →', {size: 12, anchor: 'end'});
      E.a = K.dots(svg, N, 4.5); E.b = K.dots(svg, N, 4.5);
      E.maxis = K.axisX(svg, {x0: mx(0), x1: mx(MMAX), y: RY, ticks: [[mx(0), 'perfect'], [mx(MMAX), 'fuzzy']], title: 'how your memory drifts'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'side by side', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      P.forEach((p, i) => { const y = 110 + i * 6.9, ja = alone(p, s.lever, s.x), jb = side(p, s.lever);
        LIB.moveTo(E.a[i], ax(clamp(ja, -3.9, 3.9)), y); LIB.moveTo(E.b[i], bx(clamp(jb, -3.9, 3.9)), y);
        const wa = Math.sign(ja) !== Math.sign(p.d), wb = Math.sign(jb) !== Math.sign(p.d);
        K.paint(E.a[i], {fill: s.truth && wa ? COL.CORAL : COL.MID, vis: s.show}); K.paint(E.b[i], {fill: s.truth && wb ? COL.CORAL : COL.MID, vis: s.show}); });
      K.show(E.heads, s.show);
      K.show([E.maxis, E.knob], s.ctl); LIB.moveTo(E.knob, mx(s.x), 0); K.set(E.knob, s.x.toFixed(2));
      LIB.moveTo(E.bench, mx(0), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.a, t.b], show: s.ctl, total: ''};
    }};
};
