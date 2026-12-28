'use strict';
// Same browser client and Picker project used on this origin. Only request drive.file.
const config={client:"690797902354-amrc0ft1k18j5q08c5lhs30d1b0ehetp.apps.googleusercontent.com",app:"690797902354",key:"AIzaSyCV1nAOFh88bKvGXpaWFk1nDBup01DgPNM",scope:"https://www.googleapis.com/auth/drive.file"};
const ids=['1zNCH8efCNC1lyT2229HXRV9AEcmgLrTA','1wXirptApF17bgF3sGU55zNZbmpOrv6Rn'];
const names=['MCS4870-Presenter-W27.zip','MCS4880-Presenter-W27.zip'];
const cacheName='w27-personal-decks';
const key=i=>new URL('./stored/'+names[i],location.href).href;
let files=[],saved=[],books=[],session,expires=0;

const $=id=>document.getElementById(id);
const tabs=[...$('tabs').children];
let auth,selected=0,previous;
function message(text,busy=false){
  $('status').textContent=text;
  $('connect').disabled=busy||!auth;
  $('local').disabled=busy;
  for(const b of [...tabs,$('cached'),$('forget')])b.disabled=busy;
}
function script(src){
  return new Promise((resolve,reject)=>{
    const node=document.createElement('script');
    node.onload=resolve;node.onerror=reject;node.src=src;document.head.append(node);
  });
}
async function start(){
  try{
    await Promise.all([script('https://accounts.google.com/gsi/client'),script('https://apis.google.com/js/api.js')]);
    await new Promise((resolve,reject)=>gapi.load('picker',{callback:resolve,onerror:reject,timeout:15000,ontimeout:reject}));
    auth=google.accounts.oauth2.initTokenClient({
      client_id:config.client,scope:config.scope,include_granted_scopes:false,
      callback:r=>{
        if(!r.access_token)return message('Sign-in cancelled. Try again or open a downloaded copy.');
        session=r.access_token;
        expires=Date.now()+Number(r.expires_in||3600)*1000-60000;
        download(session,true);
      },
      error_callback:()=>message('Allow the Google sign-in window, then try again.')
    });
    if(!$('login').hidden&&!$('local').disabled)message('');
  }catch{message('Google is unavailable. Reload to retry or open a downloaded copy.')}
}
$('connect').onclick=()=>{
  if(session&&Date.now()<expires)return download(session,true);
  message('Waiting for Google…',true);
  try{auth.requestAccessToken({prompt:'select_account'})}catch{message('Could not start Google sign-in. Reload and try again.')}
};
function choose(token){
  message('Select ' + names[selected] + ' in Google Drive.',true);
  const g=google.picker;
  const view=new g.DocsView(g.ViewId.DOCS).setMode(g.DocsViewMode.LIST).setQuery(names[selected]);
  const picker=new g.PickerBuilder().setAppId(config.app).setDeveloperKey(config.key)
    .setOAuthToken(token).setOrigin(location.origin).setTitle('Select ' + names[selected] + '')
    .addView(view).setCallback(data=>{
      if(data.action===g.Action.PICKED){
        picker.dispose();
        if(data.docs[0]?.id===ids[selected])download(token,false);
        else message('Please try again and choose the original ' + names[selected] + ' in the Winter 2027 teaching archive.');
      }else if(data.action===g.Action.CANCEL){picker.dispose();message('No file selected.')}
      else if(data.action==='error'){picker.dispose();message('Google Picker could not open. Try a downloaded copy.')}
    }).build();
  picker.setVisible(true);
}
async function download(token,pick){
  try{
    message('Opening ' + names[selected] + '…',true);
    const response=await fetch('https://www.googleapis.com/drive/v3/files/'+ids[selected]+'?alt=media',
      {headers:{Authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.timeout(180000)});
    if(!response.ok){
      if(response.status===401){session=null;expires=0;$('connect').textContent='Sign in with Google'}
      if(pick&&[403,404].includes(response.status))return choose(token);
      return message('Could not open the archive. Sign in with the Google account that has access to ' + names[selected] + '.');
    }
    const reader=response.body.getReader(),chunks=[];
    let size=0;
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      chunks.push(value);size+=value.length;
      $('status').textContent='Opening ' + names[selected] + ' · '+Math.round(size/1048576)+' MB';
    }
    await openBook(new Blob(chunks));
  }catch{message('Drive could not finish loading. Retry or open a downloaded copy.')}
}
$('local').onchange=e=>{
  const file=e.target.files[0];e.target.value='';
  if(file)openBook(file);
};
const revision='projector-1';
const storedResponse=file=>new Response(file,{headers:{'X-Deck-Revision':revision}});
async function upgrade(zip){
  return PresenterUpgrade.upgrade(zip,async()=>{
    const r=await fetch('/teaching/classroom.css?v=sync1');
    if(!r.ok)throw Error();
    return r.text();
  });
}
const packed=zip=>zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}});
async function openBook(file){
  message('Preparing lectures…',true);
  try{
    const zip=await JSZip.loadAsync(file);
    const changed=await upgrade(zip);
    const groups=[[],[]];
    for(const item of Object.values(zip.files)){
      const parts=item.name.match(/^Teaching decks\/(4870|4880)\/(Lectures|Mini-lectures)\/(.+)\.html$/);
      if(!parts)continue;
      const [,course,kind,name]=parts,mini=kind==='Mini-lectures';
      const match=mini?name.match(/^48[78]0-.*lab-(\d+)$/i):name.match(/^(\d+)-/);
      if(!match)continue;
      const number=Number(match[1]),html=await item.async('string');
      const title=html.match(/<title>([^<]+)<\/title>/i)?.[1].replace(/ · offline practice$/i,'').split(' · ').pop();
      if(!title)throw Error();
      const exercise=mini&&course==='4880'?await zip.file('Teaching decks/4880/Mini-lectures/lab-'+number+'.html').async('string'):mini?PresenterUpgrade.market(html):null;
      groups[course==='4870'?0:1][mini?number+9:number]={html,number,mini,exercise,title:title[0].toUpperCase()+title.slice(1)};
    }
    const valid=groups.map(g=>g.length===18&&g.filter(Boolean).length===18);
    if(!valid[selected])throw Error();
    books[selected]=groups[selected];
    if(valid.every(Boolean)){books=groups;files=[]}
    else files[selected]=changed?await packed(zip):file;
    message('');

    $('login').hidden=true;
    $('end').hidden=false;
    showCourse(selected);
  }catch{message('This file could not be opened. Choose the complete Winter 2027 ' + names[selected] + '.')}
}
function chooseCourse(i){
  selected=i;
  tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(j===i)));
  if(books[i])return showCourse(i);
  $('login').hidden=false;
  $('library').hidden=true;
  $('intro').textContent='MCS*'+tabs[i].textContent+' · Orientation, nine lectures and eight mini-lectures';
  $('filename').textContent=names[i];
  $('connect').textContent=session&&Date.now()<expires?'Open from Drive':'Sign in with Google';
  $('cached').hidden=$('forget').hidden=!saved[i];
  $('status').textContent=navigator.onLine?'':'Offline. Use a saved or downloaded copy.';
}
function storage(){
  $('save').hidden=!files[selected]||!navigator.serviceWorker||!window.caches;
  $('save').textContent=saved[selected]?'Replace offline copy':'Save offline';
  $('remove').hidden=!saved[selected];
  $('notice').textContent=saved[selected]?'Saved in this browser.':files[selected]?'Only save on your own computer.':'Master archive open in this tab.';
}
function lock(b){for(const t of [...tabs,$('remove'),$('save'),$('end')])t.disabled=b}
$('save').onclick=async()=>{
  if(!confirm('Save MCS*'+tabs[selected].textContent+' on this personal computer? Anyone using this browser profile can open these slides without signing in, even after you end the session.'))return;
  lock(true);
  $('notice').textContent='Saving…';
  try{
    await navigator.serviceWorker.register('offline.js');
    await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,20000))]);
    const cache=await caches.open(cacheName);
    await cache.put(key(selected),storedResponse(files[selected]));
    saved[selected]=true;storage();
    $('notice').textContent='Saved. Bookmark this page for offline access.';
  }catch{$('notice').textContent='Could not save. Check your connection and browser storage.'}
  finally{lock(false)}
};
$('remove').onclick=$('forget').onclick=async()=>{
  const i=selected;
  try{
    await (await caches.open(cacheName)).delete(key(i));
    saved[i]=false;
    if(i===selected){storage();$('cached').hidden=$('forget').hidden=true}
  }catch{alert('Could not remove the offline copy. Clear site data in this browser.')}
};
$('cached').onclick=async()=>{
  message('Opening saved slides…',true);
  try{await openBook(await (await caches.match(key(selected),{cacheName})).blob())}
  catch{message('Saved copy unavailable. Open from Drive again.')}
};
function showCourse(i){
  $('login').hidden=true;storage();
  selected=i;
  tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(j===i)));
  $('library').hidden=$('tabs').hidden=false;
  $('course').textContent=i?'Sales and negotiation':'Behavioural strategy';
  $('list').replaceChildren();
  function button(deck){
    const b=document.createElement('button'),n=document.createElement('span');
    n.textContent=deck.mini?'Lab '+deck.number:deck.number?'Lecture '+deck.number:'Start';
    b.append(n,deck.title);
    b.onclick=()=>present(deck,b);
    return b;
  }
  for(let j=0;j<10;j++){
    const row=document.createElement('div');row.className='row';
    row.append(button(books[i][j]));
    if(j>1)row.append(button(books[i][j+8]));
    $('list').append(row);
  }
}
tabs.forEach((t,i)=>t.onclick=()=>chooseCourse(i));
function present(deck,b){
  previous=b;
  $('library').hidden=$('tabs').hidden=true;
  $('stage').hidden=$('back').hidden=false;
  $('title').textContent=tabs[selected].textContent+' · '+deck.title;
  const frame=makeFrame(deck.html,deck.title);
  $('stage').replaceChildren(frame);
  window.onmessage=e=>{
    const market=selected===0;
    if(e.source!==frame.contentWindow||e.data?.kind!==(market?'market':'practice-measure')||!deck.exercise||frame.hidden)return;
    frame.hidden=true;
    $('stage').append(makeFrame(deck.exercise,market?'Market Day':'Practice measure',e.data.theme,!market));
    $('back').textContent='Return to slides';
  };
}
function makeFrame(html,title,theme=document.documentElement.dataset.theme,practice=false){
  const frame=document.createElement('iframe');
  // Allow local submit handlers for scoring. CSP still blocks all form destinations.
  frame.setAttribute('sandbox',practice?'allow-scripts allow-forms':'allow-scripts');
  frame.allowFullscreen=true;
  frame.title=title;
  frame.onload=()=>frame.focus();
  const policy="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; font-src data:; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
  const display=theme==='dark'?'dark':'light';
  frame.srcdoc=html.replace(/<html\b/i,'<html data-presenter-theme="'+display+'"')
    .replace(/<head\b[^>]*>/i,m=>m+'<meta http-equiv="Content-Security-Policy" content="'+policy+'">');
  return frame;
}
$('back').onclick=()=>{
  if($('stage').children.length===2){
    $('stage').lastChild.remove();
    $('stage').firstChild.hidden=false;
    $('stage').firstChild.focus();
    $('back').textContent='All lectures';
    return;
  }
  window.onmessage=null;
  $('stage').replaceChildren();
  $('back').hidden=$('stage').hidden=true;
  $('tabs').hidden=$('library').hidden=false;
  $('title').textContent='Winter 2027';
  previous.focus();
};
$('end').onclick=()=>location.replace(location.pathname);
window.addEventListener('pagehide',()=>{session=null;books=[];files=[];previous=null;$('stage').replaceChildren();$('list').replaceChildren()});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
chooseCourse(0);
async function refreshSaved(){
  const matches=await Promise.all(names.map((_,i)=>caches.match(key(i),{cacheName})));
  saved=matches.map(Boolean);
  const pending=matches.flatMap((r,i)=>r&&r.headers.get('X-Deck-Revision')!==revision?[i]:[]);
  if(pending.length){
    message('Updating saved lectures…',true);
    try{
      const cache=await caches.open(cacheName);
      for(const i of pending){
        const file=await matches[i].blob();
        const zip=await JSZip.loadAsync(file,{checkCRC32:true});
        const updated=await upgrade(zip)?await packed(zip):file;
        if(await cache.match(key(i)))await cache.put(key(i),storedResponse(updated));
      }
      message('Saved lectures updated.');
    }catch{message('Could not refresh saved lectures. Open from Drive to replace them.')}
  }
  $('cached').hidden=$('forget').hidden=!saved[selected];
}
if(window.caches)refreshSaved().catch(()=>{});
if(navigator.onLine)start();
else window.addEventListener('online',start,{once:true});
