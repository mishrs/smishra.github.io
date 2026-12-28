"use strict";
// Keep the original recipe while editing, even if the library refreshes behind the dialog.
let editing=null,saving=false;
const editLabels={title:"Recipe name",status:"Status",servings:"Servings",ingredients:"Ingredients",flavor:"Flavour base",prep:"Prep",cook:"Cook",finish:"Finish",method:"Method",notes:"Notes",main:"Main",cuisine:"Cuisine",format:"Format",equipment:"Equipment",time:"Time"};
const editStatuses={...statuses,grouped:"Idea"};
function editorState(message){
 const granted=!!validSheetToken()&&$("connect").hidden;
 $("edit-login").hidden=granted;
 $("edit-save").hidden=!granted;
 $("edit-status").textContent=message||(granted?"Changes will update Meal planning.":"Use an editor account for Meal planning.");
}
function openEditor(r){
 editing=r;
 const structured=!!(r.prep||r.cook||r.finish||!r.method);
 $("edit-fields").innerHTML=Object.entries(editLabels).map(([k,label])=>{
  if(k==="method"&&structured&&!r.method||!structured&&["prep","cook","finish"].includes(k))return "";
  const list=["ingredients","flavor"].includes(k);
  const lines=list?Math.min(12,Math.max(4,items(r[k]).length)):({prep:3,cook:5,finish:3,method:6,notes:3})[k];
  const attrs='name="'+k+'" '+(["ingredients","title"].includes(k)?"required":"");
  if(k==="status")return '<fieldset class="wide recipe-status"><legend>Status</legend>'+Object.entries(editStatuses).map(([v,t])=>'<label><input type="radio" name="status" value="'+v+'" '+(v===r.status?'checked':'')+'>'+esc(t)+'</label>').join('')+'</fieldset>';
  const field=lines?'<textarea '+attrs+' rows="'+lines+'">'+esc(list?items(r[k]).join("\n"):r[k])+'</textarea>':
    '<input '+attrs+' value="'+esc(r[k])+'">';
  return '<label class="'+(lines||k==="title"?"wide":"")+'">'+label+(list?" · one per line":"")+field+'</label>';
 }).join("");
 editorState();
 $("editor").showModal();
 $("editor").scrollTop=0;
}
function editChanges(r,form){
 const changes={};
 for(const [k,value] of form){
  if(!Object.hasOwn(editLabels,k))continue;
  const list=k==="flavor"||k==="ingredients";
  const next=list?items(value).join("; "):value.trim();
  if(!next&&(k==="title"||k==="ingredients"))throw Error("Enter a name and at least one ingredient.");
  if(next!==(list?items(r[k]).join("; "):r[k]))changes[k]=next;
 }
 if(Object.keys(changes).some(k=>k!=="status")&&/^\d+$/.test(r.revision))changes.revision=String(Number(r.revision)+1);
 return changes;
}
async function readEditRow(r){
 const name=r.source.sheet;
 if(!Object.hasOwn(NORMAL_TABS,name)||NORMAL_TABS[name]!==r.tab)throw Error("Refresh the recipe book before editing.");
 const data=await sheetRequest("/values/"+encodeURIComponent("'"+name+"'!1:5000"));
 const [head=[],...rows]=data.values||[];
 const cols={};
 for(const [k,h] of Object.entries(RECIPE_FIELDS)){
  const i=head.indexOf(h);
  if(i<0||head.lastIndexOf(h)!==i)throw Error("Check the workbook column for "+h+".");
  cols[k]=i;
 }
 const matches=rows.map((row,i)=>({row,num:i+2})).filter(x=>String(x.row[cols.id]??"").trim()===r.id);
 if(matches.length!==1)throw Error("Recipe ID missing or duplicated. Check Meal planning before saving.");
 const {row,num}=matches[0],live={};
 for(const [k,i] of Object.entries(cols))live[k]=String(row[i]??"").trim();
 live.star=!!live.star;
 live.status=Object.keys(editStatuses).find(k=>editStatuses[k]===live.status);
 return {live,num,cols,name};
}
async function saveRecipe(r,changes){
 if(!validSheetToken()||!$("connect").hidden||!await checkEditGrant())throw Error("Google editor access required. Sign in again.");
 const {live,num,cols,name}=await readEditRow(r);
 const expected={...r,...changes};
 if(recipeSnapshot(live)===recipeSnapshot(expected))return expected;
 if(recipeSnapshot(live)!==recipeSnapshot(r))throw Error("Recipe changed elsewhere. Copy your edits, cancel, refresh the book and reopen the recipe.");
 const data=Object.entries(changes).map(([k,v])=>({
  range:"'"+name+"'!"+columnLetter(cols[k]+1)+num,
  values:[[k==="status"?editStatuses[v]:v]]
 }));
 await sheetRequest("/values:batchUpdate",{method:"POST",body:JSON.stringify({valueInputOption:"RAW",data})});
 const verified=await readEditRow(r);
 if(recipeSnapshot(verified.live)!==recipeSnapshot(expected))throw Error("Could not verify the saved recipe. Check the workbook before retrying.");
 return {...expected,source:{...r.source,row:verified.num}};
}
$("edit-login").onclick=()=>{$("connect").click();editorState("Choose Meal planning if Google asks.")};
$("edit-close").onclick=()=>$("editor").close();
$("editor").oncancel=e=>{if(saving)e.preventDefault()};
$("editor").onclose=()=>{editing=null};
window.addEventListener("hashchange",()=>{if(editing&&!saving)$("editor").close()});
$("edit-form").onsubmit=async e=>{
 e.preventDefault();
 if(!editing||saving)return;
 const r=editing;
 try{
  const changes=editChanges(r,new FormData(e.target));
  if(!Object.keys(changes).length){editorState("No changes to save.");return}
  saving=true;
  for(const el of e.target.elements)el.disabled=true;
  editorState("Saving…");
  const updated=await saveRecipe(r,changes);
  recipes=recipes.map(x=>x.id===updated.id?updated:x);
  store.set("kitchen-master-cache-v8",{recipes,updated:Date.now()});
  $("editor").close();
  if(current?.id===updated.id&&!$("recipe").hidden){
   current=updated;
   renderRecipe();
   $("recipe").querySelector(".action-row").insertAdjacentHTML("afterend",'<p class="small" role="status">Saved to Meal planning.</p>');
  }else if(!$("library").hidden)renderLibrary();
 }catch(err){
  if(err.status===401||err.status===403||!validSheetToken())clearAuth();
  editorState(err.message);
 }finally{
  saving=false;
  for(const el of e.target.elements)el.disabled=false;
 }
};
