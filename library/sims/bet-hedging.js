'use strict';
// bet hedging (multiplicative growth, Kelly): each year you stake a fraction f of savings on a side business that doubles
// the stake with chance p or loses it; long-run growth is maximised at f = 2p − 1; drag f; lever: p
LIB.sims['bet-hedging'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const P = 30, Y = 40, RUIN = 0.1;                        // thirty savers, forty years; below a tenth of the start counts as wiped out
  const tx = K.lin(0, Y, 112, 600), ly = K.lin(-2, 3, 370, 112), RX0 = 680, RX1 = 950, RY = 300, fx = K.lin(0, 1, RX0, RX1);
  const r = rng(71), luck = []; for (let i = 0; i < P; i++) { const u = []; for (let t = 0; t < Y; t++) u.push(r()); luck.push(u); }
  const path = (u, f, p) => { const w = [1]; for (let t = 0; t < Y; t++) w.push(w[t] * (u[t] < p ? 1 + f : 1 - f)); return w; };
  const growth = (f, p) => p * Math.log(1 + f) + (1 - p) * Math.log(Math.max(1e-9, 1 - f));   // long-run log growth a year
  const fStar = p => Math.max(0, 2 * p - 1);
  const tally = (f, p) => { const ends = luck.map(u => path(u, f, p)[Y]); const wiped = luck.filter(u => Math.min(...path(u, f, p)) < RUIN).length;
    const sorted = ends.slice().sort((a, b) => a - b); return {wiped, median: sorted[P >> 1]}; };
  let E = {};
  return {
    counters: [{label: 'savers wiped out', sub: 'fell below a tenth of what they started with', col: COL.CORAL},
      {label: 'growth given up', sub: '% a year, against the best stake', col: COL.BLUE}],
    lever: {name: 'chance a year goes well', min: 0.52, max: 0.8, step: 0.01, fmt: v => Math.round(v * 100) + '%'},
    init: {x: 0.05, lever: 0.6, show: false, ctl: false, bench: false, slider: false},
    track: {x0: fx(0), x1: fx(1), toX: s => fx(s.x), fromX: px => Math.round(clamp(fx.inv(px), 0, 0.99) * 100) / 100},
    decision: {"key": "Time runs right. Height shows multiples of starting savings.", "step": 2, "label": "Stake %", "ask": "You win six years in ten. Would you stake 70% each year?", "choices": ["Stake 70%", "Stake less"], "why": "A 70% loss leaves 30%. Even a 70% gain next year only brings that to 51% of where you started."},
    beats: [
      {set: {show: true}, cap: 'Each year you put part of your savings into a side business: it doubles that stake six years in ten and loses it otherwise. Each line is one saver\'s forty years.'},
      {set: {ctl: true}, cap: 'This sets the share of savings you stake each year. At five percent, everyone grows, slowly.'},
      {set: {x: 0.7}, cap: 'Stake seventy percent: each year is a good bet, yet most savers are ruined. Growth multiplies, so one bad run outweighs many good years.'},
      {set: {bench: true}, cap: 'The Kelly rule gives the fastest long-run growth: stake twice the chance of success minus one, here twenty percent.'},
      {set: {x: 'best'}, cap: 'Stake enough to grow, and no more: beyond this, bigger stakes only add ruin.'},
      {set: {slider: true}, cap: 'What if the bet went well more often? Try the slider.'},
      {set: {lever: 0.75}, cap: 'A better bet deserves a bigger stake, still well short of everything.'},
      {set: {x: 'best'}, cap: 'The same logic is why organisms hedge their bets: lineages are judged by growth over generations, not one good year.'},
      {explore: true, cap: "At a 75% win chance compare staking 50% and 70%. Who survives the worst runs?"}],
    resolve(s) { if (s.x === 'best') s.x = Math.round(fStar(s.lever) * 100) / 100; },
    probe: s => ({...tally(s.x, s.lever), g: growth(s.x, s.lever), gStar: growth(fStar(s.lever), s.lever)}),
    build(svg) {
      E.axes = K.group(svg);
      el('line', {x1: tx(0), x2: tx(Y), y1: ly(-2), y2: ly(-2), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      for (const [v, s] of [[-1, '÷10'], [0, 'start'], [1, '×10'], [2, '×100'], [3, '×1000']]) { el('line', {x1: tx(0), x2: tx(Y), y1: ly(v), y2: ly(v), stroke: '#F2EFEC'}, E.axes);
        LIB.txt(E.axes, tx(0) - 8, ly(v) + 4, s, {size: 12, anchor: 'end'}); }
      LIB.txt(E.axes, tx(Y), ly(-2) + 20, 'years →', {size: 12.5, anchor: 'end'});
      E.paths = luck.map(() => K.curve(svg, {col: COL.MID, w: 1.5}));
      E.faxis = K.axisX(svg, {x0: fx(0), x1: fx(1), y: RY, ticks: [0, 0.25, 0.5, 0.75, 1].map(v => [fx(v), Math.round(v * 100) + '%'])});
      E.ftitle = K.label(svg, (RX0 + RX1) / 2, RY - 40, 'share of savings staked each year', {size: 13, anchor: 'middle'});
      E.bench = K.marker(svg, {y: RY + 44, label: 'fastest growth'});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      luck.forEach((u, i) => { const w = path(u, s.x, s.lever), wiped = Math.min(...w) < RUIN;
        E.paths[i].setAttribute('d', K.pathD(w.map((v, t) => [tx(t), ly(clamp(Math.log10(Math.max(v, 1e-3)), -2, 3))])));
        E.paths[i].setAttribute('stroke', wiped ? COL.CORAL : COL.MID); E.paths[i].style.opacity = s.show ? (wiped ? 0.9 : 0.55) : 0; });
      K.show(E.axes, s.show); K.show([E.faxis, E.ftitle, E.knob], s.ctl); LIB.moveTo(E.knob, fx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      LIB.moveTo(E.bench, fx(fStar(s.lever)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever), lost = (Math.exp(growth(fStar(s.lever), s.lever)) - Math.exp(growth(s.x, s.lever))) * 100;
      return {counts: [t.wiped, lost.toFixed(1)], show: s.ctl, total: `typical saver ends at ×${t.median < 10 ? t.median.toFixed(2) : Math.round(t.median)}`};
    }};
};
