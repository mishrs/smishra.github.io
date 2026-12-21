// Shared Songbook and chart arrangement controls. Historical notes from Drive, Dec 21, 2026.
window.BandArrangement=(()=>{
'use strict';
function placeBlocks(host,source,name,zones,apply,tap=false,discard){
 const badge=document.createElement('button');
 badge.type='button';badge.className='dropGuide';badge.setAttribute('aria-live','polite');
 const hint=tap?'Tap a dashed area to place '+name+' · Cancel ×':'Drag '+name+' to a dashed area';
 badge.textContent=hint;host.append(badge);host.classList.add('placingBlocks');
 let mark,chosen,side,frame,X,Y,closed=false;
 let preview;
 if(!tap){preview=document.createElement('span');preview.className='blockFloat';preview.textContent=name;host.append(preview)}
 const prior=new Map();
 let trash;
 if(discard){
  trash=document.createElement('button');trash.className='dropBin';trash.type='button';
  trash.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>';
  trash.append('Delete '+name);host.append(trash);
  zones.unshift({el:trash,name:'Trash',locate:()=>({label:'Delete',swap:true,del:true})});
 }
 for(const zone of zones){
  const el=zone.el;
  el.classList.add('dropZone');
  if(zone.axis==='y')el.classList.add('dropRow');
  if(tap){
   prior.set(el,[el.getAttribute('tabindex'),el.getAttribute('aria-label')]);
   el.tabIndex=0;el.setAttribute('aria-label','Move '+name+' to '+zone.name);
  }
 }
 source.classList.add('liftBlock');
 const bounds=host.getBoundingClientRect();
 badge.style.left=Math.max(6,bounds.left+(bounds.width-badge.offsetWidth)/2)+'px';
 badge.style.top=Math.max(4,bounds.top+6)+'px';
 if(trash){trash.style.top=(bounds.bottom-trash.offsetHeight-10)+'px';trash.style.left=(bounds.left+(bounds.width-trash.offsetWidth)/2)+'px'}
 function probe(){
  const hit=document.elementFromPoint(X,Y);
  let z=zones.find(t=>t.el.contains(hit));
  if(!z)z=zones.find(t=>t.area?.contains(hit));
  mark?.classList.remove('dropHere','dropLeft','dropRight','dropTop','dropBottom');mark=null;chosen=null;
  if(!z){badge.textContent=hint;return}
  const local=z.items?.(),vertical=z.axis==='y';
  const at=local?.findIndex(c=>{const r=c.getBoundingClientRect();return Y<r.top||Y<=r.bottom&&X<r.left+r.width/2});
  const r=z.el.getBoundingClientRect();
  side=local?(at<0?local.length:at):vertical?Y>r.top+r.height/2:X>r.left+r.width/2;
  const where=z.locate(side);
  if(!where){badge.textContent=tap?hint:'Choose a different spot';return}
  chosen=where;chosen.where=z.where;mark=local?.[side]||local?.at(-1)||z.el;
  z.el.classList.add('dropHere');
  if(!where.swap)mark.classList.add(vertical?((where.after??side)?'dropBottom':'dropTop'):(local?side===local.length:(where.after??side))?'dropRight':'dropLeft');
  badge.textContent=name+' → '+where.label+(tap?' · Cancel ×':'');
 }
 function clear(){mark?.closest('.dropHere')?.classList.remove('dropHere')}
 function check(x,y){X=x;Y=y;if(preview){preview.style.left=Math.max(42,Math.min(innerWidth-48,x))+'px';preview.style.top=Math.max(55,y-16)+'px'}clear();probe()}
 function scroll(){
  const rect=host.getBoundingClientRect();
  const dy=Y<rect.top+78?-8:Y>rect.bottom-75?8:0;
  if(dy&&!trash?.contains(document.elementFromPoint(X,Y))){host.scrollTop+=dy;check(X,Y)}
  frame=requestAnimationFrame(scroll);
 }
 function stop(commit){
  if(closed)return;
  closed=true;cancelAnimationFrame(frame);badge.remove();source.classList.remove('liftBlock');
  mark?.classList.remove('dropLeft','dropRight','dropTop','dropBottom');
  for(const {el} of zones){
   el.classList.remove('dropZone','dropRow','dropHere');
   if(tap)prior.get(el).forEach((v,i)=>{const k=i?'aria-label':'tabindex';if(v===null)el.removeAttribute(k);else el.setAttribute(k,v)});
  }
  host.removeEventListener('click',place,true);host.removeEventListener('keydown',keys,true);
  host.removeEventListener('close',cancel);host.removeEventListener('cancel',escape);
  host.classList.remove('placingBlocks');trash?.remove();preview?.remove();
  if(commit&&chosen){
   const at=chosen.where;
   chosen.del?discard():apply(...chosen.args);
   if(at){
    const dest=at(...chosen.args);
    if(dest){dest.classList.add('justMoved');if(tap)dest.focus({preventScroll:true});setTimeout(()=>dest.classList.remove('justMoved'),1200)}
   }
  }
 }
 function cancel(){stop(false)}
 function escape(e){e.preventDefault();cancel()}
 function place(e){
  e.stopImmediatePropagation();e.preventDefault();
  if(badge.contains(e.target)){cancel();return}
  check(e.clientX,e.clientY);if(chosen)stop(true);
 }
 function keys(e){
  if(e.key==='Tab')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.key==='Escape')cancel();
  if(e.key==='Enter'||e.key===' '){
   if(e.target===badge)return cancel();
   const r=e.target.getBoundingClientRect();check(r.left+5,r.top+5);if(chosen)stop(true);
  }
 }
 host.addEventListener('close',cancel);host.addEventListener('cancel',escape);
 if(tap){host.addEventListener('click',place,true);host.addEventListener('keydown',keys,true)}
 else{badge.style.pointerEvents='none';scroll()}
 return {check,stop};
}
function bindMove(host,b,start){
 b.classList.add('moveGrip');
 b.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||host.querySelector('.dropGuide'))return;
  const id=e.pointerId;
  let session;
  b.setPointerCapture(id);
  b.onpointermove=m=>{
   if(m.pointerId!==id)return;
   if(!session&&Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<6)return;
   session??=start(false);
   session?.check(m.clientX,m.clientY);
  };
  function done(m){
   if(id!==m.pointerId)return;
   b.onpointermove=b.onpointerup=b.onpointercancel=b.onlostpointercapture=null;
   if(!session)return;
   const block=ev=>{ev.stopImmediatePropagation();ev.preventDefault()};
   b.addEventListener('click',block,{capture:true,once:true});
   setTimeout(()=>b.removeEventListener('click',block,true),350);
   session.stop(m.type==='pointerup');
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=done;
 };
}
const style=document.createElement('style');style.textContent=".form-sequence{display:inline-flex;flex-wrap:wrap;max-width:100%;gap:.15em;vertical-align:middle;line-height:1}\n.part{display:inline-grid;place-items:center;width:1.6em;height:1.65em;border-radius:.26em;font-weight:700;font-variant-numeric:tabular-nums;color:#162033;box-shadow:inset 0 0 0 1px #15203620}\n.part-A{background:#a2d5ff}.part-B{background:#ffdb7c}.part-C{background:#91e3c1}.part-D{background:#d3bbff}\n#songEdit{font:1rem/1.4 var(--sans);color:inherit;background:var(--paper);border:1px solid var(--line);border-radius:14px;max-width:min(94vw,640px);width:100%;padding:0;max-height:91dvh;overscroll-behavior:contain}#songEdit::backdrop{background:#120b2699}\n#songEdit .line{position:sticky;top:0;background:var(--paper);padding:.7rem 1rem;z-index:2;border-bottom:1px solid var(--line)}#songEdit h2{font:600 1.15rem var(--sans);margin:0}\n#songEdit .line.editFoot{top:auto;bottom:0;border-top:1px solid var(--line)}\n.editGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65rem;padding:1rem}.editGrid label{display:grid;gap:.28rem;font-weight:600;min-width:0}.editGrid .wide{grid-column:1/-1}.editGrid label[hidden]{display:none}\n.editGrid :is(input,select,textarea){width:100%;font:400 16px var(--sans);color:inherit;background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:.6rem;min-width:0}.editGrid textarea{resize:vertical;min-height:4rem}\n#songEdit .saveSong{background:#653caf;color:white;border:none;border-radius:9px;flex:none}.inside .pencil{margin-left:.5rem}\n#songEdit .line.editFoot small{overflow-wrap:anywhere}\n#songEdit .line.editFoot .saveSong{flex-shrink:0}\n@media(max-width:410px){#songEdit .line.editFoot .saveSong{flex-shrink:1}}\n#songEdit .editGrid label.wide:has(input[type=url]){min-width:0}\n#songEdit .editGrid .wide input{min-width:0}\n#songEdit .editGrid label:has(textarea) textarea{line-height:1.35}\n.playerGroup{vertical-align:middle;line-height:1}\n.playerChip{position:relative;background:#343942;font-family:\"Apple Color Emoji\",\"Segoe UI Emoji\",\"Noto Color Emoji\",sans-serif;line-height:1}\n.playerChip.bassChip:after{content:\"B\";position:absolute;bottom:-.1em;right:-.2em;background:#304577;color:#fff;font:700 .58em/1.3 var(--sans);padding:0 .2em;border-radius:.22em}\n#songEdit.stageEdit .editGrid{gap:.52rem;padding:.8rem}\n#songEdit .tapPanel{display:block;border:1px solid var(--line);border-radius:.65rem;background:var(--paper);min-width:0}\n#songEdit .tapPanel>summary{list-style:none;display:grid;align-items:center;grid-template-columns:7.6rem minmax(0,1fr) auto;gap:.5rem;padding:.54rem .7rem;min-height:50px;font-size:1rem;cursor:pointer}\n.tapPanel>summary:after{content:\"\";width:.46em;height:.46em;border:solid currentColor;border-width:0 1.7px 1.7px 0;transform:rotate(45deg);margin:0 .21em .25em 0}\n.tapPanel[open]>summary:after{transform:rotate(225deg);margin-top:.4em}\n.tapPanel[open]>summary{background:color-mix(in srgb,#557bd5 10%,var(--paper));border-radius:.6rem .6rem 0 0}\n.tapPanel.changed>summary{box-shadow:inset 4px 0 #ffb678;border-radius:.6rem}\n.tapCurrent,.tapValue{min-width:0;overflow-wrap:anywhere;line-height:1.95}\n.tapCurrent{font-weight:500}\n.tapBody{padding:.6rem .72rem .8rem}\n.tapGroup{display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;margin-top:.38rem}\n.tapLabel{display:block;color:var(--muted);font:600 .85rem var(--sans);margin-top:.78rem}\n.tapLabel:first-child,.tapGroup:first-child{margin-top:0}\n#songEdit .tapGroup button{display:inline-flex;justify-content:center;align-items:center;min-height:44px;min-width:42px;line-height:1.15;font-weight:600;padding:.42rem .66rem;gap:.3rem;border-radius:.52rem;font-size:.94rem}\n#songEdit .tapGroup button[aria-pressed=true]{background:#304577;border-color:#304577;color:#fff}\n#songEdit .tapGroup button:disabled{opacity:.32}\n#songEdit .tapGroup button.tapTrash{color:#ae3458;margin-left:auto}\n[data-theme=dark] #songEdit .tapGroup button.tapTrash{color:#ffb678}\n#songEdit .tapGroup button[class^=part-]{color:#090f22;font-size:1.08rem;border-color:transparent;flex:1}\n#songEdit .tapGroup button.formAction{font-size:.84rem}\n#songEdit .keyGrid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}\n#songEdit .keyGrid button{padding-inline:.1rem;min-width:0}\n#songEdit .soloItem{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,44px)}\n#songEdit .soloItem button:first-child{justify-content:flex-start;text-align:left;gap:.5rem}\n#songEdit .soloItem .tapValue{line-height:1.85}\n#songEdit .players{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}\n#songEdit .players button{flex-direction:column;padding:.38rem .18rem;font-size:.8rem}\n#songEdit .players button .part{font-size:1.16rem}\n#songEdit.stageEdit textarea{min-height:3.3rem;line-height:1.35}\n#songEdit.stageEdit .editFoot{background:var(--paper)}\n@media(max-width:495px){\n #songEdit.stageEdit .editGrid{padding:.5rem;gap:.42rem}\n #songEdit .tapPanel>summary{grid-template-columns:6.35rem minmax(0,1fr) auto;font-size:.93rem;gap:.3rem;padding:.44rem .52rem}\n #songEdit .tapBody{padding:.45rem}\n #songEdit .tapGroup{gap:.27rem}\n #songEdit .tapGroup button{padding-inline:.42rem}\n #songEdit .keyGrid button{padding-inline:0}\n #songEdit .soloItem{grid-template-columns:minmax(0,1fr) repeat(3,40px)}\n #songEdit .soloItem button{min-width:0;padding-inline:.18rem}\n #songEdit .players button{padding-inline:0;font-size:.72rem}\n #songEdit .tapGroup button[class^=part-]{min-width:34px}\n #songEdit .tapGroup button.formAction{width:4.35rem}\n}\n\n#songEdit .groovePanel>summary{grid-template-columns:1fr auto;gap:0;padding:.35rem .55rem}\n#songEdit .groovePanel>summary strong{grid-column:1/-1;font-size:.92rem}\n#songEdit .groovePanel[open]{grid-column:1/-1}\n#songEdit .tapGroup select{flex:1;width:auto;max-width:100%;min-width:84px;min-height:44px;padding-inline:.3rem}\n#songEdit .arrange{min-width:0;border-block:1px solid var(--line);padding:.3rem 0 .55rem}\n#songEdit .arrange>.tapGroup:first-child{justify-content:space-between;color:var(--muted)}\n#songEdit .arrange>.tapGroup:first-child button,#songEdit .arrange .soloGrip{border:0;background:transparent;color:inherit;padding:.2rem}\n#songEdit .arrLane{border:1px solid var(--line);border-radius:12px;margin-top:.32rem;padding:.46rem;display:grid;grid-template-columns:7rem minmax(0,1fr);gap:.3rem;align-items:center}\n#songEdit .arrLane>.tapGroup{margin:0}\n#songEdit .arrLane>.tapGroup:nth-child(n+3),#songEdit .arrLane>.tapLabel{grid-column:1/-1}\n#songEdit .arrLane .context{border-top:1px solid var(--line);padding-top:.45rem;margin-top:.2rem}\n#songEdit .arrange .grip{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab;max-width:100%;overflow-wrap:anywhere}\n#songEdit .arrange .strip button{flex:none;padding:.25rem;min-width:44px}\n#songEdit .arrange .strip .instTile{background:#343942;border-color:transparent;font-size:1.18rem}\n#songEdit .arrange .strip .instTile .part{font-size:1.32rem}\n#songEdit .arrange .strip button:is(.picked,.beforePart,.afterPart),#songEdit .arrange .landing{outline:2px solid #e6883a;outline-offset:1px}\n#songEdit .arrange .strip button.beforePart{box-shadow:-5px 0 #e6883a}\n#songEdit .arrange .strip button.afterPart{box-shadow:5px 0 #e6883a}\n#songEdit .lifted{opacity:.44}\n#songEdit .arrGhost{position:fixed;pointer-events:none;z-index:1000;background:#304577;color:white;font-size:1.3rem;font-weight:700;border-radius:10px;padding:.7rem;box-shadow:0 5px 16px #0004;transform:translate(-50%,-115%);max-width:200px}\n#songEdit .addSolo{padding:0 .25rem}\n#songEdit .arrange .addSolo button{border:none;background:transparent;color:inherit}\n@media(max-width:560px){\n #songEdit .arrLane{display:block}\n #songEdit .arrLane>.tapGroup:first-child{font-size:.91rem;margin-bottom:.32rem}\n #songEdit .arrange .strip{gap:4px}\n #songEdit .arrange .strip button{min-width:40px}\n #songEdit .arrange .context button{min-width:38px}\n #songEdit .arrange .tapGroup select{font-size:16px;min-width:78px}\n}\n#songEdit.placingBlocks .editFoot>*,#songEdit.placingBlocks .context>*,#songEdit.placingBlocks .tapTrash{visibility:hidden}\n#songEdit.placingBlocks .arrLane.dropZone{cursor:crosshair}\n#songEdit.placingBlocks .line:first-child>*{visibility:hidden}\n.direction{width:1.15em;height:1.15em;vertical-align:-.2em;display:inline-block;flex:none}\n.tempo{max-width:100%;display:inline-flex;align-items:center;gap:.4em;vertical-align:middle}\n#songEdit .line{display:flex;align-items:center;justify-content:space-between;gap:.5rem}\n#songEdit .line h2{min-width:0;overflow-wrap:anywhere}\n#songEdit .moreSong{grid-column:1/-1}\n#songEdit .moreSong summary{cursor:pointer;font-weight:600;padding:.7rem 0}\n#songEdit .moreSong label{margin-bottom:.55rem}\n#songEdit .arrange .strip .instTile,.playerChip{background:#343942;color:white;box-shadow:inset 0 0 0 1px #ffffff38}\n#songEdit .arrange .strip .instTile .playerChip{box-shadow:none}\n#songEdit .arrange .strip .instTile.picked{outline:3px solid #ed8933}\n#songEdit textarea{box-sizing:border-box}\n.bandHistory{font:400 .9em/1.42 var(--sans);color:inherit;margin:.38em 0;overflow-wrap:anywhere}\n.bandHistory summary{cursor:pointer;font-weight:600;list-style:revert;display:list-item;padding:.28em 0}\n.bandHistory p{margin:.25em 0}\n.bandHistory time{font-size:.86em;font-weight:600}\n#stage .bandHistory{color:#e1e9ff}\n#reader .bandHistory{grid-column:1/-1;font-size:.88rem}\n#reader #rehearsal:not([hidden]){display:block;color:inherit;white-space:pre-wrap}\n.cue-note dd{white-space:pre-wrap}\n";document.head.append(style);
function el(tag,cls,text){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!=null)n.textContent=text;
  return n;
}
function hint(n,t){n.title=t;return n}
const types=['Standards','Motown / soul','Pop surprises','Undecided'];
const levels=['','Ready','Rehearse','Prep','Vibe check','High potential','Riskier'];
const symbols=['👓','🪩','🍿','🎧'];
function direction(degrees=-45){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 20 20');
  svg.setAttribute('class','direction');
  svg.setAttribute('aria-hidden','true');
  path.setAttribute('d','M2 10H18 M12 4L18 10L12 16');
  path.setAttribute('transform','rotate('+degrees+' 10 10)');
  for(const [k,v] of Object.entries({fill:'none',stroke:'currentColor','stroke-width':'2','stroke-linecap':'round','stroke-linejoin':'round'}))path.setAttribute(k,v);
  svg.append(path);return svg;
}
function feelLabel(feel){
  const labels={'↑':'Up-tempo','↗':'Medium to fast','→':'Medium','↘':'Slow to medium','↓':'Slow'};
  const match=/^([↑↗→↘↓])\s+(.+)$/.exec(feel);
  if(!match)return document.createTextNode(feel);
  const holder=el('span','tempo'),arrow=el('span');
  arrow.append(direction({'↑':-90,'↗':-45,'→':0,'↘':45,'↓':90}[match[1]]));
  hint(arrow,'Tempo · '+labels[match[1]]);
  arrow.setAttribute('role','img');
  arrow.setAttribute('aria-label',labels[match[1]]);
  holder.append(arrow,hint(el('span','',match[2]),'Feel · '+match[2]));
  return holder;
}
const stagePlayers=[['🎸','Guitar'],['🎺','Trumpet'],['🎷','Sax'],['🎹','Keys'],['Bass','Bass'],['🥁','Drums'],['🎙️','Vocal'],['🎻','Strings'],['🪈','Flute'],['🎶','Band']];
function playerChip(symbol){
 const name=stagePlayers.find(([v])=>v===symbol)?.[1]||symbol;
 const chip=el('span','part playerChip',symbol);
 chip.setAttribute('role','img');chip.setAttribute('aria-label',name);chip.title=name;
 if(name==='Bass'){chip.textContent='🎸';chip.classList.add('bassChip')}
 return chip;
}
function cueText(line,text){
 const instruments=/(🎸|🎺|🎷|🎹|🥁|🎙️?|🎻|🪈|🎶|\b(?:Guitar|Trumpet|Sax(?:ophone)?|Drums|Bass|Keys|Piano)\b)/giu;
 let last=0;
 for(const hit of text.matchAll(instruments)){
  const word=hit[0],name=word.toLowerCase().replace('saxophone','sax').replace('piano','keys');
  const symbol=stagePlayers.find(([v,n])=>v.replace('️','')===word.replace('️','')||n.toLowerCase()===name)?.[0];
  if(!symbol)continue;
  line.append(text.slice(last,hit.index));
  const wrap=el('span','form-sequence playerGroup');
  wrap.append(playerChip(symbol));line.append(wrap);
  last=hit.index+word.length;
 }
 line.append(text.slice(last));
}
function sectionCue(value,allowSingle=true){
  const line=el('dd');
  let last=0;
  for(const hit of value.matchAll(/\b[A-D]+\b/g)){
    const token=hit[0],before=value.slice(0,hit.index);
    if(/\b(?:in|key of|chord|on|to|over|from)\s+$/i.test(before))continue;
    if(token.length===1&&(!allowSingle||!(
      /(?:bars of|section|melody|vocal|🎸|🎺|🎷|🥁|🎙️?|🎹|🎶|🪈|🎻|Bass|Keys|Guitar|Drums|Trumpet|Sax|·|→)\s*$/iu.test(before)||
      (!before&&/^(?:[A-D])(?:$| ×| →| after | section)/.test(value))
    )))continue;
    cueText(line,value.slice(last,hit.index));
    const group=el('span','form-sequence');
    hint(group,'Play '+(token.length===1?'section '+token:'these sections in order · '+[...token].join(' → ')));
    group.setAttribute('role','img');
    group.setAttribute('aria-label','Section'+(token.length>1?'s ':' ')+[...token].join(', '));
    for(const letter of token)group.append(el('span','part part-'+letter,letter));
    line.append(group);
    last=hit.index+token.length;
  }
  cueText(line,value.slice(last));
  return line;
}

function stageFields(editor,grid,cells,field,chart=false){
 const values=cells.slice(),sheets=[];
 const put=(i,v)=>{values[i]=v;sync(i)};
 function btn(parent,text,action,pressed,aria){
  const b=el('button','',text);b.type='button';b.onclick=action;
  if(aria)b.setAttribute('aria-label',aria);
  if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));
  parent.append(b);return b;
 }
 function group(parent,label){
  if(label)parent.append(el('small','tapLabel',label));
  const box=el('div','tapGroup');parent.append(box);return box;
 }
 function remove(parent,label,fn){
  const b=btn(parent,'',fn,undefined,label);
  b.className='tapTrash';b.title=label;
  b.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>';
 }
 function preview(v){
  const span=el('span','tapValue');if(v&&v!=='—')span.append(...sectionCue(v).childNodes);else span.textContent='—';
  return span;
 }
 function sync(i){
  for(const t of sheets)if(t.i===i){
   t.value.replaceChildren(t.display(values[i]||''));
   t.box.classList.toggle('changed',(values[i]||'')!==(cells[i]||''));
  }
 }
 function panel(i,name,display=preview){
  const box=el('details','tapPanel wide'),summary=el('summary'),value=el('span','tapCurrent'),body=el('div','tapBody');
  summary.append(el('strong','',name),value);box.append(summary,body);grid.append(box);
  sheets.push({i,box,value,display});sync(i);
  box.ontoggle=()=>{
   if(!box.open)return;
   for(const t of sheets)if(t.box!==box)t.box.open=false;
   requestAnimationFrame(()=>{if(box.open&&editor.open)editor.scrollTop=Math.max(0,editor.scrollTop+box.getBoundingClientRect().top-grid.getBoundingClientRect().top+grid.offsetTop-editor.scrollTop-editor.firstElementChild.offsetHeight-8)});
  };
  return body;
 }
 function choices(parent,options,current,change){
  for(const x of options){const [v,label]=Array.isArray(x)?x:[x,x];btn(parent,label,()=>change(v),current===v)}
 }
 function single(i,name,options){
  const display=v=>options.find(x=>x[0]===v)?.[1]||v||'—',body=panel(i,name,display);
  const paint=()=>{body.replaceChildren();choices(group(body),options,values[i],v=>{put(i,v);paint()})};paint();
 }

 function menu(parent,label,opts,current,change){
  const select=el('select');select.setAttribute('aria-label',label);
  for(const o of opts){const [k,v]=Array.isArray(o)?o:[o,o];select.add(new Option(v,k))}
  if(!Array.from(select.options).some(o=>o.value===current))select.add(new Option(current||'—',current));
  select.value=current;select.onchange=()=>change(select.value);parent.append(select);return select;
 }
 const raw=cells[4]||'',match=/^([↑↗→↘↓]?)\s*(.*?)(?: \(([^()]*)\))?$/.exec(raw);
 let [tempo,feel,mod]=match.slice(1).map(v=>v||'');
 const groove=panel(4,'Tempo & feel',v=>feelLabel(v||'—'));
 function paintGroove(){
  groove.replaceChildren();
  function update(){put(4,[tempo,feel,mod?'('+mod+')':''].filter(Boolean).join(' '))}
  const opts=group(groove);
  menu(opts,'Tempo',[['↓','↓ Slow'],['↘','↘ Relaxed'],['→','→ Medium'],['↗','↗ Brisk'],['↑','↑ Fast']],tempo,v=>{tempo=v;update()});
  menu(opts,'Feel',['Swing','Bossa','Groove','Shuffle','NOLA','Afro-Latin','Funk','Ballad','Waltz','Latin','Rock','Soul','Pop'],feel,v=>{feel=v;update()});
  menu(opts,'Variation',[['','Straight'],['half-time','Half-time'],['double-time','Double-time'],['triplet','Triplet'],['backbeat','Backbeat'],['swung','Swung'],['slow','Slow']],mod,v=>{mod=v;update()});
  btn(opts,'Reset',()=>{[tempo,feel,mod]=match.slice(1).map(v=>v||'');put(4,raw);paintGroove()});
 }
 paintGroove();
 if(!chart){
 const keys='C Db D Eb E F Gb G Ab A Bb B C# D# F# G# A#'.split(' ');
 const key=field('Band key',cells[3]||'',[['—','Unconfirmed'],...['','m'].flatMap(s=>keys.map(k=>[k+s,k.replace('b','♭').replace('#','♯')+s]))]);
 key.onchange=()=>values[3]=key.value;
 grid.insertBefore(key.parentElement,groove.parentElement);
 groove.parentElement.classList.remove('wide');groove.parentElement.classList.add('groovePanel');
 }
 function typed(i,label){
  const input=field(label,cells[i]||'',null,true,true);input.oninput=()=>values[i]=input.value;
 }
 typed(5,'Start');
 function splitSolos(v){return !v||v==='—'||v==='No solos'?[]:v.split(/\s*→\s*(?=(?:🎸|🎺|🎷|🎹|Bass|🥁|🎙|🎻|🪈|🎶|Vocal|Trumpet|Guitar|Keys|Sax|Drums))/u)}
 function soloParts(raw){
  const hit=/^((?:🎸|🎺|🎷|🎹|Bass|🥁|🎙️?|🎻|🪈|🎶|Vocal|Trumpet|Guitar|Keys|Sax|Drums)(?:\s*\+\s*(?:🎸|🎺|🎷|🎹|Bass|🥁|🎙️?|🎻|🪈|🎶|Vocal|Trumpet|Guitar|Keys|Sax|Drums))*)\s*·?\s*(.*)$/u.exec(raw);
  return hit?{players:hit[1].split(/\s*\+\s*/).map(v=>stagePlayers.find(x=>x.includes(v))?.[0]||v),form:hit[2]}:{players:[],form:raw};
 }

 const board=el('div','wide arrange');grid.append(board);
 const history=[];
 function lane(id,raw=''){
  const clean=!raw||['—','No vocal','No solos'].includes(raw)?'':raw;
  const {players,form}=id===6?soloParts(clean):{players:[],form:clean.replace(/^Vocal\s+/,'')};
  const repeat=form.match(/×\d+$/)?.[0]||'';
  const parts=form.replace(/\s*×\d+$/,'').split(/\s*→\s*/).filter(Boolean).flatMap(v=>/^[ABCD]+$/.test(v)?[...v]:[v]);
  return {id,raw,players,parts,repeat};
 }
 let rows=[lane(20,cells[20]),...splitSolos(cells[6]).map(v=>lane(6,v)),lane(7,cells[7])],active=null;
 function encode(r){
  let form='';
  for(const part of r.parts)form+=(!form||/[A-D]$/.test(form)&&/^[A-D]$/.test(part)?'':' → ')+part;
  form=[form,r.repeat].filter(Boolean).join(' ');
  if(r.id===7&&form)return 'Vocal '+form;
  return [r.players.join(' + '),form].filter(Boolean).join(r.players.length>1?' · ':' ')||'—';
 }
 function change(fn,after=null){
  history.push(JSON.stringify([rows,values[20],values[6],values[7]]));
  if(history.length>80)history.shift();
  const before=rows.map(r=>[r,encode(r)]),old=rows.slice(1,-1);
  fn();
  for(const r of rows)if(!before.some(([x,v])=>x===r&&encode(r)===v)){
   r.raw=r.id!==6&&r.raw==='No vocal'&&encode(r)==='—'?'No vocal':encode(r);if(r.id!==6)values[r.id]=r.raw;
  }
  const solos=rows.slice(1,-1);
  if(old.length!==solos.length||solos.some((r,i)=>r!==old[i]||!before.some(([x,v])=>x===r&&encode(r)===v)))values[6]=solos.map(r=>r.raw).join(' → ')||'No solos';
  active=after;paint();
 }
 function undo(){
  [rows,values[20],values[6],values[7]]=JSON.parse(history.pop());active=null;paint();
 }
 const title=i=>i===0?'First vocal':i===rows.length-1?'Vocal return':'Solo '+i;
 const isSolo=i=>rows[i]?.id===6;
 function fromSingle(i,to){return i!==to&&rows[i]?.players.length===1}
 function move(src,to,pos){
  const {i,k,j,v}=src;
  if(k==='row'){
   if(!isSolo(to)||i===to)return;
   return change(()=>rows.splice(to,0,rows.splice(i,1)[0]));
  }
  if(k==='players'&&fromSingle(i,to)){
   if(!isSolo(to)||rows[to].players.includes(rows[i].players[0]))return;
   const a=rows[i].players,b=rows[to].players,n=Math.min(pos,b.length-1);
   return change(()=>{[a[0],b[n]]=[b[n],a[0]]});
  }
  if(!rows[to]||k==='players'&&!isSolo(to))return;
  const from=rows[i]?.[k],dest=rows[to][k],item=v??from?.[j];if(!item)return;
  if(k==='players'&&from!==dest&&dest.includes(item))return;
  if(dest===from&&pos>j)pos--;
  if(dest===from&&pos===j)return;
  change(()=>{if(from)from.splice(j,1);dest.splice(pos,0,item)},v?{i:to,k:'add'}:null);
 }
 function startMove(b,src,tap){
  const {i,k,j,v}=src,solo=k==='row',name=solo?title(i):v??rows[i][k][j];
  const zones=[...board.querySelectorAll('.arrLane')].flatMap((el,to)=>{
   if(k!=='parts'&&!isSolo(to)||solo&&to===i||k==='players'&&to!==i&&rows[to].players.includes(name))return [];
   const where=()=>board.querySelector('[data-lane="'+to+'"]');
   if(solo)return [{el,where,axis:'y',name:title(to),locate:()=>({args:[to,0],label:(to<i?'Before ':'After ')+title(to),after:to>i})}];
   return [{el,where,name:title(to),items:()=>[...el.querySelectorAll('[data-kind="'+k+'"]')],locate:pos=>{
    if(i===to&&(pos===j||pos===j+1))return null;
    const list=rows[to][k],swap=k==='players'&&fromSingle(i,to);
    return {args:[to,pos],swap,label:title(to)+' · '+(swap?'Swap with '+list[Math.min(pos,list.length-1)]:list[pos]?'Before '+list[pos]:'End')};
   }}];
  });
  const del=v?null:()=>{
   if(k==='players'&&rows[i].players.length===1&&rows[i].parts.length&&!confirm('Delete '+title(i)+' and its form?'))return;
   change(()=>{
   if(solo||k==='players'&&rows[i].players.length===1)rows.splice(i,1);
   else rows[i][k].splice(j,1);
  })};
  return placeBlocks(editor,b,name,zones,(to,pos)=>move(src,to,pos),tap,del);
 }
 function drag(b,src){
  b.classList.add('grip');bindMove(editor,b,tap=>startMove(b,src,tap));
 }
 function select(a){active=active&&active.i===a.i&&active.k===a.k&&active.j===a.j?null:a;paint()}
 function paint(){
  board.replaceChildren();
  const top=group(board);top.append(el('small','','Drag a block or tap for options'));
  btn(top,'↶ Undo',undo).disabled=!history.length;
  rows.forEach((r,i)=>{
   if(r.id===7){
    const add=group(board);add.classList.add('addSolo');
    btn(add,'＋ Solo',()=>select({i:-1,k:'new'}));
    if(active?.k==='new')pickPlayers(board,-1);
    if(rows.length===2)btn(add,'No solos',()=>change(()=>values[6]='No solos'),values[6]==='No solos');
   }
   const box=el('div','arrLane');box.dataset.lane=i;board.append(box);
   const line=group(box);
   if(isSolo(i)){
    const src={i,k:'row'},handle=btn(line,'⠿ '+title(i),()=>select(src),undefined,'Move or edit '+title(i));
    handle.className='soloGrip';drag(handle,src);remove(line,'Delete '+title(i),()=>change(()=>rows.splice(i,1)));
   }else line.append(el('strong','',title(i)));
   const strip=group(box);strip.classList.add('strip');
   for(const k of ['players','parts'])r[k].forEach((v,j)=>{
    const src={i,k,j},name=k==='players'?stagePlayers.find(x=>x[0]===v)?.[1]||v:v;
    const chip=btn(strip,'',()=>select(src),undefined,title(i)+' · '+name+' '+(j+1));
    chip.dataset.kind=k;
    if(k==='players'){chip.className='instTile';chip.append(playerChip(v))}
    else {chip.textContent=v;if(/^[A-D]$/.test(v))chip.className='part-'+v}
    if(active?.i===i&&active.k===k&&active.j===j)chip.classList.add('picked');
    drag(chip,src);
   });
   if(r.repeat)btn(strip,r.repeat,()=>select({i,k:'add'}));
   if(!strip.children.length)strip.append(el('small','',r.raw==='No vocal'?'No vocal':'Empty'));
   btn(strip,'＋',()=>select({i,k:'add'}),active?.i===i&&active.k==='add','Add to '+title(i));
   if(active?.i===i)tools(box,i,r);
  });
 }
 function pickPlayers(box,i){
  const groupBox=group(box,'Choose instrument');groupBox.classList.add('players');
  for(const [v,name] of stagePlayers){
   const button=btn(groupBox,'',()=>i<0?change(()=>rows.splice(rows.length-1,0,lane(6,v)),{i:rows.length-1,k:'add'}):move({k:'players',v},i,rows[i].players.length),undefined,name);
   button.append(playerChip(v),el('span','',name));
   if(i>=0){button.disabled=rows[i].players.includes(v);drag(button,{k:'players',v})}
  }
 }
 function tools(box,i,r){
  const {k,j}=active;
  if(k==='pick')return pickPlayers(box,i);
  const actions=group(box);actions.classList.add('context');
  if(k==='add'){
   for(const v of 'ABCD'){
    const src={k:'parts',v},b=btn(actions,v,()=>move(src,i,r.parts.length),undefined,'Add '+v);b.className='part-'+v;drag(b,src);
   }
   if(isSolo(i))btn(actions,'＋ Player',()=>select({i,k:'pick'}));
   const more=group(box);
   menu(more,'More sections',[['','More…'],'Verse','Pre-chorus','Chorus','Bridge','Riff','Break','Refrain','Instrumental break','Interlude','Vocalise','Call and response','Intro','Head','Coda','Tag','4 bars','8 bars','16 bars','Full form',...(isSolo(i)?['Short fill','Long fill','Bridge arpeggio','Solo']:['2 verses + 2 choruses','B after long fill'])],'',v=>{if(v)move({k:'parts',v},i,r.parts.length)});
   menu(more,'Repeat',[['','Repeat…'],'×1','×2','×3','×4','×8'],r.repeat,v=>change(()=>r.repeat=v));
   menu(more,'Replace form',[['','Replace…'],'AB','ABA','AAB','AABA','ABAB','ABCD',isSolo(i)?'Clear form':'No vocal'],'',v=>{
    if(v)change(()=>{r.parts=/^[A-D]+$/.test(v)?[...v]:[];r.repeat='';if(v==='No vocal')values[r.id]=r.raw=v});
    
   });
   return;
  }
  if(k!=='row'||rows.length>3)btn(actions,'Move…',()=>startMove(box.querySelector(k==='row'?'.soloGrip':'.picked'),active,true));
  if(k==='row'){
   btn(actions,'＋ Player',()=>select({i,k:'pick'}));
   remove(actions,'Delete solo',()=>change(()=>rows.splice(i,1)));return;
  }
  const list=r[k];
  if(k==='parts')btn(actions,'⧉',()=>change(()=>list.splice(j,0,list[j])),undefined,'Duplicate section');
  else btn(actions,'＋ Player',()=>select({i,k:'pick'}));
  if(k==='players'&&list.length===1){
   menu(actions,'Replace player',stagePlayers,list[0],v=>change(()=>list[0]=v));
   remove(actions,'Delete solo',()=>change(()=>rows.splice(i,1)));
  }else remove(actions,'Remove block',()=>change(()=>list.splice(j,1)));
 }
 paint();
 typed(8,'Finish');
 typed(9,'Notes');
 if(!chart){
 single(1,'Readiness',levels.slice(1).map((v,i)=>[String(i+1),v]));
 single(0,'Category',types.map((t,i)=>[symbols[i],t]));
 }
 return ()=>{
  const changes={};
  for(const i of [0,1,3,4,5,6,7,8,9,20]){
   const v=String(values[i]??'').trim(),old=cells[i]||'';
   if(old===v)continue;
   if(/^=/.test(v)||v.length>2500)throw Error('Check the field length and remove leading = signs.');
   changes[i]=[old,v];
  }
  
  return {changes};
 };
}


const archive={"t4":[["Mar 27, 2026","Different feel"],["May 30, 2025","End on Dm"],["Original notes","Instru 1x verse · 🎙️x1→Solos 2x🎸2x🎺→🎙️2x · Outro jam: 1 full verse, then \"jam on/fade out on Dm (dissolve)\""]],"t22":[["May 30, 2025","Extended intro. Move slowly toward iconic bassline"],["Chart guide","Intro · modulation up a whole step"]],"t11":[["May 30, 2025","Drums cut out at \"boots\""],["Chart guide","Descending bass intro · interlude · fade"]],"t8":[["June 26, 2025","Trumpet solo at end."],["Original notes","2 cycles (bass forward) · 🎙️ABCD→Solos 🎸→🎙️ABCD · Double chorus into trumpet solo/outro jam"],["Chart guide","A intro & verse · B pre-chorus · C bass solo · D sax solo"]],"t12":[["Feb 11, 2026","End needs work."],["January 11, 2026","A Minor"]],"t9":[["January 14, 2026","Check bridge"],["January 11, 2026","Bb Major"],["Chart guide","Intro · A ×3 · B · A ×2 · B · A ×2 · C · A ×5"]],"t15":[["January 14, 2026","G Major version"],["Original notes","4 bar instru · 🎙️AABA→Solos AA 🎸🎺→🎙️BA · Repeat \"Dream a little dream of me\" x2 extra, slow on the last on"]],"t1":[["Feb 18, 2026","G major. Am to D7 in coda. No C- and F7"],["Original notes","D+B, G melody 1x AB · 🎙️ABAB→Solos 🎸x1 AB🎺 x2 AB→🎙️AB  · Extra \"in other words\" I love you"],["Chart guide","Second ending into coda"]],"t14":[["Mar 4, 2026","Confirmed ending"],["Original notes","First 2 bars four times  · 🎙️AABA→Solos AABA 🎸🎺→🎙️ABA · Slower, dramatic: Flying high in Birdland..."]],"t6":[["Mar 4, 2026","Played studio feeling"],["Original notes","Steve plays AB melody on guitar · 🎙️ABAB→Solos 🎺AB→🎙️AB"],["Chart guide","Adam · B7sus to E6"]],"t13":[["Original notes","8 bar instru (A section) · 🎙️AAB→Solos A🎺AA🎸→🎙️BA · then 2 extra \"but she doesn't see\" to end"]],"t2":[["Original notes","1x form AB D+B intro, 1x instru · 🎙️x1→Solos🎺 x1🎸x1→🎙️x1  · Coda to end."],["Chart guide","A B A C · alternate passing chords"]],"t3":[["Original notes","Last 4 bars instru · 🎙️x1 → Solos 🎺x1🎸x1→🎙️1x · repeat \"when autumn leaves start to fall\" x2 extra, slowing on last"]],"t5":[["Original notes","Instru 1x through form · 🎙️x1→Solos 1x🎸1x🎺→🎙️1x · Coda to end"]],"t10":[["Original notes","🥁 intro, G, B, D 1 verse · 🎙️2x verse 2x chorus→Bridge🎺arpegg 1x→🎙️2x verse 2x chorus · 1 instrumental verse"],["Chart guide","Drums only · guitar and bass join · D.S. al Fine · drum coda"]],"t7":[["Original notes","4 bar instru (🎺 focus) · 🎙️AB (short 🎺), AB (longer 🎺 interlude), B · Coda, transition to Smooth operator"],["Chart guide","Intro · verse · chorus · tag · verse · chorus · bridge · chorus · D"]],"t18":[["Chart guide","Second pass to coda · export ends during final A"]],"t30":[["Chart guide","Piano solo · return to chorus"]],"t31":[["Chart guide","B ×3"]],"t17":[["Chart guide","Eight-bar cycle · repeat under verse and chorus"]],"t23":[["Chart guide","Two-chord vamp · check turnaround and modulation"]],"t25":[["Chart guide","Check pickup and final lift to D"]],"t26":[["Chart guide","G / Em · check Robyn Adele changes and breaks"]],"t29":[["Chart guide","C major chorus assumed · verify minor verse against vocal"]],"t33":[["Chart guide","Suspended intro · repeat chorus to cue"]],"t34":[["Chart guide","A A B A · check chromatic turnaround"]],"t35":[["Chart guide","Two groups of three · A A B A"]],"t38":[["Chart guide","Check later key changes and turnaround"]],"t39":[["Chart guide","Piano pickup · verify bass walk and chorus length"]],"t40":[["Chart guide","A A B A · check final lift"]],"t41":[["Chart guide","Verse and chorus share the same cycle"]],"t43":[["Chart guide","Free vocal opening · confirm meter and hits"]],"t44":[["Chart guide","Guitar pickup · check bridge length"]],"t45":[["Chart guide","Check bridge and horn stops"]],"t46":[["Chart guide","Chorus first · confirm pre-chorus stops"]],"t47":[["Chart guide","Check final chorus repeat and tag"]],"t48":[["Chart guide","Four-bar cycle · confirm breaks and ending"]],"t49":[["Chart guide","Check backing vocal responses and coda"]],"t51":[["Chart guide","Pedal bass · confirm verse phrasing"]],"t52":[["Chart guide","Verse in D minor · chorus resolves to F"]]};
function historyFor(id){
 const entries=archive[id];if(!entries)return null;
 const box=el('details','bandHistory');box.append(el('summary','','Earlier notes & chart guide'));
 for(const [date,note] of entries){const p=el('p');p.append(el('time','',date),' · ',note);box.append(p)}
 box.open=false;
 return box;
}
// Public starting arrangements. The raw shared row stays intact until an editor saves the form.
const drafts={"t9":["The Supremes","Bass riff → drums → guitar","Opening verse → Chorus → Verse → Chorus","No solos","Break → Verse → Chorus","Repeat chorus hook twice → stop together"],"t11":["Nancy Sinatra","Descending bass walk → full band","Verse → Chorus → Riff → Verse → Chorus → Riff","No solos","Verse → Chorus","Drums out on “boots” → last vocal → stop"],"t12":["Van Morrison","Bass and guitar vamp twice","Verse → Chorus → Verse → Chorus","🎹 Verse → 🎷 Verse","Verse → Chorus","Repeat final refrain → held chord"],"t16":["Fats Waller","Stride pickup → last 4 bars","AABA","🎸 AA","BA","Tag the last 2 bars twice → stop"],"t17":["Gloria Gaynor","Free piano flourish → vocal pickup","Verse → Verse → Chorus","🎶 Instrumental verse","Verse → Chorus → Chorus","Repeat last turnaround → final hit"],"t18":["Johnny Nash","Guitar groove → bass and drums","AA","No solos","BA","Repeat the refrain twice → hold"],"t19":["Dean Martin","Latin riff twice → vocal pickup","AABA","🎺 AA","BA","Tag last phrase → two hits"],"t20":["Bobby Darin","Swing riff → vocal pickup","AABA","🎶 Instrumental break → 🎷 A","BA","Repeat title phrase → band accents → stop"],"t21":["Frank Sinatra","Pulsing guitar and bass → vocal","ABABCB","🎸 AB","CB","Slow last phrase → hold"],"t22":["The Temptations","Extended bass pickup → guitar hook → drums","Verse → Chorus → Verse → Chorus","🎶 Instrumental bridge","Verse → Chorus","Repeat hook twice → cut on cue"],"t23":["Dusty Springfield","Two-chord guitar vamp twice","Verse → Verse","🎷 Verse","Verse","Repeat vamp twice → stop"],"t24":["Ella Fitzgerald & Louis Armstrong","Swing pickup → vocal","AABB","No solos","CA","Tag last phrase twice → hold"],"t25":["Stevie Wonder","Wordless refrain over guitar","Verse → Verse → Refrain","No solos","Verse → Refrain","Wordless hook twice → cutoff"],"t26":["Roberta Flack","Vocal starts with light chords","Chorus → Verse → Chorus → Verse → Chorus","No solos","Verse → Chorus → Vocalise → Chorus","Slow final line → hold"],"t27":["Dusty Springfield","Soft guitar and bass pickup","Verse → Chorus → Verse → Chorus","🎷 Verse","Chorus","Repeat the refrain quietly → hold"],"t28":["Stevie Wonder","Electric piano figure → band","Chorus → Verse → Chorus","No solos","Verse → Chorus → Chorus","Repeat chorus vamp → cut on cue"],"t29":["The Cardigans","Bass and guitar riff → full groove","Verse → Pre-chorus → Chorus","No solos","Verse → Pre-chorus → Chorus → Break → Chorus","Tag hook twice → stop"],"t30":["Hall & Oates","Steve plays keyboard hook on guitar → bass and drums","Verse → Chorus → Verse → Chorus","🎸 Break","Bridge → Chorus","Repeat hook twice → final accent"],"t31":["Katrina and the Waves","Drum pickup → guitar riff → band","Verse → Chorus → Verse → Chorus","No solos","Bridge → Chorus → Chorus","Final chorus hits → stop"],"t32":["Etta James","Guitar plays string pickup → slow triplet pulse","AA","No solos","BA","Stretch final vocal → band resolves"],"t33":["Crowded House","Guitar riff → groove","Verse → Chorus → Verse → Chorus","🎹 Verse → 🎸 Interlude","Verse → Chorus","Repeat closing chorus → guitar riff → hold"],"t34":["Patsy Cline","Guitar pickup over turnaround","AABA","🎸 A","BA","Tag last line → stop"],"t35":["Elvis Presley","Arpeggiated chords → vocal","AA","No solos","BA → BA","Repeat last line → slow and hold"],"t36":["Frank Sinatra","Swing pickup → vocal","AABA","🎶 Instrumental break","BA","Repeat title phrase → stop"],"t37":["Louis Armstrong","Trumpet melody over soft chords","Full form","🎺 Last 8 bars","Last phrase","Slow trumpet response → hold"],"t38":["The Supremes","Foot stomp pulse → band riff","Verse → Verse","🎶 Instrumental break","Verse → Verse","Repeat title hook → cutoff"],"t39":["Elton John","Piano figure twice","Verse → Verse → Chorus","No solos","Verse → Verse → Chorus","Repeat final phrase → intro figure → hold"],"t40":["Bobby Darin","Bass pickup → shuffle groove","AA","No solos","BA → A","Repeat final refrain → stop"],"t41":["John Denver","Acoustic guitar pattern twice","Verse → Chorus → Verse → Chorus","No solos","Verse → Chorus","Repeat refrain softly → hold"],"t42":["The Beatles","Descending guitar introduction","Verse → Verse → Bridge → Verse → Bridge","🎸 Verse","Bridge → Verse","Return to guitar figure → end on cue"],"t43":["Nina Simone","Vocal alone → band on first downbeat after opening verse","Verse → Verse","No solos","Bridge → Verse → Vocalise","Build under vocal → final ensemble hits"],"t44":["Smokey Robinson & The Miracles","Guitar hook → bass and drums","Verse → Chorus → Verse → Chorus","No solos","Bridge → Chorus","Repeat hook → cut on cue"],"t45":["Ray LaMontagne","Horn riff doubled on guitar → shuffle","Verse → Chorus → Verse → Chorus","No solos","Bridge → Chorus","Repeat chorus with horn answers → stop"],"t46":["The Foundations","Band hits → chorus pickup","Chorus → Verse → Pre-chorus → Chorus","No solos","Verse → Pre-chorus → Chorus","Repeat opening hook → final hit"],"t47":["John Denver","Guitar pattern twice","Verse → Chorus → Verse → Chorus","No solos","Bridge → Chorus → Chorus","Tag last line twice → hold"],"t48":["Stephen Sanchez","Guitar pickup → band groove","Verse → Pre-chorus → Chorus","No solos","Verse → Pre-chorus → Chorus → Bridge → Chorus","Tag title phrase → full stop"],"t49":["Gladys Knight & The Pips","Horn pickup → rhythm section","Verse → Chorus","No solos","Verse → Chorus → Call and response","Repeat vocal answers → cut on cue"],"t50":["Peggy Lee","Bass and finger snaps → vocal","Verse → Verse","No solos","Verse → Verse → Verse","Strip back to bass and snaps → stop"],"t51":["ABBA","Descending riff → steady pulse","Verse → Pre-chorus → Chorus","No solos","Verse → Pre-chorus → Chorus → Verse → Pre-chorus → Chorus","Repeat chorus → unison cutoff"],"t52":["Foreigner","Soft sustained chords → bass pickup","Verse → Verse → Pre-chorus → Chorus","No solos","Verse → Pre-chorus → Chorus → Chorus","Build backing voices → hold final chord"]};
const formColumns=[5,20,6,7,8];
function suggest(id,form){
 const entry=drafts[id];
 if(!entry||form.some(v=>v&&v.trim()&&v.trim()!=='—'))return null;
 return {artist:entry[0],form:entry.slice(1)};
}
function label(draft){
 const tag=el('div','draftArrangement','Draft · '+draft.artist);
 tag.title='Suggested live arrangement. Save the form to adopt it for the band.';
 return tag;
}
function withDraft(id,editor,grid,raw,field,chart=false){
 const draft=suggest(id,formColumns.map(n=>raw[n])),cells=raw.slice();
 if(draft){grid.append(label(draft));formColumns.forEach((n,i)=>cells[n]=draft.form[i])}
 const build=stageFields(editor,grid,cells,field,chart);
 return ()=>{
  const result=build(),changes=result.changes;
  if(draft&&(!Object.keys(changes).length||formColumns.some(n=>n in changes))){
   formColumns.forEach(n=>{
    const value=changes[n]?.[1]??cells[n],prior=raw[n]||'';
    if(value===prior)delete changes[n];else changes[n]=[prior,value];
   });
  }
  return result;
 };
}
style.textContent+=' .draftArrangement{grid-column:1/-1;font:600 .85rem/1.3 var(--sans);color:inherit;background:color-mix(in srgb,#9581e9 19%,transparent);border-left:3px solid #9271db;border-radius:.28rem;padding:.36rem .62rem;margin:.15rem 0 .35rem;overflow-wrap:anywhere} #songEdit .arrLane .strip button{max-width:100%;white-space:normal;overflow-wrap:anywhere}';
return {stageFields,historyFor,withDraft,suggest,label};
})();