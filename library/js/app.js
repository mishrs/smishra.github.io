// The two class views and Decision Principles keep one header and one browser history.
// Each public address is still an entry point. Load only the model the visitor opens.
(() => {
  'use strict';
  const top = document.querySelector('.top'), trigger=top.querySelector('.teaching-menu > :is(button,a)');
  const root = document.querySelector('#main'), intro = document.querySelector('.libintro');
  const bow = document.querySelector('#bowtie'), styles=document.querySelector('#principle-styles');
  // Every published principle has a model. Load it on selection.
  LIB.hasModel=id=>LIB.principles.some(item=>item.id===id);
  let courses=document.querySelector('main.teaching'), formal=LIB.store.get('library-formal')==='1';
  let courseRequest, cleanup, revision=0, lastURL, lastMap='/library/', currentModel;
  const pending=new Map();
  function script(src) {
    return new Promise((resolve,reject) => {
      const el=document.createElement('script');
      el.onload=resolve; el.onerror=reject; el.src=src; document.head.append(el);
    });
  }
  function prepareCourses() {
    if (courses) return Promise.resolve();
    if (!courseRequest) courseRequest=fetch('/teaching/').then(async response=>{
      if (!response.ok) throw Error();
      const doc=new DOMParser().parseFromString(await response.text(),'text/html');
      const main=doc.querySelector('main.teaching');
      main.hidden=true;
      const winter=doc.querySelector('#winter-course-header');
      if (winter && !document.querySelector('#winter-course-header')) document.head.append(winter);
      intro.before(main);
      try {
        await Promise.all([script('/teaching/courses.js?v=1'),script('/teaching/panels.js?v=regulars-1')]);
        courses=main;
      } catch (e) {main.remove();throw e;}
    }).catch(e=>{courseRequest=null;throw e;});
    return courseRequest;
  }
  let caseScripts;
  let plates;
  function prepareCases(){
    if (!caseScripts) caseScripts=Promise.all(['cases','evidence','playcase'].map(name=>
      script('/library/js/'+name+'.js?v=plates-3')
    )).catch(err=>{caseScripts=null;throw err});
    // Keep decisions playable if artwork fails to load.
    if(!plates)plates=script('/library/js/choice-art.js?v=plates-3').catch(()=>{plates=null});
    return Promise.all([caseScripts,plates]);
  }
  function model(p) {
    if (LIB.sims[p.id]) return Promise.resolve();
    const file=p.id==='streaks-hot-hand-and-gamblers-fallacy'?'streaks':p.id;
    if (!pending.has(file)) pending.set(file,script('/library/sims/'+file+'.js?v=projector1').then(()=>{
      if (!LIB.sims[p.id]) throw Error();
    }).finally(()=>pending.delete(file)));
    return pending.get(file);
  }
  // Keep the questions in view on phones. Opening Filters exposes the same
  // three independent groups of switches, and does not reset the selection.
  let expanded=false;
  function prepareFilters() {
    const rows=root.querySelector('.chiprows'), families=rows.querySelector('.jumprow');
    const count=rows.querySelectorAll('.chip.on:not(.jump)').length;
    const button=LIB.h('button','show-filters',count?'Filters · '+count:'Filters');
    const panel=LIB.h('div','filter-options');
    panel.id='filter-options';
    button.type='button';
    button.setAttribute('aria-controls',panel.id);
    panel.append(...Array.from(rows.children).filter(el=>el!==families));
    const clear=root.querySelector('.filterline');
    if (clear) panel.append(clear);
    families.append(button);
    rows.append(panel);
    function show(on) {
      expanded=on;
      panel.hidden=!on;
      button.setAttribute('aria-expanded',String(on));
    }
    show(expanded);
    button.onclick=()=>show(!expanded);
    rows.onkeydown=e=>{
      if(e.key==='Escape' && expanded){show(false);button.focus();}
    };
  }
  function labelBow() {
    const title=formal?'Show everyday questions':'Show formal names';
    bow.setAttribute('aria-pressed',String(formal));
    bow.setAttribute('aria-label',title); bow.title=title;
  }
  function positionBow() {
    (root.querySelector('.jumprow, .subline')||intro.querySelector('.kickrow')).append(bow);
    labelBow();
  }
  function visit(href,focus=false,keepScroll=false) {
    const url=new URL(href,location.href);
    if (url.href!==location.href) history.pushState(null,'',url);
    if (focus) trigger.focus({preventScroll:true});
    render(true,keepScroll);
  }
  function filter(selection) {
    const params=new URLSearchParams(selection).toString();
    const focused=document.activeElement;
    const label=focused?.textContent;
    visit('/library/'+(params?'#/?'+params:''),false,true);
    const buttons=Array.from(root.querySelectorAll('.chiprows button'));
    (buttons.find(b=>b.textContent===label)||root.querySelector('.show-filters'))?.focus({preventScroll:true});
  }
  function setView(active) {
    const library=active==='principles';
    top.dataset.course=active;
    if (courses) courses.hidden=library;
    intro.hidden=root.hidden=!library;
    styles.media=library?'all':'not all';
    trigger.setAttribute('aria-current', active==='all'?'page':'true');
    const canonical=document.querySelector('link[rel=canonical]');
    if (canonical) canonical.href=location.origin+location.pathname;
  }
  async function render(force=false,keepScroll=false) {
    if (!force && lastURL===location.href) return;
    lastURL=location.href;
    const seq=++revision, library=location.pathname==='/library/';
    const active=library?'principles':(/^#mcs(4870|4880)$/.exec(location.hash)?.[1]||'all');
    if (!library && !courses) {
      try {await prepareCourses();}
      catch {if(seq===revision) location.reload();return;}
      if(seq!==revision) return;
    }
    if (cleanup) {cleanup();cleanup=null;}
    currentModel=null;
    setView(active);
    document.body.classList.remove('onpage');
    if (!library) {
      const home=courses.querySelector('.home-courses');
      if (home) {
        home.hidden=active!=='all';
        courses.querySelector('#labs').hidden=active==='all';
        // Reuse the current artwork instead of keeping a second copy of each illustration.
        if (active==='all' && !home.querySelector('.course-art')) {
          for(const link of home.querySelectorAll('.course-link')) {
            const art=courses.querySelector(link.hash+' .work-art')?.firstElementChild;
            if(!art)continue;
            const frame=LIB.h('div','course-art');
            frame.setAttribute('aria-hidden','true');
            frame.append(art.cloneNode(true));
            link.closest('article').prepend(frame);
          }
        }
      }
      courses.querySelector('.intro').hidden=active!=='all';
      courses.querySelectorAll('.course-info').forEach(section=>{
        section.hidden=active!=='all'&&section.id!=='mcs'+active;
        const heading=section.querySelector('h2');
        if (heading) heading.setAttribute('aria-level',active==='all'?'2':'1');
      });
      courses.classList.toggle('single-course',active!=='all');
      document.title=(active==='all'?'Teaching':'MCS*'+active)+' | Sandeep Mishra';
      if (force || active!=='all') window.scrollTo({top:0,behavior:'instant'});
      return;
    }
    if (!keepScroll) window.scrollTo({top:0,behavior:'instant'});
    const id=/^#\/p\/([\w-]+)/.exec(location.hash)?.[1];
    const p=LIB.principles.find(item=>item.id===id);
    root.removeAttribute('aria-busy');
    if (!p) {
      lastMap=location.pathname+location.hash;
      const params=new URLSearchParams(location.hash.split('?')[1]||'');
      LIB.renderMap(root,Object.fromEntries(params),formal,filter);
      prepareFilters();
      document.title='Decision Principles | Sandeep Mishra';
      positionBow();
      if (force && !keepScroll) requestAnimationFrame(()=>{if(seq===revision) window.scrollTo({top:0,behavior:'instant'});});
      return;
    }
    document.title=p.name+' | Decision Principles | Sandeep Mishra';
    document.body.classList.add('onpage');
    root.setAttribute('aria-busy','true');
    root.replaceChildren(LIB.h('h1','ptitle',formal?p.name:p.question));
    try {
      await Promise.all([model(p),prepareCases()]);
      if (seq!==revision) return;
      currentModel=p;
      cleanup=LIB.renderPage(root,p,formal);
      positionBow();
    } catch (err) {
      if (seq!==revision) return;
      const retry=LIB.h('button','retry','Try again');
      retry.onclick=()=>render(true);
      root.append(LIB.h('p','','This model could not load.'),retry);
    } finally {if (seq===revision) root.removeAttribute('aria-busy');}
  }
  bow.onclick=()=>{
    formal=!formal;LIB.store.set('library-formal',formal?'1':'0');labelBow();
    if (!currentModel) {render(true);bow.focus({preventScroll:true});return;}
    const title=root.querySelector('.ptitle'),sub=root.querySelector('.psub');
    [title.textContent,sub.textContent]=[sub.textContent,title.textContent];
    title.classList.toggle('formal',formal);
  };
  document.addEventListener('click',e=>{
    if (e.defaultPrevented || e.button!==0 || e.altKey || e.metaKey || e.shiftKey || e.ctrlKey) return;
    const a=e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    const url=new URL(a.href);
    if(url.origin!==location.origin || url.search) return;
    if(url.pathname==='/teaching/' && url.hash && !/^#mcs48[78]0$/.test(url.hash))return;
    if(!['/library/','/teaching/'].includes(url.pathname))return;
    e.preventDefault();
    const restore=a.closest('.libintro') && currentModel;
    visit(restore?lastMap:url.href);
    if(a.closest('.home-courses, #library')) trigger.focus({preventScroll:true});
  });
  window.addEventListener('popstate',()=>render());
  window.addEventListener('hashchange',()=>render());
  render();
  if (!courses) prepareCourses().catch(()=>{});
})();
