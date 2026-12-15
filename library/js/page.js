// page: one principle. Its chips (each opens the map filtered by it), the question, the simulation
// (or, until it is built, its everyday case), related principles, and sources. Design notes stay in the sheet.
'use strict';
LIB.findByName = name => { const k = name.toLowerCase().replace(/\s*\(.*?\)/g, '').trim();
  return LIB.principles.find(p => p.name.toLowerCase() === name.toLowerCase())
    || LIB.principles.find(p => p.name.toLowerCase().replace(/\s*\(.*?\)/g, '').trim() === k); };

LIB.renderPage = (root, p, formal, openChip) => {
  const {h} = LIB, fam = LIB.family(p.family);
  root.innerHTML = '';
  const back = h('a', 'back', '← library map'); back.href = '#/'; root.appendChild(back);

  const chips = h('div', 'chips');
  const sh = h('a', 'chip famchip', `${p.family}: ${fam.q}`); sh.href = '#/'; sh.style.borderColor = fam.col; sh.style.background = fam.col + '40';
  chips.appendChild(sh);
  for (const {row, vals} of LIB.chipsOf(p)) for (const v of vals) {
    const b = h('button', 'chip', v); b.title = `show every principle tagged ${v}`;
    b.onclick = () => openChip(row, v); chips.appendChild(b); }
  root.appendChild(chips);

  root.appendChild(h('h1', 'ptitle' + (formal ? ' formal' : ''), formal ? p.name : p.question));
  root.appendChild(h('div', 'psub', formal ? p.question : p.name));

  const stage = h('div', 'stagehost'); root.appendChild(stage);
  let mounted = null;
  if (LIB.sims[p.id]) mounted = LIB.mountStage(stage, LIB.sims[p.id]());
  else {
    const ph = h('div', 'placeholder'); ph.appendChild(LIB.thumb(p, LIB.principles.indexOf(p)));
    const msg = h('div'); msg.appendChild(h('div', 'case', p.scenario)); msg.appendChild(h('div', 'soon', 'simulation coming'));
    ph.appendChild(msg); stage.appendChild(ph);
  }

  const rel = h('div', 'related'); rel.appendChild(h('span', 'rowname', 'related'));
  const seen = new Set([p.id]);
  const add = (q, label) => { if (!q || seen.has(q.id)) return; seen.add(q.id); const on = !!LIB.sims[q.id];
    const a = h(on ? 'a' : 'span', on ? 'rel' : 'rel soon', label || q.name); if (on) a.href = '#/p/' + q.id;
    a.style.borderColor = LIB.family(q.family).col; rel.appendChild(a); };
  p.links.forEach(n => add(LIB.findByName(n)));                          // links come only from the sheet, and run both ways
  root.appendChild(rel);

  const foot = h('footer');
  const src = h('span'); src.appendChild(document.createTextNode('sources: '));
  p.sources.forEach((s, i) => { if (i) src.appendChild(document.createTextNode(' · '));
    const a = h('a', null, s); a.href = LIB.scholar(s.replace(/\(.*?\)/g, '')); a.target = '_blank'; a.rel = 'noopener'; src.appendChild(a); });
  foot.appendChild(src); foot.appendChild(h('span', 'mark', 'sandeepmishra.ca/library'));
  root.appendChild(foot);
  return () => mounted && mounted.destroy();
};
