// core: the shared namespace, palette and small helpers every other module uses
'use strict';
window.LIB = {sims: {}, principles: [], shelves: [], chipRows: []};
LIB.NS = 'http://www.w3.org/2000/svg';
LIB.COL = {  // Jewel / Sunset / Acid palette (15 Dec 2026); keys kept from the first palette so the simulations need no edits
  BLUE: '#278D9F', CYAN: '#278D9F', PINK: '#B00978', PURPLE: '#6942A6', CORAL: '#FF7B00', MINT: '#FFB703', YELLOW: '#FFB703',
  APRICOT: '#FFD8B5', CHARTREUSE: '#BDD530', DARK: '#25132D', MID: '#6E5C74', LIGHT: '#E9DCD3'};
LIB.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
LIB.gauss = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
LIB.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
LIB.el = (tag, attrs, parent) => { const e = document.createElementNS(LIB.NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
LIB.txt = (parent, x, y, s, o = {}) => { const t = LIB.el('text', {x, y, 'font-family': 'IBM Plex Sans', 'font-size': o.size || 14,
  fill: o.fill || LIB.COL.MID, 'text-anchor': o.anchor || 'start', 'font-weight': o.weight || 400}, parent); t.textContent = s; return t; };
LIB.moveTo = (g, x, y) => { g.style.transform = `translate(${x}px, ${y}px)`; };
LIB.h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
LIB.scholar = q => 'https://scholar.google.com/scholar?q=' + encodeURIComponent(q);
LIB.store = {get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }};
