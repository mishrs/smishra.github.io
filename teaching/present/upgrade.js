// Shared by the archive build and the browser. Never rewrite the master on disk.
const PresenterUpgrade = (() => {
  function initialTheme(){
    const hostTheme=document.documentElement.dataset.presenterTheme;
    if(hostTheme)return hostTheme;
    const requested=new URLSearchParams(location.search).get('theme');
    if(requested==='dark'||requested==='light')return requested;
    try{
      const saved=localStorage.getItem('theme')||localStorage.getItem('mcs-lecture-theme');
      if(saved==='light'||saved==='dark')return saved;
    }catch{}
    return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
  }
  function practiceTheme(){
    const root=document.documentElement,button=document.getElementById('practice-theme');
    function apply(theme){
      root.dataset.theme=theme;
      button.textContent=theme==='dark'?'Light mode':'Dark mode';
    }
    apply(initialTheme());
    button.onclick=()=>apply(root.dataset.theme==='dark'?'light':'dark');
  }
  function marketTheme(){
    const root=document.documentElement,button=document.querySelector('[data-do="mode"]');
    const theme=location.hash==='#dark'||location.hash==='#light'?location.hash.slice(1):initialTheme();
    if((theme==='dark')!==root.classList.contains('dark'))button.click();
    const sync=()=>root.dataset.theme=root.classList.contains('dark')?'dark':'light';
    sync();
    new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
  }
  function market(html){
    const data=html.match(/atob\("([A-Za-z0-9+/=]+)"\)/)?.[1];
    return data?new TextDecoder().decode(Uint8Array.from(atob(data),c=>c.charCodeAt(0))):null;
  }
  function styleMarket(game,css){
    return game.replace('<html ', '<html data-class-view="market" ')
      .replace(/<script defer src="\/theme.js[^>]*><\/script>/,()=>'<style>'+css+'</style>')
      .replace('</body>',()=>`<script>${initialTheme};(${marketTheme})();</script></body>`);
  }
  function patch(html,css){
    if(html.includes('data-w27-projector'))return html;
    if(html.includes('<main id="page">')){
      if(!css)throw Error('Missing classroom styles');
      return html.replace('<html lang="en">','<html lang="en" data-class-view="measure" data-w27-projector><head>')
        .replace('<main id="page">',`<style>${css}
        #practice-theme{display:block;margin:8px 12px 0 auto;min-height:44px;padding:6px 14px;font:600 16px/1.3 sans-serif;color:var(--ink);background:var(--card);border:1px solid var(--edge);border-radius:8px;cursor:pointer}
        @media print{#practice-theme{display:none}}</style></head><body>
        <button id="practice-theme" type="button"></button>
        <script>${initialTheme};(${practiceTheme})();</script><main id="page">`);
    }
    if(!html.includes('let darkStart=false;'))return html;
    if(html.includes('id="openrisk"')&&html.includes('atob("')){
      if(!css)throw Error('Missing classroom styles');
      const game=styleMarket(market(html),css);
      const encoded=btoa(Array.from(new TextEncoder().encode(game),n=>String.fromCharCode(n)).join(''));
      html=html.replace(/atob\("[A-Za-z0-9+/=]+"\)/,()=>`atob("${encoded}")`)
        .replace('id="openrisk"',`id="openrisk" onclick="event.stopPropagation();const mode=document.documentElement.dataset.theme;if(document.documentElement.dataset.presenterTheme){event.preventDefault();parent.postMessage({kind:'market',theme:mode},'*')}else{this.hash=mode}"`);
    }
    return html.replace('<html lang="en"', '<html data-w27-projector lang="en"')
      .replace('.lbar #count,.lbar #progress{color:var(--muted);white-space:nowrap}',
        '.lbar #count,.lbar #progress{color:var(--ink);font-size:15px;font-weight:600;white-space:nowrap}')
      .replace("localStorage.setItem('mcs-lecture-theme',pageRoot.dataset.theme)",
        "localStorage.setItem('mcs-lecture-theme',pageRoot.dataset.theme);localStorage.setItem('theme',pageRoot.dataset.theme)")
      .replace(/let darkStart=false;[^\n]*/,()=>initialTheme+"\nlet darkStart=initialTheme()==='dark';")
      .replace(/(href="lab-\d+\.html" target="_blank" rel="noopener" )onclick="event.stopPropagation\(\)"/g,
        `$1onclick="event.stopPropagation();const mode=document.documentElement.dataset.theme;if(document.documentElement.dataset.presenterTheme){event.preventDefault();parent.postMessage({kind:'practice-measure',theme:mode},'*')}else{this.search='?theme='+mode}"`);
  }
  async function upgrade(zip,loadCSS){
    let css,changed=false;
    for(const item of Object.values(zip.files)){
      if(!/^Teaching decks\/48[78]0\/(Mini-lectures|Lectures)\/[^/]+\.html$/.test(item.name))continue;
      const html=await item.async('string');
      if(html.includes('data-w27-projector'))continue;
      if(!css&&(html.includes('<main id="page">')||html.includes('id="openrisk"')))css=await loadCSS();
      const next=patch(html,css);
      if(next!==html){
        zip.file(item.name,next,{date:item.date,createFolders:false});
        changed=true;
      }
    }
    return changed;
  }
  return {upgrade,patch,market,styleMarket};
})();
if(typeof module!=='undefined')module.exports=PresenterUpgrade;
