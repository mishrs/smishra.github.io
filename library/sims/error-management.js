'use strict';
// error management: a cutoff on how suspicious it looked; two mistakes; lever: how clearly you can see
LIB.sims['error-management'] = () => {
  const {COL, rng, gauss, clamp, el, txt, moveTo} = LIB;
  const N0 = 40, N1 = 20, CFA = 2, CMISS = 1;         // 40 innocent losses, 20 takings; a false accusation costs 2, a missed taking 1
  const X0 = 500, U = 112, AX = 330;
  const xp = z => X0 + clamp(z, -3.9, 3.9) * U, zp = x => (x - X0) / U;
  const r = rng(11), dots = [];
  for (let i = 0; i < N0 + N1; i++) { const taken = i >= N0;
    dots.push({taken, e: clamp(gauss(r), -2.6, 2.6), y: taken ? 228 + r() * 70 : 118 + r() * 82}); }
  const z = (d, D) => (d.taken ? D / 2 : -D / 2) + d.e;
  // the best line is the one with the lowest cost on the dots shown, so the counters always confirm it
  // (it sits close to the equal-variance likelihood-ratio cutoff, ln(N0*CFA / N1*CMISS) / D)
  const costAt = (x, D) => { let c = 0; for (const d of dots) { const acc = z(d, D) > x; if (acc && !d.taken) c += CFA; if (!acc && d.taken) c += CMISS; } return c; };
  const best = D => { let lo = Infinity, xs = []; for (let x = -3.9; x <= 3.9; x += 0.02) { const c = costAt(x, D);
    if (c < lo - 1e-9) { lo = c; xs = [x]; } else if (Math.abs(c - lo) < 1e-9) xs.push(x); } return xs[Math.floor(xs.length / 2)]; };
  const tally = s => { let fa = 0, miss = 0; for (const d of dots) { const acc = z(d, s.lever) > s.x;
    if (acc && !d.taken) fa++; if (!acc && d.taken) miss++; } return [fa, miss]; };
  let E = {};
  return {
    counters: [{label: 'innocent accused', sub: 'costs 2 each', col: COL.CYAN},
      {label: 'taking let go', sub: 'costs 1 each', col: COL.PINK}],
    lever: {name: 'how clearly you can see', min: 0.6, max: 3.2, step: 0.1, fmt: v => v.toFixed(1)},
    init: {x: 0, lever: 1.6, show: false, reveal: false, line: false, bench: false, slider: false},
    track: {x0: xp(-3.9), x1: xp(3.9), toX: s => xp(s.x), fromX: px => zp(px)},
    decision: {"key": "Evidence looks more deliberate as you move right.", "step": 3, "label": "Accusation threshold", "ask": "If a false accusation costs twice a missed theft, would you demand stronger evidence?", "choices": ["Stronger", "Weaker"], "why": "A higher bar protects innocent roommates while letting more thefts pass."},
    beats: [
      {set: {show: true}, cap: 'Leftovers keep going missing from the shared fridge. Each dot is one time.'},
      {set: {reveal: true}, cap: 'Some were taken, some tossed by mistake. The further right, the more suspicious it looked.'},
      {set: {line: true}, cap: 'So you draw a line: past it, you call it taking. Outlined dots are your mistakes.'},
      {set: {x: -1.1}, cap: 'Move it left: you catch nearly all the taking, and accuse many innocent losses.'},
      {set: {x: 2.1}, cap: 'Move it right: you rarely accuse wrongly, and most of the taking goes on.'},
      {set: {bench: true}, cap: 'No line removes both mistakes. Error management puts the best line where a false accusation counts as two lost lunches.'},
      {set: {x: 'best'}, cap: 'Most losses are innocent and accusing costs more, so the best line sits a little to the right.'},
      {set: {slider: true}, cap: 'What would help? What if you could see more clearly? Try the slider.'},
      {set: {lever: 2.8}, cap: 'Turn it up: the two crowds pull apart, and both counters fall.'},
      {set: {x: 'best'}, cap: 'Move to the new best line. Moving a line only trades one mistake for the other; seeing better is what cuts both.'},
      {explore: true, cap: "Try to reduce both errors by moving the threshold. Then improve the evidence instead."}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    build(svg) {
      E.shade = el('rect', {class: 'mv', x: 0, y: 92, width: 1000, height: AX - 92, fill: '#F7F1F4'}, svg);
      txt(svg, 60, 108, 'innocent losses', {size: 13}); txt(svg, 60, 218, 'takings', {size: 13});
      el('line', {x1: xp(-3.9), x2: xp(3.9), y1: AX, y2: AX, stroke: COL.LIGHT}, svg);
      txt(svg, xp(-3.9), AX + 22, '← looked innocent', {size: 13}); txt(svg, xp(3.9), AX + 22, 'looked deliberate →', {size: 13, anchor: 'end'});
      E.dots = dots.map(() => { const g = el('g', {class: 'mv'}, svg); el('circle', {class: 'dot', r: 9}, g); return g; });
      E.bench = el('g', {class: 'mv'}, svg); el('line', {x1: 0, x2: 0, y1: 96, y2: AX, stroke: COL.DARK, 'stroke-width': 1.5}, E.bench);
      txt(E.bench, 0, 86, 'best line', {size: 12.5, anchor: 'middle', fill: COL.DARK});
      E.line = el('g', {class: 'mv handle'}, svg);
      el('line', {x1: 0, x2: 0, y1: 96, y2: AX + 34, stroke: COL.PURPLE, 'stroke-width': 4, 'stroke-linecap': 'round'}, E.line);
      el('rect', {x: -16, y: 90, width: 32, height: AX - 50, fill: 'transparent'}, E.line);
      el('circle', {cx: 0, cy: AX + 40, r: 11, fill: COL.PURPLE}, E.line);
      E.you = txt(E.line, 10, 112, 'you call it taking →', {size: 13, fill: COL.PURPLE});
    },
    render(s) {
      dots.forEach((d, i) => { const g = E.dots[i], c = g.firstChild, zz = z(d, s.lever), acc = zz > s.x;
        moveTo(g, xp(zz), d.y); g.style.visibility = s.show ? 'visible' : 'hidden';
        const wrong = s.line && (acc !== d.taken);
        c.setAttribute('fill', s.reveal ? (d.taken ? COL.PINK : COL.CYAN) : COL.LIGHT);
        c.setAttribute('stroke', COL.DARK); c.setAttribute('stroke-width', wrong ? 2.5 : 0);
        g.style.opacity = s.line && !wrong ? 0.32 : 1; });
      moveTo(E.line, xp(s.x), 0); E.line.style.opacity = s.line ? 1 : 0;
      E.shade.setAttribute('x', xp(s.x)); E.shade.setAttribute('width', Math.max(0, xp(3.9) - xp(s.x))); E.shade.style.opacity = s.line ? 1 : 0;
      moveTo(E.bench, xp(best(s.lever)), 0); E.bench.style.opacity = s.bench ? 1 : 0;
      const [fa, miss] = tally(s);
      return {counts: [fa, miss], show: s.line, total: `cost ${fa * CFA + miss * CMISS}`};
    }};
};
