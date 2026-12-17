'use strict';
// wisdom of crowds (Galton 1907; Surowiecki 2004; social influence undermines it, Lorenz, Rauhut, Schweitzer & Helbing 2011),
// the plain version: ten fall fairs, one pumpkin each. Your guess misses by e₀ and each of three friends' own guesses by eᵢ, all
// fixed by a seeded draw (friends' spread σ, the lever). If you tell them your guess first, each friend's guess becomes
// (1 − a)·own + a·yours, a the drag. The average of four guesses misses by the mean of the four misses. One counter: the average
// miss, in pounds, of whatever you go with.
LIB.sims['wisdom-of-crowds'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const F = 10, YOU = 12;
  const ex = K.lin(-40, 40, 100, 620), RX0 = 690, RX1 = 930, RY = 250, ax = K.lin(0, 1, RX0, RX1);
  const r = rng(17), fairs = []; for (let f = 0; f < F; f++) fairs.push({you: YOU * gauss(r), fr: [gauss(r), gauss(r), gauss(r)]});
  const friend = (fa, i, s) => (1 - s.x) * s.lever * fa.fr[i] + s.x * fa.you;
  const avgOf = (fa, s) => (fa.you + friend(fa, 0, s) + friend(fa, 1, s) + friend(fa, 2, s)) / 4;
  const miss = s => fairs.reduce((a, fa) => a + Math.abs(s.avg ? avgOf(fa, s) : fa.you), 0) / F;
  let E = {};
  return {
    counters: [{label: 'average miss, in pounds', sub: '', col: COL.CORAL}],
    lever: {name: 'how good your friends are at guessing', min: 6, max: 24, step: 1, fmt: v => '±' + v + ' lb'},
    init: {x: 0, lever: 12, show: false, count: false, friends: false, avg: false},
    track: {x0: ax(0), x1: ax(1), toX: s => ax(s.x), fromX: px => Math.round(clamp(ax.inv(px), 0, 1) * 10) / 10},
    beats: [
      {set: {show: true}, cap: 'each row is one fair; the dot is your guess at the pumpkin'},
      {set: {count: true}, cap: 'on your own, you miss by 10 pounds on average'},
      {set: {friends: true}, cap: 'three friends guess too, each on their own'},
      {set: {avg: true}, cap: 'average the four guesses: the miss falls to 5'},
      {set: {lever: 20}, cap: 'even if your friends guess worse than you, the four miss by only 7'},
      {set: {x: 0.6}, cap: 'tell them your guess first and theirs drift toward it: 8'},
      {set: {x: 1}, cap: 'if they just echo you, the average is your guess: 10'},
      {explore: true, cap: 'four guesses beat one only if each is made alone'}],
    probe: s => ({miss: miss(s)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: ex(-40), x1: ex(40), y: 392, ticks: [[ex(-32), '← too light'], [ex(0), 'true weight'], [ex(32), 'too heavy →']], size: 17});
      E.mid = K.vline(svg, {y0: 104, y1: 392, label: '', labelY: 98});
      E.rows = fairs.map(() => ({you: K.dots(svg, 1, 8)[0], fr: K.dots(svg, 3, 6), avg: el('rect', {width: 4, height: 18, fill: COL.CORAL}, svg)}));
      E.aaxis = K.axisX(svg, {x0: ax(0), x1: ax(1), y: RY, ticks: [[ax(0), 'on their own'], [ax(1), 'echo you']], title: 'how much your guess sways theirs', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      fairs.forEach((fa, f) => { const y = 122 + f * 26, R = E.rows[f];
        LIB.moveTo(R.you, ex(clamp(fa.you, -39, 39)), y); K.paint(R.you, {fill: COL.PURPLE, vis: s.show});
        R.fr.forEach((d, i) => { LIB.moveTo(d, ex(clamp(friend(fa, i, s), -39, 39)), y); K.paint(d, {fill: '#BDB6AF', vis: s.friends}); });
        R.avg.setAttribute('x', ex(clamp(avgOf(fa, s), -39, 39)) - 2); R.avg.setAttribute('y', y - 9); K.show(R.avg, s.avg); });
      LIB.moveTo(E.mid, ex(0), 0); K.show([E.axis, E.mid], s.show);
      K.show([E.aaxis, E.knob], s.x > 0 || s.lever !== 12); LIB.moveTo(E.knob, ax(s.x), 0);
      const legend = [];
      if (s.show) legend.push({mark: 'dot', col: COL.PURPLE, label: 'your guess'});
      if (s.friends) legend.push({mark: 'dot', col: '#BDB6AF', label: 'a friend\'s guess'});
      if (s.avg) legend.push({mark: 'line', col: COL.CORAL, label: 'average of the four'});
      return {counts: [Math.round(miss(s))], show: s.count, legend, slider: s.lever !== 12};
    }};
};
