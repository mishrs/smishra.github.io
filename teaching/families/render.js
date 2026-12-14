// renderer: dots and lines persist between steps and glide to new positions (CSS transitions);
// everything else (titles, pills, labels, rows) is redrawn at each step and fades in.
const svg = document.getElementById('s');
const G = {}; ['band', 'stat', 'lines', 'dots', 'rows'].forEach(k => { G[k] = document.createElementNS(NS, 'g'); svg.appendChild(G[k]); });
let famIdx = 0, step = 0, curFam = null;
let formal = false;                                       // bowtie toggle: casual questions or formal theory names
try { formal = localStorage.getItem('families-formal') === '1'; } catch (e) {}

function el(tag, attrs = {}, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function txt(parent, x, y, s, o = {}) {
  const t = el('text', {x, y, 'font-family': o.font || SANS, 'font-size': o.size || 20, fill: o.fill || COL.DARK, 'text-anchor': o.anchor || 'start',
    'font-weight': o.weight || 400, 'font-style': o.italic ? 'italic' : 'normal', 'dominant-baseline': 'central'}, parent);
  t.textContent = s; return t;
}
function pill(parent, x, y, s, bg, fg, o = {}) {
  const g = el('g', {}, parent), h = o.h || 40, size = o.size || 19;
  const t = txt(g, 0, y, s, {size, fill: fg, anchor: 'middle', font: SANS});
  const w = o.w || Math.max(o.minw || 0, t.getComputedTextLength() + 2 * (o.pad || 20));
  const cx = o.anchor === 'left' ? x + w / 2 : x;
  t.setAttribute('x', cx);
  const r = el('rect', {x: cx - w / 2, y: y - h / 2, width: w, height: h, rx: h / 2, fill: bg, stroke: o.outline || 'none', 'stroke-width': o.outline ? 1.5 : 0});
  g.insertBefore(r, t); return w;
}

function dotEl(id) {
  let g = document.getElementById('d-' + id);
  if (!g) { g = el('g', {id: 'd-' + id, class: 'd'}, G.dots);
    el('circle', {r: 17, fill: COL.YELLOW, class: 'halo', opacity: 0}, g);
    el('circle', {r: 14, fill: 'none', 'stroke-width': 2.2, class: 'ring', opacity: 0}, g);
    el('circle', {r: 9.5, class: 'core', fill: COL.MID, stroke: '#fff', 'stroke-width': 1.2}, g); }
  return g;
}
function setDot(d) {
  const g = dotEl(d.id); g.style.transform = `translate(${d.x}px, ${d.y}px)`;
  const [halo, ring, core] = g.children;
  const st = d.st;
  g.style.opacity = st === 'hidden' ? 0 : st === 'faint' ? 0.28 : 1;
  halo.setAttribute('opacity', st === 'mistake' || st === 'ghost' ? 1 : 0);
  ring.setAttribute('opacity', st === 'confirmed' ? 1 : 0); ring.setAttribute('stroke', d.fill);
  core.setAttribute('fill', st === 'ghost' ? '#fff' : d.fill);
  core.setAttribute('stroke', st === 'mistake' ? COL.DARK : st === 'ghost' ? COL.PINK : '#fff');
  core.setAttribute('stroke-width', st === 'mistake' ? 2.6 : st === 'ghost' ? 2.6 : 1.2);
  core.setAttribute('stroke-dasharray', st === 'ghost' ? '3 3' : 'none');
}
function setLine(id, x, o = {}) {
  let g = document.getElementById('l-' + id);
  if (!g) { g = el('g', {id: 'l-' + id, class: 'ln'}, G.lines); el('line', {x1: 0, x2: 0, y1: o.y0 || 262, y2: o.y1 || 482, stroke: o.col || COL.DARK, 'stroke-width': o.w || 3, 'stroke-linecap': 'round', 'stroke-dasharray': o.dash || 'none'}, g); }
  g.style.transform = `translateX(${x}px)`; g.style.opacity = 1; g.dataset.live = 1;
}

function legend(parent) {
  const x = 1060;
  el('circle', {cx: x, cy: 330, r: 14, fill: 'none', stroke: COL.MID, 'stroke-width': 2.2}, parent); el('circle', {cx: x, cy: 330, r: 9.5, fill: COL.MID, stroke: '#fff'}, parent);
  txt(parent, x + 26, 330, 'confirmed', {size: 19});
  el('circle', {cx: x, cy: 372, r: 17, fill: COL.YELLOW}, parent); el('circle', {cx: x, cy: 372, r: 9.5, fill: COL.MID, stroke: COL.DARK, 'stroke-width': 2.6}, parent);
  txt(parent, x + 26, 372, 'mistake', {size: 19});
}

function rowsD(f, kind) {
  if (kind === 'claim0') return [['tentatively', f.tentative[0], COL.CYAN]];
  if (kind === 'poke0') return [['tentatively', f.tentative[0], COL.CYAN], ['doubt if', f.rethink[0], COL.YELLOW]];
  if (kind === 'split') return [['look closer', f.look, COL.DARK]];
  return rowsFor(f, kind);
}

function draw() {
  const f = FAM[famIdx], kind = f.kinds[step];
  if (curFam !== f.code) { G.dots.innerHTML = ''; G.lines.innerHTML = ''; curFam = f.code; }
  const S = B[f.code](f, kind);
  // band
  G.band.innerHTML = ''; el('rect', {x: 0, y: 0, width: 14, height: 720, fill: PARTCOL[f.part]}, G.band);
  // static layer
  G.stat.innerHTML = ''; const st = el('g', {class: 'fade'}, G.stat);
  const ti = titleIdx(f, kind);
  if (formal) txt(st, 72, 82, f.brackets[ti], {font: SERIF, italic: true, size: 30, fill: COL.BLUE});
  else txt(st, 72, 82, f.titles[ti], {size: 28, fill: COL.BLUE});
  const abstract = kind === 'abstract';
  if (!abstract) pill(st, C, 152, f.scenario, COL.DARK, '#fff', {h: 44, size: 21, pad: 24});
  const pair = abstract ? f.abstract : f.bins, keep = f.code === 'D' ? null : keepOf(kind);
  const ws = pair.map(p => { const t = txt(st, 0, -99, p, {size: 19}); const w = t.getComputedTextLength() + 44; t.remove(); return w; });
  const wmax = Math.max(...ws);
  [[pair[0], C - wmax / 2 - 8, COL.CYAN, 'a'], [pair[1], C + wmax / 2 + 8, COL.PINK, 'b']].forEach(([p, x, c, side]) => {
    if (keep && keep !== side) pill(st, x, 208, p, '#fff', COL.MID, {w: wmax, outline: COL.LIGHT});
    else pill(st, x, 208, p, c, COL.DARK, {w: wmax});
  });
  if (!abstract) { txt(st, 72, 252, f.dot, {size: 16, fill: COL.MID}); legend(st); }
  // dots and lines
  const seen = new Set();
  for (const d of S.dots) { setDot(d); seen.add('d-' + d.id); }
  for (const g of [...G.dots.children]) if (!seen.has(g.id)) g.style.opacity = 0;
  for (const g of G.lines.children) g.dataset.live = 0;
  for (const l of S.lines || []) setLine(l.id, l.x);
  (S.judges || []).forEach((x, k) => setLine('j' + k, x, {dash: '7 6', col: COL.MID, w: 2}));
  if (S.their !== undefined) setLine('their', S.their, {dash: '7 6', col: COL.CORAL, w: 2.5});
  for (const g of G.lines.children) if (g.dataset.live !== '1') g.style.opacity = 0;
  if (S.their !== undefined) txt(st, S.their + 10, S.theirY || 474, S.theirLabel || "what they'll believe →", {size: 15, fill: COL.CORAL});
  if (S.axis) S.axis.forEach(([x, s]) => txt(st, x, 506, s, {size: 17, fill: COL.MID, anchor: 'middle'}));
  if (S.youLabel) txt(st, S.youLabel.x + 22, 470, S.youLabel.text, {size: 15, fill: COL.DARK});
  if (S.hline) { el('line', {x1: S.hline.x0, x2: S.hline.x1, y1: S.hline.y, y2: S.hline.y, stroke: COL.MID, 'stroke-width': 2, 'stroke-dasharray': '7 6'}, st);
    txt(st, S.hline.x0 - 10, S.hline.y, S.hline.label, {size: 15, fill: COL.MID, anchor: 'end'}); }
  if (S.rowlabels) S.rowlabels.forEach(([s, y]) => txt(st, 345, y, s, {size: 18, fill: COL.MID, anchor: 'end'}));
  if (S.note) txt(st, S.note.x, S.note.y, S.note.text, {size: 15, fill: COL.MID, anchor: S.note.anchor || 'start'});
  if (S.bracket) { const b = S.bracket; el('path', {d: `M${b.x0} 478 v-8 H${b.x1} v8`, fill: 'none', stroke: COL.MID, 'stroke-width': 1.5}, st);
    txt(st, b.x1 + 10, 470, b.text, {size: 15, fill: COL.MID}); }
  if (S.cost) { const w = Math.max(0, 7 * S.cost.n);
    el('rect', {x: C - w / 2, y: 527, width: w, height: 9, rx: 4.5, fill: COL.MID}, st);
    txt(st, C + Math.max(w / 2, 0) + 12, 531, S.cost.label, {size: 15, fill: COL.MID}); }
  if (S.bars && S.barsVisible) S.bars.forEach(([lab, v], k) => { const y = 432 + k * 52;
    txt(st, 1046, y - 14, lab, {size: 15, fill: COL.MID});
    el('rect', {x: 1046, y: y, width: 170, height: 12, rx: 6, fill: COL.LIGHT}, st);
    el('rect', {x: 1046, y: y, width: 170 * v, height: 12, rx: 6, fill: COL.MID}, st); });
  // action labels
  if (abstract) {
    txt(st, C - 40, 540, f.acts[0], {font: SERIF, size: 30, anchor: 'end'}); txt(st, C + 40, 540, f.acts[1], {font: SERIF, size: 30});
  } else if (S.acts) {
    const x = Math.max(310, Math.min(975, S.acts.x));
    txt(st, x - 14, 506, '← ' + S.acts.la, {size: 19, anchor: 'end', weight: S.acts.bold === 'a' ? 600 : 400});
    txt(st, x + 14, 506, S.acts.lb + ' →', {size: 19, weight: S.acts.bold === 'b' ? 600 : 400});
  } else if (S.window) {
    txt(st, S.window.x0 - 14, 506, 'earliest you said', {size: 17, anchor: 'end'}); txt(st, S.window.x1 + 14, 506, 'latest you said', {size: 17});
  }
  // rows
  G.rows.innerHTML = ''; const rg = el('g', {class: 'fade'}, G.rows);
  const rows = f.code === 'D' ? rowsD(f, kind) : rowsFor(f, kind);
  rows.forEach(([lab, s, c], i) => { const y = 584 + i * 46;
    pill(rg, 150, y, lab, c, c === COL.DARK ? '#fff' : COL.DARK, {w: 168, h: 36, size: 18, anchor: 'left'});
    txt(rg, 340, y, s, {font: SERIF, size: 26}); });
  // navigation state
  document.getElementById('where').textContent = `${famIdx + 1} of ${FAM.length} · ${formal ? f.formal : f.name} · step ${step + 1} of ${f.kinds.length}`;
  document.querySelectorAll('#fams button').forEach((b, i) => { b.classList.toggle('on', i === famIdx); b.textContent = (i + 1) + ' ' + (formal ? FAM[i].formal : FAM[i].name); });
  const bt = document.getElementById('bowtie'); bt.setAttribute('aria-pressed', formal); bt.querySelector('span').textContent = formal ? 'formal' : 'casual';
  const pips = document.getElementById('pips'); pips.innerHTML = '';
  f.kinds.forEach((_, i) => { const p = document.createElement('span'); p.className = 'pip' + (i === step ? ' on' : ''); p.onclick = () => { step = i; draw(); }; pips.appendChild(p); });
}

function go(df, ds) {
  if (df) { famIdx = (famIdx + df + FAM.length) % FAM.length; step = 0; }
  else { step += ds; const n = FAM[famIdx].kinds.length;
    if (step >= n) { famIdx = (famIdx + 1) % FAM.length; step = 0; } else if (step < 0) { famIdx = (famIdx - 1 + FAM.length) % FAM.length; step = FAM[famIdx].kinds.length - 1; } }
  draw();
}
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;   // let a focused button handle its own press
  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { go(0, 1); e.preventDefault(); }
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { go(0, -1); e.preventDefault(); }
  else if (e.key === 'f') { fullBtn.click(); }
  else if (e.key === 'ArrowDown') { go(1, 0); e.preventDefault(); } else if (e.key === 'ArrowUp') { go(-1, 0); e.preventDefault(); }
});
const fb = document.getElementById('fams');
FAM.forEach((f, i) => { const b = document.createElement('button'); b.textContent = (i + 1) + ' ' + f.name; b.onclick = () => { famIdx = i; step = 0; draw(); }; fb.appendChild(b); });
svg.addEventListener('click', () => go(0, 1));
document.getElementById('back').onclick = () => go(0, -1);
document.getElementById('next').onclick = () => go(0, 1);
document.getElementById('nextfam').onclick = () => go(1, 0);
const fullBtn = document.getElementById('full'), stage = document.getElementById('stage');
fullBtn.onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen()).catch(() => { fullBtn.textContent = 'full screen unavailable here'; }); };
document.addEventListener('fullscreenchange', () => { fullBtn.textContent = document.fullscreenElement ? '⛶ exit full screen' : '⛶ full screen'; });
document.getElementById('bowtie').onclick = () => { formal = !formal; try { localStorage.setItem('families-formal', formal ? '1' : '0'); } catch (e) {} draw(); };
const q = new URLSearchParams(location.search); famIdx = +(q.get('f') || 0); step = +(q.get('s') || 0);
document.fonts.ready.then(draw);
