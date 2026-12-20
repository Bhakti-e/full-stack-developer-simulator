const sample={title:'Printer outage',description:'Third-floor printer is offline.',priority:'High'};
const examples={
 health:['GET','/api/health',undefined,200],
 list:['GET','/api/tickets',undefined,200],
 create:['POST','/api/tickets',sample,201],
 blank:['POST','/api/tickets',{...sample,title:'   '},400],
 filter:['GET','/api/tickets?status=Resolved',undefined,200],
 resolve:['PATCH','/api/tickets/1',{status:'Resolved'},200],
 unknown:['PATCH','/api/tickets/999999',{status:'Resolved'},404]
};
const contract=[
 ['health','Health check','Returns a JSON object with ok: true.'],
 ['list','List tickets','Returns an array of tickets. The optional status query parameter accepts Open or Resolved.'],
 ['filter','Filter by status','Returns only resolved tickets. With no resolved tickets the response should be an empty array.'],
 ['create','Create ticket','Send a title (1–100 characters after trimming), description (1–500), and priority (Normal or High). The saved record has a numeric id and starts Open.'],
 ['blank','Reject invalid ticket','A whitespace-only title is invalid. The API should return a JSON error and leave the database unchanged.'],
 ['resolve','Resolve ticket','Replace the ticket ID in the path with an existing ticket ID. Send status: Resolved. The API should return the updated ticket.'],
 ['unknown','Handle missing ticket','An ID that does not exist should return a JSON error, not create a record.']
];
const statusNames={200:'OK',201:'Created',400:'Bad Request',404:'Not Found',405:'Method Not Allowed',500:'Internal Server Error'};
export function mountApiClient(root,{start,readSource,switchTo}){
 const $=id=>root.querySelector('#ac-'+id);
 const method=$('method'),path=$('path'),body=$('body'),expected=$('expected');
 const history=[], storageKey='avighna-meridian-api-collection';
 const local=p=>/^\/api\/[a-z0-9/_-]*(?:\?[^#\s\\]*)?$/i.test(p);
 const permitted=['GET','POST','PATCH'];
 let collection=[];
 try{collection=JSON.parse(localStorage.getItem(storageKey)||'[]').filter(x=>x&&permitted.includes(x.m)&&typeof x.p==='string'&&local(x.p)&&typeof x.raw==='string'&&x.raw.length<=12000).slice(0,20);}catch{}
 let runner=null,snapshot=null,active=false,latestId=null;
 const format=value=>value===undefined?'':JSON.stringify(value,null,2);
 const stale=()=>!!snapshot&&Object.keys(snapshot).some(k=>snapshot[k]!==readSource()[k]);
 const access=()=>{$('sync').textContent=stale()?'Backend changed. Reload it before sending to start a fresh practice database.':'Both apps share a temporary Meridian SQLite database. Only local training paths are allowed.';};
 const settings=root.querySelectorAll('[data-ac-pane]');
 function pane(name){
  const panels={params:$('params'),body:$('body-pane'),tests:$('tests')};
  for(const b of settings)b.setAttribute('aria-pressed',String(b.dataset.acPane===name));
  for(const [key,panel] of Object.entries(panels))panel.hidden=key!==name;
 }
 function syncQuery(){
  const value=path.value.trim(),split=value.indexOf('?');
  $('query').value=split<0||!local(value)?'':Array.from(new URLSearchParams(value.slice(split+1)),([key,v])=>key+'='+v.replace(/\r?\n/g,' ')).join('\n');
 }
 for(const b of settings)b.onclick=()=>pane(b.dataset.acPane);
 path.addEventListener('input',syncQuery);
 $('apply').onclick=()=>{
  const base=path.value.trim().split('?')[0];
  const rows=$('query').value.split('\n').map(x=>x.trim()).filter(Boolean),pairs=new URLSearchParams();
  if(!local(base)||rows.some(row=>row.indexOf('=')<1)){
   $('status').textContent='Use a local API path and enter query parameters as key=value.';return;
  }
  for(const row of rows){const i=row.indexOf('=');pairs.append(row.slice(0,i).trim(),row.slice(i+1).trim());}
  const query=pairs.toString(),next=base+(query?'?'+query:'');
  if(next.length>500){$('status').textContent='The request path is too long.';return;}
  path.value=next;$('status').textContent='Query parameters added to the request path.';
 };
 const writeMode=()=>{$('payload').hidden=method.value==='GET';$('no-body').hidden=method.value!=='GET';};
 const fill=({m,p,raw,code})=>{method.value=m;path.value=p;body.value=raw;expected.value=code??'';writeMode();syncQuery();pane(m==='GET'?'params':'body');};
 const make=(tag,value)=>Object.assign(document.createElement(tag),{textContent:value??''});
 const button=(label,run)=>Object.assign(make('button',label),{type:'button',onclick:run});
 const message=(status,target,label,value,kind='')=>{status.textContent=label;status.dataset.kind=kind;target.textContent=value;};
 function sampleFor(key){
  const [m,p,json,code]=examples[key];return {m,p:key==='resolve'&&latestId!==null?'/api/tickets/'+latestId:p,raw:format(json),code};
 }
 function remember(entry,label){
  history.unshift({...entry,label});if(history.length>10)history.pop();
  $('history').replaceChildren(...history.map(row=>{
   const li=make('li');li.append(button(row.m+' '+row.p+' · '+row.label,()=>{fill(row);$('example').value='';path.focus();}));return li;
  }));
 }
 function drawCollection(){
  $('collection').replaceChildren(...collection.map((row,i)=>{
   const li=make('li'),load=button(row.m+' '+row.p+(row.code?' · expect '+row.code:''),()=>{fill(row);$('example').value='';path.focus();});
   const remove=button('Remove',()=>saveCollection(collection.filter((_,j)=>j!==i),'Request removed.'));
   remove.setAttribute('aria-label','Remove '+row.m+' '+row.p);li.append(load,remove);return li;
  }));
 }
 function saveCollection(next,notice){
  try{localStorage.setItem(storageKey,JSON.stringify(next));collection=next;drawCollection();$('collection-status').textContent=notice;}
  catch{$('collection-status').textContent='Storage unavailable. Request was not saved.';}
 }
 function requestFromForm(){
  return {m:method.value,p:path.value.trim(),raw:method.value==='GET'?'':body.value,code:expected.value===''?null:Number(expected.value)};
 }
 async function execute({m,p,raw,code},out,pre,trigger,fromPostman=false){
  if(active)return;
  if(!permitted.includes(m)||!local(p))return message(out,pre,'Request not sent','Use a local path such as /api/tickets. No external URLs are allowed.','error');
  let json;
  if(m!=='GET'){try{json=JSON.parse(raw);}catch{return message(out,pre,'Request not sent','Enter valid JSON in the request body.','error');}}
  if(stale()){access();return message(out,pre,'Request not sent','Reload the backend from Postman to use your edits.','error');}
  active=true;trigger.disabled=true;$('reload').disabled=true;
  message(out,pre,'Sending…','');
  try{
   if(!runner){snapshot=readSource();runner=start();await runner.init(snapshot);}
   const t=performance.now(),{status,body:response}=await runner.request(m,p,json);
   if(m==='POST'&&status===201&&Number.isInteger(response?.id))latestId=response.id;
   const label=status+(statusNames[status]?' '+statusNames[status]:''), matched=code!=null&&status===code;
   const verdict=code==null?'':(matched?' · Test passed':' · Test failed (expected '+code+')');
   message(out,pre,label+' · '+Math.round(performance.now()-t)+' ms'+verdict,format(response),code!=null?(matched?'ok':'error'):(status<400?'ok':'error'));
   if(fromPostman)remember({m,p,raw,code},label);
  }catch(error){
   runner?.stop();runner=null;snapshot=null;latestId=null;
   message(out,pre,'Backend error',String(error.message||error),'error');
  }finally{active=false;trigger.disabled=false;$('reload').disabled=false;access();}
 }
 $('example').onchange=()=>{const key=$('example').value;if(Object.hasOwn(examples,key))fill(sampleFor(key));};
 $('save').onclick=()=>{
  const row=requestFromForm();
  if(!$('form').reportValidity())return;
  if(!local(row.p)){$('collection-status').textContent='Enter a local API path first.';return;}
  const previous=collection.filter(x=>x.m!==row.m||x.p!==row.p||x.raw!==row.raw);
  if(previous.length>=20){$('collection-status').textContent='Remove a request first (20 max).';return;}
  saveCollection([...previous,row],'Request saved to collection.');
 };
 for(const [key,title,description] of contract){
  const [m,p,json,code]=examples[key],card=make('details');
  card.dataset.method=m;
  const label=make('summary'),methodMark=make('b',m),route=make('code',key==='resolve'?'/api/tickets/{id}':p);
  label.append(methodMark,route,make('span',title));
  const editor=make('form');editor.hidden=true;
  const tryIt=button('Try it out',()=>{
   editor.hidden=!editor.hidden;tryIt.textContent=editor.hidden?'Try it out':'Cancel';tryIt.setAttribute('aria-expanded',String(!editor.hidden));
   if(!editor.hidden&&idInput&&latestId!==null)idInput.value=latestId;
  });
  tryIt.setAttribute('aria-expanded','false');
  const note=make('p',description),expect=make('p','Documented response: '+code+' '+statusNames[code]);
  let idInput=null,payload=null;
  if(key==='resolve'||key==='unknown'){
   const group=make('label','Ticket ID');idInput=make('input');idInput.type='number';idInput.min='1';idInput.max='999999999';idInput.required=true;idInput.value=key==='resolve'?'1':'999999';group.append(idInput);editor.append(group);
  }
  if(json!==undefined){
   const group=make('label','JSON request body');payload=make('textarea');payload.maxLength=12000;payload.rows=4;payload.value=format(json);group.append(payload);editor.append(group);
  }
  const run=make('button','Execute');run.type='submit';run.className='ac-send';const status=make('output'),pre=make('pre','The local response will appear here.');
  status.setAttribute('aria-live','polite');
  editor.append(run,status,pre);
  editor.onsubmit=e=>{e.preventDefault();execute({m,p:idInput?'/api/tickets/'+idInput.value:p,raw:payload?.value??'',code:null},status,pre,run);};
  card.append(label,note,expect,tryIt,editor);$('endpoints').append(card);
 }
 function show(mode='postman'){
  const swagger=mode==='swagger';root.dataset.apiMode=mode;
  root.setAttribute('aria-label',swagger?'Swagger UI practice':'Postman practice');
  $('heading').textContent=swagger?'Swagger UI · Practice':'Postman · Practice';
  $('description').textContent=swagger?'Explore the documented Meridian endpoints and try them against your in-game backend.':'Compose requests, check responses, and save them to your practice collection.';
  $('postman').hidden=swagger;$('contract').hidden=!swagger;
  $('to-postman').setAttribute('aria-pressed',String(!swagger));$('to-swagger').setAttribute('aria-pressed',String(swagger));root.scrollTop=0;access();
 }
 $('to-postman').onclick=()=>switchTo('apiClient');$('to-swagger').onclick=()=>switchTo('swagger');
 method.onchange=writeMode;
 $('reload').onclick=()=>{
  if(active)return;runner?.stop();runner=null;snapshot=null;latestId=null;
  message($('status'),$('result'),'Practice database cleared','Send a request to start a fresh session with your current backend.');access();
 };
 $('form').onsubmit=e=>{e.preventDefault();execute(requestFromForm(),$('status'),$('result'),$('send'),true);};
 writeMode();access();drawCollection();
 return {show};
}
