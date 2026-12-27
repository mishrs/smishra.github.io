'use strict';
// Hamilton's rule: help when r·B > C. Requests plotted by cost to you (across) and benefit to them (up);
// your rule helps above the line B = s·C; drag s; the best line is s = 1/r; lever: relatedness r
LIB.sims['hamiltons-rule'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 60;
  const cx = K.lin(0, 100, 110, 560), by = K.lin(0, 1000, 370, 100), RX0 = 650, RX1 = 950, RY = 300, sx = K.lin(1, 16, RX0, RX1);
  const r = rng(67), req = []; for (let i = 0; i < N; i++) req.push({c: 5 + 90 * r(), b: 40 + 940 * r()});
  const tally = (s, rel) => { let gave = 0, refused = 0; for (const q of req) { const help = q.b > s * q.c, ought = rel * q.b > q.c;
    if (help && !ought) gave++; if (!help && ought) refused++; } return {gave, refused}; };
  let E = {};
  return {
    counters: [{label: 'helped at a net loss', sub: 'r × benefit below the cost', col: COL.CORAL},
      {label: 'refused help that paid', sub: 'r × benefit above the cost', col: COL.BLUE}],
    lever: {name: 'how related you are', min: 0.0625, max: 0.5, step: 0.0625, fmt: v => ({0.0625: 'second cousin-ish, 1/16', 0.125: 'cousin, 1/8',
      0.25: 'half-sibling, 1/4', 0.5: 'sibling, 1/2'})[v] || ('r = ' + v.toFixed(3))},
    init: {x: 2, lever: 0.125, show: false, line: false, bench: false, slider: false},
    track: {x0: sx(1), x1: sx(16), toX: s => sx(s.x), fromX: px => Math.round(clamp(sx.inv(px), 1, 16) * 2) / 2},
    decision: {"key": "Right · cost to you. Higher · benefit to them.", "step": 2, "label": "Benefit per unit cost ×", "ask": "Should the same benefit motivate help more strongly for a closer relative here?", "choices": ["Yes", "No"], "why": "The model weights the recipient’s fitness benefit by relatedness. Money is only a stand-in."},
    beats: [
      {set: {show: true}, cap: 'Sixty requests from a cousin. Each dot is one: across, what helping costs you; up, what it gives them.'},
      {set: {line: true}, cap: 'Your rule: help when their benefit is at least this many times your cost. You help above the line. Outlined dots are mistakes.'},
      {set: {bench: true}, cap: 'Hamilton\'s rule: help when relatedness times benefit beats the cost. A cousin shares one gene in eight, so the line sits at eight times the cost.'},
      {set: {x: 8}, cap: 'Help when they gain eight times what you give: in evolutionary terms, every remaining request costs more than it returns.'},
      {set: {slider: true}, cap: 'What if they were more closely related to you? Try the slider.'},
      {set: {lever: 0.5}, cap: 'A sibling shares one gene in two, so far smaller benefits justify the same cost.'},
      {set: {x: 2}, cap: 'Move the line to twice the cost. Benefit and cost here are in fitness; money only stands in for them.'},
      {explore: true, cap: "Find the break-even benefit for each relative. At equality is there a net gain?"}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.axes = K.group(svg);
      el('line', {x1: cx(0), x2: cx(100), y1: by(0), y2: by(0), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      el('line', {x1: cx(0), x2: cx(0), y1: by(0), y2: by(1000), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      LIB.txt(E.axes, cx(100), by(0) + 20, 'cost to you →', {size: 12.5, anchor: 'end'}); LIB.txt(E.axes, cx(0) + 8, by(1000) + 4, '↑ benefit to them', {size: 12.5});
      E.shade = el('path', {class: 'mv', fill: '#F1F6EF'}, svg);
      E.dots = K.dots(svg, N, 6.5);
      E.best = el('line', {class: 'mv', stroke: COL.DARK, 'stroke-width': 1.5, 'stroke-dasharray': '6 5'}, svg);
      E.bestlab = K.label(svg, 0, 0, 'r × benefit = cost', {size: 12.5, fill: COL.DARK, anchor: 'end'});
      E.line = el('line', {class: 'mv', stroke: COL.PURPLE, 'stroke-width': 3.5}, svg);
      E.saxis = K.axisX(svg, {x0: sx(1), x1: sx(16), y: RY, ticks: [1, 2, 4, 8, 16].map(v => [sx(v), v + '×'])}, svg);
      E.stitle = K.label(svg, (RX0 + RX1) / 2, RY - 40, 'help when benefit ≥ this × cost', {size: 13, anchor: 'middle'});
      E.bench = K.marker(svg, {y: RY + 44, label: '1 / r'});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const end = s2 => { const c = Math.min(100, 1000 / s2); return [cx(c), by(Math.min(1000, s2 * c))]; };
      const [ex, ey] = end(s.x);
      E.line.setAttribute('x1', cx(0)); E.line.setAttribute('y1', by(0)); E.line.setAttribute('x2', ex); E.line.setAttribute('y2', ey);
      const top = by(1000), right = cx(100); E.shade.setAttribute('d', ex >= right - 0.5 ? `M${cx(0)},${by(0)} L${ex},${ey} L${right},${top} L${cx(0)},${top} Z` : `M${cx(0)},${by(0)} L${ex},${top} L${cx(0)},${top} Z`);
      const [bx2, by2] = end(1 / s.lever); E.best.setAttribute('x1', cx(0)); E.best.setAttribute('y1', by(0)); E.best.setAttribute('x2', bx2); E.best.setAttribute('y2', by2);
      LIB.moveTo(E.bestlab, bx2 - 4, by2 - 10);
      req.forEach((q, i) => { const help = q.b > s.x * q.c, ought = s.lever * q.b > q.c, wrong = s.line && help !== ought;
        LIB.moveTo(E.dots[i], cx(q.c), by(q.b)); K.paint(E.dots[i], {fill: s.line ? (help ? COL.MINT : COL.MID) : COL.MID, ring: wrong ? 2.5 : 0,
          op: s.line && !wrong ? 0.45 : 1, vis: s.show}); });
      K.show(E.axes, s.show); K.show([E.line, E.shade, E.saxis, E.stitle, E.knob], s.line); K.show([E.best, E.bestlab, E.bench], s.bench);
      LIB.moveTo(E.knob, sx(s.x), 0); K.set(E.knob, s.x + '×'); LIB.moveTo(E.bench, sx(1 / s.lever), 0);
      const t = tally(s.x, s.lever);
      return {counts: [t.gave, t.refused], show: s.bench, total: ''};
    }};
};
