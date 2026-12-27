// Start with plain resource links. When enhanced, reuse the standalone pages so the
// schedule, study lists, activity links and grading language stay in sync.
(() => {
  'use strict';
  const pick = (root, selector) => {
    const el = root.querySelector(selector);
    if (!el) throw Error(selector);
    return el;
  };
  function loadContent(doc, kind) {
    if (kind === 'schedule') return pick(doc, 'main table');
    if (kind === 'topics') return pick(doc, '.topic-columns');
    if (kind === 'rubric') {
      const article = document.createElement('div');
      article.className = 'criteria';
      const rubric = pick(doc, 'main');
      const header = pick(rubric, 'header');
      pick(header, 'nav').remove();
      const h = pick(header, 'h1');
      const title = document.createElement('h4');
      title.textContent = h.textContent;
      h.replaceWith(title);
      article.append(...rubric.childNodes);
      return article;
    }
    const list = document.createElement('div');
    list.className = 'lesson-index';
    const source = pick(doc, '#labs');
    const instructions = pick(source, '.student');
    list.append(instructions);
    const visitor = source.querySelector('.visitor');
    if (visitor) list.append(visitor);
    source.querySelectorAll('.entry').forEach(entry => {
      const item = pick(entry, '.description');
      pick(item, 'p').remove();
      const title = pick(item, 'h3');
      const name = document.createElement('strong');
      name.textContent = title.textContent;
      title.replaceWith(name);
      list.append(item);
    });
    if (!list.querySelector('.activity')) throw Error('missing activities');
    return list;
  }

  function controls(row) {
    const series = row.closest('.course-info');
    const id = row.dataset.panels;
    let shown;
    const group = [];
    function close(entry, returnFocus) {
      entry.toggle.setAttribute('aria-expanded', 'false');
      entry.panel.hidden = true;
      shown = null;
      if (returnFocus) entry.toggle.focus();
    }
    function reveal(entry) {
      if (shown === entry) return close(entry, false);
      if (shown) close(shown, false);
      shown = entry;
      entry.toggle.setAttribute('aria-expanded', 'true');
      entry.panel.hidden = false;
      // Leave the chosen row where it is unless the contents would open off-screen.
      if (row.getBoundingClientRect().bottom > innerHeight - 160) {
        row.scrollIntoView({block: 'start', behavior: 'instant'});
      }
      if (entry.body.childElementCount || !entry.url || entry.pending) return;
      entry.pending = true;
      entry.body.setAttribute('aria-busy','true');
      entry.body.textContent = 'Opening…';
      fetch(entry.url, {mode:'same-origin'}).then(response => {
        if (!response.ok) throw Error('unavailable');
        return response.text();
      }).then(text => {
        const doc = new DOMParser().parseFromString(text, 'text/html');
        const content = loadContent(doc, entry.kind);
        content.querySelectorAll('script,style,iframe,object,embed').forEach(el => el.remove());
        content.querySelectorAll('a[href]').forEach(a => a.href = new URL(a.getAttribute('href'),entry.url).href);
        entry.body.replaceChildren(content);
        if (shown === entry && document.activeElement === entry.toggle &&
            row.getBoundingClientRect().bottom > innerHeight - 160) {
          row.scrollIntoView({block:'start', behavior:'instant'});
        }
      }).catch(() => {
        entry.body.textContent = 'This preview is unavailable. Use the page link above.';
      }).finally(() => {
        entry.body.removeAttribute('aria-busy');
        entry.pending = false;
      });
    }
    function add(link, kind, source) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'fold-button';
      toggle.textContent = link.textContent;
      toggle.id = id+'-'+kind;
      const panel = document.createElement('section');
      panel.className = 'fold-panel as-'+kind;
      panel.hidden = true;
      panel.id = toggle.id+'-panel';
      panel.setAttribute('aria-labelledby', toggle.id);
      panel.dataset.kind = kind;
      toggle.setAttribute('aria-controls',panel.id);
      toggle.setAttribute('aria-expanded','false');
      const bar = document.createElement('div');
      bar.className = 'panel-head';
      const heading = document.createElement('strong');
      heading.textContent = kind === 'labs' ? (id.endsWith('4870') ? 'Market Day' : 'Discovery Labs') :
        kind === 'principles' ? 'Decision Principles' : toggle.textContent;
      bar.append(heading);
      if (!source) {
        const full = document.createElement('a');
        full.href = link.href;
        full.textContent = 'Full page ↗';
        full.target = '_blank';
        full.rel = 'noopener';
        full.setAttribute('aria-label', toggle.textContent+' · open full page in a new tab');
        bar.append(full);
      }
      const body = document.createElement('div');
      body.className = 'fold-content';
      panel.append(bar, body);
      if (source) {
        link.remove();
        body.append(...source.childNodes);
        source.remove();
        row.append(toggle);
      } else link.replaceWith(toggle);
      const entry = {kind, body, panel, toggle, url:link.href};
      const done = document.createElement('button');
      done.type = 'button';
      done.textContent = 'Close '+toggle.textContent.toLowerCase();
      done.className = 'close-fold';
      done.onclick = () => close(entry,true);
      panel.append(done);
      (group.length ? group[group.length-1].panel : row).after(panel);
      group.push(entry);
      toggle.onclick = () => reveal(entry);
      panel.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.preventDefault(); close(entry,true); }
      });
    }
    row.querySelectorAll('a[data-kind]').forEach(a => add(a,a.dataset.kind));
    const models = series && series.querySelector('details.principles');
    if (models) add(models.querySelector('summary'),'principles',models);
    row.addEventListener('keydown', e => { if (e.key === 'Escape' && shown) close(shown,true); });
  }
  if (window.fetch && window.DOMParser) document.querySelectorAll('[data-panels]').forEach(controls);
})();
