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
 const res=await fetch(url,authenticated?{...opts,headers:{Authorization:"Bearer "+sheetToken,"Content-Type":"application/json",...(opts.headers||{})}}:{cache:"no-store"});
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
async function refreshSheet({quiet=false}={}){if(sheetRefreshing)return;sheetRefreshing=true;try{
 if(!quiet)showSync("Reading master spreadsheet…");
 const meta=await publicSheetRequest("?fields=properties(title),sheets(properties(sheetId,title,gridProperties(rowCount,columnCount)))");
 const params=new URLSearchParams({fields:"properties(spreadsheetTheme(themeColors)),sheets(properties(sheetId,title),data(startRow,rowData(values(formattedValue,effectiveFormat(backgroundColor,backgroundColorStyle)))))"});
 for(const sh of meta.sheets||[]){const p=sh.properties;if([0,941399510,1958384513].includes(p.sheetId)){const last=p.sheetId===0?"L":p.sheetId===941399510?"I":"J";params.append("ranges","'"+p.title.replaceAll("'","''")+"'!A1:"+last+Math.min(p.gridProperties.rowCount,5000))}}
 const data=await publicSheetRequest("?"+params);
 const next=parseBook(data);sheetMeta=meta.sheets.map(s=>s.properties);recipes=next;sourceLive=true;sourceUpdated=Date.now();
 store.set("kitchen-master-cache",{recipes:next,updated:sourceUpdated});$("refresh-sheet").hidden=false;
 showSync("Live · no sign-in needed · "+new Date(sourceUpdated).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})+" · "+recipes.length+" recipes");
 $("source-note").textContent="Master workbook refreshes automatically every minute. Sign-in is only needed to save feedback.";
 if(! $("library").hidden)renderLibrary();else if(! $("planner").hidden)renderPlanner();else if(current){const fresh=recipes.find(r=>r.id===current.id);if(fresh)current=fresh}
 }catch(e){sourceError(e);throw e}finally{sheetRefreshing=false}}
function authMessage(s){const el=$("feedback-result");if(el)el.textContent=s;const status=$("auth-state");if(status)status.textContent=s}
function clearAuth(){sheetToken="";sheetExpiry=0;$("connect").hidden=false;$("disconnect-sheet").hidden=true}
async function checkEditGrant(){const r=await fetch("https://www.googleapis.com/drive/v3/files/"+SHEET.id+"?fields=id,isAppAuthorized,capabilities(canEdit)",{headers:{Authorization:"Bearer "+sheetToken}});if(!r.ok)return false;const f=await r.json();return f.isAppAuthorized===true&&f.capabilities?.canEdit===true}
function authReady(){$("connect").hidden=true;$("disconnect-sheet").hidden=false;authMessage("Signed in to save feedback.");if(!$("feedback").hidden)showHistory()}
async function initSheetAuth(){if(sheetSDK)return sheetSDK;sheetSDK=Promise.all([window.google?.accounts?.oauth2?Promise.resolve():script("https://accounts.google.com/gsi/client"),window.gapi?Promise.resolve():script("https://apis.google.com/js/api.js")]).then(()=>new Promise((resolve,reject)=>gapi.load("picker",{callback:resolve,onerror:()=>reject(Error("Google Picker unavailable")),timeout:15000,ontimeout:()=>reject(Error("Picker timed out"))}))).then(()=>{sheetClient=google.accounts.oauth2.initTokenClient({client_id:SHEET.client,scope:SHEET.scope,include_granted_scopes:false,callback:async r=>{if(r.error||!r.access_token){authMessage("Google access was not granted.");return}sheetToken=r.access_token;sheetExpiry=Date.now()+Number(r.expires_in||3600)*1000-30000;try{if(await checkEditGrant())authReady();else pickMaster()}catch{pickMaster()}},error_callback:()=>authMessage("Google sign-in did not open or was cancelled.")})}).catch(e=>{sheetSDK=null;throw e});return sheetSDK}
function pickMaster(){const g=google.picker;const view=new g.DocsView(g.ViewId.SPREADSHEETS).setMode(g.DocsViewMode.LIST).setMimeTypes("application/vnd.google-apps.spreadsheet");new g.PickerBuilder().addView(view).setSelectableMimeTypes("application/vnd.google-apps.spreadsheet").setOAuthToken(sheetToken).setDeveloperKey(SHEET.key).setAppId(SHEET.app).setOrigin(location.origin).setTitle("Select the Meal planning master spreadsheet").setCallback(async data=>{if(data.action===g.Action.PICKED){if(data.docs[0].id!==SHEET.id){clearAuth();authMessage("Select the original Meal planning workbook, not a different file.");return}authReady()}else if(data.action===g.Action.CANCEL){clearAuth();authMessage("Selection cancelled. Sign in again to save feedback.")}}).build().setVisible(true)}
$("connect").onclick=async()=>{try{await initSheetAuth();sheetClient.requestAccessToken({prompt:""})}catch(e){authMessage(e.message)}};
$("refresh-sheet").onclick=()=>refreshSheet().catch(()=>{});
$("disconnect-sheet").onclick=()=>{clearAuth();authMessage("Signed out of feedback. Live recipe reading continues.")};
setInterval(()=>{if(document.visibilityState==="visible")refreshSheet({quiet:true}).catch(()=>{});if(sheetToken&&!validSheetToken()){clearAuth();authMessage("Feedback session expired. Sign in again to save.")}},60000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&Date.now()-sourceUpdated>30000)refreshSheet({quiet:true}).catch(()=>{})});
const FEEDBACK_HEADERS=["Feedback ID","Date","Recipe code","Recipe title","Recipe version","Taste","Effort","Would cook again","Keep","Change","Notes"];
async function saveFeedbackToSheet(entry){
 if(!validSheetToken())throw Error("Connect Google Sheet before saving feedback.");
 const meta=await sheetRequest("?fields=sheets(properties(sheetId,title))");let tab=meta.sheets.find(s=>s.properties.title==="Feedback");
 if(!tab){try{await sheetRequest(":batchUpdate",{method:"POST",body:JSON.stringify({requests:[{addSheet:{properties:{title:"Feedback",gridProperties:{frozenRowCount:1}}}}]})})}catch(e){if(!/already exists/i.test(e.message))throw e}}
 const range=encodeURIComponent("'Feedback'!A1:K");
 const existing=await sheetRequest("/values/"+range);
 if(!(existing.values||[]).length){await sheetRequest("/values/"+encodeURIComponent("'Feedback'!A1:K1")+"?valueInputOption=RAW",{method:"PUT",body:JSON.stringify({values:[FEEDBACK_HEADERS]})})}
 else if(existing.values[0][0]!==FEEDBACK_HEADERS[0])throw Error("The Feedback tab has a different structure; rename it or update its header before saving.");
 if((existing.values||[]).some(row=>row[0]===entry.id))return;
 await sheetRequest("/values/"+range+":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS",{method:"POST",body:JSON.stringify({values:[[entry.id,entry.date,entry.code,entry.title,entry.version,entry.taste,entry.effort,entry.again,entry.keep,entry.change,entry.notes]]})});
}
