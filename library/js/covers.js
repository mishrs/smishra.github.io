// covers: one drawing per principle, so no two cards look alike. Each pictures that principle's own idea.
// Colour means family: the family colour carries the point, grey is context, dark marks a rule or choice.
'use strict';
(() => {
  const draw = (s, col) => {
    const {el} = LIB, C = col, L = LIB.COL.LIGHT, D = LIB.COL.DARK;
    const k = {C, L, D,
      dot: (x, y, f = C, r = 3.4, o = 1) => el('circle', {cx: x, cy: y, r, fill: f, opacity: o}, s),
      ring: (x, y, r, c = C, w = 2) => el('circle', {cx: x, cy: y, r, fill: 'none', stroke: c, 'stroke-width': w}, s),
      box: (x, y, w, h, f = C, o = 1) => el('rect', {x, y, width: w, height: h, rx: 2, fill: f, opacity: o}, s),
      line: (x1, y1, x2, y2, c = D, w = 1.6, dash) => el('line', {x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...(dash && {'stroke-dasharray': '3 3'})}, s),
      path: (d, c = C, w = 2.2, f = 'none', o = 1) => el('path', {d, fill: f, stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: o}, s),
      bars: (hs, x, w, gap, f = () => C) => hs.forEach((h, i) => k.box(x + i * (w + gap), 54 - h, w, h, f(i))),
      fn: (f, x0, x1, c, w) => { let d = ''; for (let x = x0; x <= x1; x += 2) d += (x > x0 ? 'L' : 'M') + x + ' ' + f(x).toFixed(1); return k.path(d, c, w); },
      head: (x, y, dx, c = D) => k.path(`M${x - dx} ${y - 4}L${x} ${y}L${x - dx} ${y + 4}`, c, 1.6)};
    return k;
  };
  const bell = (m, sd, h) => x => 52 - h * Math.exp(-((x - m) ** 2) / (2 * sd * sd));
  const seq = (n, f) => { for (let i = 0; i < n; i++) f(i); };

  const COVERS = {
    // believing
    'error-management': k => { k.fn(bell(52, 15, 34), 8, 110, k.L); k.fn(bell(88, 15, 34), 30, 132); k.line(62, 8, 62, 54); },
    'change-detection': k => { [36,40,34,39,35,38,37,22,19,24,17,21,20].forEach((y, i) => k.dot(12 + i * 9.6, y, i > 6 ? k.C : k.L)); k.line(74, 8, 74, 52, k.D, 1.4, true); },
    'learning-from-feedback': k => { k.line(10, 14, 130, 14, k.L, 1.6, true); k.path('M10 52L24 40L38 44L52 30L66 33L80 22L94 24L108 17L130 16'); },
    'wisdom-of-crowds': k => { [[28,14],[44,44],[36,30],[100,18],[112,40],[92,48],[56,12],[84,8],[120,24],[22,42]].forEach(p => k.dot(p[0], p[1], k.L)); k.dot(70, 30, k.C, 7); k.ring(70, 30, 13, k.D, 1.4); },
    'calibration': k => { [[14,44,10],[36,32,16],[58,36,22],[80,26,28],[102,30,34]].forEach(([y0, x, w], i) => k.line(x, 10 + i * 10, x + w * 1.6, 10 + i * 10, k.C, 4)); k.line(72, 4, 72, 56, k.D, 1.4, true); },
    'causal-inference': k => { k.dot(70, 12, k.L, 8); k.dot(28, 44, k.C, 8); k.dot(112, 44, k.C, 8); k.line(62, 17, 36, 39, k.D); k.line(78, 17, 104, 39, k.D); k.line(40, 44, 100, 44, k.C, 2, true); },
    'anchoring': k => { k.line(10, 34, 130, 34, k.L); k.path('M34 12v18M34 30q0 9 -9 7M34 30q0 9 9 7', k.D); k.ring(34, 9, 3, k.D, 1.6); [50,56,61,66].forEach(x => k.dot(x, 34)); k.ring(104, 34, 4, k.D, 1.4); },
    'base-rates': k => { seq(40, i => k.dot(14 + (i % 10) * 12.5, 10 + Math.floor(i / 10) * 13.5, [7, 23].includes(i) ? k.C : k.L, 3.8)); },
    'regression-to-the-mean': k => { k.line(8, 32, 132, 32, k.D, 1.2, true); [[24,8,26],[48,56,38],[72,12,27],[96,50,36],[120,16,29]].forEach(([x, a, b]) => { k.ring(x, a, 3.2, k.L, 2); k.line(x, a + (a < 32 ? 5 : -5), x, b, k.L, 1.2); k.dot(x, b); }); },
    'survivorship-bias': k => { seq(24, i => { const x = 16 + (i % 8) * 15.5, y = 14 + Math.floor(i / 8) * 16; [2,5,9,20].includes(i) ? k.dot(x, y, k.C, 4.5) : k.ring(x, y, 3.8, k.L, 1.4); }); },
    'streaks-hot-hand-and-gamblers-fallacy': k => { [0,1,0,1,1,1,1,1,0,1,0,0,1].forEach((v, i) => k.dot(11 + i * 9.8, 30, v ? k.C : k.L, 4.2)); k.path('M39 40v5h39v-5', k.D, 1.4); },
    'multiple-comparisons': k => { seq(20, i => { const x = 18 + (i % 10) * 11.6, y = 20 + Math.floor(i / 10) * 20; k.box(x - 4, y - 7, 8, 14, i === 13 ? k.C : k.L); }); k.ring(52.8, 40, 11, k.D, 1.4); },
    'noise-and-bias': k => { k.ring(44, 30, 22, k.L); k.ring(44, 30, 10, k.L); k.dot(44, 30, k.D, 2); [[88,14],[94,19],[86,21],[97,12],[92,25],[100,20]].forEach(p => k.dot(p[0], p[1])); k.ring(93, 18, 12, k.D, 1.2); },
    'overfitting': k => { [[14,48],[32,36],[50,42],[68,24],[86,30],[104,14],[124,20]].forEach(p => k.dot(p[0], p[1], k.D, 2.6)); k.path('M14 48C24 20 28 30 32 36S44 58 50 42S62 8 68 24S80 48 86 30S98 -4 104 14S116 34 124 20'); k.line(10, 48, 130, 12, k.L, 2); },
    'law-of-small-numbers': k => { k.line(8, 30, 132, 30, k.D, 1.2, true); k.path('M10 6C45 24 80 27 130 28', k.L); k.path('M10 54C45 36 80 33 130 32', k.L); [[16,10],[20,50],[26,44],[30,18],[46,38],[60,25],[80,32],[104,29],[124,31]].forEach(p => k.dot(p[0], p[1], k.C, 3)); },
    'equivalence-and-meaningful-effects': k => { k.box(48, 8, 44, 44, k.L, 0.55); k.line(70, 6, 70, 54, k.D, 1, true); k.line(58, 20, 84, 20, k.C, 3.5); k.dot(71, 20); k.line(78, 40, 124, 40, k.C, 3.5); k.dot(101, 40); },
    'bayesian-updating': k => { k.fn(bell(52, 17, 28), 8, 112, k.L); k.fn(bell(80, 11, 42), 40, 128); k.line(52, 16, 76, 6, k.D, 1.2); k.head(78, 5.4, 6); },
    'availability': k => { k.bars([30, 24, 18, 12, 8], 18, 14, 9, i => i === 4 ? k.C : k.L); k.path('M117 6l3 8 8 1-6 6 2 8-7-4-7 4 2-8-6-6 8-1z', k.C, 1, k.C); },
    'streak-selection-bias': k => { [1,1,1,0,1,1,1,0].forEach((v, i) => k.box(12 + i * 15, 24, 12, 12, v ? k.C : k.L)); [0, 4].forEach(i => k.path(`M${12 + i * 15} 42v4h42v-4`, k.D, 1.2)); [57, 117].forEach(x => k.ring(x + 3 - 0, 30, 10, k.D, 1.4)); },

    // choosing
    'value-of-information': k => { k.line(14, 30, 44, 30, k.D); k.line(44, 30, 76, 12, k.L, 2); k.line(44, 30, 76, 48, k.L, 2); k.dot(14, 30, k.D); k.ring(100, 30, 13); k.line(109, 40, 122, 52, k.C, 3); k.dot(80, 12, k.C, 4); k.dot(80, 48, k.L, 4); },
    'explore-and-exploit': k => { k.bars([30, 30, 30], 14, 13, 4); k.bars([8, 46], 80, 13, 4, i => i ? k.C : k.L); k.line(70, 8, 70, 54, k.D, 1.2, true); },
    'risk-sensitive-choice': k => { k.line(8, 20, 132, 20, k.D, 1.4, true); k.box(30, 30, 16, 24, k.L); k.line(94, 8, 94, 52, k.C, 2); k.dot(94, 8, k.C, 6); k.dot(94, 52, k.C, 6); },
    'intertemporal-choice': k => { k.line(10, 54, 132, 54, k.L); k.box(24, 36, 14, 18, k.C); k.box(104, 12, 14, 42, k.C, 0.35); k.fn(x => 36 - 24 * Math.exp(-(104 - x) / 34), 40, 104, k.D, 1.4); },
    'hamiltons-rule': k => { k.line(36, 16, 104, 16, k.D, 1.6); k.head(104, 16, 7); k.dot(26, 16, k.C, 9); k.dot(116, 16, k.C, 9, 0.5); k.path('M26 30v12h90V30', k.L, 1.6); k.line(71, 42, 71, 52, k.L); k.dot(71, 52, k.L, 4); },
    'marginal-value-theorem': k => { k.fn(x => 52 - 40 * (1 - Math.exp(-(x - 40) / 28)), 40, 128); k.line(10, 54, 106, 14, k.D, 1.4); k.dot(77, 25.5, k.D, 4); k.line(40, 6, 40, 56, k.L); },
    'optimal-stopping': k => { [22, 34, 16, 28, 38, 12, 46, 20, 26, 14].forEach((h, i) => k.box(12 + i * 12, 54 - h, 8, h, i === 6 ? k.C : k.L)); k.line(58, 6, 58, 56, k.D, 1.4, true); },
    'reference-dependence-and-loss-aversion': k => { k.line(10, 30, 130, 30, k.L); k.line(70, 4, 70, 58, k.L); k.path('M70 30C78 18 98 13 128 11'); k.path('M70 30C62 48 44 55 14 57', k.D); },
    'probability-weighting': k => { k.line(30, 54, 110, 6, k.L, 1.6, true); k.path('M30 54C34 34 52 34 70 32S106 30 110 6'); k.line(30, 4, 30, 54, k.L); k.line(30, 54, 114, 54, k.L); },
    'ambiguity-aversion': k => { k.ring(40, 30, 21, k.D, 1.4); k.path('M40 9A21 21 0 0 1 40 51Z', k.C, 0, k.C); k.path('M40 9A21 21 0 0 0 40 51Z', k.L, 0, k.L); k.box(80, 9, 42, 42, k.L); k.path('M94 24q0-8 7-8t7 7q0 5-7 8v5M101 43v1', k.D, 2.4); },
    'advertising-goodwill': k => { k.path('M10 48L28 14Q40 34 54 40L66 16Q78 34 92 40L104 18Q116 36 132 42'); [28, 66, 104].forEach(x => k.line(x, 52, x, 57, k.D, 2.4)); k.line(10, 54, 132, 54, k.L, 1); },
    'expected-utility-and-risk-premiums': k => { k.fn(x => 54 - 46 * Math.sqrt((x - 16) / 108), 16, 124); k.line(16, 54, 124, 8, k.L, 1.4); k.line(48, 31, 70, 31, k.D, 2.4); k.dot(70, 31, k.D); k.dot(48, 31, k.C, 4); },
    'bet-hedging': k => { k.line(8, 54, 132, 54, k.L, 1); k.path('M10 40L26 24L42 44L58 12L74 38L90 8L106 48L122 30L132 52', k.L, 1.8); k.path('M10 44L26 40L42 42L58 33L74 34L90 25L106 26L132 14'); },
    'present-bias': k => { k.line(10, 46, 132, 46, k.L); [26, 70, 112].forEach(x => k.dot(x, 46, k.D, 2.4)); k.box(19, 8, 14, 32, k.C); k.box(63, 28, 14, 12, k.C, 0.4); k.box(105, 24, 14, 16, k.C, 0.4); },
    'mental-accounting': k => { k.path('M20 14h34l16 16-16 16H20z', k.C, 2); k.ring(56, 30, 3, k.C); k.line(28, 30, 46, 30, k.D, 2); k.box(84, 12, 36, 9, k.L); k.box(84, 26, 36, 9, k.L); k.box(84, 40, 24, 9, k.C); },
    'defaults': k => { [12, 28, 44].forEach((y, i) => { k.ring(38, y + 2, 6, k.D, 1.4); k.box(52, y - 1, [58, 48, 66][i], 6, k.L); }); k.dot(38, 14, k.C, 4); },

    // interacting
    'reciprocity': k => { seq(6, i => { k.dot(16 + i * 21, 16, i === 3 ? k.L : k.C, 5); k.dot(27 + i * 21, 44, i === 4 ? k.L : k.C, 5); k.line(18 + i * 21, 21, 25 + i * 21, 39, k.L, 1.4); }); },
    'public-goods': k => { k.ring(70, 32, 15, k.D, 1.4); k.dot(70, 32, k.C, 9); [[18,10],[18,52],[122,10],[122,52]].forEach(([x, y], i) => { k.dot(x, y, i === 3 ? k.L : k.C, 6); if (i < 3) k.line(x + (x < 70 ? 9 : -9), y + (y < 32 ? 5 : -5), x < 70 ? 53 : 87, y < 32 ? 25 : 39, k.L, 2); }); },
    'coordination': k => { [6, 10, 16, 23, 31, 40].forEach((h, i) => { k.box(16 + i * 19, 54 - h, 11, h, i < 2 ? k.C : k.L); k.dot(21.5 + i * 19, 48 - h, i < 3 ? k.C : k.L, 4); }); },
    'bargaining': k => { k.box(16, 24, 66, 14, k.C); k.box(82, 24, 42, 14, k.L); k.line(82, 14, 82, 48); k.dot(16, 12, k.C, 5); k.dot(124, 12, k.D, 5); },
    'hawk-dove': k => { k.path('M22 14L52 30L22 46L30 30Z', k.C, 1.4, k.C); k.ring(104, 30, 14); k.box(64, 24, 12, 12, k.D); },
    'war-of-attrition': k => { k.line(12, 18, 96, 18, k.C, 7); k.line(12, 42, 118, 42, k.C, 7); k.line(96, 9, 96, 27, k.D, 2); k.dot(128, 42, k.D, 5); [34, 56, 78].forEach(x => k.line(x, 28, x, 32, k.L)); },
    'ultimatum-game': k => { k.box(14, 22, 80, 16, k.L); k.box(96, 22, 26, 16, k.C); k.path('M104 50l6 6 12-12', k.C, 2.4); k.path('M24 46l11 11M35 46L24 57', k.D, 2); },
    'inspection-game': k => { seq(7, i => k.box(12 + i * 17, 30, 13, 20, [2, 5].includes(i) ? k.C : k.L)); [2, 5].forEach(i => { k.path(`M${10 + i * 17} 16q9 -10 18 0q-9 10 -18 0z`, k.D, 1.4); k.dot(19 + i * 17, 16, k.D, 2.4); }); },
    'el-farol': k => { k.path('M76 56V22L104 6l28 16v34', k.D, 1.6); [[88,32],[99,32],[110,32],[121,32],[88,44],[99,44],[110,44],[121,44]].forEach(p => k.dot(p[0], p[1], k.C, 4)); [[18,44],[34,30],[50,48]].forEach(p => k.dot(p[0], p[1], k.L, 4)); },
    'beauty-contest': k => { k.line(8, 46, 132, 46, k.L); [[118,3],[86,4],[62,5],[45,6]].forEach(([x, r]) => k.dot(x, 46, k.C, r)); k.path('M118 40Q104 18 90 38M84 38Q74 20 66 37M60 37Q53 24 48 36', k.D, 1.2); k.dot(12, 46, k.D, 3); },
    'winners-curse': k => { k.line(58, 6, 58, 54, k.D, 1.4, true); [[26,40],[38,28],[46,46],[52,18],[64,36],[72,22]].forEach(p => k.dot(p[0], p[1], k.L)); k.dot(112, 30, k.C, 7); k.line(100, 30, 64, 30, k.C, 1.6); k.path('M70 26l-6 4 6 4', k.C, 1.6); },
    'costly-signaling': k => { k.path('M20 52C28 22 40 8 52 8', k.L, 2.6); k.path('M20 52C40 46 62 38 120 30'); k.line(70, 4, 70, 56, k.D, 1.4, true); k.dot(70, 36.5, k.C, 4.5); },
    'volunteers-dilemma': k => { [20, 40, 60, 80, 100].forEach(x => { k.dot(x, 24, k.L, 5); k.box(x - 6, 32, 12, 18, k.L); }); k.dot(122, 14, k.C, 5); k.box(116, 22, 12, 28, k.C); },
    'batna-and-zopa': k => { k.line(12, 30, 128, 30, k.L, 2); k.box(52, 22, 36, 16, k.C, 0.45); k.line(52, 10, 52, 50, k.C, 3); k.line(88, 10, 88, 50, k.D, 3); },
    'logrolling': k => { k.line(20, 6, 20, 54, k.L); k.line(20, 54, 130, 54, k.L); k.path('M20 10C72 12 112 28 122 54'); k.dot(58, 36, k.D, 4); k.line(61, 33, 92, 21, k.D, 1.4); k.dot(94, 20, k.C, 5); },
    'adverse-selection': k => { [46, 40, 34, 28, 22, 18].forEach((h, i) => k.box(14 + i * 19, 54 - h, 12, h, i < 3 ? k.L : k.C)); k.path('M58 12Q40 -2 20 6', k.D, 1.4); k.path('M25 1l-6 5 8 3', k.D, 1.4); },
    'hotellings-law': k => { k.line(10, 40, 130, 40, k.L, 3); seq(13, i => k.dot(10 + i * 10, 48, k.L, 2)); k.path('M60 36l-7-18h14z', k.C, 1, k.C); k.path('M80 36l-7-18h14z', k.D, 1, k.D); },
    'informational-cascades': k => { seq(6, i => { k.dot(16 + i * 21.5, 22, i < 2 ? k.C : k.C, 6, i < 2 ? 1 : 0.55); if (i > 1) k.dot(16 + i * 21.5, 44, k.L, 4); if (i < 5) k.head(30 + i * 21.5, 22, 4, k.D); }); },
    'indirect-reciprocity': k => { k.dot(24, 44, k.C, 7); k.dot(70, 44, k.C, 7, 0.45); k.line(33, 44, 58, 44); k.head(60, 44, 6); k.dot(116, 44, k.C, 7); k.path('M50 12q10-10 20 0q-10 10-20 0z', k.D, 1.4); k.dot(60, 12, k.D, 2.4); k.line(108, 38, 36, 44 - 8, k.C, 1.6, true); },
    'trust-game': k => { k.dot(20, 30, k.D, 8); k.dot(120, 30, k.C, 8); k.path('M30 22Q70 2 110 22', k.C, 3); k.path('M103 13l8 9-12 2', k.C, 1.8); k.path('M110 40Q70 60 32 40', k.L, 3); k.path('M39 49l-8-9 12-1', k.L, 1.8); },
    'centipede-game': k => { k.line(12, 16, 126, 16, k.L, 2); k.head(130, 16, 6, k.L); seq(6, i => { const x = 20 + i * 19; k.dot(x, 16, i % 2 ? k.D : k.C, 3.4); k.line(x, 20, x, 28, k.L); k.dot(x, 40, k.C, 2.4 + i * 1.3); }); },
    'screening': k => { k.dot(16, 30, k.L, 7); k.line(26, 30, 48, 30, k.L, 2); k.line(48, 30, 82, 13, k.L, 2); k.line(48, 30, 82, 47, k.L, 2); k.box(86, 5, 40, 16, k.C); k.box(86, 39, 40, 16, k.D); },
  };

  LIB.cover = (s, id, col) => { const f = COVERS[id]; if (f) f(draw(s, col)); return !!f; };
})();
