'use strict';
// change detection, the plain version: Sarah and three other friends who used to cancel, twelve plans each, every plan fixed in the code.
// Two friends really changed partway; two never did. Your rule says a friend has changed once they keep k of their last
// four plans. An eager rule cries wolf; a strict one notices late. What a false alarm costs decides where the best rule sits.
LIB.sims['change-detection'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const H = [[0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0], [0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0],
    [0, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1], [1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1]];
  const AT = [null, null, 4, 7], W = 4, T = 12;
  const CW = 40, SQ = 32, RH = 56, X0 = 90, Y0 = 112, RX0 = 690, RX1 = 930, RY = 250;
  const kx = K.lin(1, W, RX0, RX1);
  const alarm = (h, k) => { for (let t = 0; t < T; t++) { let c = 0;
    for (let u = Math.max(0, t - W + 1); u <= t; u++) c += h[u]; if (c >= k) return t; } return null; };
  // a false alarm (on a friend who never changed, or before the change) costs `fa`; each plan you notice late costs 1
  const cost = (k, fa) => H.reduce((c, h, i) => { const a = alarm(h, k), at = AT[i];
    if (at == null) return c + (a != null ? fa : 0);
    if (a != null && a < at) return c + fa;
    return c + ((a == null ? T : a) - at); }, 0);
  const best = fa => K.argbest(k => cost(k, fa), K.range(1, W, 1));
  let E = {};
  return {
    counters: [{label: 'what your mistakes cost', sub: '', col: COL.PURPLE}],
    lever: {name: 'what trusting too soon costs', min: 1, max: 6, step: 1, fmt: v => v + (v === 1 ? ' late plan' : ' late plans')},
    init: {x: 2, lever: 4, one: false, all: false, line: false, reveal: false, cost: false},
    track: {x0: kx(1), x1: kx(W), toX: s => kx(s.x), fromX: px => Math.round(clamp(kx.inv(px), 1, W))},
    beats: [
      {set: {one: true}, cap: 'each square is one plan with Sarah: dark if she came'},
      {set: {all: true}, cap: 'three more friends who used to cancel, twelve plans each'},
      {set: {line: true}, cap: 'your rule: trust a friend who keeps 2 of their last 4 plans'},
      {set: {reveal: true}, cap: 'pink friends really changed at the mark; Sarah never did'},
      {set: {cost: true}, cap: 'trusting too soon costs 4, each plan trusted late 1: 8'},
      {set: {x: 4}, cap: 'demand 4 of 4: never too soon, but often late: 11'},
      {set: {x: 'best'}, cap: 'the best rule is 3 of 4: cost 4'},
      {set: {lever: 1}, cap: 'if trusting too soon cost only 1, eager rules get cheaper'},
      {set: {x: 'best'}, cap: 'then the best rule is the eager 2 of 4: cost 2'},
      {explore: true, cap: 'what trusting too soon costs decides how long to wait'}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({cost: cost(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.rows = H.map((h, i) => { const g = K.group(svg); LIB.moveTo(g, X0, Y0 + i * RH);
        const cells = h.map((v, t) => el('rect', {x: t * CW, y: 0, width: SQ, height: SQ, rx: 3}, g));
        const chg = el('line', {y1: -6, y2: SQ + 6, stroke: COL.PINK, 'stroke-width': 4}, g);
        const tick = el('line', {y1: -6, y2: SQ + 6, stroke: COL.PURPLE, 'stroke-width': 4}, g);
        return {g, cells, chg, tick}; });
      E.ruler = K.axisX(svg, {x0: kx(1), x1: kx(W), y: RY, ticks: K.range(1, W, 1).map(k => [kx(k), k + ' of 4']),
        title: 'plans kept before you decide', size: 17});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      H.forEach((h, i) => { const R = E.rows[i], a = alarm(h, s.x), at = AT[i];
        R.g.style.visibility = (i === 0 ? s.one : s.all) ? 'visible' : 'hidden';
        R.cells.forEach((c, t) => c.setAttribute('fill', h[t] ? (s.reveal ? (at != null ? COL.PINK : COL.CYAN) : COL.DARK) : COL.LIGHT));
        if (at != null) { R.chg.setAttribute('x1', at * CW - 4); R.chg.setAttribute('x2', at * CW - 4); }
        K.show(R.chg, s.reveal && at != null);
        const ax = a == null ? 0 : (a + 1) * CW - 4;
        R.tick.setAttribute('x1', ax); R.tick.setAttribute('x2', ax); K.show(R.tick, s.line && a != null); });
      K.show([E.ruler, E.knob], s.line); LIB.moveTo(E.knob, kx(s.x), 0);
      const legend = [];
      if (s.one) legend.push(s.reveal ? {mark: 'dot', col: COL.PINK, label: 'kept, changed friend'} : {mark: 'dot', col: COL.DARK, label: 'plan kept'});
      if (s.reveal) legend.push({mark: 'dot', col: COL.CYAN, label: 'kept, unchanged friend'});
      if (s.one) legend.push({mark: 'dot', col: COL.LIGHT, label: 'plan cancelled'});
      if (s.line) legend.push({mark: 'line', col: COL.PURPLE, label: 'you start trusting'});
      if (s.reveal) legend.push({mark: 'line', col: COL.PINK, label: 'the real change'});
      return {counts: [cost(s.x, s.lever)], show: s.cost, legend, slider: s.lever !== 4};
    }};
};
