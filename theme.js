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
    scope.innerHTML = `<link rel="stylesheet" href="/style.css?v=appbar-3">
    <style>:host{display:block;position:sticky;top:0;z-index:100;background:var(--paper);border-bottom:1px solid var(--line)}
    header.top{padding-block:8px}.top nav .sub>div{max-height:calc(100dvh - 70px);overflow:auto}
    @media print{:host{display:none}}</style>
    <div class="wrap"><header class="top" data-course="${course}">
    <a class="house" href="/" aria-label="Home" title="Home">
      <img src="/brand/Groove-C.svg" width="40" height="40" alt="">
    </a>
    <nav aria-label="Main">
      <ul>
        <li><a href="/research/">Research</a></li>
        <li class="menu teaching-menu">
          <a href="/teaching/" aria-current="page">Teaching</a>
          <div class="sub" id="teaching-links"><div>
            <a href="/teaching/#mcs4870" data-course="4870">MCS*4870 · AI</a>
            <a href="/teaching/#mcs4880" data-course="4880">MCS*4880 · Negotiation</a>
            <a href="/library/">Decision Principles</a>
          </div></div>
        </li>
        <li class="menu"><a href="/consulting/">Consulting</a><div class="sub"><div><a href="/consulting/#simulations">Sales performance</a></div></div></li>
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
  const logo = bar?.querySelector('.house');
  function homeLink(size) {
    const home=document.createElement('a');
    home.href='/';
    home.title='Home';
    home.setAttribute('aria-label','Home');
    const mark=document.createElement('img');
    mark.src='/brand/Groove-C.svg';
    mark.alt='';
    mark.width=mark.height=size;
    home.append(mark);
    return home;
  }
  if (logo) {
    const home=homeLink(40);
    home.className='house';
    const narrow=matchMedia('(max-width:650px)');
    const fit=()=>{home.style.display=narrow.matches?'none':'inline-flex'};
    fit();
    narrow.addEventListener('change',fit);
    bar.prepend(home);
    logo.href='/teaching/present/';
    logo.title='Present lectures';
    logo.setAttribute('aria-label',logo.title);
    logo.removeAttribute('target');
    logo.innerHTML=`<svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none"
      stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2" y="6.5" width="24" height="15" rx="3"/>
      <circle cx="18.5" cy="14" r="4.5" fill="var(--saffron)" stroke="var(--petrol)"/>
      <path d="M5.8 12.5h4.5m-4.5 3h4.5M7 21.5v2m14-2v2"/>
      <circle cx="17.4" cy="12.9" r="1.3" stroke="none" fill="var(--porcelain)"/>
    </svg>`;
    logo.style.marginRight='0';
    bar.append(logo);
  }
  if (bar && window.ResizeObserver) {
    const measure = () => document.documentElement.style.setProperty('--bar-height',bar.offsetHeight+'px');
    new ResizeObserver(measure).observe(bar);
    measure();
  }
  const list = scope.querySelector('.top nav ul');
  if (!list) return;
  const teaching = list.querySelector('.teaching-menu');
  if (!teaching) return;
  const more = document.createElement('li');
  more.className = 'menu more';
  more.innerHTML = '<button type="button">More</button><div class="sub" id="more-links"><div></div></div>';
  list.querySelectorAll('li:nth-child(n+3) a').forEach(link => {
    more.querySelector('.sub>div').append(link.cloneNode(true));
  });
  more.querySelector('.sub>div').prepend(homeLink(32));
  if (more.querySelector('[aria-current]')) more.firstChild.setAttribute('aria-current','true');
  list.append(more);
  list.classList.add('enhanced');
  const link = teaching.firstElementChild;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = link.textContent;
  if (link.hasAttribute('aria-current') || teaching.querySelector('.sub [aria-current]')) {
    button.setAttribute('aria-current','true');
  }
  // Keep the original destination available after enhancing the label into a menu.
  link.replaceWith(button);
  link.textContent='Teaching home';
  link.dataset.course='all';
  link.removeAttribute('aria-current');
  teaching.querySelector('#teaching-links>div').prepend(link);
  for (const menu of [teaching,more]) {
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
      trigger.setAttribute('aria-expanded','true');
      place();
    }
    function close() {
      pinned = false;
      trigger.setAttribute('aria-expanded','false');
    }
    trigger.addEventListener('click', () => {
      if (pinned) return close();
      pinned = true;
      show();
    });
    menu.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') show();
    });
    menu.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse' && !panel.contains(document.activeElement)) close();
    });
    trigger.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault();
      pinned = true;
      show();
      panel.querySelector('a').focus();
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
    panel.addEventListener('click',close);
    window.addEventListener('resize',close);
    window.addEventListener('pagehide',close);
  }

  const courses = scope.querySelector('.top[data-course]');
  if (!courses || document.body.hasAttribute('data-teaching-app')) return;
  const overview = document.querySelector('main.teaching.portfolio');
  function update() {
    const active = overview ? (location.hash.match(/^#mcs(4870|4880)$/) || [])[1] || 'all' : courses.dataset.course;
    for (const a of scope.querySelectorAll('#teaching-links [data-course]')) {
      if (a.dataset.course === active) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    if (!overview) return;
    overview.querySelector('.intro').hidden = active !== 'all';
    overview.querySelectorAll('.course-info').forEach(section => {
      section.hidden = active !== 'all' && section.id !== 'mcs'+active;
    });
    overview.classList.toggle('single-course',active !== 'all');
    document.title = active === 'all' ? 'Teaching | Sandeep Mishra' : 'MCS*'+active+' | Sandeep Mishra';
  }
  update();
  if (!overview) return;
  // A class fragment selects a view. Native anchor navigation scrolls to the old
  // position of that class before the other content has been hidden.
  function selectClass(e) {
    const a = e.target.closest('a[data-course]');
    if (!a || !['4870','4880'].includes(a.dataset.course) || e.defaultPrevented ||
        e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null,'',a.href);
    update();
    button.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  }
  document.getElementById('teaching-links').addEventListener('click',selectClass);
  window.addEventListener('popstate',update);
  window.addEventListener('hashchange',update);
})();
