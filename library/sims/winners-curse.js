'use strict';
// winner's curse, the plain version: twenty auctions for a jar of coins worth $100. Each row shows your bid and the highest of
// four rival bids (rivals bid 20% under their own guesses). Guesses stray around $100, fixed by a seeded draw. Bid your honest
// guess and you win exactly when you guessed too high; shading your bid turns wins profitable, and wilder guesses need more shade.
LIB.sims['winners-curse'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 20, V = 100, THEIRS = 0.2;
  const bx = K.lin(40, 160, 100, 620), RX0 = 700, RX1 = 940, RY = 250, sx = K.lin(0, 0.5, RX0, RX1);
  const r = rng(8), au = [];
  for (let i = 0; i < N; i++) { const o = [0, 0, 0, 0].map(() => gauss(r)); au.push({you: +gauss(r).toFixed(2), top: +Math.max(...o).toFixed(2)}); }
  const run = (a, sh, sd) => { const yb = (V + sd * a.you) * (1 - sh), tb = (V + sd * a.top) * (1 - THEIRS); return {yb, tb, win: yb > tb}; };
  const tally = (sh, sd) => au.reduce((t, a) => { const x = run(a, sh, sd);
    if (x.win) { t.wins++; t.profit += V - x.yb; if (x.yb > V) t.loss++; } return t; }, {wins: 0, loss: 0, profit: 0});
  const best = sd => K.argbest(sh => -tally(sh, sd).profit, K.range(0, 0.5, 0.05).map(v => Math.round(v * 100) / 100));
  const money = v => (v < 0 ? '−$' : '$') + Math.abs(Math.round(v));
  let E = {};
  return {
    counters: [{label: 'your profit over twenty jars', sub: '', col: COL.MINT}],
    lever: {name: 'how far everyone\'s guesses stray', min: 10, max: 40, step: 5, fmt: v => '±$' + v},
    init: {x: 0, lever: 20, show: false, you: false, won: false, cash: false},
    track: {x0: sx(0), x1: sx(0.5), toX: s => sx(s.x), fromX: px => Math.round(clamp(sx.inv(px), 0, 0.5) * 20) / 20},
    beats: [
      {set: {show: true}, cap: 'each row is one auction for a jar of coins worth $100'},
      {set: {you: true}, cap: 'the ring is your bid: your honest guess at what it holds'},
      {set: {won: true}, cap: 'filled rings are jars you win; coral ones cost you money'},
      {set: {cash: true}, cap: 'bidding your honest guess, you lose $153 over twenty jars'},
      {set: {x: 'best'}, cap: 'bid 30% under your guess: fewer wins, $41 profit'},
      {set: {x: 0.4}, cap: 'bid 40% under and you never win: $0'},
      {set: {lever: 35}, cap: 'if everyone\'s guesses strayed further, 40% under pays $46'},
      {explore: true, cap: 'winning means you guessed highest, so bid below your guess'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: bx(40), x1: bx(160), y: 392, ticks: [40, 70, 100, 130, 160].map(v => [bx(v), '$' + v]), size: 17});
      E.val = K.vline(svg, {y0: 104, y1: 392, label: 'what the jar holds', labelY: 98});
      E.rows = au.map(() => { const g = K.group(svg);
        const t = el('circle', {r: 6, fill: '#BDB6AF'}, g), y = el('circle', {r: 7.5, fill: 'none', stroke: COL.PURPLE, 'stroke-width': 2.5}, g);
        return {g, t, y}; });
      E.saxis = K.axisX(svg, {x0: sx(0), x1: sx(0.5), y: RY, ticks: [[sx(0), 'bid your guess'], [sx(0.5), '50% under']],
        title: 'how far under your guess you bid', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      au.forEach((a, i) => { const R = E.rows[i], x = run(a, s.x, s.lever); LIB.moveTo(R.g, 0, 118 + i * 13.5);
        R.t.setAttribute('cx', bx(clamp(x.tb, 40, 160))); R.y.setAttribute('cx', bx(clamp(x.yb, 40, 160)));
        R.y.setAttribute('fill', s.won && x.win ? (x.yb > V ? COL.CORAL : COL.MINT) : 'none');
        K.show(R.g, s.show); K.show(R.y, s.you); });
      LIB.moveTo(E.val, bx(V), 0); K.show([E.axis, E.val], s.show);
      K.show([E.saxis, E.knob], s.x > 0); LIB.moveTo(E.knob, sx(s.x), 0);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: '#BDB6AF', label: 'highest rival bid'});
      if (s.you) legend.push({mark: 'ring', col: COL.PURPLE, label: 'your bid'});
      if (s.won) legend.push({mark: 'dot', col: COL.MINT, label: 'you won and gained'}, {mark: 'dot', col: COL.CORAL, label: 'you won and lost'});
      return {counts: [money(tally(s.x, s.lever).profit)], show: s.cash, legend, slider: s.lever !== 20};
    }};
};
