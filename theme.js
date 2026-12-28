// Light/dark toggle: the bulb in the header. Lit bulb (aria-pressed="true") = light theme.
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
    scope.innerHTML = `<link rel="stylesheet" href="/style.css?v=menu-3">
    <style>:host{display:block;position:sticky;top:0;z-index:100;background:var(--paper)}
    header.top{padding-block:8px}
    @media screen{.wrap:has(>header.top){background:#fff}:host([data-theme=dark]) .wrap:has(>header.top){background:#121212}}
    .top nav .sub>div{max-height:calc(100dvh - 70px);overflow:auto}
    @media print{:host{display:none}}</style>
    <div class="wrap"><header class="top" data-course="${course}">
    <a class="house" href="/" aria-label="Home" title="Home">
      Home
    </a>
    <nav aria-label="Main">
      <ul>
        <li><a href="/research/">Research</a></li>
        <li class="teaching-menu"><a href="/teaching/" aria-current="page">Teaching</a></li>
        <li><a href="/consulting/">Consulting</a></li>
        <li><a href="/lab/">Lab</a></li>
        <li><a href="/personal/">Personal</a></li>
        </ul>
    </nav>
    <button class="theme" type="button" aria-pressed="true" aria-label="Light theme" title="Lights on or off">
      <svg viewBox="0 0 15 21" aria-hidden="true"><path class="glass" d="M7.5 1.2a5.6 5.6 0 0 0-3.3 10.1c.7.5 1.1 1.3 1.1 2.1v1.3h4.4v-1.3c0-.8.4-1.6 1.1-2.1A5.6 5.6 0 0 0 7.5 1.2Z"/><path d="M5.4 17.3h4.2M6 19.6h3"/></svg>
    </button>
  </header></div>`;
    const toggle = document.querySelector('button[data-do="mode"]');
    const bulb = scope.querySelector('.theme');
    // Only the online classroom shell supplies these screen colours.
    const root=document.documentElement;
    root.dataset.classView=toggle?'market':document.getElementById('page')?'measure':'rubric';
    const sheet=document.createElement('link');
    sheet.rel='stylesheet';sheet.href='/teaching/classroom.css?v=1';document.head.append(sheet);
    let preferred;
    try{preferred=localStorage.getItem('theme')}catch{}
    if (toggle) {
      if(preferred && (preferred==='dark')!==root.classList.contains('dark'))toggle.click();
      toggle.hidden = true;
      const sync = () => {
        const dark = document.documentElement.classList.contains('dark');
        root.dataset.theme=host.dataset.theme=dark?'dark':'light';
        bulb.setAttribute('aria-pressed',String(!dark));
      };
      sync();
      new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
      bulb.onclick = () => toggle.click();
      bulb.addEventListener('click',()=>{
        try{localStorage.setItem('theme',root.classList.contains('dark')?'dark':'light')}catch{}
      });
    } else {
      const switchTo=dark=>{
        root.dataset.theme=host.dataset.theme=dark?'dark':'light';
        bulb.setAttribute('aria-pressed',String(!dark));
      };
      switchTo(preferred?preferred==='dark':matchMedia('(prefers-color-scheme:dark)').matches);
      bulb.onclick=()=>{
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
  const list = scope.querySelector('.top nav ul');
  if (!list) return;
  // The six direct links remain available if scripts are disabled.
  if (bar.hasAttribute('data-direct')) {
    const home = list.querySelector('a.house');
    const item = home.parentElement;
    bar.prepend(home);
    item.remove();
    bar.removeAttribute('data-direct');
  }
  const more = document.createElement('li');
  more.className = 'menu more';
  more.innerHTML = '<button type="button">More</button><div class="sub" id="more-links"><div></div></div>';
  list.querySelectorAll('li:first-child a,li:nth-child(n+3) a').forEach(link => {
    more.querySelector('.sub>div').append(link.cloneNode(true));
  });
  const smallest=matchMedia('(max-width:410px)');
  function updateMore(){
    const active=more.querySelector('a[aria-current]');
    if(active&&(smallest.matches||active.pathname!=='/research/'))more.firstChild.setAttribute('aria-current','true');
    else more.firstChild.removeAttribute('aria-current');
  }
  smallest.addEventListener('change',updateMore);
  updateMore();
  list.append(more);
  list.classList.add('enhanced');
  // The whole label opens the menu. Without JavaScript it links to the overview.
  const teaching = list.querySelector('.teaching-menu');
  if (teaching) {
    const overview = teaching.querySelector('a');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = overview.textContent;
    if (overview.hasAttribute('aria-current')) button.setAttribute('aria-current','true');
    overview.replaceWith(button);
    teaching.insertAdjacentHTML('beforeend', `
      <div class="sub" id="teaching-links"><div>
        <a href="/teaching/#mcs4870">MCS*4870 · AI</a>
        <a href="/teaching/#mcs4880">MCS*4880 · Negotiation</a>
        <a href="/library/">Decision Principles</a>
      </div></div>`);
    overview.textContent = 'Teaching overview';
    teaching.querySelector('.sub > div').prepend(overview);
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
    const trigger = menu.querySelector('button'), panel = menu.querySelector('.sub');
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
    trigger.addEventListener('click', () => {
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
