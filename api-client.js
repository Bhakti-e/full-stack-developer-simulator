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
export function mountApiClient(root,{start,readSource}){
 const $=id=>root.querySelector('#ac-'+id);
 const {method,path,body}=Object.fromEntries(['method','path','body'].map(k=>[k,$(k)]));
 const history=[];
 let contractReturn=null;
 let runner=null, snapshot=null, active=false, expected=null, exampleDraft=null, latestId=null;
 const stale=()=>!!snapshot&&Object.keys(snapshot).some(k=>snapshot[k]!==readSource()[k]);
 const access=()=>{$('sync').textContent=stale()?'Backend changed. Reload it before sending to start a fresh practice database.':'Uses your current backend with its own temporary SQLite database.';};
 const setBusy=value=>{active=value;for(const el of root.querySelectorAll('button,select,input,textarea'))el.disabled=value;};
 const writeMode=()=>{$('payload').hidden=method.value==='GET';};
 const format=value=>value===undefined?'':JSON.stringify(value,null,2);
 function fill(m,p,json){
  method.value=m;path.value=p;body.value=format(json);writeMode();
 }
 function result(label,message,kind=''){
  $('status').textContent=label;$('status').dataset.kind=kind;$('result').textContent=message;
 }
 function remember(m,p,json,label){
  history.unshift({m,p,json,label});if(history.length>10)history.pop();
  const list=$('history');list.replaceChildren();
  for(const item of history){
   const button=document.createElement('button');button.type='button';button.textContent=item.m+' '+item.p+' · '+item.label;
   button.onclick=()=>{$('example').value='';expected=null;fill(item.m,item.p,item.json);path.focus();};
   const li=document.createElement('li');li.append(button);list.append(li);
  }
 }
 function loadExample(key){
  expected=null;exampleDraft=null;
  if(!Object.hasOwn(examples,key))return;
  $('example').value=key;
  const [m,p,json,code]=examples[key];fill(m,key==='resolve'&&latestId!==null?'/api/tickets/'+latestId:p,json);
  expected=code;exampleDraft=[method.value,path.value,body.value];
 }
 $('example').onchange=()=>loadExample($('example').value);
 for(const [key,title,description] of contract){
  const [m,p,json,code]=examples[key],card=document.createElement('details');
  const label=document.createElement('summary'), route=document.createElement('code'), note=document.createElement('p'), expect=document.createElement('p'), tryIt=document.createElement('button');
  route.textContent=m+' '+(key==='resolve'?'/api/tickets/{id}':p);
  label.append(route,document.createTextNode(' · '+title));note.textContent=description;
  expect.textContent='Expected: '+code+' '+statusNames[code];
  tryIt.type='button';tryIt.textContent='Load '+title+' request';
  tryIt.onclick=()=>{contractReturn=tryIt;loadExample(key);path.focus();};
  card.append(label,note,expect);
  if(json!==undefined){const snippet=document.createElement('pre');snippet.textContent=format(json);card.append(snippet);}
  card.append(tryIt);$('endpoints').append(card);
 }
 $('back-to-contract').onclick=()=>{const element=contractReturn??$('contract');if(element=== $('contract'))element.open=true;(contractReturn??element.querySelector('summary')).focus();};

 method.onchange=writeMode;
 $('reload').onclick=()=>{
  if(active)return;
  runner?.stop();runner=null;snapshot=null;latestId=null;
  result('Practice database cleared','Send a request to start a fresh session with your current backend.');access();
 };
 $('form').onsubmit=async e=>{
  e.preventDefault();if(active)return;
  const m=method.value,p=path.value.trim();let json;
  if(!/^\/api\/[a-z0-9/_-]*(?:\?[^#\s\\]*)?$/i.test(p))return result('Request not sent','Use a local path such as /api/tickets. This client cannot call external URLs.','error');
  if(m!=='GET'){try{json=JSON.parse(body.value);}catch{return result('Request not sent','Enter valid JSON in the request body.','error');}}
  if(stale()){access();return result('Request not sent','Reload backend to use your edits and reset the practice database.','error');}
  const target=exampleDraft?.every((value,i)=>value===[m,p,body.value][i])?expected:null;
  setBusy(true);result('Sending…','');
  try{
   if(!runner){snapshot=readSource();runner=start();await runner.init(snapshot);}
   const t=performance.now();
   const {status,body:response}=await runner.request(m,p,json);
   if(m==='POST'&&status===201&&Number.isInteger(response?.id))latestId=response.id;
   const label=status+(statusNames[status]?' '+statusNames[status]:'');
   result(label+' · '+Math.round(performance.now()-t)+' ms',format(response),status<400?'ok':'error');
   if(target!==null)$('status').textContent+=' · '+(status===target?'Expected status':'Expected '+target+'; got '+status);
   remember(m,p,json,label);
  }catch(error){
   runner?.stop();runner=null;snapshot=null;latestId=null;
   result('Backend error',String(error.message||error),'error');remember(m,p,json,'Backend error');
  }finally{setBusy(false);access();}
 };
 writeMode();access();
 return {show:access};
}
