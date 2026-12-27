// Shared case and sources. Course and topic navigation stay in the header and library.
'use strict';
LIB.renderPage = (root, p, formal) => {
  const {h} = LIB;
  root.innerHTML = '';
  root.appendChild(h('h1', 'ptitle' + (formal ? ' formal' : ''), formal ? p.name : p.question));
  const subtitle=h('div','subline');
  subtitle.append(h('div','psub',formal ? p.question : p.name));
  root.append(subtitle);

  const stage = h('div', 'stagehost'); root.appendChild(stage);
  const mounted = LIB.playCase(stage,p);
  const foot = h('footer');
  const src = h('details', 'foldable'); src.appendChild(h('summary', '', 'Sources'));
  p.sources.forEach((s, i) => { if (i) src.appendChild(document.createTextNode(' · '));
    const a = h('a', null, s); a.href = LIB.scholar(s.replace(/\(.*?\)/g, '')); a.target = '_blank'; a.rel = 'noopener'; src.appendChild(a); });
  foot.appendChild(src); foot.appendChild(h('span', 'mark', 'sandeepmishra.ca/library'));
  root.appendChild(foot);
  return () => mounted && mounted.destroy();
};
