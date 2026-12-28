// covers: one drawing per principle, so no two cards look alike. Each pictures that principle's own idea.
// Colour means family: the family colour carries the point, a tint gives context, a second ink marks a rule or choice.
'use strict';
(() => {
  const draw = (s, col, ink) => {
    const {el} = LIB, C = col, L = ink + "80", D = ink;
    const k = {C, L, D, A: ink,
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
    'multiattribute-utility': k => {
      k.path('M12 6V54H132',k.D,2);
      [[22,11],[32,26],[48,18],[57,36],[74,28],[88,41],[107,34],[120,47]].forEach(([x,y])=>k.dot(x,y,k.C,4));
      k.line(18,14,106,52,k.D,2,true); k.ring(57,36,9,k.A,3);
    },
    'comparative-advantage': k => {
      k.path('M12 8V52H130',k.D);k.path('M12 12L118 52',k.C,4); k.path('M12 24L48 52',k.L,4);
      k.dot(12,12,k.A,5);k.dot(48,52,k.A,5);
    },
    'comparative-judgment': k => {
      [0,69].forEach((x,i)=>{k.box(x+8,16,23,31,k.L);k.box(x+36,10,23,37);if(i)k.path('M76 53H129M76 49V53M129 49V53',k.D);else k.line(41,6,41,54,k.D,2,true)});
    },
    'contingency-learning': k => {
      seq(24,i=>k.box(15+i%8*14,10+Math.floor(i/8)*15,11,11,[1,3,8,10,12,17,21].includes(i)?k.C:k.L));
      k.line(69,5,69,56,k.D,2);
    },
    'fixed-pie-and-incompatibility-bias': k => {
      k.path('M12 17H58M128 17H82M12 43H58M82 43H128',k.C,5);
      [58,128,58].forEach((x,i)=>k.head(x,i===2?17:43,8));k.head(82,17,-8);
    },
    'lens-model': k => {
      k.path('M12 30L70 10L128 30',k.C,4);k.path('M12 30L70 50L128 30',k.L,3);
      [[12,30],[128,30],[70,10],[70,50]].forEach(([x,y],i)=>k.dot(x,y,i<2?k.D:k.A,6));
    },
    'rational-inattention': k => {
      [30,38,26,44,32,36].forEach((h,i)=>k.box(9+i*21,54-h,16,h,i<3?k.C:k.L));
      k.line(70,6,70,55,k.D,2,true);k.ring(38,19,9,k.A,3);
    },
    'signaling': k => {
      seq(7,i=>{const x=14+18*i,y=48-i*5;k.line(x,y,x,10,k.L,2);k.dot(x,y,k.C,4);k.dot(x,10,k.D,3)});
    },
  };

  // The object on the left comes from the opening decision. The glyph on the right
  // previews the structure of the problem. Coordinates are local to a 32-unit square.
  const scenes = {
    'adverse-selection':'M9 2H23Q26 2 26 5V27Q26 30 23 30H9Q6 30 6 27V5Q6 2 9 2ZM7 23H25M14 26H18M13 5H19M16 8L12 14L18 16L14 21',
    'advertising-goodwill':'M4 12H24V19Q24 28 14 28T4 19ZM24 14Q35 14 24 22M2 30H28M10 9Q7 6 11 3M17 9Q14 6 18 3',
    'ambiguity-aversion':'M9 6H23L27 12V27Q27 29 24 29H8Q5 29 5 27V12ZM8 2H24V6H8ZM10 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0M18 22a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    'anchoring':'M2 15L16 3L30 15M6 13V29H26V13M13 29V19H19V29M21 6V4H25V10',
    'availability':'M16 3L30 28H2ZM16 12V19M16 23V24',
    'bargaining':'M6 14V10Q6 5 11 5H21Q26 5 26 10V14M16 6V18M2 15Q5 11 8 15V19H24V15Q27 11 30 15V25H2ZM6 25V28M26 25V28',
    'base-rates':'M3 6H29V26H3ZM3 11H29V14H3ZM7 21H14M21 19H25V22H21Z',
    'batna-and-zopa':'M9 4H23L29 18H3ZM16 18V28M9 29H23M23 19V23',
    'bayesian-updating':'M3 4H29L31 12Q27 18 24 12Q20 18 16 12Q12 18 8 12Q5 18 1 12ZM5 15V29H27V15M12 29V19H20V29',
    'beauty-contest':'M8 4H24V12Q24 21 16 21T8 12ZM8 7H3Q3 16 9 16M24 7H29Q29 16 23 16M16 21V27M9 29H23',
    'bet-hedging':'M4 10H28V29H4ZM10 10V5H22V10M4 16Q16 22 28 16M14 17H18V22H14Z',
    'calibration':'M16 3A13 13 0 1 1 15.9 3M16 8V16L23 20',
    'causal-inference':'M1 11L16 4L31 11L16 18ZM7 15V23Q16 29 25 23V15M30 12V23',
    'centipede-game':'M9 5H23V9Q29 10 28 26Q28 30 24 30H8Q4 30 4 26Q3 10 9 9ZM7 3H25M7 22H25M10 17H14M18 14H22',
    'change-detection':'M4 6H28V28H4ZM4 12H28M10 3V9M22 3V9M10 20L14 24L22 16',
    'comparative-advantage':'M4 28L10 18L20 22L19 30ZM15 20L23 3M8 27L11 23M13 28L15 24M24 13H30M27 10V16',
    'comparative-judgment':'M3 4H13L14 12Q14 18 8 18T2 12ZM8 18V27M4 28H12M19 4H29L30 12Q30 18 24 18T18 12ZM24 18V27M20 28H28M3 10H13M19 10H29',
    'contingency-learning':'M7 19H25L22 29H10ZM16 19Q16 6 3 5Q4 16 16 15M16 15Q16 3 29 3Q28 14 16 15',
    'coordination':'M11 24V7L27 3V20M11 24a4 3 -20 1 1-1-2M27 20a4 3 -20 1 1-1-2M11 12L27 8',
    'costly-signaling':'M3 5H20V29H3ZM7 25H14M8 8H15M24 8L30 11V18Q30 23 24 26Q18 23 18 18V11ZM21 16L24 19L28 14',
    'defaults':'M4 4H28V28H4ZM9 16L14 21L24 10',
    'el-farol':'M4 9H22V29H4ZM22 12H29V21H22M4 9Q2 2 9 5Q14-1 17 5Q24 3 22 9M10 14V24M16 14V24',
    'equivalence-and-meaningful-effects':'M4 26Q18 26 18 17V11Q18 6 28 6M4 26Q4 6 13 6H28M23 2L28 6L23 10M3 23V28H8',
    'error-management':'M6 3H26V29H6ZM6 13H26M10 7V10M10 17V22M20 6L23 8L20 10Z',
    'expected-utility-and-risk-premiums':'M3 8L23 3V8M3 8H29V27H3ZM29 14H19V21H29M23 17H24',
    'explore-and-exploit':'M16 30V4M4 5H24L29 10L24 15H4ZM28 18H8L3 23L8 28H28Z',
    'fixed-pie-and-incompatibility-bias':'M6 3H21L27 9V29H6ZM20 4V10H26M11 14H22M11 18H22M11 25L14 22L17 25L21 23',
    'hamiltons-rule':'M16 28L4 15C-3 5 10 0 16 10C22 0 35 5 28 15ZM6 16H12L15 12L18 20L21 16H26',
    'hawk-dove':'M3 15L8 6H24L29 15V24H3ZM3 15H29M7 19H10M22 19H25M6 24V28M26 24V28',
    'hotellings-law':'M8 14L16 30L24 14ZM8 14Q2 13 7 9Q8 2 16 2Q24 2 25 9Q30 13 24 14M12 15L19 22M20 15L13 22',
    'indirect-reciprocity':'M3 25L17 11Q15 1 25 3L20 8L24 12L29 7Q31 17 21 16L7 30Z',
    'informational-cascades':'M3 12L6 4H26L29 12ZM5 12V26M27 12V26M2 21H30V27H2ZM12 5L11 12M20 5L21 12M7 28V30M25 28V30',
    'inspection-game':'M6 3H26V29L21 26L16 29L11 26L6 29ZM10 9H21M10 14H18M10 20H15M20 20H22',
    'intertemporal-choice':'M5 3H27M5 29H27M8 4Q8 12 16 16Q8 20 8 28M24 4Q24 12 16 16Q24 20 24 28M11 9H21M12 25L16 22L20 25Z',
    'law-of-small-numbers':'M4 3V12Q4 18 9 18T14 12V3M9 3V29M24 29V3Q18 9 19 19H24',
    'learning-from-feedback':'M9 8Q16-4 23 8L28 18Q30 30 16 30T4 18ZM10 20a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
    'lens-model':'M3 14Q8 3 14 14Q8 24 3 14ZM18 14Q24 3 29 14Q24 24 18 14ZM14 14H18M3 14L6 6M29 14L26 6M8 25H24',
    'logrolling':'M16 4A12 12 0 1 1 15.9 4M16 9A7 7 0 1 1 15.9 9M25 4V10M22 7H28',
    'marginal-value-theorem':'M16 12Q15 3 25 3Q25 12 16 12Q9 3 4 7Q7 14 16 12M5 18a5 5 0 1 0 10 0a5 5 0 1 0-10 0M17 18a5 5 0 1 0 10 0a5 5 0 1 0-10 0M11 25Q16 33 21 25',
    'mental-accounting':'M6 10H26L22 29H10ZM13 21L20 3H27M8 16H24',
    'multiattribute-utility':'M3 29H29M6 29V3H20V29M20 12H27V29M10 8H11M15 8H16M10 14H11M15 14H16M11 29V21H15V29M23 17H24M23 22H24',
    'multiple-comparisons':'M16 16C0 18 1 5 9 8C5 0 19 0 16 16C13 0 27 0 23 8C31 5 32 18 16 16C32 14 31 27 23 24C27 32 13 32 16 16Q13 23 6 29',
    'noise-and-bias':'M4 4H28L30 29H2ZM9 11Q16 5 23 11L20 17H12ZM16 16L19 10',
    'optimal-stopping':'M14 19A9 9 0 1 1 19 14L30 25L25 30L22 27L24 25L20 21L18 23ZM7 9a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    'overfitting':'M8 21Q0 20 4 13Q6 10 10 11C11 1 25 3 25 13Q33 16 27 21ZM10 25L8 29M17 25L15 29M24 25L22 29',
    'present-bias':'M2 13H6V19H2ZM6 8H11V24H6ZM11 14H21V18H11ZM21 8H26V24H21ZM26 13H30V19H26Z',
    'probability-weighting':'M4 4H28V28H4ZM10 10H11M21 10H22M16 16H17M10 22H11M21 22H22',
    'public-goods':'M4 13L16 4L28 13V28H4ZM4 13H28M16 13V28M8 19H11M21 19H24',
    'rational-inattention':'M5 7L11 3H28V25L22 29H5ZM5 7H22V29M22 7L28 3M9 12H18M9 17Q13 27 18 17Z',
    'reciprocity':'M3 16H29Q26 25 16 25Q6 25 3 16ZM10 28H22M10 12Q6 9 10 5M17 12Q13 9 17 5M24 12Q20 9 24 5',
    'reference-dependence-and-loss-aversion':'M5 3H27V29H5ZM10 10L14 14L22 7M10 20H22M10 24H18',
    'regression-to-the-mean':'M13 26V3L26 9L13 14M7 24Q-1 29 13 29Q26 29 19 24M23 20a3 3 0 1 1 6 0a3 3 0 1 1-6 0',
    'risk-sensitive-choice':'M2 14L16 3L30 14M6 13V28H26V13M20 16H14Q9 19 14 21H18Q23 24 17 25H12M16 14V27',
    'screening':'M16 3L28 7V15Q28 24 16 30Q4 24 4 15V7ZM10 15L14 19L22 11',
    'signaling':'M3 7H29V26H3ZM12 7V4H20V7M7 21Q11 14 15 21M9 13a2 2 0 1 0 4 0a2 2 0 1 0-4 0M19 13H25M19 18H23',
    'streak-selection-bias':'M16 3A13 13 0 1 1 15.9 3M16 9A7 7 0 1 1 15.9 9M16 15V17M4 16H9M23 16H28',
    'streaks-hot-hand-and-gamblers-fallacy':'M3 29L25 7M18 14V7L24 1V8H31L25 14ZM3 29L8 19L13 24Z',
    'survivorship-bias':'M3 28H29M5 28V13L16 3L27 13V28M12 7L17 14L13 17L19 21L16 28',
    'trust-game':'M6 3H26L23 9Q36 29 20 29H12Q-4 29 9 9ZM9 9H23M16 13V25M20 15H14Q9 18 15 19L18 20Q23 23 13 23',
    'ultimatum-game':'M3 6H29V26H3ZM19 6V10M19 14V18M19 22V26M7 16a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
    'value-of-information':'M2 22a6 6 0 1 0 12 0a6 6 0 1 0-12 0M18 22a6 6 0 1 0 12 0a6 6 0 1 0-12 0M8 22L13 12H21L16 22H8M24 22L20 6H25M10 8H15M12 8L16 22',
    'volunteers-dilemma':'M4 7H28V29H4ZM16 7V29M11 4L14 1L17 4M7 16L10 13L13 16M19 18L22 21L25 18',
    'war-of-attrition':'M3 22L7 28H25L29 22ZM4 16H28M5 10H27M9 6L21 2',
    'winners-curse':'M7 4H25V8H7ZM8 8L5 14V29H27V14L24 8M9 23a3 3 0 1 0 6 0a3 3 0 1 0-6 0M18 20a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    'wisdom-of-crowds':'M16 9C-2 2-3 31 16 28C35 31 34 2 16 9ZM16 9Q5 18 16 28Q27 18 16 9Q16 4 12 2'
  };
  LIB.cover = (s,id,col) => {
    const {el,COL}=LIB;
    const ink=col===COL.BLUE?COL.CORAL:col===COL.MINT?COL.APRICOT:col===COL.PINK?COL.OLIVE:COL.CYAN;
    el('rect',{width:140,height:60,rx:6,fill:'#FCF4E7'},s);
    // An offset second impression. The actual data paths and family colours stay intact.
    el('circle',{cx:29,cy:31,r:21,fill:ink},s);
    let stipple='';
    for(let x=2;x<139;x+=3)for(let y=4;y<58;y+=3)if(y>49-x*.22 && y<64-x*.22)stipple+='M'+x+' '+(y+x%2)+'h.1';
    el('path',{d:stipple,stroke:ink,'stroke-width':1,'stroke-linecap':'round',opacity:.32},s);
    el('rect',{width:140,height:60,rx:6,fill:col,opacity:.09},s);
    el('circle',{cx:27,cy:30,r:21,fill:col},s);
    el('path',{d:scenes[id],transform:'translate(11 14)',stroke:'#FAF9F6','stroke-width':2.1,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'},s);
    const graph=el('g',{transform:'translate(51 12) scale(.60)'},s);
    COVERS[id](draw(graph,col,ink));
    return true;
  };
})();
