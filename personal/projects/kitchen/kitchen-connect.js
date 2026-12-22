"use strict";
/* The existing project has a browser OAuth client and a Picker-restricted key.
   Only the file selected by the user is authorized; no broad Drive scope. */
const SHEET={id:"1vbsb2CxCRJ-p4iaImYpg3ZBvAX4oMWHJBoz9emrOetY",client:"690797902354-amrc0ft1k18j5q08c5lhs30d1b0ehetp.apps.googleusercontent.com",app:"690797902354",key:"AIzaSyCV1nAOFh88bKvGXpaWFk1nDBup01DgPNM",scope:"https://www.googleapis.com/auth/drive.file"};
let sheetToken="",sheetExpiry=0,sheetClient=null,sheetSDK=null,sourceLive=false,sheetRefreshing=false,sourceUpdated=0,sheetMeta=[],themeColors={};
const API="https://sheets.googleapis.com/v4/spreadsheets/"+SHEET.id;
const showSync=(s)=>{$("sync-state").textContent=s};
function script(src){return new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=src;s.onload=resolve;s.onerror=()=>reject(Error("Google connection could not load."));document.head.append(s)})}
function validSheetToken(){return sheetToken&&Date.now()<sheetExpiry}
function sheetStatus(){return sourceLive}
async function requestSheet(path="",opts={},authenticated=false){
 if(authenticated&&!validSheetToken())throw Error("Google sign-in required to save feedback.");
 const url=API+path+(authenticated?"":(path.includes("?")?"&":"?")+"key="+encodeURIComponent(SHEET.key));
 const res=await fetch(url,authenticated?{...opts,signal:AbortSignal.timeout(20000),headers:{Authorization:"Bearer "+sheetToken,"Content-Type":"application/json",...(opts.headers||{})}}:{cache:"no-store",signal:AbortSignal.timeout(20000)});
 const obj=await res.json();if(!res.ok){const e=Error(obj.error?.message||"Google Sheets request failed");e.status=res.status;e.reason=obj.error?.details?.[0]?.reason||"";throw e}return obj
}
function sheetRequest(path="",opts={}){return requestSheet(path,opts,true)}
function publicSheetRequest(path=""){return requestSheet(path,{},false)}
function sourceError(e){sourceLive=false;showSync("Live refresh unavailable · "+e.message);$("refresh-sheet").hidden=false;$("source-note").textContent=recipes.length?"Offline recipe copy — automatic refresh will retry.":"No live recipes loaded."}
function rgbCell(cell){const f=cell?.effectiveFormat||{},style=f.backgroundColorStyle||{};if(style.rgbColor)return style.rgbColor;if(style.themeColor&&themeColors[style.themeColor])return themeColors[style.themeColor];return f.backgroundColor||{red:1,green:1,blue:1}}
function classify(cell){const c=rgbCell(cell),r=c.red||0,g=c.green||0,b=c.blue||0;if(g>0.45&&g>r+.12&&g>b+.12)return "passed";if(r>.96&&g>.96&&b>.96)return "untried";return "other"}
function parseBook(book){
 themeColors={};for(const x of book.properties?.spreadsheetTheme?.themeColors||[]){if(x.color?.rgbColor)themeColors[x.colorType]=x.color.rgbColor}
 const results=[];sheetMeta=book.sheets.map(s=>s.properties);
 for(const sh of book.sheets){const title=sh.properties.title;const tab=sh.properties.sheetId===0?"original":sh.properties.sheetId===1958384513?"v2":sh.properties.sheetId===941399510?"ideas":null;if(!tab)continue;
  for(const block of sh.data||[]){const rows=block.rowData||[];for(let i=0;i<rows.length;i++){const ri=(block.startRow||0)+i;if(ri===0)continue;const cells=rows[i].values||[];const a=cells.map(c=>String(c.formattedValue||"").trim());let r;
  if(tab==="original"&&a[3]&&a[7])r={id:"original-"+a[3],tab,code:a[3],main:a[1],equipment:a[2],format:a[4],cuisine:a[5],servings:a[6],title:a[7],flavor:a[8],ingredients:a[9],method:a[10],notes:a[11]||"",star:a[0]==="*",status:classify(cells[7])};
  if(tab==="v2"&&a[0]&&a[1]&&(a[4]||a[6]))r={id:"v2-"+a[0],tab,code:a[0],main:a[1],cuisine:a[2],format:a[3],title:a[4]||"",flavor:a[5],ingredients:a[6],prep:a[7],cook:a[8],finish:a[9],status:classify(cells[4])};
  if(tab==="ideas"&&a[4])r={id:"ideas-"+ri,tab,set:a[0],main:a[1],format:a[2],cuisine:a[3],title:a[4],flavor:a[5],ingredients:a[6],method:a[7],time:a[8],servings:"4",status:"grouped"};
  if(r){r.source={sheet:title,sheetId:sh.properties.sheetId,row:ri+1};results.push(r)}
 }}}
 for(const r of results){if(!r.title)r.title=results.find(x=>x.code===r.code&&x.title)?.title||r.code}
 if(!results.length)throw Error("No recipes found in the master workbook.");
 if(new Set(results.map(r=>r.id)).size!==results.length)throw Error("Duplicate recipe codes in the master workbook. Make each code unique.");
 return results;
}
const NORMAL_TABS={Recipes:"v2",Archive:"original",Ideas:"ideas"};
const RECIPE_FIELDS={status:"Status",title:"Meal",code:"Code",cuisine:"Cuisine",main:"Main",format:"Format",servings:"Servings",revision:"Revision",flavor:"Flavor",ingredients:"Ingredients",prep:"Prep",cook:"Cook",finish:"Finish",method:"Method",equipment:"Equipment",notes:"Notes",star:"Favorite",set:"Set",time:"Time",id:"Recipe ID"};
let importWarnings=[];
function recipeSnapshot(r){const out={};for(const k of Object.keys(RECIPE_FIELDS))out[k]=r[k]??"";return JSON.stringify(out)}
function fingerprint(r){let h=2166136261;for(const ch of JSON.stringify([r.code,r.title,r.revision,r.servings,r.flavor,r.ingredients,r.prep,r.cook,r.finish,r.method,r.equipment])){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return (r.revision||"unlabelled")+"-"+(h>>>0).toString(16).padStart(8,"0")}
function parseNormalized(book){
 const result=[],ids=new Set(),activeCodes=new Set();importWarnings=[];
 for(const sh of book.sheets){const title=sh.properties.title,tab=NORMAL_TABS[title];if(!tab)continue;
  const block=sh.data?.[0], rows=block?.rowData||[], header=(rows[0]?.values||[]).map(c=>String(c.formattedValue??"").trim());
  const columns=Object.fromEntries(Object.entries(RECIPE_FIELDS).map(([k,v])=>[k,header.indexOf(v)]));
  if(["title","code","status","ingredients"].some(k=>columns[k]<0)){importWarnings.push(title+": required headers missing");continue}
  for(let i=1;i<rows.length;i++){const cells=rows[i].values||[], a=cells.map(c=>String(c.formattedValue??"").trim());if(!a.some(Boolean))continue;
   const r={tab};for(const k of Object.keys(columns))r[k]=columns[k]<0?"":a[columns[k]]||"";
   const where=title+" row "+(i+1);if(!r.code||!r.title||!r.ingredients){importWarnings.push(where+": missing code, meal or ingredients");continue}
   const sourceStatus=r.status;r.status=({"Passed":"passed","Not tried":"untried","Blue (source)":"other","Idea":"grouped"})[sourceStatus];
   if(!r.status){importWarnings.push(where+": invalid status");continue}
   r.id=r.id||((tab==="v2"?"recipe-":tab==="original"?"archive-":"idea-")+r.code+(tab==="original"?"-"+(r.revision||"1"):""));
   if(ids.has(r.id)||(tab==="v2"&&activeCodes.has(r.code.toUpperCase()))){importWarnings.push(where+": duplicate recipe ID/code");continue}
   ids.add(r.id);if(tab==="v2")activeCodes.add(r.code.toUpperCase());r.star=!!r.star;r.source={sheet:title,sheetId:sh.properties.sheetId,row:i+1};result.push(r)
  }
 }
 if(!result.length)throw Error("No valid recipes in the new master tabs.");
 return result
}
function columnLetter(n){let s="";while(n>0){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26)}return s}
async function refreshSheet({quiet=false}={}){if(sheetRefreshing)return;sheetRefreshing=true;try{
 if(!quiet)showSync("Reading master spreadsheet…");
 const meta=await publicSheetRequest("?fields=properties(title),sheets(properties(sheetId,title,gridProperties(rowCount,columnCount)))");
 const params=new URLSearchParams({fields:"properties(spreadsheetTheme(themeColors)),sheets(properties(sheetId,title),data(startRow,rowData(values(formattedValue,effectiveFormat(backgroundColor,backgroundColorStyle)))))"});
 const normalized=meta.sheets.some(sh=>sh.properties.title==="Recipes");
 for(const sh of meta.sheets||[]){const p=sh.properties;if(normalized?NORMAL_TABS[p.title]:[0,941399510,1958384513].includes(p.sheetId)){const last=normalized?columnLetter(p.gridProperties.columnCount):p.sheetId===0?"L":p.sheetId===941399510?"I":"J";params.append("ranges","'"+p.title.replaceAll("'","''")+"'!A1:"+last+Math.min(p.gridProperties.rowCount,5000))}}
 const data=await publicSheetRequest("?"+params);
 const next=normalized?parseNormalized(data):parseBook(data);const changed=JSON.stringify(next)!==JSON.stringify(recipes);sheetMeta=meta.sheets.map(s=>s.properties);recipes=next;sourceLive=true;sourceUpdated=Date.now();
 store.set("kitchen-master-cache-v8",{recipes:next,updated:sourceUpdated});$("refresh-sheet").hidden=false;
 showSync("Live · "+new Date(sourceUpdated).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})+" · "+recipes.filter(r=>r.tab==="v2").length+" current recipes"+(importWarnings.length?" · "+importWarnings.length+" sheet warnings":""));
 $("source-note").textContent="Open a recipe and choose Edit recipe to update the workbook. Refreshes every minute."+(importWarnings.length?" Skipped: "+importWarnings.join("; "):"");
 if(! $("library").hidden){if(location.hash&&location.hash!=="#"&&!current)route();else if(changed)renderLibrary()}else if(! $("planner").hidden&&changed)renderPlanner(false);
 }catch(e){sourceError(e);throw e}finally{sheetRefreshing=false}}
function authMessage(s){if($("editor").open)editorState(s);const el=$("feedback-result");if(el)el.textContent=s;const status=$("auth-state");if(status)status.textContent=s}
function syncFeedbackAuth(){const b=$("feedback-connect");if(b)b.hidden=!!validSheetToken()&&$("connect").hidden}function clearAuth(){sheetToken="";sheetExpiry=0;$("connect").hidden=false;$("disconnect-sheet").hidden=true;syncFeedbackAuth()}
async function checkEditGrant(){const r=await fetch("https://www.googleapis.com/drive/v3/files/"+SHEET.id+"?fields=id,isAppAuthorized,capabilities(canEdit)",{headers:{Authorization:"Bearer "+sheetToken}});if(!r.ok)return false;const f=await r.json();return f.isAppAuthorized===true&&f.capabilities?.canEdit===true}
function authReady(){$("connect").hidden=true;$("disconnect-sheet").hidden=false;authMessage("Signed in as an editor.");syncFeedbackAuth();if(!$("feedback").hidden)showHistory()}
async function initSheetAuth(){if(sheetSDK)return sheetSDK;sheetSDK=Promise.all([window.google?.accounts?.oauth2?Promise.resolve():script("https://accounts.google.com/gsi/client"),window.gapi?Promise.resolve():script("https://apis.google.com/js/api.js")]).then(()=>new Promise((resolve,reject)=>gapi.load("picker",{callback:resolve,onerror:()=>reject(Error("Google Picker unavailable")),timeout:15000,ontimeout:()=>reject(Error("Picker timed out"))}))).then(()=>{sheetClient=google.accounts.oauth2.initTokenClient({client_id:SHEET.client,scope:SHEET.scope,include_granted_scopes:false,callback:async r=>{if(r.error||!r.access_token){authMessage("Google access was not granted.");return}sheetToken=r.access_token;sheetExpiry=Date.now()+Number(r.expires_in||3600)*1000-30000;try{if(await checkEditGrant())authReady();else pickMaster()}catch{pickMaster()}},error_callback:()=>authMessage("Google sign-in did not open or was cancelled.")})}).catch(e=>{sheetSDK=null;throw e});return sheetSDK}
function pickMaster(){const g=google.picker;const view=new g.DocsView(g.ViewId.SPREADSHEETS).setMode(g.DocsViewMode.LIST).setMimeTypes("application/vnd.google-apps.spreadsheet");new g.PickerBuilder().addView(view).setSelectableMimeTypes("application/vnd.google-apps.spreadsheet").setOAuthToken(sheetToken).setDeveloperKey(SHEET.key).setAppId(SHEET.app).setOrigin(location.origin).setTitle("Select the Meal planning master spreadsheet").setCallback(async data=>{if(data.action===g.Action.PICKED){if(data.docs[0].id!==SHEET.id){clearAuth();authMessage("Select the original Meal planning workbook, not a different file.");return}try{if(!await checkEditGrant())throw Error();authReady()}catch{clearAuth();authMessage("Could not confirm edit access. Use a Google account with editor access to Meal planning.")}}else if(data.action===g.Action.CANCEL){clearAuth();authMessage("Selection cancelled. Sign in again to save.")}}).build().setVisible(true)}
$("connect").onclick=async()=>{try{await initSheetAuth();sheetClient.requestAccessToken({prompt:""})}catch(e){authMessage(e.message)}};
$("refresh-sheet").onclick=()=>refreshSheet().catch(()=>{});
$("disconnect-sheet").onclick=()=>{clearAuth();authMessage("Signed out. Live recipe reading continues.")};
setInterval(()=>{if(document.visibilityState==="visible")refreshSheet({quiet:true}).catch(()=>{});if(sheetToken&&!validSheetToken()){clearAuth();authMessage("Editor session expired. Sign in again to save.")}},60000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&Date.now()-sourceUpdated>30000)refreshSheet({quiet:true}).catch(()=>{})});
const FEEDBACK_HEADERS=["Feedback ID","Date","Recipe code","Recipe title","Recipe version","Taste","Effort","Would cook again","Keep","Change","Notes","Recipe ID","Revision fingerprint","Recipe snapshot"];
async function feedbackRows(){const meta=await publicSheetRequest("?fields=sheets(properties(title,gridProperties(columnCount)))");const sh=meta.sheets.find(s=>s.properties.title==="Feedback");if(!sh)return [];const range=encodeURIComponent("'Feedback'!A1:"+columnLetter(sh.properties.gridProperties.columnCount));const data=await publicSheetRequest("/values/"+range);const rows=data.values||[];const head=rows.shift()||[];return rows.map(row=>Object.fromEntries(head.map((h,i)=>[h,row[i]||""])))}
async function saveFeedbackToSheet(entry){
 if(!validSheetToken())throw Error("Sign in to save feedback.");
 const meta=await sheetRequest("?fields=sheets(properties(sheetId,title,gridProperties(columnCount)))");
 const tab=meta.sheets.find(s=>s.properties.title==="Feedback");
 if(!tab)throw Error("Feedback tab is missing from the master workbook.");
 const range=encodeURIComponent("'Feedback'!A1:"+columnLetter(tab.properties.gridProperties.columnCount));
 const existing=await sheetRequest("/values/"+range);
 const headers=existing.values?.[0]||[];if(!FEEDBACK_HEADERS.every(h=>headers.includes(h)))throw Error("Feedback headers are incomplete; restore the master sheet headers.");
 const idColumn=headers.indexOf("Feedback ID");if((existing.values||[]).slice(1).some(row=>row[idColumn]===entry.id))return;
 const values={"Feedback ID":entry.id,"Date":entry.date,"Recipe code":entry.code,"Recipe title":entry.title,"Recipe version":entry.version,"Taste":entry.taste,"Effort":entry.effort,"Would cook again":entry.again,"Keep":entry.keep,"Change":entry.change,"Notes":entry.notes,"Recipe ID":entry.recipeId,"Revision fingerprint":entry.fingerprint,"Recipe snapshot":entry.snapshot};
 await sheetRequest("/values/"+range+":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS",{method:"POST",body:JSON.stringify({values:[headers.map(h=>values[h]??"")]})});
}
