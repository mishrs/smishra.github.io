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
  const list = document.querySelector('.top nav ul');
  if (!list) return;
  const teaching = list.querySelector('.teaching-menu');
  if (!teaching) return;
  const more = document.createElement('li');
  more.className = 'menu more';
  more.innerHTML = '<button type="button">More</button><div class="sub" id="more-links"><div></div></div>';
  list.querySelectorAll('li:nth-child(n+3) a').forEach(link => {
    more.querySelector('.sub>div').append(link.cloneNode(true));
  });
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
  link.replaceWith(button);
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
        if (menu.contains(document.activeElement)) trigger.focus();
        close();
      }
    });
    function outside(e) { if (!menu.contains(e.target)) close(); }
    document.addEventListener('pointerdown',outside);
    document.addEventListener('focusin',outside);
    panel.addEventListener('click',close);
    window.addEventListener('resize',close);
    window.addEventListener('pagehide',close);
  }

  const courses = document.querySelector('.course-nav');
  if (!courses) return;
  const overview = document.querySelector('main.teaching.portfolio');
  function update() {
    const active = overview ? (location.hash.match(/^#mcs(4870|4880)$/) || [])[1] || 'all' : courses.dataset.course;
    for (const a of document.querySelectorAll('.course-nav a, #teaching-links [data-course]')) {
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
    const top = window.scrollY;
    if (location.hash !== a.hash) history.pushState(null,'',a.href);
    update();
    if (a.closest('#teaching-links')) {
      courses.querySelector('[aria-current]').focus({preventScroll:true});
    }
    // Cancel any pending smooth scroll to the old position of a menu link.
    window.scrollTo({top,behavior:'instant'});
  }
  courses.addEventListener('click',selectClass);
  document.getElementById('teaching-links').addEventListener('click',selectClass);
  const back = document.querySelector('footer a[href="#"]');
  if (back) back.addEventListener('click', e => {
    if (e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const selected = courses.querySelector('[aria-current]');
    if (!selected) return;
    e.preventDefault();
    selected.focus({preventScroll:true});
    window.scrollTo({top:0});
  });
  window.addEventListener('popstate',update);
  window.addEventListener('hashchange',update);
})();
