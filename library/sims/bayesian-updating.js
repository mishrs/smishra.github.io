'use strict';
// Bayesian updating: estimate = what you'd heard + w × (the review − what you'd heard); drag w; the best w weighs the review
// by how reliable it is against what you knew; lever: how reliable one review is
LIB.sims['bayesian-updating'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 30, MU = 3, S0 = 0.6;                         // you'd heard these places are average (3 stars), give or take 0.6
  const sx = K.lin(1, 5, 110, 650), RX0 = 720, RX1 = 950, RY = 250, wx = K.lin(0, 1, RX0, RX1);
  const r = rng(31), rs = []; for (let i = 0; i < N; i++) rs.push({q: clamp(MU + S0 * gauss(r), 1.2, 4.8), e: gauss(r), j: r()});
  const review = (p, sr) => clamp(p.q + sr * p.e, 0.5, 5.5);
  const est = (p, w, sr) => MU + w * (review(p, sr) - MU);
  const miss = (w, sr) => rs.reduce((t, p) => t + Math.abs(est(p, w, sr) - p.q), 0) / N;
  const wStar = sr => S0 * S0 / (S0 * S0 + sr * sr);
  let E = {};
  return {
    counters: [{label: 'average miss', sub: 'stars, your updated beliefs', col: COL.PINK},
      {label: 'miss at model weight', sub: 'stars, on these 30 restaurants', col: COL.BLUE}],
    lever: {name: 'how far one review strays from the truth', min: 0.2, max: 2, step: 0.1, fmt: v => '±' + v.toFixed(1) + ' stars'},
    init: {x: 1, lever: 0.8, show: false, rev: false, est: false, ctl: false, bench: false, slider: false},
    track: {x0: wx(0), x1: wx(1), toX: s => wx(s.x), fromX: px => Math.round(clamp(wx.inv(px), 0, 1) * 20) / 20},
    decision: {"key": "Ratings rise from one to five stars. The prior sits at three.", "step": 3, "label": "Weight on review %", "ask": "Would a more reliable reviewer move your estimate further?", "choices": ["Further", "Less far"], "why": "A more precise review carries more information relative to the same prior."},
    beats: [
      {set: {show: true}, cap: 'Thirty restaurants you\'d heard were average. Rings mark how good each really is.'},
      {set: {rev: true}, cap: 'Then one friend reviews each. Ticks mark the reviews: right on average, but each strays.'},
      {set: {est: true}, cap: 'Dots are your updated beliefs. Right now you believe each review completely.'},
      {set: {ctl: true}, cap: 'This sets how far one review moves you from what you\'d heard.'},
      {set: {x: 0}, cap: "The marker weights a review by its precision relative to your prior. It is a model benchmark. Ratings are bounded and these 30 restaurants can favour another weight."},
      {set: {bench: true}, cap: 'Bayesian updating weighs the review against what you knew, each by how reliable it is.'},
      {set: {x: 'best'}, cap: 'Move part of the way. One review is evidence, not a verdict.'},
      {set: {slider: true}, cap: 'What if one review were more reliable? Try the slider.'},
      {set: {lever: 0.3}, cap: 'A reliable reviewer deserves more weight: the best move gets bigger.'},
      {explore: true, cap: "Set scatter to two stars. Compare 10% and 15%. Would the winner repeat with new restaurants?"}],
    resolve(s) { if (s.x === 'best') s.x = Math.round(wStar(s.lever) * 20) / 20; },
    probe: s => ({miss: miss(s.x, s.lever), best: miss(wStar(s.lever), s.lever), wStar: wStar(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: sx(1), x1: sx(5), y: 300, ticks: [1, 2, 3, 4, 5].map(v => [sx(v), v + '★'])});
      E.prior = K.vline(svg, {y0: 104, y1: 300, label: 'what you\'d heard', labelY: 96, dash: true});
      E.rows = rs.map(() => { const g = K.group(svg);
        return {g, ln: el('line', {stroke: COL.LIGHT, 'stroke-width': 1.5}, g), tick: el('line', {y1: -7, y2: 7, stroke: COL.CORAL, 'stroke-width': 2.5}, g),
          ring: el('circle', {r: 6.5, fill: 'none', stroke: COL.DARK, 'stroke-width': 1.5}, g), dot: el('circle', {r: 5, fill: COL.PURPLE}, g)}; });
      E.waxis = K.axisX(svg, {x0: wx(0), x1: wx(1), y: RY, ticks: [[wx(0), 'not at all'], [wx(1), 'all the way']], title: 'how far one review moves you'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'model', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      rs.forEach((p, i) => { const R = E.rows[i], y = 118 + p.j * 165, v = sx(p.q), t = sx(review(p, s.lever)), e = sx(est(p, s.x, s.lever));
        LIB.moveTo(R.g, 0, y); R.ring.setAttribute('cx', v); R.tick.setAttribute('x1', t); R.tick.setAttribute('x2', t);
        R.dot.setAttribute('cx', e); R.ln.setAttribute('x1', e); R.ln.setAttribute('x2', v);
        K.show(R.g, s.show); K.show(R.tick, s.rev); K.show([R.dot, R.ln], s.est); });
      K.show(E.axis, s.show); LIB.moveTo(E.prior, sx(MU), 0); K.show(E.prior, s.show);
      K.show([E.waxis, E.knob], s.ctl); LIB.moveTo(E.knob, wx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      LIB.moveTo(E.bench, wx(wStar(s.lever)), 0); K.show(E.bench, s.bench);
      return {counts: [miss(s.x, s.lever).toFixed(2), miss(wStar(s.lever), s.lever).toFixed(2)], show: s.est, total: ''};
    }};
};
