'use strict';
// winner's curse, the plain version: twenty houses to flip, each worth $400k on resale, each with five offers: yours and four
// other flippers' (they offer 20% under their own guesses). Everyone's guess at the resale price strays around $400k, fixed by a
// seeded draw. Offer your honest guess and you win mostly when you guessed too high; shading your offer turns wins profitable,
// and wilder guesses need more shade. Amounts in thousands of dollars.
LIB.sims['winners-curse'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 20, V = 400, THEIRS = 0.2;
  const bx = K.lin(160, 640, 100, 620), RX0 = 700, RX1 = 940, RY = 250, sx = K.lin(0, 0.5, RX0, RX1);
  const r = rng(8), au = [];
  for (let i = 0; i < N; i++) { const o = [0, 0, 0, 0].map(() => gauss(r)); au.push({you: +gauss(r).toFixed(2), top: +Math.max(...o).toFixed(2)}); }
  const run = (a, sh, sd) => { const yb = (V + sd * a.you) * (1 - sh), tb = (V + sd * a.top) * (1 - THEIRS); return {yb, tb, win: yb > tb}; };
  const tally = (sh, sd) => au.reduce((t, a) => { const x = run(a, sh, sd);
    if (x.win) { t.wins++; t.profit += V - x.yb; if (x.yb > V) t.loss++; } return t; }, {wins: 0, loss: 0, profit: 0});
  const best = sd => K.argbest(sh => -tally(sh, sd).profit, K.range(0, 0.5, 0.05).map(v => Math.round(v * 100) / 100));
  const money = v => Math.round(v) === 0 ? '$0' : (v < 0 ? '−$' : '$') + Math.abs(Math.round(v)) + 'k';
  let E = {};
  return {
    counters: [{label: 'your profit over twenty houses', sub: '', col: COL.MINT}],
    lever: {name: 'how far everyone\'s guesses stray', min: 40, max: 160, step: 20, fmt: v => '±$' + v + 'k'},
    init: {x: 0, lever: 80, show: false, you: false, won: false, cash: false},
    track: {x0: sx(0), x1: sx(0.5), toX: s => sx(s.x), fromX: px => Math.round(clamp(sx.inv(px), 0, 0.5) * 20) / 20},
    beats: [
      {set: {show: true}, cap: 'each row is a house to flip, worth $400k on resale'},
      {set: {you: true}, cap: 'the ring is your offer: your honest guess at its resale price'},
      {set: {won: true}, cap: 'filled rings are houses you win; coral ones lose money'},
      {set: {cash: true}, cap: 'offering your honest guess, you lose $613k over twenty houses'},
      {set: {x: 'best'}, cap: 'offer 30% under your guess: fewer wins, $164k profit'},
      {set: {x: 0.4}, cap: 'offer 40% under and you never win: $0'},
      {set: {lever: 140}, cap: 'if everyone\'s guesses strayed further, 40% under pays $183k'},
      {explore: true, cap: 'winning means you guessed highest, so offer below your guess'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: bx(160), x1: bx(640), y: 392, ticks: [200, 300, 400, 500, 600].map(v => [bx(v), '$' + v + 'k']), size: 17});
      E.val = K.vline(svg, {y0: 104, y1: 392, label: 'resale price', labelY: 98});
      E.rows = au.map(() => { const g = K.group(svg);   // a faint rule under each house makes the rows readable
        el('line', {x1: bx(160), x2: bx(640), y1: 0, y2: 0, stroke: '#EEEAE6', 'stroke-width': 1.5}, g);
        const t = el('circle', {r: 6, fill: '#BDB6AF'}, g), y = el('circle', {r: 7.5, fill: 'none', stroke: COL.PURPLE, 'stroke-width': 2.5}, g);
        return {g, t, y}; });
      E.saxis = K.axisX(svg, {x0: sx(0), x1: sx(0.5), y: RY, ticks: [[sx(0), 'offer your guess'], [sx(0.5), '50% under']],
        title: 'how far under your guess you offer', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      au.forEach((a, i) => { const R = E.rows[i], x = run(a, s.x, s.lever); LIB.moveTo(R.g, 0, 118 + i * 13.5);
        R.t.setAttribute('cx', bx(clamp(x.tb, 160, 640))); R.y.setAttribute('cx', bx(clamp(x.yb, 160, 640)));
        R.y.setAttribute('fill', s.won && x.win ? (x.yb > V ? COL.CORAL : COL.MINT) : 'none');
        K.show(R.g, s.show); K.show(R.y, s.you); });
      LIB.moveTo(E.val, bx(V), 0); K.show([E.axis, E.val], s.show);
      K.show([E.saxis, E.knob], s.x > 0); LIB.moveTo(E.knob, sx(s.x), 0);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: '#BDB6AF', label: 'highest other offer'});
      if (s.you) legend.push({mark: 'ring', col: COL.PURPLE, label: 'your offer'});
      if (s.won) legend.push({mark: 'dot', col: COL.MINT, label: 'you won and gained'}, {mark: 'dot', col: COL.CORAL, label: 'you won and lost'});
      return {counts: [money(tally(s.x, s.lever).profit)], show: s.cash, legend, slider: s.lever !== 80};
    }};
};
