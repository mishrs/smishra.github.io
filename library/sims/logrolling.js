'use strict';
// logrolling (Pareto frontier): four hours of dishes and four of vacuuming a week. You mind dishes 3 points an hour and vacuuming 1;
// your roommate minds dishes 1 and vacuuming w (lever). A deal t ∈ [−1, 1] gives you (1 − t)/2 of the dishes and (1 + t)/2 of the
// vacuuming: t = 0 splits everything evenly, t = 1 trades fully. The frontier is every deal in which you do no dishes or they do no
// vacuuming (for w ≥ 1/3). Drag t
LIB.sims['logrolling'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const H = 4, YD = 3, YV = 1, TD = 1;
  const ux = K.lin(0, 16, 120, 560), uy = K.lin(0, 16, 390, 110), RX0 = 720, RX1 = 950, RY = 340, tx = K.lin(-1, 1, RX0, RX1);
  const misery = (d, v, w) => ({you: H * (YD * d + YV * v), them: H * (TD * (1 - d) + w * (1 - v))});
  const deal = (t, w) => misery((1 - t) / 2, (1 + t) / 2, w);
  // the frontier: you do no dishes and some vacuuming, or all vacuuming and some dishes (traced in both directions)
  const frontier = w => { const pts = []; for (let v = 0; v <= 1.0001; v += 0.05) pts.push(misery(0, v, w)); for (let d = 0; d <= 1.0001; d += 0.05) pts.push(misery(d, 1, w)); return pts; };
  const even = w => deal(0, w);
  const tally = (t, w) => { const m = deal(t, w), e = even(w), full = deal(1, w);
    return {table: Math.max(0, (m.you + m.them) - (full.you + full.them)), away: Math.max(0, m.you - e.you), you: m.you, them: m.them}; };
  let E = {};
  return {
    counters: [{label: 'misery you could both shed', sub: 'points a week, against the full trade', col: COL.CORAL},
      {label: 'misery you took on', sub: 'points a week, against splitting evenly', col: COL.BLUE}],
    lever: {name: 'how much your roommate minds vacuuming', min: 1, max: 5, step: 0.5, fmt: v => v + ' points an hour'},
    init: {x: 0, lever: 3, show: false, ctl: false, front: false, slider: false},
    track: {x0: tx(-1), x1: tx(1), toX: s => tx(s.x), fromX: px => Math.round(clamp(tx.inv(px), -1, 1) * 20) / 20},
    decision: {"key": "Right means more misery for you. Higher means more for them.", "step": 2, "label": "Your vacuuming share %", "ask": "Can both of you dislike the new split less without reducing the hours worked?", "choices": ["Yes", "No"], "why": "You dislike dishes more. Your roommate dislikes vacuuming more. Exchange the hours you each dread."},
    beats: [
      {set: {show: true}, cap: 'Four hours of dishes and four of vacuuming a week. You hate dishes; your roommate hates vacuuming. The dot is how miserable each of you is.'},
      {set: {ctl: true}, cap: 'Splitting every chore down the middle feels fair. It leaves each of you doing two hours of the chore you hate.'},
      {set: {x: 0.5}, cap: 'Trade, or logroll: you take more vacuuming, they take more dishes, and both of you are better off.'},
      {set: {x: 1}, cap: 'You do all the vacuuming, they do all the dishes. Neither can gain now without the other losing.'},
      {set: {front: true}, cap: 'The line is every such deal, the frontier. Any point on it beats the even split for someone; which one is fair, the frontier doesn\'t say.'},
      {set: {x: -0.6}, cap: 'Trade the other way, taking on dishes to look generous, and you give away what matters most to you for little.'},
      {set: {slider: true}, cap: 'What if your roommate minded vacuuming less? Try the slider.'},
      {set: {lever: 1}, cap: "Now your roommate minds either chore equally. You still do more dishes than you want. Your cost is 10.4 instead of 8, while theirs stays at 4."},
      {explore: true, cap: "Set their vacuuming cost to one. Compare doing all the vacuuming with an even split. Who gains?"}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.ax = K.axisX(svg, {x0: ux(0), x1: ux(16), y: uy(0), ticks: [0, 8, 16].map(v => [ux(v), String(v)]), title: 'your misery, points a week'});
      E.ay = K.axisY(svg, {x: ux(0), y0: uy(0), y1: uy(16), ticks: [0, 8, 16].map(v => [uy(v), String(v)]), title: 'theirs'});
      E.front = K.curve(svg, {col: COL.MINT, w: 4});
      E.even = K.group(svg); el('circle', {r: 6, fill: 'none', stroke: COL.MID, 'stroke-width': 2}, E.even); LIB.txt(E.even, 10, -8, 'even split', {size: 12.5, fill: COL.MID});
      E.dot = K.group(svg); el('circle', {r: 9, fill: COL.PURPLE}, E.dot);
      E.taxis = K.axisX(svg, {x0: tx(-1), x1: tx(1), y: RY, ticks: [[tx(-1), 'you do dishes'], [tx(0), 'even'], [tx(1), 'you vacuum']], title: ''});
      E.knob = K.knob(svg, {y: RY, label: ''});
      E.deal = K.label(svg, RX0, RY + 62, '', {size: 13.5, fill: COL.PURPLE});
    },
    render(s) {
      const w = s.lever, m = deal(s.x, w), e = even(w);
      E.front.setAttribute('d', K.pathD(frontier(w).map(p => [ux(p.you), uy(p.them)]))); K.show(E.front, s.front);
      LIB.moveTo(E.even, ux(e.you), uy(e.them)); K.show(E.even, s.ctl);
      LIB.moveTo(E.dot, ux(m.you), uy(m.them)); K.show(E.dot, s.show);
      K.show([E.ax, E.ay], s.show);
      K.show([E.taxis, E.knob, E.deal], s.ctl); LIB.moveTo(E.knob, tx(s.x), 0);
      K.set(E.deal, `you: ${((1 - s.x) * 2).toFixed(1)} h dishes, ${((1 + s.x) * 2).toFixed(1)} h vacuuming`);
      const t = tally(s.x, w);
      return {counts: [t.table.toFixed(1), t.away.toFixed(1)], show: s.ctl, total: `Your cost ${m.you.toFixed(1)} (even ${e.you}) · theirs ${m.them.toFixed(1)} (even ${e.them})`};
    }};
};
