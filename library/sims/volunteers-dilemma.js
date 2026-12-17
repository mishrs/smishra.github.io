'use strict';
// volunteer's dilemma (Diekmann 1985; bystander effect, Darley & Latané 1968), the plain version: thirty times the elevator
// breaks. n neighbours notice (the drag). Reporting costs half of what a working elevator is worth to each of them, so in the mixed
// equilibrium each reports with chance p* = 1 − (1/2)^(1/(n − 1)), and nobody reports with chance (1/2)^(n/(n − 1)). Each
// breakdown's luck is fixed in the code. The lever is your own chance of reporting; at 100% somebody always does. One counter:
// breakdowns nobody reports.
LIB.sims['volunteers-dilemma'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const N = 30, CB = 0.5, NS = [2, 4, 10, 40, 200];
  const SZ = 40, GAP = 12, X0 = 110, Y0 = 140, RX0 = 690, RX1 = 930, RY = 250, kx = K.lin(0, NS.length - 1, RX0, RX1);
  const u = Array.from({length: N}, (_, i) => (((i * 11) % N) + 0.5) / N);
  const pStar = n => 1 - Math.pow(CB, 1 / (n - 1));
  const pNobody = (n, you) => Math.pow(1 - pStar(n), n - 1) * (1 - Math.max(you, pStar(n)));
  const unreported = s => u.filter(x => x < pNobody(s.x, s.lever)).length;
  let E = {};
  return {
    counters: [{label: 'breakdowns nobody reports', sub: '', col: COL.CORAL}],
    lever: {name: 'your own chance of reporting', min: 0, max: 1, step: 0.05, fmt: v => v === 0 ? 'like everyone' : Math.round(v * 100) + '%'},
    init: {x: 2, lever: 0, show: false, count: false},
    track: {x0: kx(0), x1: kx(NS.length - 1), toX: s => kx(NS.indexOf(s.x)), fromX: px => NS[Math.round(clamp(kx.inv(px), 0, NS.length - 1))]},
    beats: [
      {set: {show: true}, cap: 'each square is one time the elevator broke; two neighbours notice'},
      {set: {count: true}, cap: 'each hopes the other will call: 7 of 30 go unreported'},
      {set: {x: 4}, cap: 'with four neighbours noticing, 12 go unreported'},
      {set: {x: 200}, cap: 'in a building of 200, each of you waits longer: 15'},
      {set: {lever: 1}, cap: 'if you always report it, none go unreported: 0'},
      {explore: true, cap: 'in a crowd, assume nobody else will make the call'}],
    probe: s => ({unreported: unreported(s), pStar: pStar(s.x)}),
    build(svg) {
      E.cells = u.map((_, i) => el('rect', {x: X0 + (i % 10) * (SZ + GAP), y: Y0 + Math.floor(i / 10) * (SZ + GAP), width: SZ, height: SZ, rx: 4}, svg));
      E.kaxis = K.axisX(svg, {x0: kx(0), x1: kx(NS.length - 1), y: RY, ticks: NS.map((n, i) => [kx(i), String(n)]), title: 'neighbours who notice', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const pn = pNobody(s.x, s.lever);
      u.forEach((x, i) => { E.cells[i].setAttribute('fill', !s.count ? '#BDB6AF' : x < pn ? COL.CORAL : COL.MINT); K.show(E.cells[i], s.show); });
      K.show([E.kaxis, E.knob], s.x !== 2 || s.lever !== 0); LIB.moveTo(E.knob, kx(NS.indexOf(s.x)), 0);
      const legend = [];
      if (s.show && !s.count) legend.push({mark: 'dot', col: '#BDB6AF', label: 'a breakdown'});
      if (s.count) legend.push({mark: 'dot', col: COL.MINT, label: 'someone reported it'}, {mark: 'dot', col: COL.CORAL, label: 'nobody reported it'});
      return {counts: [unreported(s)], show: s.count, legend, slider: s.lever !== 0};
    }};
};
