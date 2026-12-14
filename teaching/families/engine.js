// one drawing program for all sixteen families
const COL = {CYAN:'#62D6F7', PINK:'#C8709A', BLUE:'#648EE1', MINT:'#89F0C4', APRICOT:'#F5C167', CORAL:'#CD6F61',
  PURPLE:'#9E75CD', YELLOW:'#FBE87D', DARK:'#3D3935', MID:'#7A716A', LIGHT:'#D9D4CF'};
const PARTCOL = {state:COL.BLUE, evidence:COL.CYAN, judge:COL.APRICOT, stakes:COL.MINT, timing:COL.YELLOW, model:COL.PURPLE, social:COL.CORAL, crowd:COL.PINK};
const C = 640, CY = 368, FAR = 345, SHIFT = 95;
const SANS = 'IBM Plex Sans', SERIF = 'IBM Plex Serif';
const NS = 'http://www.w3.org/2000/svg';

function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// two crowds of dots, stored as offsets from their own centre so the crowds can move apart
function cloud(na, nb, seed, sep = 230) {
  const r = rng(seed), out = [], placed = [];
  const ok = (x, y) => placed.every(([px, py]) => (x - px) ** 2 + (y - py) ** 2 > 25 ** 2);
  const add = (dx, dy, w) => { const x = (w === 'a' ? C - sep / 2 : C + sep / 2) + dx, y = CY + dy;
    if (!ok(x, y)) return false; placed.push([x, y]); out.push({dx, dy, w, id: out.length}); return true; };
  add(sep / 2 + 18, -26, 'a'); add(-(sep / 2 + 18), 30, 'b');                       // one stray each, at the edge of the overlap
  for (const [w, n] of [['a', na], ['b', nb]]) {
    const sdx = 58 * Math.sqrt(n / 15); let k = 1, guard = 0;
    while (k < n && guard++ < 5000) { const dx = gauss(r) * sdx, dy = Math.max(-82, Math.min(82, gauss(r) * 40));
      if (Math.abs(dx) > 165) continue; if (add(dx, dy, w)) k++; }
  }
  return out;
}

// ------------------------------------------------------------------ step kinds and text
const KIND10 = ['abstract', 'scenario', 'claim0', 'poke0', 'claim1', 'poke1', 'conclude', 'cautious', 'trigger', 'see'];
const KIND7 = ['abstract', 'scenario', 'claim0', 'poke0', 'claim1', 'poke1', 'conclude'];
const TITLE_IDX = {abstract: 0, scenario: 0, claim0: 1, poke0: 1, claim1: 2, poke1: 2, conclude: 3, cautious: 4, trigger: 5, see: 6};
const titleIdx = (f, kind) => (f.titleMap || TITLE_IDX)[kind];      // a family with its own sequence brings its own titleMap
function rowsFor(f, kind) {
  const P = [COL.CYAN, COL.PINK];
  if (kind === 'claim0' || kind === 'claim1') { const i = +kind.slice(-1); return [['tentatively', f.tentative[i], P[i]]]; }
  if (kind === 'poke0' || kind === 'poke1') { const i = +kind.slice(-1); return [['tentatively', f.tentative[i], P[i]], ['doubt if', f.rethink[i], COL.YELLOW]]; }
  if (kind === 'conclude') return [['conclude', f.rule, COL.MINT], ['because', f.because, COL.APRICOT], ['watch for', f.watch, COL.CORAL]];
  if (kind === 'cautious' || kind === 'trigger') { const i = kind === 'cautious' ? 0 : 1, a = f.add[i], lab = (f.addlabels || STD_ADDLABELS)[i];
    return [[lab, a[1], COL.DARK], ['more of', a[2], COL.CORAL], ['fewer of', a[3], COL.MINT]]; }
  if (kind === 'flip') return [['conclude', f.rule, COL.MINT], ['doubt if', f.flipText, COL.YELLOW]];
  if (kind === 'see') { const m = f.seeRows || [f.add[0][2], f.add[0][3]]; return [['see better', f.see, COL.DARK], ...m.map(t => ['fewer of', t, COL.MINT])]; }
  return [];
}
const keepOf = kind => kind.startsWith('claim0') || kind.startsWith('poke0') ? 'a' : kind.startsWith('claim1') || kind.startsWith('poke1') ? 'b' : null;
const revealedOf = kind => !['abstract', 'scenario', 'claim0', 'claim1'].includes(kind);

// ------------------------------------------------------------------ generic two-crowd step
function twoCrowd(f, kind, o = {}) {
  const sep = o.sep ?? (kind === 'see' ? 390 : f.sep ?? 230);
  let T = o.T;
  if (T === undefined) T = {claim0: C + FAR, poke0: C + FAR, claim1: C - FAR, poke1: C - FAR, conclude: C + (f.lean || 0),
    cautious: C + Math.sign(f.add?.[0][0] || 0) * (Math.abs(f.add?.[0][0] || 0) === 99 ? SHIFT : Math.abs(f.add?.[0][0] || 0)),
    trigger: C + Math.sign(f.add?.[1][0] || 0) * (Math.abs(f.add?.[1][0] || 0) === 99 ? SHIFT : Math.abs(f.add?.[1][0] || 0)),
    see: C + (f.lean || 0)}[kind] ?? null;
  const rev = revealedOf(kind), dots = [];
  for (const d of f.pts) {
    let x = (d.w === 'a' ? C - sep / 2 : C + sep / 2) + d.dx, y = CY + d.dy, st = 'grey', fill = COL.MID;
    if (o.move) { const m = o.move(d, x, y, T); if (m) { x = m[0]; y = m[1]; } }
    const w = o.flip && o.flip(d, x, T) ? (d.w === 'a' ? 'b' : 'a') : d.w;   // the crowd's response can change the truth itself
    const truth = w === 'a' ? COL.CYAN : COL.PINK;
    if (kind !== 'abstract' && kind !== 'scenario') {
      let judged = o.judge ? o.judge(d, x, T) : (T === null ? w : (x < T ? 'a' : 'b'));
      if (judged === w && !(o.extraWrong && o.extraWrong(d, x, T, rev))) { st = 'confirmed'; fill = truth; }
      else if (rev) { st = 'mistake'; fill = truth; }
    }
    dots.push({id: d.id, x, y, fill, st});
  }
  return {dots, T};
}

// ------------------------------------------------------------------ per-family builders
const B = {};
const actsAt = (T, f, kind, la, lb) => ({x: T, la: la ?? f.acts[0].split(':')[0], lb: lb ?? f.acts[1].split(':')[0], bold: keepOf(kind)});

function std(f, kind, o = {}) {
  const r = twoCrowd(f, kind, o);
  const lines = r.T !== null && kind !== 'abstract' && kind !== 'scenario' ? [{id: 'cut', x: r.T}] : [];
  return {dots: r.dots, lines, acts: lines.length ? actsAt(r.T, f, kind) : (o.actsAt ? actsAt(o.actsAt, f, kind) : null)};
}
for (const c of ['W', 'R', 'T', 'N', 'B', 'Y', 'C']) B[c] = (f, kind) => std(f, kind);

B.J = (f, kind) => std(f, kind, {move: (d, x, y, T) => (revealedOf(kind) && T !== null && x >= T && d.w === 'b') ? [x + 42, y] : null});

B.U = (f, kind) => {
  const s = std(f, kind, {move: (d, x, y) => (kind === 'poke0' && d.w === 'b') ? [x - 150, y] : null,
    judge: (d, x, T) => kind === 'poke0' && d.w === 'b' ? 'a' : (x < T ? 'a' : 'b')});
  const bars = {poke0: [0.25, 0.2], poke1: [0.18, 0.6], conclude: [0.75, 0.8], cautious: [0.6, 0.6], trigger: [0.45, 0.72], see: [0.88, 0.92]}[kind];
  s.bars = bars ? [['your share', bars[0]], ["the group's result", bars[1]]] : [['your share', 0], ["the group's result", 0]];
  s.barsVisible = !!bars;
  return s;
};

B.L = (f, kind) => {
  const zone = {claim0: 0, poke0: 0, claim1: 999, poke1: 999, conclude: 42, cautious: 100, trigger: 14, see: 20}[kind] ?? 0;
  const sep = kind === 'see' ? 380 : 120; let n = 0;
  const T = C;
  const s = std(f, kind, {sep, T: kind === 'abstract' || kind === 'scenario' ? null : T,
    move: (d, x, y) => { if (revealedOf(kind) || kind === 'claim1') { if (Math.abs(x - T) < zone) { n++; return [(d.w === 'a' ? C - 150 : C + 150) + d.dx * 0.35, y]; } } return null; }});
  s.cost = (kind === 'abstract' || kind === 'scenario') ? null : {n, label: 'cost of looking'};
  return s;
};

B.G = (f, kind) => {
  const sep = {abstract: 110, scenario: 110, claim0: 110, poke0: 110, claim1: 110, poke1: 330, conclude: 270}[kind];
  const s = std(f, kind, {sep, T: kind === 'abstract' || kind === 'scenario' ? null : C});
  s.cost = {abstract: null, scenario: null, claim0: {n: 0}, poke0: {n: 0}, claim1: {n: 0}, poke1: {n: 26}, conclude: {n: 5}}[kind];
  if (s.cost) s.cost.label = 'cost of checking';
  if (revealedOf(kind)) s.note = {x: 380, y: 262, text: 'after a hundred avocados'};
  return s;
};

B.A = (f, kind) => {
  const J = {claim0: [C - 78], poke0: [C - 78], claim1: [C + 66, C + 72, C + 80, C + 74], poke1: [C + 66, C + 72, C + 80, C + 74], conclude: [C - 78, C + 76, C + 38, C - 30]}[kind];
  const T = J ? J.reduce((a, b) => a + b, 0) / J.length : null;
  const s = std(f, kind, {T});
  s.judges = J && J.length > 1 ? J : [];
  return s;
};

B.H = (f, kind) => {
  const noise = f.noise;                                              // dishes that cooking by feel gets wrong
  const zone = kind === 'conclude' || kind === 'see' ? 48 : 0;
  const always1 = kind === 'claim1' || kind === 'poke1';
  const s = std(f, kind, {T: always1 ? null : undefined, actsAt: always1 ? C : undefined,
    judge: (d, x, T) => always1 ? (noise.has(d.id) ? (d.w === 'a' ? 'b' : 'a') : d.w) : (zone && Math.abs(x - T) < zone ? d.w : (x < T ? 'a' : 'b'))});
  if (zone && kind === 'conclude') s.bracket = {x0: C - zone, x1: C + zone, text: 'your call'};
  if (always1) s.lines = [];
  return s;
};

B.S = (f, kind) => {
  const their = {claim0: C - 120, poke0: C - 120, claim1: C - 120, poke1: C + 110, conclude: C - 120, cautious: C - 120, trigger: C + 60, see: C - 120}[kind];
  const s = std(f, kind, {extraWrong: (d, x, T, rev) => rev && their !== undefined && d.w === 'b' && x >= T && x < their});
  if (their !== undefined) s.their = their;
  return s;
};

B.K = (f, kind) => {
  const half = {claim0: 14, poke0: 14, claim1: 300, poke1: 300, conclude: 130}[kind];
  const rev = revealedOf(kind), dots = [];
  for (const d of f.single) {
    const x = C + 20 + d.dx, y = CY + d.dy; let st = 'grey', fill = COL.MID;
    if (half !== undefined) { const inside = Math.abs(x - C) <= half;
      if (inside) { st = 'confirmed'; fill = COL.CYAN; } else if (rev) { st = 'mistake'; fill = COL.PINK; } }
    dots.push({id: d.id, x, y, fill, st});
  }
  const lines = half !== undefined ? [{id: 'cut', x: C - half}, {id: 'cut2', x: C + half}] : [];
  return {dots, lines, window: half !== undefined ? {x0: C - half, x1: C + half} : null};
};


// fight or yield: if you always give way, people learn it and push harder
B.X = (f, kind) => std(f, kind, {move: (d, x, y) => kind === 'poke1' && d.w === 'a' ? [x + 60, y] : null});

// take the offer: if you take every offer, the offers drift lower
B.Z = (f, kind) => std(f, kind, {move: (d, x, y) => kind === 'poke0' ? [x - 55, y] : null});

// check or trust: when nobody checks, some honest claimants start padding
B.I = (f, kind) => std(f, kind, {flip: d => kind === 'poke0' && f.padders.has(d.id),
  move: (d, x, y) => kind === 'poke0' && f.padders.has(d.id) ? [x + 150, y] : null});

// minority game: the obvious rule defeats itself once everyone uses it
B.E = (f, kind) => std(f, kind, {T: {conclude: C, flip: C, see: C}[kind],
  flip: (d, x, T) => kind === 'flip' && ((d.w === 'a' && x < T) || (d.w === 'b' && x >= T))});

// beauty contest: the target is two-thirds of the crowd's own average
const QV = {a: [52, 48, 45, 40, 38, 35, 33, 31, 29], b: [25, 22, 21, 19, 17, 15, 12, 8, 5]};
const qx = v => 380 + v * 5.4;
B.Q = (f, kind) => {
  const rev = revealedOf(kind), all = [...QV.a, ...QV.b], target = all.reduce((s, v) => s + v, 0) / all.length * 2 / 3;
  const you = {claim0: 33.3, poke0: 33.3, claim1: 0, poke1: 0, conclude: Math.round(target)}[kind];
  const dots = f.pts.map(d => ({id: d.id, x: qx(d.v), y: d.y, fill: rev ? (d.w === 'a' ? COL.CYAN : COL.PINK) : COL.MID, st: rev ? 'plain' : 'grey'}));
  const s = {dots, lines: [], axis: [[qx(0), '0'], [qx(100), '100']]};
  if (you !== undefined) {
    const won = Math.abs(you - target) < 4;
    dots.push({id: 'you', x: qx(you), y: 470, fill: COL.DARK, st: rev ? (won ? 'confirmed' : 'mistake') : 'plain'});
    s.lines.push({id: 'cut', x: qx(you)});
    s.youLabel = {x: qx(you), text: 'your guess'};
  } else dots.push({id: 'you', x: qx(50), y: 470, fill: COL.DARK, st: 'hidden'});
  if (rev) { s.their = qx(target); s.theirLabel = 'two-thirds of the average'; s.theirY = 256; }
  return s;
};

const MQ = [0.3, 0.75, 0.2, 0.55, 0.85, 0.4, 0.15, 0.6, 0.35, 0.7, 0.25, 0.5], MFAV = 0.6;
const my = q => 478 - q * 230, mx = i => 398 + i * 44;
B.M = (f, kind) => {
  const e = {claim0: 0, poke0: 0, claim1: 12, poke1: 12, conclude: 3, cautious: 1, trigger: 8, see: 1}[kind];
  const rev = revealedOf(kind), dots = [];
  if (e === undefined) { for (let i = 0; i < 12; i++) dots.push({id: i, x: mx(i), y: CY, fill: COL.MID, st: 'grey'});
    dots.push({id: 'ghost', x: 935, y: my(0.85), fill: COL.PINK, st: 'hidden'}); return {dots, lines: []}; }
  const Q = kind === 'see' ? [0.85, ...MQ.slice(1)] : MQ;
  const best = Math.max(MFAV, ...Q.slice(0, e));
  for (let i = 0; i < 12; i++) {
    const explore = i < e, q = explore ? Q[i] : best, isNew = explore || best > MFAV;
    const fill = isNew ? COL.PINK : COL.CYAN, good = q >= MFAV;
    dots.push({id: i, x: mx(i), y: my(q), fill: good ? fill : (rev ? fill : COL.MID), st: good ? 'confirmed' : (rev ? 'mistake' : 'grey')});
  }
  const ghostOn = rev && (kind === 'poke0' || kind === 'cautious');
  dots.push({id: 'ghost', x: 935, y: my(0.85), fill: COL.PINK, st: ghostOn ? 'ghost' : 'hidden'});
  const X = mx(e) - 22;
  const s = {dots, lines: [{id: 'cut', x: X}], hline: {y: my(MFAV), x0: 372, x1: 905, label: 'your favourite'},
    acts: {x: X, la: 'trying new places', lb: 'settling on the best', bold: kind.endsWith('0') ? 'b' : kind.endsWith('1') ? 'a' : null}};
  if (ghostOn) s.note = {x: 935, y: my(0.85) - 26, text: 'the place you never tried', anchor: 'middle'};
  return s;
};

B.V = (f, kind) => {
  const need = {claim0: 680, poke0: 680, claim1: 680, poke1: 680, conclude: 680, cautious: 545, trigger: 760, see: 680}[kind];
  const choose = {claim0: 'stay', poke0: 'stay', claim1: 'leave', poke1: 'leave', conclude: 'leave', cautious: 'stay', trigger: 'leave', see: 'leave'}[kind];
  const rev = revealedOf(kind), dots = [];
  for (const d of f.stay) dots.push({...d, row: 'stay'});
  for (const d of f.leave) dots.push({...d, row: 'leave'});
  const out = dots.map(d => {
    let x = d.x; if (kind === 'see' && d.row === 'leave') x = 735 + (d.x - 640) * 0.32;
    const y = d.row === 'stay' ? 300 + d.dy : 440 + d.dy, col = d.row === 'stay' ? COL.CYAN : COL.PINK;
    let st = 'grey', fill = COL.MID;
    if (need !== undefined && d.row === choose) { if (x >= need) { st = 'confirmed'; fill = col; } else if (rev) { st = 'mistake'; fill = col; } }
    else if (need !== undefined && rev && kind !== 'claim0' && kind !== 'claim1') { st = 'faint'; fill = col; }
    return {id: d.row + d.i, x, y, fill, st};
  });
  const s = {dots: out, lines: need !== undefined ? [{id: 'cut', x: need}] : [], rowlabels: [['stay', 300], ['leave', 440]]};
  if (need !== undefined) s.acts = {x: need, la: 'falls short of what you need', lb: 'enough to get by', bold: null};
  return s;
};

B.D = (f, kind) => {
  // kinds for D: abstract, scenario, claim0, poke0, split, conclude, see
  const movers = new Set(f.movers), dots = [];
  const r = rng(31);
  for (const d of f.pts) {
    let x = (d.w === 'a' ? C - 120 : C + 120) + d.dx, y = CY + d.dy, st = 'grey', fill = COL.MID;
    const truth = d.w === 'a' ? COL.CYAN : COL.PINK;
    if (['poke0', 'split', 'conclude', 'see'].includes(kind) && movers.has(d.id)) x = 430 + (d.id % 5) * 22;
    if (['split', 'conclude', 'see'].includes(kind)) y = (d.w === 'a' ? 300 : 448) + d.dy * 0.38;
    if (kind === 'see') x = f.shuffle[d.id];
    if (kind === 'claim0') { const judged = x < C ? 'a' : 'b'; if (judged === d.w) { st = 'confirmed'; fill = truth; } }
    if (kind === 'poke0') { const judged = x < C ? 'a' : 'b'; st = judged === d.w ? 'confirmed' : 'mistake'; fill = truth; }
    if (['split', 'conclude', 'see'].includes(kind)) { st = 'plain'; fill = truth; }
    dots.push({id: d.id, x, y, fill, st});
  }
  const s = {dots, lines: ['claim0', 'poke0', 'split', 'conclude'].includes(kind) ? [{id: 'cut', x: C}] : []};
  if (s.lines.length) s.acts = {x: C, la: 'front', lb: 'back', bold: null};
  if (['split', 'conclude', 'see'].includes(kind)) s.rowlabels = [['keen', 300], ['less keen', 448]];
  return s;
};

// ------------------------------------------------------------------ data set-up
for (const f of FAM) {
  f.kinds = ['G', 'A', 'K', 'Q'].includes(f.code) ? KIND7
    : f.code === 'D' ? ['abstract', 'scenario', 'claim0', 'poke0', 'split', 'conclude', 'see']
    : f.code === 'E' ? ['abstract', 'scenario', 'claim0', 'poke0', 'claim1', 'poke1', 'conclude', 'flip', 'see'] : KIND10;
  if (f.code === 'D') {
    f.pts = cloud(14, 12, 23, 240); f.movers = f.pts.filter(p => p.w === 'b' && p.dx > -20).slice(0, 5).map(p => p.id);
    const r = rng(77); f.shuffle = {}; f.pts.forEach(p => f.shuffle[p.id] = 380 + r() * 520);
  } else if (f.code === 'K') {
    const r = rng(3); f.single = []; const pl = [];
    while (f.single.length < 22) { const dx = gauss(r) * 120, dy = Math.max(-90, Math.min(90, gauss(r) * 42));
      if (Math.abs(dx) > 280) continue; const x = C + 20 + dx, y = CY + dy;
      if (pl.every(([a, b]) => (a - x) ** 2 + (b - y) ** 2 > 25 ** 2)) { pl.push([x, y]); f.single.push({dx, dy, id: f.single.length}); } }
  } else if (f.code === 'V') {
    const r = rng(5);
    f.stay = [-55, -36, -18, -4, 10, 24, 40, 58].map((dx, i) => ({x: 600 + dx, dy: (r() - 0.5) * 56, i}));
    f.leave = [392, 432, 472, 515, 556, 600, 646, 690, 738, 786, 836, 888].map((x, i) => ({x, dy: (r() - 0.5) * 70, i}));
  } else if (f.code === 'Q') {
    const r = rng(41); f.pts = [];
    for (const w of ['a', 'b']) QV[w].forEach(v => f.pts.push({id: f.pts.length, v, w, y: CY - 40 + (r() - 0.5) * 120}));
  } else if (f.code !== 'M') {
    const n = {W: [14, 18], R: [15, 15], T: [16, 14], N: [15, 12], B: [15, 15], J: [15, 13], U: [14, 14], S: [14, 15], L: [16, 16], G: [16, 16], A: [18, 14], H: [18, 12], X: [15, 14], Y: [15, 14], Z: [15, 15], I: [17, 12], E: [15, 15], C: [15, 14]}[f.code];
    f.pts = cloud(n[0], n[1], {W: 11, R: 12, T: 13, N: 14, B: 15, J: 16, U: 17, S: 18, L: 19, G: 20, A: 21, H: 22, X: 24, Y: 25, Z: 26, I: 27, E: 28, C: 29}[f.code]);
  }
  if (f.code === 'I') f.padders = new Set(f.pts.filter(p => p.w === 'a').slice(1, 6).map(p => p.id));
  if (f.code === 'H') { const r = rng(8); f.noise = new Set(); while (f.noise.size < 8) f.noise.add(f.pts[Math.floor(r() * f.pts.length)].id); }
}

// ------------------------------------------------------------------ self-check: every step has the text it needs
function validate() {
  const bad = [];
  for (const f of FAM) for (const kind of f.kinds) {
    const i = titleIdx(f, kind);
    if (!f.titles[i] || !f.brackets[i]) bad.push(`${f.code} ${kind}: missing title or bracket`);
    if ((kind === 'cautious' || kind === 'trigger') && !f.add) bad.push(`${f.code} ${kind}: missing add`);
    if (kind === 'see' && !f.see) bad.push(`${f.code} see: missing see`);
    if (!B[f.code]) bad.push(`${f.code}: no builder`);
  }
  return bad;
}
