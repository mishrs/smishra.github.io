'use strict';
window.SongbookService=(()=>{
 const api='https://script.google.com/macros/s/AKfycbyD4E9k3X9BHb8ARM27xrZA2A4UvYPaiZkccUswmMWr_jFIiTcZp4gXQc5CYwNCByuDxA/exec';
 const signIn='https://script.google.com/macros/s/AKfycbya3jcWghsNw25doDJRzZ9yKPeH9MB9WK49C_oOracZvfrs_Vzj34eid_6bdW787MsItQ/exec';
 const key='ts.editor.v1',stateKey='ts.connect.v1';
 const fields=['category','level','title','key','feel','start','solo','return','finish','next',null,null,null,'artist',null,null,'score','reference','take','video','vocal'];
 let latest,when=0,loading;
 function session(){
  try{const s=JSON.parse(localStorage.getItem(key));return s?.until>Date.now()+10000?s.access:''}catch{return ''}
 }
 async function request(body){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),30000);
  try{
   const r=await fetch(api+(body?'':'?v='+Date.now()),{method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal});
   if(!r.ok)throw Error('Service unavailable');
   const data=await r.json();
   if(data.login&&body?.access===session())forget();
   if(data.error)throw Object.assign(Error(data.error),{known:true});
   return data;
  }finally{clearTimeout(timer)}
 }
 function accept(b){
  if(!b.songs?.length||!b.charts||!Number.isInteger(b.revision))throw Error('Incomplete songbook');
  if(!latest||latest.revision<=b.revision){latest=b;when=Date.now()}
  return latest;
 }
 async function get(fresh=false){
  if(!fresh&&latest&&Date.now()-when<4000)return latest;
  if(!loading)loading=request().then(accept).finally(()=>loading=null);
  return loading;
 }
 const rows=b=>b.songs.map(s=>fields.map(k=>k?s[k]||'':''));
 const book=b=>({charts:b.charts,aliases:b.aliases,revision:b.revision,receipts:new Set(b.receipts),cached:!b.live});
 function login(same=false){
  const state=crypto.randomUUID();localStorage.setItem(stateKey,state);
  const url=signIn+'?state='+state;
  if(same){location.assign(url);return}
  const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.click();
 }
 async function exchange(fragment){
  const [state,ticket,mode]=fragment.split('.');
  if(!ticket||state!==localStorage.getItem(stateKey))throw Error('Start again from Songbook on this device.');
  localStorage.removeItem(stateKey);
  const s=await request({state,ticket,remember:mode==='keep'});
  if(!s.access||!(await request({access:s.access,verify:true})).ok)throw Error('Connection failed.');
  localStorage.setItem(key,JSON.stringify(s));notify();
 }
 function review(payload,done,notice){
  let stopped=false,poll;
  const uid=crypto.randomUUID();
  const stop=()=>{stopped=true;clearInterval(poll)};
  async function save(){
   clearInterval(poll);if(stopped)return;
   notice('Saving to the band…');
   try{
    const b=accept(await request({access:session(),payload:{...payload,uid}}));
    if(!b.receipts.includes(uid))throw Error('No receipt');
    if(!stopped)done(book(b));
   }catch(e){
    if(stopped)return;
    if(!e.known){
     try{const b=await get(true);if(b.receipts.includes(uid)){if(!stopped)done(book(b));return}}catch{}
    }
    if(!stopped)notice(e.known?e.message:'Save not confirmed. Your draft is still open. Refresh to verify.');
   }
  }
  if(session())save();else{
   try{login()}catch{notice('Allow browser storage to connect.');return stop}
   notice('Connect in the Google tab to finish saving.');
   const start=Date.now();
   poll=setInterval(()=>{if(session())save();else if(Date.now()-start>120000){stop();notice('Connection timed out. Try saving again.')}},650);
  }
  return stop;
 }

 const notify=()=>window.dispatchEvent(new Event('band-session'));
 function forget(){localStorage.removeItem(key);localStorage.removeItem(stateKey);notify()}
 async function disconnect(){
  const access=session();
  forget();
  if(access)await request({access,logout:true});
 }
 function until(){try{return session()?JSON.parse(localStorage.getItem(key)).until:0}catch{return 0}}
 let verified='',last=0;
 async function verify(force=false){
  const access=session();
  if(!access)return false;
  if(!force&&access===verified&&Date.now()-last<60000)return true;
  const result=await request({access,verify:true});
  if(!result.ok||session()!==access)return false;
  verified=access;last=Date.now();return true;
 }
 function promptLogin(resume,automatic=false){
  const d=document.createElement('dialog');
  d.setAttribute('aria-label','Sign in to edit');
  d.style.cssText='position:fixed;inset:0;margin:auto;padding:1.2rem;width:min(23rem,92vw);height:fit-content;max-height:90dvh;border:1px solid var(--line);border-radius:14px;background:var(--paper);color:var(--ink);box-shadow:0 8px 40px #0003';
  d.innerHTML='<strong>Sign in to edit</strong><p style="margin:.6rem 0 1rem">Use the Google account that has edit access to the band’s Songbook.</p><div style="display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap"><button type="button">Cancel</button><button type="button" style="background:#304577;color:white">Sign in with Google</button></div>';
  const [cancel,go]=d.querySelectorAll('button');
  const done=()=>{if(session()){d.close();resume()}};
  cancel.onclick=()=>d.close();
  go.onclick=()=>{
   try{
    if(automatic){sessionStorage.setItem('ts.return','edit');login(true);return}
    window.addEventListener('band-session',done);login();
    d.querySelector('p').textContent='Finish signing in in the Google tab, then return here.';
   }catch{d.querySelector('p').textContent='Allow browser storage and try again.'}
  };
  d.onclose=()=>{window.removeEventListener('band-session',done);d.remove()};
  document.body.append(d);d.showModal();
 }
 async function requireEditor(fn,automatic=false){
  if(!session())return promptLogin(fn,automatic);
  try{if(await verify())return fn()}catch{if(session()){alert('Could not verify editor access. Check your connection and try again.');return}}
  promptLogin(fn,automatic);
 }
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)notify()});
 window.addEventListener('online',notify);
 window.addEventListener('offline',notify);
 let hadSession=!!session();
 setInterval(()=>{if(hadSession!==!!session()){hadSession=!!session();notify()}},10000);
 return {get,book,rows,login,exchange,review,connected:()=>!!session(),disconnect,verify,until,requireEditor};

})();