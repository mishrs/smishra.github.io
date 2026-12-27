'use strict';
// inspection game (inspector leadership): a random checking rate; two costs; the crowd responds; lever: the fine
LIB.sims['inspection-game'] = () => {
  const {COL, rng, gauss, clamp, el, txt, moveTo} = LIB;
  const N = 40, G = 5, A = 1, TAU = 0.2;           // padding gains 5 if unchecked; checking a claim costs 1
  const r = rng(11), dots = Array.from({length: N}, () => ({u: r(), v: r()}));
  const qBest = (p, f) => 1 / (1 + Math.exp(-(G * (1 - p) - f * p) / TAU));   // share who pad: people differ in what padding gains them
  const cost = (p, f) => N * (A * p + G * qBest(p, f) * (1 - p));
  const bestP = f => { let bp = 0, bc = Infinity; for (let p = 0; p <= 1.0001; p += 0.005) { const c = cost(p, f); if (c < bc) { bc = c; bp = p; } } return bp; };
  const CX0 = 560, CX1 = 940, CY0 = 300, CY1 = 120, cxp = p => CX0 + (CX1 - CX0) * p;
  const cyp = c => CY0 - (CY0 - CY1) * Math.min(c / 200, 1);
  let E = {};
  return {
    counters: [{label: 'claims checked', sub: 'costs 1 each', col: COL.DARK},
      {label: 'padding paid out', sub: 'costs 5 each', col: COL.PINK}],
    lever: {name: 'the fine for a padded claim', min: 5, max: 45, step: 1, fmt: v => v.toFixed(0)},
    init: {x: 0.5, lever: 15, q: 0.3, show: false, reveal: false, ctl: false, chart: false, slider: false},
    track: {x0: CX0, x1: CX1, toX: s => cxp(s.x), fromX: px => clamp((px - CX0) / (CX1 - CX0), 0, 1)},
    decision: {"key": "The curve shows settled cost. The claims can take time to adjust.", "step": 3, "label": "Claims checked %", "ask": "If the fine rises, can fewer checks still deter padding?", "choices": ["Yes", "No"], "why": "A larger loss when caught can offset a lower chance of being checked. Give responses time to settle."},
    beats: [
      {set: {show: true}, cap: 'Roommates claim money back from the grocery fund. Each dot is one claim.'},
      {set: {reveal: true}, cap: 'Some claims are padded. Padding gains 5 if nobody checks, and costs a fine of 15 if someone does.'},
      {set: {ctl: true}, cap: 'So your rule is how often you check, at random. Ringed claims are checked, and padding fades.'},
      {set: {x: 0.05}, cap: 'Check rarely: padding pays, so more claims come in padded.'},
      {set: {x: 0.9}, cap: 'Check nearly everything: padding stops, and your month goes to honest claims.'},
      {set: {chart: true}, cap: 'In this inspection game, your cost is lowest just past the checking rate where padding stops paying.'},
      {set: {x: 'best'}, cap: 'So check just that often.'},
      {set: {slider: true}, cap: 'What would change that? What if the fine were bigger? Try the slider.'},
      {set: {lever: 40}, cap: 'Raise it: padding now stops paying at a lower checking rate.'},
      {set: {x: 'best'}, cap: "At this fine, fewer checks deter padding. Watch the crowd adjust. The curve shows settled cost while the counters follow the current month."},
      {explore: true, cap: "Compare the immediate cost after a fine change with the cost after claims adjust."}],
    resolve(s) { if (s.x === 'best') s.x = bestP(s.lever); },
    tick(s, dt) { if (!s.ctl) return false; const t = qBest(s.x, s.lever), q = s.q + (t - s.q) * Math.min(1, dt * 2.2);
      const moved = Math.abs(q - s.q) > 1e-4; s.q = Math.abs(t - q) < 1e-3 ? t : q; return moved; },
    build(svg) {
      E.dots = dots.map((d, i) => { const g = el('g', {class: 'mv'}, svg);
        moveTo(g, 90 + (i % 8) * 50, 130 + Math.floor(i / 8) * 42);
        el('circle', {class: 'dot', r: 12}, g); return g; });
      E.key = txt(svg, 90, 108, '', {size: 13});
      E.chart = el('g', {}, svg);
      el('line', {x1: CX0, x2: CX1, y1: CY0, y2: CY0, stroke: COL.LIGHT}, E.chart);
      el('line', {x1: CX0, x2: CX0, y1: CY1, y2: CY0, stroke: COL.LIGHT}, E.chart);
      txt(E.chart, CX0, CY1 - 12, 'your monthly cost', {size: 12.5});
      E.curve = el('path', {fill: 'none', stroke: COL.DARK, 'stroke-width': 2}, E.chart);
      E.now = el('circle', {r: 6, fill: COL.PURPLE}, E.chart);
      E.bench = el('g', {class: 'mv'}, svg);
      el('line', {x1: 0, x2: 0, y1: CY1, y2: CY0, stroke: COL.DARK, 'stroke-dasharray': '0', 'stroke-width': 1.2}, E.bench);
      txt(E.bench, 0, CY0 + 18, 'best rule', {size: 12.5, anchor: 'middle', fill: COL.DARK});
      E.trk = el('g', {}, svg);
      el('line', {x1: CX0, x2: CX1, y1: 352, y2: 352, stroke: COL.LIGHT, 'stroke-width': 2}, E.trk);
      txt(E.trk, CX0, 380, 'check none', {size: 12.5, anchor: 'middle'}); txt(E.trk, CX1, 380, 'check all', {size: 12.5, anchor: 'middle'});
      E.h = el('g', {class: 'mv handle'}, svg);
      el('rect', {x: -18, y: 334, width: 36, height: 36, fill: 'transparent'}, E.h);
      el('circle', {cx: 0, cy: 352, r: 12, fill: COL.PURPLE}, E.h);
      E.htxt = txt(E.h, 0, 404, '', {size: 13, anchor: 'middle', fill: COL.PURPLE});
    },
    render(s) {
      let checked = 0, paid = 0;
      dots.forEach((d, i) => { const padded = d.u < s.q, chk = s.ctl && d.v < s.x, c = E.dots[i].firstChild; E.dots[i].style.visibility = s.show ? 'visible' : 'hidden';
        if (chk) checked++; if (padded && !chk) paid++;
        c.setAttribute('fill', s.reveal ? (padded ? COL.PINK : COL.CYAN) : COL.LIGHT);
        c.setAttribute('stroke', COL.DARK); c.setAttribute('stroke-width', chk ? 3 : 0); });
      E.key.textContent = s.reveal ? `${Math.round(s.q * 100)}% of claims padded` : '';
      let dpath = ''; for (let p = 0; p <= 1.0001; p += 0.01) dpath += (p ? 'L' : 'M') + cxp(p).toFixed(1) + ' ' + cyp(cost(p, s.lever)).toFixed(1);
      E.curve.setAttribute('d', dpath);
      E.now.setAttribute('cx', cxp(s.x)); E.now.setAttribute('cy', cyp(cost(s.x, s.lever)));
      E.chart.style.opacity = s.chart ? 1 : 0;
      moveTo(E.bench, cxp(bestP(s.lever)), 0); E.bench.style.opacity = s.chart ? 1 : 0;
      for (const g of [E.h, E.trk]) g.style.opacity = s.ctl ? 1 : 0;
      moveTo(E.h, cxp(s.x), 0); E.htxt.textContent = `check ${Math.round(s.x * 100)}%`;
      return {counts: [checked, paid], show: s.ctl, total: `cost this month ${checked * A + paid * G}`};
    }};
};
