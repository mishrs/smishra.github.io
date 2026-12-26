"use strict";
const $=id=>document.getElementById(id), esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let recipes=[], version="v2", filter="all", mainFilter="all", cuisineFilter="all", sortBy="cuisine", current=null, wakeLock=null, wantsWake=false, sizeLarge=false;
const tabNames={v2:"Recipes",original:"Archive",ideas:"Ideas"};
const statuses={passed:"Passed",untried:"Not tried",other:"Blue (source)",grouped:"Meal idea"};
const store={get(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
function button(text,active,value){return '<button type="button" data-value="'+esc(value)+'" aria-pressed="'+active+'">'+esc(text)+'</button>'}
function setView(view){if(view!=="recipe"&&typeof nutritionSession!=="undefined")nutritionSession=null;for(const id of ["library","recipe","cook","planner","feedback"])$(id).hidden=id!==view;$("cook-theme").hidden=view!=="cook";document.body.classList.toggle("cooking",view==="cook");if(view==="planner")$("open-planner").setAttribute("aria-current","page");else $("open-planner").removeAttribute("aria-current");}
function statusLabel(r){return '<span class="status '+esc(r.status)+'">'+esc(statuses[r.status])+'</span>'}
function renderLibrary(){setView("library");const base=recipes.filter(r=>r.tab===version);if(filter!=="all"&&!base.some(r=>r.status===filter))filter="all";$("versions").innerHTML=Object.keys(tabNames).map(k=>button(tabNames[k]+" ("+recipes.filter(r=>r.tab===k).length+")",version===k,k)).join("");$("statuses").innerHTML=version==="ideas"?"":button("All recipes",filter==="all","all")+["passed","untried","other"].filter(s=>base.some(r=>r.status===s)).map(s=>button(statuses[s]+" ("+base.filter(r=>r.status===s).length+")",filter===s,s)).join("");const mains=[...new Set(base.map(r=>r.main).filter(Boolean))].sort();if(mainFilter!=="all"&&!mains.includes(mainFilter))mainFilter="all";$("mains").innerHTML=button("All mains",mainFilter==="all","all")+mains.map(m=>button(m,mainFilter===m,m)).join("");const cuisines=[...new Set(base.map(r=>r.cuisine).filter(Boolean))].sort();if(cuisineFilter!=="all"&&!cuisines.includes(cuisineFilter))cuisineFilter="all";$("cuisines").innerHTML=button("All cuisines",cuisineFilter==="all","all")+cuisines.map(m=>button(m,cuisineFilter===m,m)).join("");$("sort-by").innerHTML=button("Sort by cuisine",sortBy==="cuisine","cuisine")+button("Sort by name",sortBy==="name","name")+button("Sheet order",sortBy==="sheet","sheet");const q=$("search").value.toLowerCase().trim();$("clear").hidden=!q;const list=base.filter(r=>(filter==="all"||r.status===filter)&&(mainFilter==="all"||r.main===mainFilter)&&(cuisineFilter==="all"||r.cuisine===cuisineFilter)&&(!q||[r.title,r.code,r.main,r.cuisine,r.format,r.ingredients,r.flavor,r.equipment].join(" ").toLowerCase().includes(q)));if(sortBy==="cuisine")list.sort((a,b)=>a.cuisine.localeCompare(b.cuisine)||a.title.localeCompare(b.title));if(sortBy==="name")list.sort((a,b)=>a.title.localeCompare(b.title));$("collection-title").textContent=tabNames[version];$("count").textContent=list.length+" "+(list.length===1?"recipe":"recipes");$("recipe-grid").innerHTML=list.length?list.map(r=>'<button class="card '+esc(r.status)+'" data-id="'+esc(r.id)+'"><div class="meta"><span>'+esc(r.code||"Set "+r.set)+(r.star?" · ★":"")+'</span>'+statusLabel(r)+'</div><div class="name">'+esc(r.title)+'</div><div class="bottom"><span>'+esc(r.main)+' · '+esc(r.cuisine)+'</span><span>'+esc(r.format||r.equipment||"")+'</span></div></button>').join(""):'<div class="empty">No recipes match these filters.</div>'}
function items(s){return String(s||"").split(/;|\n/).map(x=>x.trim().replace(/\s+/g," ")).filter(Boolean)}
function sentences(s){return String(s||"").trim().split(/(?<=[.!?])\s+(?=[A-Z])/).map(x=>x.trim()).filter(Boolean)}
function checkKey(){return "kitchen-checks:"+current.id+":"+fingerprint(current)}
function checks(){return store.get(checkKey(),{})}
function checklist(list,group){const checked=checks();return '<ul class="checklist">'+list.map((v,i)=>{const id=group+"-"+i;return '<li><button class="check" data-check="'+id+'" aria-pressed="'+!!checked[id]+'">'+esc(v)+'</button></li>'}).join("")+'</ul>'}
function steps(r){if(r.prep||r.cook||r.finish)return [["Prep",r.prep],["Cook",r.cook],["Finish",r.finish]].filter(x=>x[1]);return [["Method",r.method]].filter(x=>x[1]);}
function renderRecipe(){nutritionSession=null;setView("recipe");const r=current;$("recipe").innerHTML='<button class="back" data-action="home">Recipe book</button><div class="recipe-head"><div class="tags">'+statusLabel(r)+'<span>'+esc(tabNames[r.tab])+' · '+esc(r.code||"Set "+r.set)+(r.revision?' · Revision '+esc(r.revision):"")+'</span></div><h1>'+esc(r.title)+'</h1><p class="lead">'+[r.main,r.cuisine,r.format,r.equipment,r.servings?"Servings: "+r.servings:"Servings: confirm",r.time].filter(Boolean).map(esc).join(" · ")+'</p><div class="action-row"><button class="primary" data-action="cook">Start cooking</button><button data-action="plan-add">Add to cart</button><button type="button" data-action="print">Print one page</button><button data-action="nutrition">Nutrition</button><button data-action="feedback">Cooking feedback</button><button data-action="edit">Edit recipe</button><button data-action="reset">Reset checklist</button>'+(recipes.some(x=>x.code===r.code&&x.tab!==r.tab)?'<button data-action="alternate">Other version</button>':'')+'</div></div><div class="detail-grid"><div class="panel"><h2>Ingredients</h2>'+checklist(items(r.ingredients),"ingredients")+'<h3>Flavour base</h3>'+checklist(items(r.flavor),"flavor")+'</div><div class="panel"><h2>Cooking process</h2>'+steps(r).map(([label,txt])=>'<div class="method-block">'+(label!=="Method"?'<h3>'+label+'</h3>':"")+sentences(txt).map(p=>'<p>'+esc(p)+'</p>').join("")+'</div>').join("")+(r.notes?'<div class="notes"><h3>Friction points</h3>'+esc(r.notes)+'</div>':"")+'</div></div><section id="nutrition-panel" hidden></section>';window.scrollTo(0,0)}
function updateCookTheme(){
 const dark=document.documentElement.dataset.theme==="dark";
 $("cook-theme").textContent=dark?"☀ Light":"☾ Dark";
 $("cook-theme").setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");
}
$("cook-theme").onclick=()=>document.querySelector(".theme").click();
document.addEventListener("themechange",updateCookTheme);
function renderCook(){
 setView("cook");
 updateCookTheme();
 const r=current;
 $("cook").classList.toggle("size-large",sizeLarge);
 const lists=[["Ingredients","ingredients"],["Flavour base","flavor"]].filter(([,key])=>items(r[key]).length);
 let n=0;
 $("cook").innerHTML=`
 <div class="cookbar"><button class="back" data-action="recipe">Back to recipe</button>
 <button type="button" data-action="print">Print one page</button> <button data-action="size" aria-pressed="${sizeLarge}">${sizeLarge?"Standard text":"Larger text"}</button></div>
 <h1 class="cook-title">${esc(r.title)}</h1>
 ${lists.map(([label,key])=>`<section class="step-panel"><h2>${label}</h2>${checklist(items(r[key]),key)}</section>`).join("")}
 ${steps(r).map(([label,txt])=>`<section class="step-panel"><h2>${label}</h2>${sentences(txt).map(t=>`<p class="step-text"><span>${++n}</span>${esc(t)}</p>`).join("")}</section>`).join("")}
 ${r.notes?`<aside class="notes">${esc(r.notes)}</aside>`:""}
 <button class="primary finish" data-action="feedback">Finish cooking</button>`;
 window.scrollTo(0,0);
}
function openRecipe(id,cooking=false){if(!current||current.id!==id||!$("library").hidden)current=recipes.find(r=>r.id===id);if(!current){renderLibrary();return}version=current.tab;if(cooking){renderCook()}else renderRecipe()}
function goHome(){current=null;location.hash="";renderLibrary();window.scrollTo(0,0)}
function route(){let h;try{h=decodeURIComponent(location.hash.slice(1))}catch{h=""}if(h.startsWith("cook/"))openRecipe(h.slice(5),true);else if(h.startsWith("recipe/"))openRecipe(h.slice(7));else if(h.startsWith("feedback/")){if(!current||current.id!==h.slice(9)||!$("library").hidden)current=recipes.find(r=>r.id===h.slice(9));if(current)renderFeedback();else renderLibrary()}else if(h==="planner")renderPlanner();else{current=null;renderLibrary()}}

function toggleCheck(el){const c=checks(),key=el.dataset.check;c[key]=!c[key];store.set(checkKey(),c);el.setAttribute("aria-pressed",String(c[key]))}
$("versions").addEventListener("click",e=>{const b=e.target.closest("[data-value]");if(b){version=b.dataset.value;filter=mainFilter=cuisineFilter="all";renderLibrary()}});
$("statuses").addEventListener("click",e=>{const b=e.target.closest("[data-value]");if(b){filter=b.dataset.value;renderLibrary()}});
$("mains").addEventListener("click",e=>{const b=e.target.closest("[data-value]");if(b){mainFilter=b.dataset.value;renderLibrary()}});
$("cuisines").addEventListener("click",e=>{const b=e.target.closest("[data-value]");if(b){cuisineFilter=b.dataset.value;renderLibrary()}});$("sort-by").addEventListener("click",e=>{const b=e.target.closest("[data-value]");if(b){sortBy=b.dataset.value;renderLibrary()}});$("search").addEventListener("input",renderLibrary);$("clear").onclick=()=>{$("search").value="";renderLibrary();$("search").focus()};
$("recipe-grid").addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(b)location.hash="recipe/"+encodeURIComponent(b.dataset.id)});
$("home").onclick=goHome;$("kitchen-home").onclick=e=>{e.preventDefault();goHome()};
$("main").addEventListener("click",e=>{let b=e.target.closest("button");if(!b)return;if(b.dataset.check){toggleCheck(b);return}switch(b.dataset.action){case "print":window.print();break;case "alternate":{const alt=recipes.find(x=>x.code===current.code&&x.tab!==current.tab);if(alt)location.hash="recipe/"+encodeURIComponent(alt.id);break}case "plan-add":addPlan(current);break;case "nutrition":openNutrition(current);break;case "feedback":location.hash="feedback/"+encodeURIComponent(current.id);break;case "home":goHome();break;case "recipe":location.hash="recipe/"+encodeURIComponent(current.id);break;case "edit":openEditor(current);break;case "cook":location.hash="cook/"+encodeURIComponent(current.id);break;case "reset":store.set(checkKey(),{});renderRecipe();break;case "size":sizeLarge=!sizeLarge;store.set("kitchen-large",sizeLarge);$("cook").classList.toggle("size-large",sizeLarge);b.setAttribute("aria-pressed",sizeLarge);b.textContent=sizeLarge?"Standard text":"Larger text";break}});
document.addEventListener("keydown",e=>{if(!$("cook").hidden&&e.key==="Escape")location.hash="recipe/"+encodeURIComponent(current.id)});
function wakeUI(message=""){const active=!!wakeLock&&!wakeLock.released;$("wake").setAttribute("aria-pressed",String(wantsWake));$("wake-label").textContent=active?"Screen stays on":wantsWake?"Wake lock paused":"Keep screen on";$("wake-message").textContent=message;$("wake-message").hidden=!message}
async function acquireWake(){if(!("wakeLock" in navigator)){wantsWake=false;wakeUI("This browser does not support screen wake lock. Change your device's auto-lock setting while cooking.");return}try{wakeLock=await navigator.wakeLock.request("screen");wakeLock.addEventListener("release",()=>{wakeLock=null;wakeUI(wantsWake?"Screen wake lock paused; return to this tab to resume.":"")});wakeUI("Screen wake lock active while this page is visible.")}catch{wantsWake=false;wakeUI("Screen wake lock was denied. Check your browser, battery saver, or device settings.")}}
$("wake").onclick=async()=>{if(wantsWake){wantsWake=false;if(wakeLock)await wakeLock.release();wakeLock=null;wakeUI()}else{wantsWake=true;await acquireWake()}};
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&wantsWake&&!wakeLock)acquireWake()});window.addEventListener("hashchange",route);
sizeLarge=store.get("kitchen-large",false);
window.addEventListener("DOMContentLoaded",async()=>{const cache=store.get("kitchen-master-cache-v8",null);if(cache?.recipes?.length){recipes=cache.recipes;$("source-note").textContent="Cached recipe copy from "+new Date(cache.updated).toLocaleString()+" · checking master…";route()}else{try{const r=await fetch("recipes.json?v=8");if(!r.ok)throw Error();recipes=await r.json();$("source-note").textContent="Starter copy · checking master…";route()}catch{route()}}await refreshSheet().catch(()=>{});});

// Measure the same typography used on paper. Leave room for Letter height and A4 width.
window.addEventListener("beforeprint",()=>{
 $("recipe-sheet")?.remove();
 if(!current||($("recipe").hidden&&$("cook").hidden))return;
 const r=current, sheet=document.createElement("article");
 sheet.id="recipe-sheet";
 const meta=[r.servings&&("Serves "+r.servings),r.time,r.equipment,r.code].filter(Boolean);
 const lists=[["Ingredients",r.ingredients],["Flavour base",r.flavor]]
   .map(([title,value])=>[title,items(value)]).filter(([,lines])=>lines.length);
 let number=1;
 const method=steps(r).map(([title,value])=>{
   const lines=sentences(value),start=number;
   number+=lines.length;
   return `<h2>${esc(title)}</h2><ol start="${start}">${lines.map(line=>`<li>${esc(line)}</li>`).join("")}</ol>`;
 }).join("");
 sheet.innerHTML=`<header><h1>${esc(r.title)}</h1>${meta.map(esc).join(" · ")}</header>
 <div><section>${lists.map(([title,lines])=>`<h2>${title}</h2><ul>${lines.map(line=>`<li>${esc(line)}</li>`).join("")}</ul>`).join("")}</section>
 <section>${method}</section></div>
 ${r.notes?`<aside><b>Notes</b>  ${esc(r.notes)}</aside>`:""}`;
 if(!lists.length||!method)sheet.querySelector("div").style.display="block";
 document.body.append(sheet);
 for(let pt=13;pt>1&&sheet.offsetHeight>9.86*96;pt-=.25)
   sheet.style.fontSize=(pt-.25)+"pt";
});
window.addEventListener("afterprint",()=>$("recipe-sheet")?.remove());
