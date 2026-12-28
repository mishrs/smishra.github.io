'use strict';
// Same browser client and Picker project used on this origin. Only request drive.file.
const config={client:"690797902354-amrc0ft1k18j5q08c5lhs30d1b0ehetp.apps.googleusercontent.com",app:"690797902354",key:"AIzaSyCV1nAOFh88bKvGXpaWFk1nDBup01DgPNM",scope:"https://www.googleapis.com/auth/drive.file"};
const archiveId='1Kbq2C7Qd8Pnot4i3Nvb-Y10jB5-HDizo';
const $=id=>document.getElementById(id);
const tabs=[...$('tabs').children];
let auth,books,selected=0,previous;
function message(text,busy=false){
  $('status').textContent=text;
  $('connect').disabled=busy||!auth;
  $('local').disabled=busy;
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
      callback:r=>r.access_token?download(r.access_token,true):message('Sign-in cancelled. Try again or open a downloaded copy.'),
      error_callback:()=>message('Allow the Google sign-in window, then try again.')
    });
    if(!$('login').hidden&&!$('local').disabled)message('');
  }catch{message('Google is unavailable. Reload to retry or open a downloaded copy.')}
}
$('connect').onclick=()=>{
  message('Waiting for Google…',true);
  try{auth.requestAccessToken({prompt:'select_account'})}catch{message('Could not start Google sign-in. Reload and try again.')}
};
function choose(token){
  message('Select Teaching-decks.zip in Google Drive.',true);
  const g=google.picker;
  const view=new g.DocsView(g.ViewId.DOCS).setMode(g.DocsViewMode.LIST).setQuery('Teaching-decks.zip');
  const picker=new g.PickerBuilder().setAppId(config.app).setDeveloperKey(config.key)
    .setOAuthToken(token).setOrigin(location.origin).setTitle('Select Teaching-decks.zip')
    .addView(view).setCallback(data=>{
      if(data.action===g.Action.PICKED){
        picker.dispose();
        if(data.docs[0]?.id===archiveId)download(token,false);
        else message('Please sign in again and choose the original Teaching-decks.zip in the Winter 2027 teaching archive.');
      }else if(data.action===g.Action.CANCEL){picker.dispose();message('No file selected.')}
      else if(data.action==='error'){picker.dispose();message('Google Picker could not open. Try a downloaded copy.')}
    }).build();
  picker.setVisible(true);
}
async function download(token,pick){
  try{
    message('Opening Teaching-decks.zip…',true);
    const response=await fetch('https://www.googleapis.com/drive/v3/files/'+archiveId+'?alt=media',
      {headers:{Authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.timeout(180000)});
    if(!response.ok){
      if(pick&&[403,404].includes(response.status))return choose(token);
      return message('Could not open the archive. Sign in with the Google account that has access to Teaching-decks.zip.');
    }
    const reader=response.body.getReader(),chunks=[];
    let size=0;
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      chunks.push(value);size+=value.length;
      $('status').textContent='Opening Teaching-decks.zip · '+Math.round(size/1048576)+' MB';
    }
    await openBook(new Blob(chunks));
  }catch{message('Drive could not finish loading. Retry or open a downloaded copy.')}
}
$('local').onchange=e=>{
  const file=e.target.files[0];e.target.value='';
  if(file)openBook(file);
};
async function openBook(file){
  message('Preparing lectures…',true);
  try{
    const zip=await JSZip.loadAsync(file);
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
      const exercise=mini&&course==='4880'?await zip.file('Teaching decks/4880/Mini-lectures/lab-'+number+'.html').async('string'):null;
      groups[course==='4870'?0:1][mini?number+9:number]={html,number,mini,exercise,title:title[0].toUpperCase()+title.slice(1)};
    }
    if(groups.some(g=>g.filter(Boolean).length!==18))throw Error();
    books=groups;
    $('login').hidden=true;
    $('end').hidden=false;
    showCourse(selected);
  }catch{message('This file could not be opened. Choose the complete Winter 2027 Teaching-decks.zip.')}
}
function showCourse(i){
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
tabs.forEach((t,i)=>t.onclick=()=>showCourse(i));
function present(deck,b){
  previous=b;
  $('library').hidden=$('tabs').hidden=true;
  $('stage').hidden=$('back').hidden=false;
  $('title').textContent=tabs[selected].textContent+' · '+deck.title;
  const frame=makeFrame(deck.html,deck.title);
  $('stage').replaceChildren(frame);
  window.onmessage=e=>{
    if(e.source!==frame.contentWindow||e.data!=='practice-measure'||!deck.exercise||frame.hidden)return;
    frame.hidden=true;
    $('stage').append(makeFrame(deck.exercise,'Practice measure'));
    $('back').textContent='Return to slides';
  };
}
function makeFrame(html,title){
  const frame=document.createElement('iframe');
  frame.setAttribute('sandbox','allow-scripts');
  frame.allowFullscreen=true;
  frame.title=title;
  frame.onload=()=>frame.focus();
  const policy="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; font-src data:; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
  frame.srcdoc=html.replace(/href="lab-\d+\.html" target="_blank" rel="noopener" onclick="event.stopPropagation\(\)"/g,
    `href="#" onclick="event.preventDefault();event.stopPropagation();parent.postMessage('practice-measure', '*')"`).replace(/<head[^>]*>/i,m=>m+'<meta http-equiv="Content-Security-Policy" content="'+policy+'">');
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
window.addEventListener('pagehide',()=>{books=null;previous=null;$('stage').replaceChildren();$('list').replaceChildren()});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
start();
