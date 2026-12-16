'use strict';
// base rates, the plain version: forty card payments on one line from "looks normal" to "looks odd", a few of them
// fraud, and an alert line. Every step changes one thing and the caption names it; the legend names every mark on screen.
// The payments sit at fixed places, so the numbers the captions say are the numbers the counter shows.
LIB.sims['base-rates'] = () => {
  const {COL} = LIB, K = LIB.kit;
  // how odd each payment looks (0 normal, 10 odd), and the order in which payments turn to fraud as fraud gets commoner
  const FRAUD = [8.5, 5.2];                                                  // the two frauds of the rare world
  const OWN_RIGHT = [9.0, 8.0, 7.6, 7.2, 6.8, 6.3];                          // right of the first line (6.0)
  const OWN_MID = [5.95, 5.85, 5.75, 5.6, 5.45, 5.3, 5.1];                   // between 5.0 and 6.0
  const OWN_LEFT = [4.6, 0.3, 0.6, 0.9, 1.2, 1.5, 1.7, 1.9, 2.1, 2.3, 2.5, 2.7, 2.9, 3.1, 3.3, 3.5, 3.7, 3.9, 4.1, 4.3, 4.45, 4.75, 4.85, 3.0, 2.0];
  // rank: who is fraud when the lever says n frauds: the two frauds, then the odder own payments, then the rest
  const xs = [...FRAUD, ...OWN_RIGHT, OWN_MID[0], OWN_MID[1], OWN_MID[2], OWN_LEFT[0], ...OWN_MID.slice(3), ...OWN_LEFT.slice(1)];
  const N = xs.length;                                                       // 40
  const r = LIB.rng(7), ys = xs.map(() => 100 + r() * 200);
  const xp = K.lin(0, 10, 90, 930), AX = 330;
  const isFraud = (i, s) => s.fraud && i < s.lever;
  const tally = s => { let alerts = 0, real = 0, missed = 0;
    for (let i = 0; i < N; i++) { const a = xs[i] > s.x; if (a) alerts++; if (a && i < s.lever) real++; if (!a && i < s.lever) missed++; }
    return {alerts, real, missed}; };
  let E = {};
  return {
    counters: [{label: 'alerts that are really fraud', sub: '', col: COL.PINK}],
    lever: {name: 'how many of the 40 payments are fraud', min: 1, max: 20, step: 1, fmt: v => v + ' of 40'},
    init: {x: 6, lever: 2, show: false, fraud: false, line: false, ring: false, count: false, miss: false, slider: false},
    track: {x0: xp(0), x1: xp(10), toX: s => xp(s.x), fromX: px => xp.inv(px)},
    beats: [
      {set: {show: true}, cap: 'Imagine your bank checks 40 of your card payments. Each dot is one payment. The further right, the odder it looks.'},
      {set: {fraud: true}, cap: 'Two of the 40 are fraud, in pink. Fraud tends to look odder, but not always.'},
      {set: {line: true}, cap: 'The purple line is the bank\'s alert. A payment to its right freezes your card.'},
      {set: {ring: true}, cap: 'Seven payments are to the right of the line, so seven alerts go off. Each now has a dark ring.'},
      {set: {count: true}, cap: 'Count the pink ones inside the rings: only 1 of the 7 alerts is really fraud. The other 6 are your own payments.'},
      {set: {miss: true}, cap: 'The other fraud is left of the line, so no alert goes off. The dashed ring marks the fraud the bank missed.'},
      {set: {x: 5}, cap: 'Move the line left. Now both frauds set off an alert, but so do more of your own payments: 2 of 15 alerts are fraud.'},
      {set: {lever: 12}, cap: 'Now imagine fraud were common: 12 of the 40 payments. Same line: now 11 of the 15 alerts are fraud, and one fraud is missed.'},
      {explore: true, cap: 'An alert means more when fraud is common. Drag the line, or change how many payments are fraud.'}],
    probe: s => tally(s),                                                    // for tests: the counts behind a state
    build(svg) {
      E.axis = K.axisX(svg, {x0: xp(0), x1: xp(10), y: AX, ticks: [[xp(0), ''], [xp(10), '']]});
      LIB.txt(E.axis, xp(0), AX + 22, '← looks normal', {size: 17}); LIB.txt(E.axis, xp(10), AX + 22, 'looks odd →', {size: 17, anchor: 'end'});
      E.dots = K.dots(svg, N, 12);
      E.line = K.handle(svg, {y0: 76, y1: AX + 4, label: 'alert', knobY: AX + 4}); K.set(E.line, 'alert'); E.line.lab.setAttribute('font-size', '17');
    },
    render(s) {
      const t = tally(s);
      xs.forEach((x, i) => { const f = isFraud(i, s), alert = s.ring && s.line && x > s.x, missed = s.miss && f && x <= s.x;
        LIB.moveTo(E.dots[i], xp(x), ys[i]);
        K.paint(E.dots[i], {fill: f ? COL.PINK : '#BDB6AF', ring: alert ? 3 : 0, vis: s.show});
        const c = E.dots[i].firstChild; c.setAttribute('stroke-dasharray', missed ? '4 3' : 'none'); if (missed) c.setAttribute('stroke-width', 3); });
      K.show(E.axis, s.show); LIB.moveTo(E.line, xp(s.x), 0); K.show(E.line, s.line);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: '#BDB6AF', label: s.fraud ? 'your own payment' : 'one payment'});
      if (s.fraud) legend.push({mark: 'dot', col: COL.PINK, label: 'fraud'});
      if (s.line) legend.push({mark: 'line', col: COL.PURPLE, label: 'alert line: right of it, your card freezes'});
      if (s.ring && s.line) legend.push({mark: 'ring', col: COL.DARK, label: 'set off an alert'});
      if (s.miss && t.missed) legend.push({mark: 'dashring', col: COL.DARK, label: 'fraud the alert missed'});
      return {counts: [`${t.real} of ${t.alerts}`], show: s.count, legend};
    }};
};
