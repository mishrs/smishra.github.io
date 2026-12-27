'use strict';
// regression to the mean: first round against next round; drag what counts as a bad first round; lever: how much a round is luck
LIB.sims['regression-to-the-mean'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 80;
  const px = K.lin(-3.2, 3.2, 300, 720), py = K.lin(-3.2, 3.2, 400, 90);
  const r = rng(13), pl = [];
  for (let i = 0; i < N; i++) pl.push({s: gauss(r), a: gauss(r), b: gauss(r)});
  // a round = skill + luck, scaled so every round has the same spread; luck share L
  const rounds = (p, L) => { const ws = Math.sqrt(1 - L), wl = Math.sqrt(L); return [ws * p.s + wl * p.a, ws * p.s + wl * p.b]; };
  const mean = a => a.length ? a.reduce((u, v) => u + v, 0) / a.length : 0;
  const group = s => pl.map(p => rounds(p, s.lever)).filter(([f]) => f < s.x);
  const pts = v => (v * 10 + 50).toFixed(0);               // scores shown as points around an average of 50
  let E = {};
  return {
    counters: [{label: 'bad first rounds', sub: 'below your line', col: COL.PINK},
      {label: 'did better next time', sub: 'with no pep talk at all', col: COL.MINT}],
    lever: {name: 'how much a round is luck', min: 0.1, max: 0.9, step: 0.05, fmt: v => Math.round(v * 100) + '% luck'},
    init: {x: -1, lever: 0.5, show: false, diag: false, ctl: false, means: false, bench: false, slider: false},
    track: {x0: px(-3), x1: px(1.5), toX: s => px(s.x), fromX: px2 => clamp(px.inv(px2), -3, 1.5)},
    decision: {"key": "Right · first-round score. Higher · next-round score.", "step": 3, "label": "First-round cutoff", "ask": "A player rebounds after a terrible round. Did your pep talk cause it?", "choices": ["Yes", "Cannot tell"], "why": "Selecting unusually poor scores also selects bad luck. Some rebound is expected with no intervention."},
    beats: [
      {set: {show: true}, cap: 'Eighty friends play two rounds of mini golf. Each dot is one friend: first round across, next round up.'},
      {set: {diag: true}, cap: 'On this diagonal, the next round matches the first. Few friends sit on it.'},
      {set: {ctl: true}, cap: 'Call a first round bad if it lands left of this line.'},
      {set: {means: true}, cap: 'Their average next round (the bar) sits well above their average first round: they bounced back, with no pep talk.'},
      {set: {bench: true}, cap: 'This line is what to expect next round for any first score: halfway back to the average, because half of a round is luck. That pull is regression to the mean.'},
      {set: {x: -2}, cap: 'Pick only the very worst rounds: they bounce back even further. The worse the round, the more of it was bad luck.'},
      {set: {slider: true}, cap: 'What if a round were less about luck? Try the slider.'},
      {set: {lever: 0.15}, cap: 'Make rounds mostly skill: a bad round now predicts a bad next round, and the bounce shrinks.'},
      {explore: true, cap: "Make skill more important. Does an unusually bad first round still predict a bounce?"}],
    build(svg) {
      E.axes = K.group(svg);
      el('line', {x1: px(-3.2), x2: px(3.2), y1: py(-3.2), y2: py(-3.2), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      el('line', {x1: px(-3.2), x2: px(-3.2), y1: py(-3.2), y2: py(3.2), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      LIB.txt(E.axes, px(3.2), py(-3.2) - 8, 'first round →', {size: 12.5, anchor: 'end'});
      LIB.txt(E.axes, px(-3.2) - 6, py(3.2) - 12, '↑ next round', {size: 12.5});
      E.diag = el('line', {class: 'mv', x1: px(-3.2), y1: py(-3.2), x2: px(3.2), y2: py(3.2), stroke: COL.LIGHT, 'stroke-width': 2, 'stroke-dasharray': '6 5'}, svg);
      E.reg = el('line', {class: 'mv', stroke: COL.DARK, 'stroke-width': 2}, svg);
      E.reglab = K.label(svg, px(3.2) + 8, 0, 'expected', {size: 12.5, fill: COL.DARK});
      E.shade = el('rect', {class: 'mv', x: px(-3.2), y: py(3.2), width: 0, height: py(-3.2) - py(3.2), fill: '#F7F1F4'}, svg);
      E.dots = K.dots(svg, N, 5.5);
      E.mFirst = el('line', {class: 'mv', stroke: COL.PINK, 'stroke-width': 4}, svg);
      E.mNext = el('line', {class: 'mv', stroke: COL.MINT, 'stroke-width': 4}, svg);
      E.mtxt = K.label(svg, 740, 330, '', {size: 13});
      E.mtxt2 = K.label(svg, 740, 352, '', {size: 13});
      E.line = K.handle(svg, {y0: py(3.2), y1: py(-3.2), label: '← bad', anchor: 'end', knobY: py(-3.2) + 8});
    },
    render(s) {
      const L = s.lever, g = group(s);
      pl.forEach((p, i) => { const [f, n] = rounds(p, L), sel = s.ctl && f < s.x;
        LIB.moveTo(E.dots[i], px(clamp(f, -3.1, 3.1)), py(clamp(n, -3.1, 3.1)));
        K.paint(E.dots[i], {fill: sel ? (n > f ? COL.MINT : COL.PINK) : COL.MID, op: s.ctl && !sel ? 0.35 : 1, vis: s.show}); });
      K.show(E.axes, s.show); K.show(E.diag, s.diag);
      const k = 1 - L;                                     // the expected next round shrinks toward the average by the luck share
      E.reg.setAttribute('x1', px(-3.2)); E.reg.setAttribute('x2', px(3.2)); E.reg.setAttribute('y1', py(-3.2 * k)); E.reg.setAttribute('y2', py(3.2 * k));
      LIB.moveTo(E.reglab, 0, py(3.2 * k) + 4); K.show([E.reg, E.reglab], s.bench);
      LIB.moveTo(E.line, px(s.x), 0); K.show(E.line, s.ctl);
      E.shade.setAttribute('width', Math.max(0, px(s.x) - px(-3.2))); K.show(E.shade, s.ctl);
      const mf = mean(g.map(v => v[0])), mn = mean(g.map(v => v[1]));
      for (const [ln, v] of [[E.mFirst, mf], [E.mNext, mn]]) { ln.setAttribute('x1', px(-3.2) - 14); ln.setAttribute('x2', px(-3.2) - 2);
        ln.setAttribute('y1', ln === E.mFirst ? py(mf) : py(mn)); ln.setAttribute('y2', ln === E.mFirst ? py(mf) : py(mn)); }
      E.mFirst.setAttribute('x1', px(mf)); E.mFirst.setAttribute('x2', px(mf)); E.mFirst.setAttribute('y1', py(-3.2) - 2); E.mFirst.setAttribute('y2', py(-3.2) - 16);
      K.set(E.mtxt, `bad group, first round: ${pts(mf)}`); K.set(E.mtxt2, `same group, next round: ${pts(mn)}`);
      K.show([E.mFirst, E.mNext, E.mtxt, E.mtxt2], s.means && g.length > 0);
      return {counts: [g.length, g.filter(([f, n]) => n > f).length], show: s.ctl, total: 'average round: 50'};
    }};
};
