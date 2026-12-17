'use strict';
// informational cascades (Banerjee 1992; Bikhchandani, Hirshleifer & Welch 1992), the plain version: thirty people choose
// between two food trucks, one after another. The left truck is better. Each person's own taste test points the right way with
// chance p (the lever), luck fixed in the code; the first two happen to point wrong. Each sees the line so far and copies it
// once one truck leads by k or more (the drag); otherwise they follow their own test. One counter: people at the better truck.
LIB.sims['informational-cascades'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 30;
  const ox = K.lin(0, N, 100, 640), YL = 170, YR = 320, RX0 = 690, RX1 = 930, RY = 250, kx = K.lin(1, 8, RX0, RX1);
  const u = Array.from({length: N}, (_, i) => i < 2 ? 0.97 - 0.01 * i : (((i * 7) % (N - 2)) + 0.5) / (N - 2));
  const run = s => { let lead = 0; return u.map(ui => { const hintL = ui < s.lever; let L, own = false;
    if (lead >= s.x) L = true; else if (lead <= -s.x) L = false; else { L = hintL; own = true; }
    lead += L ? 1 : -1; return {L, hintL, own}; }); };
  const good = s => run(s).filter(c => c.L).length;
  let E = {};
  return {
    counters: [{label: 'people at the better truck', sub: '', col: COL.MINT}],
    lever: {name: 'how often a taste test points the right way', min: 0.55, max: 0.95, step: 0.05, fmt: v => Math.round(v * 100) + '%'},
    init: {x: 2, lever: 0.7, show: false, hint: false, own: false, count: false},
    track: {x0: kx(1), x1: kx(8), toX: s => kx(s.x), fromX: px => Math.round(clamp(kx.inv(px), 1, 8))},
    beats: [
      {set: {show: true}, cap: 'each dot is one person choosing a truck, in the order they came'},
      {set: {hint: true}, cap: 'the ring is their own taste test; the left truck is better'},
      {set: {own: true}, cap: 'filled dots chose by their own test; the rest copied the line'},
      {set: {count: true}, cap: 'two unlucky tests start a line the other 28 copy: 0 at left'},
      {set: {x: 4}, cap: 'copy only when one truck leads by four: 25 on the left'},
      {set: {lever: 0.9}, cap: 'if taste tests were more reliable, 28 end up on the left'},
      {explore: true, cap: 'a long line may just be people copying the people in front'}],
    probe: s => ({good: good(s), own: run(s).filter(c => c.own).length}),
    build(svg) {
      E.labs = K.group(svg); LIB.txt(E.labs, 100, YL - 30, 'left truck: better', {size: 17}); LIB.txt(E.labs, 100, YR - 30, 'right truck', {size: 17});
      E.dots = K.dots(svg, N, 5);
      E.rings = Array.from({length: N}, () => el('circle', {r: 8, fill: 'none', 'stroke-width': 2}, svg));
      E.kaxis = K.axisX(svg, {x0: kx(1), x1: kx(8), y: RY, ticks: [[kx(1), '1'], [kx(8), '8']], title: 'lead before people copy the line', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      run(s).forEach((c, i) => { const x = ox(i + 0.5), y = c.L ? YL : YR;
        LIB.moveTo(E.dots[i], x, y);
        K.paint(E.dots[i], {fill: s.own && !c.own ? '#FFFFFF' : c.L ? COL.MINT : COL.CORAL, ring: s.own && !c.own ? 2 : 0, vis: s.show});
        E.rings[i].setAttribute('cx', x); E.rings[i].setAttribute('cy', y); E.rings[i].setAttribute('stroke', c.hintL ? COL.MINT : COL.CORAL); K.show(E.rings[i], s.hint); });
      K.show(E.labs, s.show);
      K.show([E.kaxis, E.knob], s.x !== 2 || s.lever !== 0.7); LIB.moveTo(E.knob, kx(s.x), 0);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: COL.MINT, label: 'chose the left truck'}, {mark: 'dot', col: COL.CORAL, label: 'chose the right truck'});
      if (s.hint) legend.push({mark: 'ring', col: COL.MINT, label: 'their test said left'});
      if (s.own) legend.push({mark: 'ring', col: COL.MID, label: 'copied the line'});
      return {counts: [good(s)], show: s.count, legend, slider: s.lever !== 0.7};
    }};
};
