'use strict';
// winner's curse: a jar of coins worth $100; four other bidders each bid their own noisy estimate less 20%; you bid your estimate less a shade.
// Forty auctions; drag your shade; the best shade maximises your total profit; lever: how noisy everyone's estimates are
LIB.sims['winners-curse'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 40, OTHERS = 4, V = 100, THEIRS = 0.2;
  const bx = K.lin(40, 160, 100, 640), RX0 = 720, RX1 = 950, RY = 340, sx = K.lin(0, 0.5, RX0, RX1);
  const r = rng(1), au = []; for (let i = 0; i < N; i++) { const o = []; for (let k = 0; k < OTHERS; k++) o.push(gauss(r)); au.push({you: gauss(r), o}); }
  const run = (a, sh, sd) => { const yb = (V + sd * a.you) * (1 - sh), top = Math.max(...a.o.map(z => (V + sd * z) * (1 - THEIRS))); return {yb, top, win: yb > top}; };
  const tally = (sh, sd) => { let loss = 0, missed = 0, profit = 0, wins = 0; for (const a of au) { const x = run(a, sh, sd);
    if (x.win) { wins++; profit += V - x.yb; if (x.yb > V) loss++; } else if (x.top < V) missed++; } return {loss, missed, profit, wins}; };
  // the best shade maximises expected profit, estimated on 4,000 auctions apart from the forty shown
  const big = (() => { const r2 = rng(7), out = []; for (let i = 0; i < 4000; i++) { const o = []; for (let k = 0; k < OTHERS; k++) o.push(gauss(r2)); out.push({you: gauss(r2), o}); } return out; })();
  const expProfit = (sh, sd) => { let p = 0; for (const a of big) { const x = run(a, sh, sd); if (x.win) p += V - x.yb; } return p / big.length; };
  const best = sd => K.argbest(sh => -expProfit(sh, sd), K.range(0, 0.5, 0.01));
  let E = {};
  return {
    counters: [{label: 'auctions won at a loss', sub: 'you paid more than the jar holds', col: COL.CORAL},
      {label: 'profitable jars you lost', sub: 'the top rival bid was under $100', col: COL.BLUE}],
    lever: {name: 'how far estimates stray', min: 5, max: 40, step: 1, fmt: v => '±$' + v},
    init: {x: 0, lever: 20, show: false, ctl: false, bench: false, slider: false},
    track: {x0: sx(0), x1: sx(0.5), toX: s => sx(s.x), fromX: px => Math.round(clamp(sx.inv(px), 0, 0.5) * 100) / 100},
    decision: {"key": "Jar values run from $40 to $160. Compare bids with the contents.", "step": 2, "label": "Bid reduction %", "ask": "You win the jar. What does that tell you about your estimate relative to the others?", "choices": ["Likely high", "Likely low"], "why": "Winning selects the most optimistic bid. Even accurate estimates on average can be high among wins."},
    beats: [
      {set: {show: true}, cap: 'A jar of coins at a fundraiser holds $100. Forty times, you and four others bid on it, each going by a guess; the others bid 20% under theirs. Each row is one auction; the ring is your bid.'},
      {set: {ctl: true}, cap: 'This sets how far below your estimate you bid. Bid your honest estimate and you win only when you guessed highest, usually too high.'},
      {set: {bench: true}, cap: 'Winning is bad news: it tells you your estimate was the most optimistic. That is the winner\'s curse, and the best shade allows for it.'},
      {set: {x: 'best'}, cap: 'Shade by this much and wins turn profitable, though you win less often.'},
      {set: {x: 0.4}, cap: 'Shade too much and you almost never win, even when the jar was going cheap.'},
      {set: {slider: true}, cap: 'What if everyone\'s estimates strayed further? Try the slider.'},
      {set: {lever: 30}, cap: 'The noisier the estimates, the more the highest one overshoots, and the bigger the shade you need.'},
      {set: {x: 'best'}, cap: 'Move to the new best shade.'},
      {explore: true, cap: "Cut the bid until profit turns positive. How many wins did you give up?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: bx(40), x1: bx(160), y: 392, ticks: [40, 70, 100, 130, 160].map(v => [bx(v), '$' + v]), title: ''});
      E.val = K.vline(svg, {y0: 104, y1: 392, label: 'what the jar holds', labelY: 98});
      E.rows = au.map(() => { const g = K.group(svg); const os = []; for (let k = 0; k < OTHERS; k++) os.push(el('circle', {r: 2.5, fill: COL.LIGHT}, g));
        const y = el('circle', {r: 4.5, fill: 'none', stroke: COL.PURPLE, 'stroke-width': 2}, g); return {g, os, y}; });
      E.saxis = K.axisX(svg, {x0: sx(0), x1: sx(0.5), y: RY, ticks: [[sx(0), 'bid your estimate'], [sx(0.5), '50% below']], title: 'your shade'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'most profit', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      au.forEach((a, i) => { const R = E.rows[i], x = run(a, s.x, s.lever), y = 108 + i * 7; LIB.moveTo(R.g, 0, y);
        a.o.forEach((z, k) => { R.os[k].setAttribute('cx', bx(clamp((V + s.lever * z) * (1 - THEIRS), 40, 160))); });
        R.y.setAttribute('cx', bx(clamp(x.yb, 40, 160))); R.y.setAttribute('fill', x.win ? (x.yb > V ? COL.CORAL : COL.MINT) : 'none'); K.show(R.g, s.show); });
      K.show(E.axis, s.show); LIB.moveTo(E.val, bx(V), 0); K.show(E.val, s.show);
      K.show([E.saxis, E.knob], s.ctl); LIB.moveTo(E.knob, sx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      LIB.moveTo(E.bench, sx(best(s.lever)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.loss, t.missed], show: s.ctl, total: `won ${t.wins}, profit ${t.profit<0?"−":""}$${Math.abs(Math.round(t.profit))}`};
    }};
};
