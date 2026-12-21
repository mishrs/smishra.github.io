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
   if(data.login)localStorage.removeItem(key);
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
  const [state,ticket]=fragment.split('.');
  if(!ticket||state!==localStorage.getItem(stateKey))throw Error('Start again from Songbook on this device.');
  localStorage.removeItem(stateKey);
  const s=await request({state,ticket});
  if(!s.access||!(await request({access:s.access,verify:true})).ok)throw Error('Connection failed.');
  localStorage.setItem(key,JSON.stringify(s));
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
 return {get,book,rows,login,exchange,review,connected:()=>!!session(),disconnect:()=>localStorage.removeItem(key)};
})();