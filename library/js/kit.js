// kit: small drawing parts the simulations share (axes, the draggable handle, best-rule markers, curves, dot crowds).
// Everything here only draws; each simulation keeps its own model and its own steps.
'use strict';
LIB.kit = (() => {
  const {COL, el, txt, moveTo} = LIB;
  const K = {};
  K.show = (nodes, on) => { for (const n of [].concat(nodes)) if (n) n.style.opacity = on ? 1 : 0; };
  K.vis = (nodes, on) => { for (const n of [].concat(nodes)) if (n) n.style.visibility = on ? 'visible' : 'hidden'; };
  K.group = (svg, cls = 'mv') => el('g', {class: cls}, svg);
  // a horizontal axis with tick labels and an optional title under it
  K.axisX = (svg, {x0, x1, y, ticks = [], title, size = 12.5}) => {
    const g = K.group(svg);
    el('line', {x1: x0, x2: x1, y1: y, y2: y, stroke: COL.LIGHT, 'stroke-width': 2}, g);
    for (const [x, s] of ticks) { el('line', {x1: x, x2: x, y1: y - 4, y2: y + 4, stroke: COL.LIGHT}, g);
      txt(g, x, y + 12 + 0.95 * size, s, {size, anchor: 'middle'}); }   // the label's box starts just below a knob on the line (radius 11) (18 Dec 2026)
    if (title) txt(g, (x0 + x1) / 2, Math.min(y + 27 + 1.3 * size, 437.5), title, {size: 13, anchor: 'middle'});   // clear of the labels where there is room; never past the drawing's bottom edge (442)
    return g;
  };
  K.axisY = (svg, {x, y0, y1, ticks = [], title}) => {
    const g = K.group(svg);
    el('line', {x1: x, x2: x, y1: y0, y2: y1, stroke: COL.LIGHT, 'stroke-width': 2}, g);
    for (const [y, s] of ticks) { el('line', {x1: x - 4, x2: x + 4, y1: y, y2: y, stroke: COL.LIGHT}, g);
      txt(g, x - 10, y + 4, s, {size: 12.5, anchor: 'end'}); }
    if (title) { const t = txt(g, x - 46, (y0 + y1) / 2, title, {size: 13, anchor: 'middle'});
      t.setAttribute('transform', `rotate(-90 ${x - 46} ${(y0 + y1) / 2})`); }
    return g;
  };
  // the purple line the reader drags: a vertical line from y0 to y1 with a knob at the bottom and a label
  K.handle = (svg, {y0, y1, label = '', col = COL.PURPLE, knobY = y1 + 8, labelY = y0 + 14, anchor = 'start', dx = 10}) => {
    const g = el('g', {class: 'mv handle'}, svg);
    el('line', {x1: 0, x2: 0, y1: y0, y2: y1, stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round'}, g);
    el('rect', {x: -16, y: y0 - 6, width: 32, height: knobY - y0 + 20, fill: 'transparent'}, g);
    el('circle', {cx: 0, cy: knobY, r: 11, fill: col}, g);
    g.lab = txt(g, anchor === 'end' ? -dx : dx, labelY, label, {size: 13, fill: col, anchor});
    return g;
  };
  // a knob only (for a value on an axis)
  K.knob = (svg, {y, col = COL.PURPLE, label = '', labelY = y - 18}) => {
    const g = el('g', {class: 'mv handle'}, svg);
    el('rect', {x: -18, y: y - 20, width: 36, height: 40, fill: 'transparent'}, g);
    el('circle', {cx: 0, cy: y, r: 11, fill: col}, g);
    g.lab = txt(g, 0, labelY, label, {size: 14, anchor: 'middle', fill: col});
    return g;
  };
  // the best-rule marker: a dark triangle under an axis with a short label
  K.marker = (svg, {y, label = 'best', col = COL.DARK, up = true}) => {
    const g = K.group(svg);
    el('path', {d: up ? `M0,${y} l-6,10 h12 z` : `M0,${y} l-6,-10 h12 z`, fill: col}, g);
    txt(g, 0, up ? y + 26 : y - 16, label, {size: 12.5, anchor: 'middle', fill: col});
    return g;
  };
  // a thin vertical reference line with a label at the top
  K.vline = (svg, {y0, y1, label = '', col = COL.DARK, dash = false, labelY = y0 - 8}) => {
    const g = K.group(svg);
    el('line', {x1: 0, x2: 0, y1: y0, y2: y1, stroke: col, 'stroke-width': 1.5, 'stroke-dasharray': dash ? '5 4' : 'none'}, g);
    txt(g, 0, labelY, label, {size: 12.5, anchor: 'middle', fill: col});
    return g;
  };
  K.hline = (svg, {x0, x1, label = '', col = COL.DARK, dash = false, anchor = 'end', lx}) => {
    const g = K.group(svg);
    el('line', {x1: x0, x2: x1, y1: 0, y2: 0, stroke: col, 'stroke-width': 1.5, 'stroke-dasharray': dash ? '5 4' : 'none'}, g);
    txt(g, lx != null ? lx : (anchor === 'end' ? x1 : x0), -7, label, {size: 12.5, anchor, fill: col});
    return g;
  };
  K.pathD = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  K.curve = (svg, {col = COL.DARK, w = 2.5, dash = false} = {}) =>
    el('path', {class: 'mv', fill: 'none', stroke: col, 'stroke-width': w, 'stroke-dasharray': dash ? '6 5' : 'none',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, svg);
  // n dots, each its own moving group
  K.dots = (svg, n, r = 8) => Array.from({length: n}, () => { const g = el('g', {class: 'mv'}, svg);
    el('circle', {class: 'dot', r}, g); return g; });
  K.paint = (g, {fill, ring = 0, op = 1, vis = true}) => { const c = g.firstChild;
    if (fill) c.setAttribute('fill', fill); c.setAttribute('stroke', COL.DARK); c.setAttribute('stroke-width', ring);
    g.style.opacity = op; g.style.visibility = vis ? 'visible' : 'hidden'; };
  K.label = (svg, x, y, s, o = {}) => { const g = K.group(svg); g.t = txt(g, x, y, s, o); return g; };
  K.set = (g, s) => { (g.t || g.lab || g).textContent = s; };
  // a scale from data to pixels
  K.lin = (d0, d1, p0, p1) => { const f = v => p0 + (v - d0) / (d1 - d0) * (p1 - p0); f.inv = p => d0 + (p - p0) / (p1 - p0) * (d1 - d0); return f; };
  // the value that minimises f; among ties, the middle one (so a flat best region shows its centre)
  K.argbest = (f, xs) => { let bv = Infinity, bs = []; for (const x of xs) { const v = f(x);
    if (v < bv - 1e-9) { bv = v; bs = [x]; } else if (Math.abs(v - bv) <= 1e-9) bs.push(x); } return bs[Math.floor((bs.length - 1) / 2)]; };
  K.range = (a, b, step) => { const out = []; for (let v = a; v <= b + 1e-9; v += step) out.push(+v.toFixed(6)); return out; };
  return K;
})();
