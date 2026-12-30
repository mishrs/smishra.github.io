// The tab belongs to the browser and can differ from the page theme.
(() => {
  const icons = [...document.querySelectorAll('link[rel="icon"][data-dark-icon]')];
  if (!icons.length) return;
  const light = icons.map(icon => icon.getAttribute('href'));
  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  function syncIcons() {
    icons.forEach((icon, i) => {
      const href = scheme.matches ? icon.dataset.darkIcon : light[i];
      if (icon.getAttribute('href') !== href) icon.href = href;
    });
  }
  syncIcons();
  scheme.addEventListener('change', syncIcons);
})();

// Light/dark toggle: the circular control. Pressed (aria-pressed="true") = light theme.
// The theme is first set by the inline script in each page's <head> (saved choice, else light),
// so the page never flashes the wrong colours. Printing always uses the light theme.
(function () {
  var root = document.documentElement;
  function current() { return root.dataset.theme === 'dark' ? 'dark' : 'light'; }
  function apply(t, save) {
    root.dataset.theme = t;
    var b = document.querySelector('.theme');
    if (b) b.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
    if (save) { try { localStorage.setItem('theme', t); } catch (e) {} }
    document.dispatchEvent(new Event('themechange'));
  }
  apply(current(), false);
  var btn = document.querySelector('.theme');
  if (btn) btn.addEventListener('click', function () { apply(current() === 'dark' ? 'light' : 'dark', true); });
  var before = null;
  window.addEventListener('beforeprint', function () { before = current(); root.dataset.theme = 'light'; });
  window.addEventListener('afterprint', function () { if (before) root.dataset.theme = before; before = null; });
})();

// The Teaching link still opens the overview without JavaScript.
(function () {
  // Student activities also run as self-contained downloads. Isolate the online
  // menu from their worksheet, quiz and game styles and preserve offline play.
  const course = document.currentScript?.dataset.classroom;
  let scope = document;
  if (course) {
    const host = document.createElement('div');
    host.id='class-menu';
    document.body.prepend(host);
    scope = host.attachShadow({mode:'open'});
    scope.innerHTML = `<link rel="stylesheet" href="/style.css?v=menu-4">
    <style>:host{display:block;position:sticky;top:0;z-index:100;background:var(--paper)}
    header.top{padding-block:8px}
    @media screen{.wrap:has(>header.top){background:#fff}:host([data-theme=dark]) .wrap:has(>header.top){background:var(--black-indigo)}}
    .top nav .sub>div{max-height:calc(100dvh - 70px);overflow:auto}
    @media print{:host{display:none}}</style>
    <div class="wrap"><header class="top" data-course="${course}">
    <a class="house" href="/" aria-label="Home"></a>
    <nav aria-label="Main">
      <ul>
        <li><a href="/research/">Research</a></li>
        <li class="teaching-menu"><a href="/teaching/" aria-current="true">Teaching</a></li>
        <li><a href="/consulting/">Consulting</a></li>
        <li><a href="/lab/">Lab</a></li>
        <li><a href="/personal/">Personal</a></li>
      </ul>
    </nav>
    <button class="theme" type="button" aria-pressed="true" aria-label="Light theme"></button>
  </header></div>`;
    const toggle = document.querySelector('button[data-do="mode"]');
    const themeButton = scope.querySelector('.theme');
    // Only the online classroom shell supplies these screen colours.
    const root=document.documentElement;
    root.dataset.classView=toggle?'market':document.getElementById('page')?'measure':'rubric';
    const sheet=document.createElement('link');
    sheet.rel='stylesheet';sheet.href='/teaching/classroom.css?v=navy-2';document.head.append(sheet);
    let preferred;
    try{preferred=localStorage.getItem('theme')}catch{}
    if (toggle) {
      if(preferred && (preferred==='dark')!==root.classList.contains('dark'))toggle.click();
      toggle.hidden = true;
      const sync = () => {
        const dark = document.documentElement.classList.contains('dark');
        root.dataset.theme=host.dataset.theme=dark?'dark':'light';
        themeButton.setAttribute('aria-pressed',String(!dark));
      };
      sync();
      new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
      themeButton.onclick = () => toggle.click();
      themeButton.addEventListener('click',()=>{
        try{localStorage.setItem('theme',root.classList.contains('dark')?'dark':'light')}catch{}
      });
    } else {
      const switchTo=dark=>{
        root.dataset.theme=host.dataset.theme=dark?'dark':'light';
        themeButton.setAttribute('aria-pressed',String(!dark));
      };
      switchTo(preferred?preferred==='dark':matchMedia('(prefers-color-scheme:dark)').matches);
      themeButton.onclick=()=>{
        switchTo(root.dataset.theme!=='dark');
        try{localStorage.setItem('theme',root.dataset.theme)}catch{}
      };
    }
  }
  const bar = scope.querySelector('.top');
  if (bar && window.ResizeObserver) {
    const measure = () => document.documentElement.style.setProperty('--bar-height',bar.offsetHeight+'px');
    new ResizeObserver(measure).observe(bar);
    measure();
  }
  const list = bar?.querySelector('nav ul');
  if (!list) return;
  const more = document.createElement('li');
  more.className = 'menu more';
  more.innerHTML = `<button type="button" aria-label="Menu">
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M2 5h16M2 10h16M2 15h16" fill="none" stroke="currentColor" stroke-width="1.75"/>
    </svg></button><div class="sub" id="more-links"><div></div></div>`;
  const links = more.querySelector('.sub>div');
  list.querySelectorAll(':scope > li > a').forEach(link => links.append(link.cloneNode(true)));
  const smallest=matchMedia('(max-width:410px)');
  function updateMore(){
    const active=links.querySelector('a[aria-current]');
    const hiddenInBar=active && active.pathname!=='/teaching/' &&
      (smallest.matches || active.pathname!=='/research/');
    if(hiddenInBar) more.firstChild.setAttribute('aria-current','true');
    else more.firstChild.removeAttribute('aria-current');
  }
  smallest.addEventListener('change',updateMore);
  updateMore();
  list.append(more);
  list.classList.add('enhanced');
  // Teaching stays a direct link. Hover or ArrowDown reveals the shortcuts.
  const teaching = list.querySelector('.teaching-menu');
  if (teaching) {
    teaching.insertAdjacentHTML('beforeend', `
      <div class="sub" id="teaching-links"><div>
        <a href="/teaching/#mcs4870">MCS*4870 · AI</a>
        <a href="/teaching/#mcs4880">MCS*4880 · Negotiation</a>
        <a href="/library/">Decision Principles</a>
      </div></div>`);
    const mark = () => {
      for (const link of teaching.querySelectorAll('.sub a')) {
        if (link.pathname === location.pathname && (link.pathname === '/library/' || link.hash === location.hash))
          link.setAttribute('aria-current','page');
        else link.removeAttribute('aria-current');
      }
    };
    mark();
    new MutationObserver(mark).observe(bar,{attributes:true,attributeFilter:['data-course']});
  }
  const menus = [more,teaching].filter(Boolean);
  for (const menu of menus) {
    const trigger = menu.querySelector(':scope > :is(a,button)'), panel = menu.querySelector('.sub');
    trigger.setAttribute('aria-controls',panel.id);
    trigger.setAttribute('aria-expanded','false');
    let pinned = false;
    function place() {
      panel.style.marginLeft = '';
      const r = panel.getBoundingClientRect();
      panel.style.marginLeft = Math.max(12-r.left, Math.min(0,document.documentElement.clientWidth-r.right-12))+'px';
    }
    function show() {
      for (const other of menus) if (other !== menu) other.dispatchEvent(new Event('dismiss'));
      trigger.setAttribute('aria-expanded','true');
      place();
    }
    function close() {
      pinned = false;
      trigger.setAttribute('aria-expanded','false');
    }
    menu.addEventListener('dismiss',close);
    if (menu === more) trigger.addEventListener('click', () => {
      if (pinned) return close();
      pinned = true;
      show();
    });
    menu.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') show();
    });
    menu.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse' && !panel.contains(scope.activeElement)) close();
    });
    trigger.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault();
      pinned = true;
      show();
      Array.from(panel.querySelectorAll('a')).find(a=>a.getClientRects().length)?.focus();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
        if (menu.contains(scope.activeElement)) trigger.focus();
        close();
      }
    });
    function outside(e) { if (!e.composedPath().includes(menu)) close(); }
    document.addEventListener('pointerdown',outside);
    document.addEventListener('focusin',outside);
    menu.addEventListener('click', e => {
      if (e.target.closest('a')) {
        if (panel.contains(scope.activeElement)) trigger.focus({preventScroll:true});
        close();
      }
    });
    window.addEventListener('resize',close);
    window.addEventListener('pagehide',close);
  }

})();
