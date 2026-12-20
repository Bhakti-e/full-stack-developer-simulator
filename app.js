import {mountNetwork} from './browser-network.js?v=1';
import {mountSprintBoard} from './sprint-board.js?v=1';
import {mountApiClient} from './api-client.js?v=request-builder3';
import {mountIllustrator} from './illustrator-practice.js?v=1';
import {mountWorkbench} from './vscode-workbench.js?v=language1';
import {localPage} from './editor-preview.js?v=prototype1';
import {mountDevOps} from './devops.js?v=volumes2';
import {mountDockerDesktop} from './docker-practice.js?v=brand1';
import {mountDatabase} from './database-workspace.js?v=1';
import {schemaStarter,backendStarter,frontStarter,requirements,assignedScore} from './scenario.js?v=sprint2';import {runAPI,score} from './qa.js';
const $=id=>document.getElementById(id), key='avighna-full-stack-v2';const fields=['notes','prNotes','architecture','frontend','backend','database','deployment','frontendCode','backendCode','schemaCode'];let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{};let qa=saved.qa||[],uat=saved.uat||[],busy=false,active='inbox',history=Array.isArray(saved.history)?saved.history:[];const defaults={frontendCode:frontStarter,backendCode:backendStarter,schemaCode:schemaStarter};for(const f of fields){if(saved[f]!==undefined||defaults[f]!==undefined)$(f).value=saved[f]??defaults[f];$(f).addEventListener('input',()=>{if(['frontendCode','backendCode','schemaCode','frontend','backend','database','deployment'].includes(f)){qa=[];uat=[];render();}store();stack();})}
function store(){try{localStorage.setItem(key,JSON.stringify({...Object.fromEntries(fields.map(f=>[f,$(f).value])),qa,uat,active,history}))}catch{}}
const panels=['inbox','plan','build','qa','uat','report'];function go(p){if(busy)return;active=p;panels.forEach(x=>$(x).hidden=x!==p);document.querySelectorAll('[data-panel]').forEach(b=>b.classList.toggle('active',b.dataset.panel===p));$('status').textContent='Sprint 04 · '+({inbox:'Stand-up',plan:'My assignments',build:'Development',qa:'Quality assurance',uat:'Release review',report:'Sprint report'}[p]);stack();render();store();window.scrollTo(0,0)}
const codeFiles={frontendCode:"frontend.html",backendCode:"backend.js",schemaCode:"migration.sql",pythonCode:"qa_triage.py",cCode:"status_summary.c"};let openedCode=new Set(),activeCode="";
const readonlyFiles={pythonCode:'./examples/qa_triage.py',cCode:'./examples/status_summary.c'},loadingExamples=new Set();
function loadExample(id){
 if(!Object.hasOwn(readonlyFiles,id)||loadingExamples.has(id)||$(id).dataset.ready)return;loadingExamples.add(id);const field=$(id);field.value='Loading bundled read-only example…';
 fetch(readonlyFiles[id]).then(r=>{if(!r.ok)throw Error('Unavailable');return r.text();}).then(body=>{field.value=body;field.dataset.ready='yes';field.dispatchEvent(new Event('input',{bubbles:true}));}).catch(()=>{field.value='This bundled example could not be opened.';}).finally(()=>loadingExamples.delete(id));
}
const virtualCode=window.AvighnaCodeFiles;
function renderCodeTabs(){
 const tabs=$('codeTabs');tabs.replaceChildren();
 for(const f of openedCode){const name=codeFiles[f]||virtualCode.label(f);if(!name)continue;
  const button=document.createElement('button');button.type='button';button.textContent=name+($(f)?.readOnly?' · Read only':'');button.dataset.codeTab=f;button.setAttribute('aria-pressed',String(f===activeCode));button.onclick=()=>openCodeFile(f);tabs.append(button);
 }
}
function openCodeFile(id){
 const builtin=Object.hasOwn(codeFiles,id);if(!builtin&&!virtualCode.valid(id))return false;
 openedCode.add(id);activeCode=id;if(builtin)loadExample(id);
 if(Object.hasOwn(readonlyFiles,id))$('buildLog').textContent='Read-only example. Save As to create an editable in-game copy.';
 else if(!builtin)$('buildLog').textContent='Virtual source file. No standalone execution in the current browser lab.';
 else $('buildLog').textContent='';
 stack();for(const f of Object.keys(codeFiles))$(f).hidden=f!==id;
 document.querySelectorAll('[data-editor]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.editor===id)));
 renderCodeTabs();virtualCode.active(id);return true;
}
function closeCodeTab(id){
 if(!openedCode.delete(id))return false;
 if(activeCode===id){const next=[...openedCode].at(-1);if(next){openCodeFile(next);return true;}
  activeCode='';for(const f of Object.keys(codeFiles))$(f).hidden=true;for(const b of document.querySelectorAll('[data-editor]'))b.setAttribute('aria-pressed','false');stack();renderCodeTabs();virtualCode.active('');
 }else{renderCodeTabs();virtualCode.active(activeCode);}
 return true;
}
function launchCode(id=activeCode||'frontendCode'){if(busy)return false;window.AvighnaWorkstation.launch('editor');return openCodeFile(id);}
virtualCode.mount(document.querySelector('.code-source'),{
 native:id=>Object.hasOwn(codeFiles,id)?{filename:codeFiles[id],textarea:$(id),readOnly:$(id).readOnly}:null,
 builtins:()=>Object.keys(codeFiles),
 saveNative:store,open:launchCode,close:closeCodeTab,
 replaceTab:(from,to)=>{openedCode=new Set([...openedCode].map(id=>id===from?to:id));}
});
openCodeFile('frontendCode');
document.querySelectorAll('[data-panel],[data-go]').forEach(b=>b.onclick=()=>{const p=b.dataset.panel||b.dataset.go;if(p==='build')launchCode();else go(p);});
document.querySelectorAll('[data-editor]').forEach(b=>b.onclick=()=>openCodeFile(b.dataset.editor));
document.querySelectorAll('[data-ticket]').forEach(b=>b.onclick=()=>launchCode(b.dataset.ticket));
$('ask').onclick=()=>{$('baAnswer').textContent=['Any staff member may create or resolve tickets in this pilot; access control is out of scope.','Title: trimmed 1–100 chars; description: 1–500; priority: Normal or High. Status defaults to Open.','No. Authentication, payments, file attachments and external notifications are out of scope for the pilot.','Your two tickets must pass validation and filter checks. QA also runs full regression checks; the lead owns review and DevOps owns deployment.'][$('question').selectedIndex]};
function inLab(){return $('frontend').selectedIndex===0&&$('backend').selectedIndex===0&&$('database').selectedIndex===0&&$('deployment').selectedIndex===0}
function stack(){let lab=inLab();$('stackInfo').textContent=lab?'Lead-approved stack: HTML/CSS/JS + JavaScript request handler + real SQLite running in your browser. REST-shaped requests use an in-browser bridge, not a network server.':'External stack selected. Build in your own IDE/runtime; use the real HTTP API checker. External execution and automatic UI scoring are not integrated yet.';$('buildInfo').textContent=$('stackInfo').textContent;$('lab').hidden=!lab;$('external').hidden=lab;for(const b of ['buildRun','runQA'])$(b).disabled=busy||!lab||(b==='buildRun'&&Object.hasOwn(readonlyFiles,activeCode));$('runUAT').disabled=busy||!lab||qa.length!==9||!qa.every(x=>x.pass);for(const f of ['frontend','backend','database','deployment'])$(f).disabled=true;}
function saveFile(name,text,type='text/plain'){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('downloadSource').onclick=()=>saveFile('avighna-workspace.json',JSON.stringify(Object.fromEntries(fields.map(f=>[f,$(f).value])),null,2),'application/json');
class Runtime{constructor(){this.worker=new Worker('worker.js');this.n=0;this.pending=new Map();this.worker.onmessage=({data:m})=>{const p=this.pending.get(m.id);if(!p)return;clearTimeout(p.timer);this.pending.delete(m.id);m.error?p.reject(Error(m.error)):p.resolve(m.result??m.ok)};this.worker.onerror=e=>this.stop(Error(e.message||'Worker failed'));}send(m){return new Promise((resolve,reject)=>{const id=++this.n;const timer=setTimeout(()=>this.stop(Error('Execution timed out (check loops or network).')),m.kind==='init'?45000:5000);this.pending.set(id,{resolve,reject,timer});this.worker.postMessage({...m,id})})}init(source){return this.send({kind:'init',schema:source?.schemaCode??$('schemaCode').value,code:source?.backendCode??$('backendCode').value})}request(method,path,body){return this.send({kind:'request',method,path,body})}stop(e=Error('Runtime closed')){this.worker.terminate();for(const p of this.pending.values()){clearTimeout(p.timer);p.reject(e)}this.pending.clear()}}
const previewNetwork=mountNetwork($('devPreviewNetwork'));
const sessions=new Map();let trace=[];function traceRequest(method,path,status){trace.push(method+' '+path+' → '+status);trace=trace.slice(-25);$('trace').textContent=trace.join('\n')}function closeFrame(frame){const old=sessions.get(frame);if(old){old.runtime.stop();sessions.delete(frame)}frame.srcdoc='';}
function bridge(token){return `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'"><script>(${function(channel){let n=0;const pending=new Map();const wait=ms=>new Promise(r=>setTimeout(r,ms));window.fetch=async function(input,options={}){const u=new URL(typeof input==='string'?input:input.url,'https://avighna.invalid');if(u.origin!=='https://avighna.invalid'||!u.pathname.startsWith('/api/'))throw Error('Only local /api/ requests are supported in browser lab');const id=++n;return new Promise((resolve,reject)=>{const t=setTimeout(()=>{pending.delete(id);reject(Error('API timed out'))},8000);pending.set(id,{resolve,reject,t});let body=options.body;try{if(typeof body==='string')body=JSON.parse(body)}catch{};parent.postMessage({channel,kind:'request',id,method:(options.method||'GET').toUpperCase(),path:u.pathname+u.search,body},'*')})};addEventListener('message',async e=>{if(e.source!==parent||e.data?.channel!==channel)return;const m=e.data;if(m.kind==='response'){const p=pending.get(m.id);if(!p)return;clearTimeout(p.t);pending.delete(m.id);if(m.error)p.reject(Error(m.error));else p.resolve(new Response(JSON.stringify(m.result.body),{status:m.result.status,headers:{'Content-Type':'application/json'}}));}else if(m.kind==='drive'){try{const $=id=>document.getElementById(id);if(m.step==='create'){for(const id of ['title','description','priority','submitTicket'])if(!$(id))throw Error('Missing UI hook #'+id);$('title').value='Customer UAT ticket';$('description').value='Customer acceptance test';$('priority').value='High';for(const id of ['title','description','priority'])$(id).dispatchEvent(new Event('input',{bubbles:true}));$('submitTicket').click();}else if(m.step==='resolve'){const b=document.querySelector('[data-resolve="'+m.ticketId+'"]');if(!b)throw Error('Missing resolve control data-resolve='+m.ticketId);b.click();}else if(m.step==='all'||m.step==='filter'){if(!$('statusFilter'))throw Error('Missing #statusFilter');$('statusFilter').value=m.step==='all'?'':'Resolved';$('statusFilter').dispatchEvent(new Event('change',{bubbles:true}));}await wait(700);parent.postMessage({channel,kind:'driveResult',id:m.id,text:($('ticketList')?.innerText||'')},'*')}catch(e){parent.postMessage({channel,kind:'driveResult',id:m.id,error:e.message},'*')}}});addEventListener('DOMContentLoaded',()=>parent.postMessage({channel,kind:'ready'},'*'));}.toString()})(${JSON.stringify(token)});<\/script>`}
window.addEventListener('message',async e=>{for(const [frame,s] of sessions){if(e.source!==frame.contentWindow||e.data?.channel!==s.token)continue;const m=e.data;if(m.kind==='ready')s.ready?.();if(m.kind==='request'){const start=performance.now(),request={method:m.method,path:m.path,body:m.body};try{const result=await s.runtime.request(m.method,m.path,m.body);if(frame===$('preview')&&sessions.get(frame)===s)previewNetwork.capture({...request,status:result.status,time:performance.now()-start,result:result.body});traceRequest(m.method,m.path,result.status);e.source.postMessage({channel:s.token,kind:'response',id:m.id,result},'*')}catch(err){if(frame===$('preview')&&sessions.get(frame)===s)previewNetwork.capture({...request,error:err.message});e.source.postMessage({channel:s.token,kind:'response',id:m.id,error:err.message},'*')}}if(m.kind==='driveResult'){const p=s.pending.get(m.id);if(p){clearTimeout(p.timer);s.pending.delete(m.id);m.error?p.reject(Error(m.error)):p.resolve(m.text)}}}});
async function openFrame(frame,runtime,frontendSource){closeFrame(frame);const token=crypto.randomUUID(),s={token,runtime,pending:new Map(),n:0};sessions.set(frame,s);const ready=new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Frontend failed to load')),5000);s.ready=()=>{clearTimeout(t);resolve()}});const code=frontendSource??$('frontendCode').value;frame.srcdoc=/<head(?:\s[^>]*)?>/i.test(code)?code.replace(/<head(?:\s[^>]*)?>/i,m=>m+bridge(token)):bridge(token)+code;await ready;return s}
function drive(frame,step,ticketId){const s=sessions.get(frame);return new Promise((resolve,reject)=>{const id=++s.n,timer=setTimeout(()=>{s.pending.delete(id);reject(Error('Customer interaction timed out'))},5000);s.pending.set(id,{resolve,reject,timer});frame.contentWindow.postMessage({channel:s.token,kind:'drive',id,step,ticketId},'*')})}
async function task(fn,status){if(busy||!inLab())return;busy=true;for(const f of fields)$(f).disabled=true;stack();try{await fn()}catch(e){$(status).textContent=e.message}finally{busy=false;for(const f of fields)$(f).disabled=false;stack();render();store()}}
let liveTarget=null;
function scratchView(file,launch){
 const target=$('scratchPreview');$('preview').hidden=true;$('devPreviewNetwork').hidden=true;target.hidden=false;
 $('devBrowserPreviewNote').textContent='Local HTML/CSS preview · '+file.filename+' · scripts and external resources disabled';
 const matching=window.AvighnaCodeFiles.list().filter(x=>x.virtual&&x.folder===file.folder&&String(x.extension).replace(/^\./,'')==='css');
 target.srcdoc=localPage(file.body,name=>{const css=matching.find(x=>x.filename===name);return css?window.AvighnaCodeFiles.read(css.id)?.body:'';});
 liveTarget={id:file.id,file};
 if(launch){window.AvighnaWorkstation.launch('browser');window.AvighnaWorkstation.openPreview();}
}
function goLive(){
 const file=window.AvighnaCodeFiles?.getActive();
 if(!file?.virtual)return runPreview();
 if(!/\.html?$/i.test(file.filename)||!file.id.startsWith('file:')){ $('vscEditorNotice').textContent='Save an HTML file and open it to preview. Standalone code does not run here.';return; }
 const snapshot=window.AvighnaCodeFiles.read(file.id);if(!snapshot)return;
 scratchView(snapshot,true);
}
async function refreshLive(){
 if(liveTarget){const snapshot=window.AvighnaCodeFiles.read(liveTarget.id);if(snapshot)scratchView(snapshot,false);else {$('scratchPreview').srcdoc='';$('devBrowserPreviewNote').textContent='This file is no longer in the virtual workspace.';}return;}
 await runPreview(true);
}
async function runPreview(refresh=false){if(refresh!==true&&(!Object.hasOwn(codeFiles,activeCode)||Object.hasOwn(readonlyFiles,activeCode))){$('buildLog').textContent='This example is read only. Open frontend.html or backend.js to run the Meridian web app.';return;}let opened=false;await task(async()=>{liveTarget=null;$('scratchPreview').hidden=true;$('devPreviewNetwork').hidden=false;$('preview').hidden=false;$('devBrowserPreviewNote').textContent='Local development site · Your current build, not a public deployment.';$('buildLog').textContent='Starting SQLite and compiling backend…';trace=[];previewNetwork.clear();$('trace').textContent='No requests yet.';const r=new Runtime();try{await r.init();await openFrame($('preview'),r);$('buildLog').textContent='Preview ready. Interact with your actual page; requests route to the local lab backend.';opened=true;}catch(e){if(sessions.get($('preview'))?.runtime===r)closeFrame($('preview'));else r.stop();throw e}},'buildLog');if(opened&&refresh!==true){window.AvighnaWorkstation.launch('browser');window.AvighnaWorkstation.openPreview();}}
$('buildRun').onclick=()=>runPreview();
$('devBrowserRefresh').onclick=()=>{
 if(!$('devBrowserPreview').hidden)refreshLive();
 else window.AvighnaWorkstation.reloadView?.();
};
$('codeTerminalForm').onsubmit=e=>{e.preventDefault();if(busy)return;const input=$('codeCommand'),command=input.value.trim();input.value='';if(!command)return;const log=$('codeTerminalLog');if(command==='clear'){log.textContent='';return;}
 let output=null;
 if(/^docker(?: |$)/.test(command))output=dockerEngine.command(command);
 else if(command==='pwd')output='/avighna/meridian';
 else if(command==='ls')output=window.AvighnaCodeFiles.list().filter(x=>x.folder!=='Drafts').map(x=>x.filename).join('  ');
 if(output!==null){log.textContent=(log.textContent+'\nmeridian › '+command+'\n'+output).slice(-12000);return;}
 log.textContent='meridian › '+command+'\n'+(command==='help'?'Commands: npm run dev, dev run, pwd, ls, docker compose, help, clear. This is not a system shell.':command==='npm run dev'||command==='dev run'?'Running the in-browser workspace…':'Unsupported command. Type help for the available commands.');if(command==='npm run dev'||command==='dev run')runPreview();};
function runSnapshotQa(snapshot,revision){return task(async()=>{$('qaStatus').textContent='Running nine API checks on a clean database…';qa=[];uat=[];const r=new Runtime();try{await r.init(snapshot);qa=await runAPI(r.request.bind(r));$('qaStatus').textContent=qa.filter(x=>x.pass).length+'/9 passed. Fix failed requirements, then rerun.';history=[{at:new Date().toISOString(),type:'API QA',revision,passed:qa.filter(x=>x.pass).length,total:9,failed:qa.filter(x=>!x.pass).map(x=>x.key)},...history].slice(0,20)}finally{r.stop()}},'qaStatus');}
$('runUAT').onclick=()=>task(async()=>{if(qa.length!==9||!qa.every(x=>x.pass)){ $('uatStatus').textContent='Complete all API QA checks first.';return;}$('uatStatus').textContent='Customer testing your interface…';uat=[];const r=new Runtime();try{await r.init();const frame=$('customerPreview');await openFrame(frame,r);let ticket;const add=async(key,title,fn)=>{try{await fn();uat.push({key,title,pass:true,actual:'Customer accepted'})}catch(e){uat.push({key,title,pass:false,actual:e.message})}};const assert=(v,m)=>{if(!v)throw Error(m)};let display='';await add('UI-01','Create through form',async()=>{display=await drive(frame,'create');const rows=(await r.request('GET','/api/tickets')).body;ticket=rows.find(x=>x.title==='Customer UAT ticket'&&x.priority==='High');assert(ticket,'Form did not create the expected database record')});await add('UI-02','Render ticket',async()=>assert(display.includes('Customer UAT ticket'),'Created ticket not rendered in #ticketList'));await add('UI-03','Resolve through interface',async()=>{assert(ticket,'Blocked: no ticket');await drive(frame,'resolve',ticket.id);const rows=(await r.request('GET','/api/tickets?status=Resolved')).body;assert(rows.some(x=>x.id===ticket.id&&x.status==='Resolved'),'Resolve action did not update the database')});await add('UI-04','Filter resolved tickets',async()=>{const open=await r.request('POST','/api/tickets',{title:'Open UAT control',description:'Should not be visible in resolved list',priority:'Normal'});assert(open.status===201,'Unable to prepare filter test');const unfiltered=await drive(frame,'all');assert(unfiltered.includes('Open UAT control'),'All filter did not show the control record');const text=await drive(frame,'filter');assert(text.includes('Customer UAT ticket')&&!text.includes('Open UAT control'),'Resolved filter did not display the correct records')});$('uatStatus').textContent=uat.filter(x=>x.pass).length+'/4 customer checks passed.';history=[{at:new Date().toISOString(),type:'UI acceptance',passed:uat.filter(x=>x.pass).length,total:4,failed:uat.filter(x=>!x.pass).map(x=>x.key)},...history].slice(0,20)}finally{r.stop()}},'uatStatus');
function drawIssues(id,items){$(id).replaceChildren();for(const x of items){const d=document.createElement('div');d.className='issue';const title=document.createElement('b');title.className=x.pass?'pass':'fail';title.textContent=(x.pass?'PASS':'DEFECT')+' · '+x.key+' · '+x.title;const p=document.createElement('p');p.textContent=(x.pass?'Result: ':'Severity: '+(x.key==='FR-02'||x.key==='FR-05'||x.key==='UI-01'?'Major':'Normal')+' | Status: Open | Retest: Run the relevant QA/UAT suite after fixing. Expected: '+x.title+'. Actual: ')+x.actual;d.append(title,p);$(id).append(d)}}
function render(){drawIssues('defects',qa);drawIssues('uatResults',uat);const all=[...qa,...uat],passed=all.filter(x=>x.pass).length;const complete=all.length===13&&passed===13;const pass=k=>all.some(x=>x.key===k&&x.pass);$('ticket101').textContent=pass('FR-03')?'QA passed · AV-101':'Assigned / awaiting validation · AV-101';$('ticket102').textContent=pass('FR-06')&&pass('UI-04')?'QA and UI passed · AV-102':'Assigned / awaiting integration checks · AV-102';$('score').textContent='Assigned-ticket functional score: '+assignedScore(all)+'/100 · Regression: '+passed+'/13 checks passed.';$('reviewFeedback').textContent=complete?'Rohan: automated release checks passed. Human code review and deployment remain outside this simulation.':'Rohan: complete both tickets and pass regression before the release review.';$('reviewHistory').replaceChildren();for(const h of history){const p=document.createElement('p');p.textContent=new Date(h.at).toLocaleString()+' · '+h.type+' · '+h.passed+'/'+h.total+(h.failed.length?' · Failed: '+h.failed.join(', '):' · Passed');$('reviewHistory').append(p)}document.dispatchEvent(new Event('avighna:sprint-checks'));}
$('exportReport').onclick=()=>saveFile('AVIGHNA-full-stack-report.txt',['AVIGHNA | Full Stack Developer','Fictional training simulation',new Date().toISOString(),'Stack: '+['frontend','backend','database','deployment'].map(x=>$(x).value).join(' / '),'Assigned-ticket score: '+assignedScore([...qa,...uat])+'/100','Regression: '+[...qa,...uat].filter(r=>r.pass).length+'/13','Stand-up notes: '+$('notes').value,'Pull request summary: '+$('prNotes').value,'Lead handover: '+$('architecture').value,...history.map(h=>h.at+' '+h.type+(h.revision?' · revision '+h.revision:'')+' '+h.passed+'/'+h.total+' failures: '+h.failed.join(', ')),...[...qa,...uat].map(r=>r.key+' '+(r.pass?'PASS':'FAIL')+' '+r.actual),'Human review required for production readiness.'].join('\n'));
$('restart').onclick=()=>{if(confirm('Reset saved code and results for this simulator?')){localStorage.removeItem(key);localStorage.removeItem('avighna-full-stack-mail');indexedDB.deleteDatabase('avighna-office-attachments');location.reload()}};go(panels.includes(saved.active)?saved.active:'inbox');

const {startOffice}=window.AvighnaOffice;
const mailKey='avighna-full-stack-mail';
let mail={};try{mail=JSON.parse(localStorage.getItem(mailKey)||'{}')||{}}catch{}
function saveMail(){try{localStorage.setItem(mailKey,JSON.stringify(mail));}catch{}}
const devMail=$('devMail'),filePanel=$('devFilePanel'),shell=document.querySelector('.shell'),office=$('devOffice');
let workApp='',dashboardPanel='inbox';
function showTool(which,app=which){
 if(workApp==='dashboard'&&active!=='build')dashboardPanel=active;
 workApp=app;window.AvighnaWorkstation.enter(which,app);
 $('devopsPanel').hidden=which!=='devops';
 $('devIllustrator').hidden=which!=='illustrator';
 $('devTeamChat').hidden=which!=='teamChat';
 $('devDatabasePanel').hidden=which!=='database';
 const apiOpen=which==='apiClient'||which==='swagger';$('devApiClient').hidden=!apiOpen;if(apiOpen)apiClient.show(which==='swagger'?'swagger':'postman');
 devMail.hidden=which!=='mail';filePanel.hidden=which!=='files';shell.hidden=which!=='workspace';
 shell.style.display=which==='workspace'?'':'none';
}
const apiClient=mountApiClient($('devApiClient'),{switchTo:which=>window.AvighnaWorkstation.launch(which),start:()=>new Runtime(),readSource:()=>({backendCode:$('backendCode').value,schemaCode:$('schemaCode').value})});
const dockerEngine=mountDevOps();
mountIllustrator();
function dockerMode(lab){
 $('dockerDesktopView').hidden=lab;
 $('dockerIncidentLab').hidden=!lab;
 window.scrollTo(0,0);
 if(lab)$('opsConfig').focus({preventScroll:true});
}
mountDockerDesktop($('dockerDesktopView'),{...dockerEngine,openLab:()=>dockerMode(true)});
$('dockerBackToDesktop').onclick=()=>dockerMode(false);
mountDatabase();
$('devDevOps').onclick=()=>{if(!busy)showTool('devops');};
function deskOpen(){window.AvighnaEngineeringDesign?.endConversation();office.hidden=true;window.AvighnaWorkstation.activateOffice(true);showTool('desktop');}
window.AvighnaEngineeringDesign?.bindConversations(deskOpen,()=>qa.some(x=>x.key==='FR-03'&&x.pass)?'AV-102':'AV-101');
$('devDesk').onclick=deskOpen;$('goOffice').onclick=()=>{if(busy)return;window.AvighnaWorkstation.activateOffice(false);showTool('workspace');office.hidden=false;};
$('devDesktopHome').onclick=()=>{if(!busy)showTool('desktop');};
const practiceSourceKeys=['frontendCode','backendCode','schemaCode'];let publishedGeneration=0,publishedRuntime=null,pendingSharedCompose=false;
window.AvighnaGitHubBridge={
 starter:()=>({frontendCode:frontStarter,backendCode:backendStarter,schemaCode:schemaStarter}),
 read:()=>Object.fromEntries(practiceSourceKeys.map(f=>[f,$(f).value])),
 write:files=>{if(busy)return false;for(const f of practiceSourceKeys)$(f).value=files[f];qa=[];uat=[];render();stack();store();vsWorkbench?.sync();return true;},
 publishPreview:async c=>{
  const frame=$('publishedFrame'),status=$('devPublishStatus'),seq=++publishedGeneration;closeFrame(frame);publishedRuntime?.stop();publishedRuntime=null;frame.hidden=true;status.textContent='Loading simulated commit '+(c?.id||'')+'…';
  if(!c){status.textContent='This published practice link does not exist on this device.';return;}
  const r=new Runtime();publishedRuntime=r;
  try{await r.init(c.files);if(seq!==publishedGeneration){r.stop();return;}await openFrame(frame,r,c.files.frontendCode);if(seq!==publishedGeneration)return;frame.hidden=false;status.textContent='Commit '+c.id+' · opens in this simulator only';}
  catch(e){r.stop();if(seq===publishedGeneration){frame.hidden=true;status.textContent='Could not run this training snapshot: '+e.message;}}
 },
 stopPreview:()=>{publishedGeneration++;publishedRuntime?.stop();publishedRuntime=null;closeFrame($('publishedFrame'));$('publishedFrame').hidden=true;},
 share:link=>{
  if(busy||!/^avighna:\/\/preview\/meridian\/[a-f0-9]{8}$/.test(link))return;
  if(isDraft()&&!confirm('Replace your open simulated draft with this practice preview link?'))return;
  clearDraft();mail.devTo='meera.qa@avighna.test';mail.devSubject='Meridian practice preview';mail.devBody='Open this simulated preview on this device:\n'+link;
  for(const id of ['devTo','devSubject','devBody'])$(id).value=mail[id];saveMail();openMail();if(mail.signedIn)openCompose();else{pendingSharedCompose=true;$('devMailStatus').textContent='Open the fictional inbox to finish sharing this preview.';}
 }
};
window.AvighnaWorkstation.mount(which=>{if(busy)return;if(which==='mail')return openMail();if(which==='editor'){showTool('workspace','editor');go('build');return;}if(which==='dashboard'){showTool('workspace','dashboard');go(dashboardPanel);return;}showTool(which);},()=>!busy);
document.addEventListener('avighna-window-close',e=>{if(e.detail==='browser'){closeFrame($('preview'));$('scratchPreview').srcdoc='';window.AvighnaGitHubBridge.stopPreview();}if(e.detail==='mail')closeCompose();});
window.addEventListener('keydown',e=>{if(!office.hidden&&e.key.toLowerCase()==='e'&&!e.repeat)deskOpen();});
let activeMailFolder='inbox',activeMailItem='';
const mailPane=(pane)=>{$('devMailbox').dataset.mailPane=pane;};
$('devMailBack').onclick=()=>mailPane('threads');
const picker=$('devMailPicker');let mailFolder='Documents',mailFileId='';
const selfRecipient='me@avighna.test';
const localRecipients={[selfRecipient]:'Me · My inbox','meera.qa@avighna.test':'Meera · QA','asha.ba@avighna.test':'Asha · Business Analyst','people.hr@avighna.test':'People Team · Fictional HR','nisha.dev@avighna.test':'Nisha · Frontend','rohan.lead@avighna.test':'Rohan · Technical Lead','kabir.devops@avighna.test':'Kabir · DevOps'};
$('devMailRecipients')?.append(new Option(localRecipients[selfRecipient],selfRecipient));
function attached(){return Array.isArray(mail.draftFiles)?mail.draftFiles:[];}
function sentMessages(){return Array.isArray(mail.sentList)?mail.sentList:mail.sent?[{...mail.sent,id:'legacy',qa:true}]:[];}
function selfMessages(){return sentMessages().filter(item=>item.to===selfRecipient&&!item.qa);}
window.AvighnaConferenceMailSource=()=>selfMessages().map(item=>({
 id:item.id,subject:item.subject,body:item.body,sender:'You',
 attachments:(item.files||[]).filter(f=>f?.format==='pptx'&&typeof f.body==='string')
   .map(({id,name,body})=>({id,name,format:'pptx',body}))
}));
function rememberSent(record){
 const next=[record,...sentMessages()].slice(0,12);
 while(next.length>1&&JSON.stringify(next).length>1250000)next.pop();
 mail.sentList=next;saveMail();
}
function draftView(){
 const wrap=$('devMailChips');wrap.replaceChildren();
 for(const file of attached()){const chip=document.createElement('span'),name=document.createElement('span'),b=document.createElement('button');chip.className='sim-mail-chip';name.textContent=file.name;b.type='button';b.textContent='×';b.setAttribute('aria-label','Remove '+file.name);b.onclick=()=>{mail.draftFiles=attached().filter(x=>x.id!==file.id);saveMail();draftView();};chip.append(name,b);wrap.append(chip);}
}
function openCompose(){if(!mail.signedIn)return;$('devCompose').hidden=false;$('devComposeFeedback').textContent='';draftView();$('devTo').focus();}
function closeCompose(){if(picker.open)picker.close();$('devCompose').hidden=true;if(!devMail.hidden)$('devMailCompose')?.focus();}
function clearDraft(){for(const id of ['devTo','devSubject','devBody']){mail[id]='';$(id).value='';}mail.attached=false;delete mail.retest;$('devAttach').checked=false;mail.draftFiles=[];saveMail();draftView();}
function pickerView(){
 const nav=$('devMailPickerFolders'),files=$('devMailPickerFiles'),status=$('devMailPickerStatus'),add=$('devMailPickerAttach');nav.replaceChildren();files.replaceChildren();
 $('devMailPickerPath').textContent='This game › '+mailFolder;status.textContent='Only files saved in this game are available.';add.disabled=!mailFileId;
 for(const folder of ['Desktop','Documents','Downloads']){const b=document.createElement('button');b.type='button';b.textContent=folder;b.setAttribute('aria-pressed',String(folder===mailFolder));b.onclick=()=>{mailFolder=folder;mailFileId='';pickerView();};nav.append(b);}
 const rows=window.AvighnaWritingApps.mailFileList(mailFolder);if(!rows.length){const empty=document.createElement('p');empty.textContent='This in-game folder is empty.';files.append(empty);}
 for(const file of rows){const row=document.createElement('button'),label=document.createElement('span'),type=document.createElement('small');row.type='button';row.setAttribute('aria-pressed',String(mailFileId===file.id));label.textContent=file.name;type.textContent=file.type;row.append(label,type);row.onclick=()=>{mailFileId=file.id;for(const b of files.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===row));add.disabled=false;};row.ondblclick=()=>{mailFileId=file.id;attachSelected();};files.append(row);}
}
function attachSelected(){
 if(!mailFileId)return;const status=$('devMailPickerStatus'),files=attached();
 if(files.some(f=>f.id===mailFileId)){status.textContent='This file already has a snapshot in the draft.';return;}
 if(files.length>=6){status.textContent='Remove an attachment before adding another. Max six virtual files.';return;}
 const snapshot=window.AvighnaWritingApps.mailSnapshot(mailFileId);
 if(snapshot&&JSON.stringify([...files,snapshot]).length>400000){status.textContent='The draft attachments are too large. Choose fewer or smaller virtual files.';return;}
 if(!snapshot){status.textContent='This file is unavailable or too large for an in-game attachment.';return;}
 mail.draftFiles=[...files,snapshot];saveMail();draftView();picker.close();$('devMailPick').focus();
}
$('devMailCompose').onclick=openCompose;$('devComposeClose').onclick=()=>{closeCompose();mailbox();};
$('devMailDiscard').onclick=()=>{if(isDraft()&&!confirm('Discard this in-game draft?'))return;clearDraft();closeCompose();mailbox();};
$('devMailPick').onclick=()=>{mailFileId='';pickerView();picker.showModal();};
$('devMailPickerClose').onclick=()=>picker.close();$('devMailPickerAttach').onclick=attachSelected;
function isDraft(){return !!(mail.devTo||mail.devSubject||mail.devBody||mail.attached||attached().length);}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!picker.open&&!devMail.hidden&&!$('devCompose').hidden){closeCompose();mailbox();}});
for(const b of document.querySelectorAll('[data-folder]'))b.onclick=()=>{activeMailFolder=b.dataset.folder;activeMailItem='';mailPane('threads');mailbox();};
function mailbox(){
 $('devLogin').hidden=!!mail.signedIn;$('devMailbox').hidden=!mail.signedIn;
 const inbox=$('devInbox');inbox.replaceChildren();const readAtt=$('devReadAttachments');readAtt.replaceChildren();
 const title={inbox:'Inbox',sent:'Sent',drafts:'Drafts'}[activeMailFolder];$('devFolderTitle').textContent=title;
 for(const b of document.querySelectorAll('[data-folder]'))b.setAttribute('aria-current',b.dataset.folder===activeMailFolder?'page':'false');
 const entry=mail.reply?{id:'qa',title:mail.reply.title,from:'Meera · QA',body:mail.reply.message,fix:mail.reply.title==='Changes requested'}:{id:'qa',title:'QA handoff instructions',from:'Meera · QA',body:'When your change is ready, attach the current project snapshot and tell me what to verify.'};
 const incoming=[
  {id:'ba-crs',title:'Approved customer requirements · CRS',from:'Asha Rao · Business Analyst',body:'Welcome to Meridian. Open or save the approved customer requirements before refining the ticket workflow.',refs:[{id:'crs',name:'CRS.pdf',preview:true}]},
  {id:'ba-srs',title:'Technical requirements handoff · SRS',from:'Asha Rao · Business Analyst',body:'The approved software requirements describe the work and checks. Open the read-only preview or save a copy in the in-game Downloads folder.',refs:[{id:'srs',name:'SRS.docx',preview:true}]},
  {id:'hr-onboard',title:'Welcome to the engineering floor',from:'People Team · Fictional HR desk',body:'Start with this welcome note and the sample screenshot of the training workstation. These attachments stay in the simulator.',refs:[{id:'welcome',name:'First-shift welcome.txt'},{id:'screenshot',name:'workstation-screenshot.png',preview:true}]}
 ];
 const threads=activeMailFolder==='inbox'?[...selfMessages().map(item=>({id:item.id,title:item.subject,from:'You',body:item.body,files:item.files??[],self:true})),entry,...incoming]:activeMailFolder==='sent'?sentMessages().map(item=>({id:item.id,title:item.subject,from:'You · to '+(localRecipients[item.to]??'Meera · QA'),body:item.body+(item.qa?'\n\nAttached: current project snapshot':''),files:item.files??[],snapshot:item.snapshot,legacy:item.attachment})):activeMailFolder==='drafts'&&isDraft()?[{id:'draft',title:mail.devSubject||'Untitled draft',from:'Saved in this game',body:mail.devBody||'',draft:true}]:[];
 const current=threads.find(x=>x.id===activeMailItem)??threads[0];
 for(const item of threads){const b=document.createElement('button'), t=document.createElement('b'), sender=document.createElement('span');b.type='button';b.setAttribute('aria-current',String(item===current));t.textContent=item.title;sender.textContent=item.from;b.append(t,sender);b.onclick=()=>{activeMailItem=item.id;mailPane('reading');mailbox();if(item.draft)openCompose();};inbox.append(b);}
 if(!threads.length){const empty=document.createElement('p');empty.textContent='No '+title.toLowerCase()+' messages yet.';inbox.append(empty);}
 $('devReadTitle').textContent=current?.title??'No message selected';$('devReadSender').textContent=current?.from??'';$('devReadBody').textContent=current?.body??'';$('devMailFix').hidden=!current?.fix;
 for(const ref of current?.refs||[]){const group=document.createElement('div'),label=document.createElement('strong'),save=document.createElement('button');group.className='sim-mail-attachment';label.textContent=ref.name;group.append(label);
   if(ref.preview){const open=document.createElement('button');open.type='button';open.textContent='Open '+ref.name;open.onclick=()=>window.AvighnaWritingApps.viewBundledMail(ref.id);group.append(open);}
   save.type='button';save.textContent='Download '+ref.name;save.onclick=()=>{const copy=window.AvighnaWritingApps.saveBundledMail(ref.id);mail.status=copy?copy.name+(copy.already?' is already in ':' saved to ')+'in-game Downloads.':'Could not save the in-game attachment.';saveMail();mailbox();};group.append(save);readAtt.append(group);
 }
 for(const file of current?.files||[]){
  if(current.self&&file.format==='pptx'){
   const row=document.createElement('div'),label=document.createElement('strong'),save=document.createElement('button');
   row.className='sim-mail-attachment';label.textContent=file.name;save.type='button';save.textContent='Download '+file.name;
   save.onclick=()=>{const copy=window.AvighnaWritingApps.saveMailPresentation(current.id,file);mail.status=copy?copy.name+'.pptx'+(copy.already?' is already in ':' saved to ')+'in-game Downloads.':'Could not save this presentation to in-game Downloads.';saveMail();mailbox();};
   row.append(label,save);readAtt.append(row);
  }else{const item=document.createElement('p');item.textContent=(current.self?'Virtual attachment: ':'Sent virtual snapshot: ')+file.name;readAtt.append(item);}
 }
 if(current?.snapshot){const btn=document.createElement('button');btn.type='button';btn.textContent='Download tested source snapshot';btn.onclick=()=>saveFile('meridian-qa-'+current.id.slice(0,8)+'.json',JSON.stringify(current.snapshot,null,2),'application/json');readAtt.append(btn);}
 if(current?.fix&&mail.reply?.failures?.length){
  const b=document.createElement('button');b.type='button';b.textContent='Reply with a retest';
  b.onclick=()=>{
   if(isDraft()){mail.status='Finish or discard your existing draft before starting the retest.';saveMail();mailbox();return;}
   mail.retest={revision:mail.reply.revision,failures:[...mail.reply.failures]};
   mail.devTo='meera.qa@avighna.test';
   mail.devSubject='Retest requested · '+mail.retest.failures.join(', ');
   mail.devBody='Revision '+mail.retest.revision.slice(0,8)+' failed '+mail.retest.failures.join(', ')+'.\n\n';
   for(const id of ['devTo','devSubject','devBody'])$(id).value=mail[id];
   mail.attached=$('devAttach').checked=true;saveMail();openCompose();$('devBody').focus();
  };readAtt.append(b);
 }
 const sharedLink=current?.body?.match(/(?:^|\s)(avighna:\/\/preview\/meridian\/[a-f0-9]{8})(?:$|\s)/)?.[1];
 if(sharedLink){const b=document.createElement('button');b.type='button';b.textContent='Open simulated preview';b.onclick=()=>{window.AvighnaWorkstation.launch('browser');window.AvighnaWorkstation.openRepoLink(sharedLink);};readAtt.append(b);}
 if(current?.legacy){const item=document.createElement('p');item.textContent='Previous attachment: '+current.legacy;readAtt.append(item);}
 if(current?.draft){const b=document.createElement('button');b.type='button';b.textContent='Continue draft';b.onclick=openCompose;readAtt.append(b);}
 $('devMailStatus').textContent=mail.status||'';$('devComposeFeedback').textContent=mail.status||'';
}

for(const id of ['devTo','devSubject','devBody']){
 $(id).value=mail[id]||'';
 $(id).oninput=()=>{mail[id]=$(id).value;saveMail()};
}
$('devAttach').checked=!!mail.attached;
$('devAttach').onchange=()=>{mail.attached=$('devAttach').checked;saveMail();};
$('devLogin').onclick=()=>{mail.signedIn=true;saveMail();mailbox();if(pendingSharedCompose){pendingSharedCompose=false;openCompose();}};
function openMail(){
 if(busy)return;
 showTool('mail');mailbox();window.scrollTo(0,0);
}
$('devBrowser').onclick=()=>window.AvighnaWorkstation.launch('browser');$('devFiles').onclick=()=>{if(!busy)showTool('files')};
$('devEditor').onclick=$('devMailFix').onclick=()=>launchCode();
for(const b of document.querySelectorAll('[data-open-file]'))b.onclick=()=>launchCode(b.dataset.openFile);
for(const b of document.querySelectorAll('[data-file-app]'))b.onclick=()=>{const id=b.dataset.fileApp;if(id==='docs'||id==='photos')window.AvighnaWorkstation.launch(id);};
$('runQA').onclick=openMail;
for(const button of document.querySelectorAll('[data-go="qa"]'))button.onclick=openMail;
$('devSend').onclick=async()=>{
 if(busy||!mail.signedIn)return;
 const to=$('devTo').value.trim().toLowerCase(),subject=$('devSubject').value.trim(),body=$('devBody').value.trim();
 const snapshot=$('devAttach').checked,qaHandoff=to==='meera.qa@avighna.test'&&snapshot;
 if(!Object.hasOwn(localRecipients,to)||!subject||!body||(snapshot&&!qaHandoff)){
  mail.status=snapshot&&!qaHandoff?'The QA project snapshot is only for Meera’s simulated QA desk.':'Choose an in-game recipient and enter a subject and message.';saveMail();mailbox();return;
 }
 if($('devSend').disabled)return;
 const files=attached().map(f=>({...f})),record={id:crypto.randomUUID(),to,subject,body,files,qa:qaHandoff};
 if(qaHandoff){
  record.snapshot=Object.fromEntries(practiceSourceKeys.map(key=>[key,$(key).value]));
  if(JSON.stringify(record.snapshot).length>250000){mail.status='The project snapshot is too large. Keep this training project under 250 KB.';mailbox();return;}
 }
 if(mail.retest){
  if(!qaHandoff){mail.status='Retests must go to Meera with the project snapshot attached.';saveMail();mailbox();return;}
  const previous=sentMessages().find(item=>item.id===mail.retest.revision);
  if(previous?.snapshot&&practiceSourceKeys.every(key=>previous.snapshot[key]===record.snapshot[key])){
   mail.status='This is the same code Meera already tested. Fix the issue in VS Code before requesting a retest.';saveMail();mailbox();return;
  }
  const intro='Revision '+mail.retest.revision.slice(0,8)+' failed '+mail.retest.failures.join(', ')+'.';
  if(!body.replace(intro,'').trim()){
   mail.status='Tell Meera what you changed and what she should recheck.';saveMail();mailbox();return;
  }
  record.retest=mail.retest;
 }
 rememberSent(record);
 if(!qaHandoff){mail.status=to===selfRecipient?'Delivered to your in-game Inbox.':'Sent to '+localRecipients[to]+' inside this simulator.';activeMailFolder=to===selfRecipient?'inbox':'sent';activeMailItem=record.id;mailPane('reading');clearDraft();closeCompose();mailbox();return;}
 $('devSend').disabled=true;
 try{
  mail.status='Meera is checking your submitted snapshot…';saveMail();mailbox();
  await runSnapshotQa(record.snapshot,record.id.slice(0,8));
  const failures=qa.filter(q=>!q.pass);
  mail.reply=qa.length===0?{title:'Test run interrupted',message:$('qaStatus').textContent||'The local test runtime did not return results.'}:failures.length?{title:'Changes requested',message:failures.map(q=>q.key+' · '+q.title+': '+q.actual).join('\n')+'\nOpen the project, fix the assigned issue, and send the updated snapshot.'}:{title:'API checks passed',message:'Your submitted snapshot passed all 9 API checks. Team release review is now available.'};
  if(qa.length){
   mail.reply.revision=record.id;mail.reply.failures=failures.map(q=>q.key);
   if(record.retest){
    const prior=record.retest.failures;
    const resolved=prior.filter(id=>qa.some(q=>q.key===id&&q.pass));
    const stillFailing=prior.filter(id=>failures.some(q=>q.key===id));
    const regressions=failures.filter(q=>!prior.includes(q.key)).map(q=>q.key);
    const line=(label,ids)=>label+': '+(ids.length?ids.join(', '):'none')+'.';
    mail.reply.message+='\n\nRetest against revision '+record.retest.revision.slice(0,8)+'.\n'+
      [line('Fixed on retest',resolved),line('Still failing',stillFailing),line('New failures',regressions)].join('\n');
   }
  }
  mail.reply.message+='\n\nTested revision: '+record.id.slice(0,8)+'. See the attached source snapshot in Sent.';
  mail.status='Reply received in Inbox.';activeMailFolder='inbox';activeMailItem='qa';mailPane('reading');clearDraft();closeCompose();
 }catch(err){mail.status='Handoff interrupted: '+err.message;}finally{$('devSend').disabled=false;saveMail();mailbox();}
};
startOffice($('devScene'),()=>!office.hidden&&$('officeConversation').hidden,{role:'engineering',leadActive:()=>!office.hidden}).catch(()=>{const p=document.createElement('p');p.textContent='3D is unavailable. You can still access the workstation.';p.style.margin='18px';$('devScene').append(p);});
mailbox();

const vsWorkbench=mountWorkbench({preview:goLive,sourceControl:()=>{window.AvighnaWorkstation.launch('browser');window.AvighnaWorkstation.openBrowserDocument('github-practice');},containers:()=>window.AvighnaWorkstation.launch('devops')});

mountSprintBoard($('sprint-board'),{
 readChecks:()=>[...qa,...uat],
 runChecks:async()=>{const runtime=new Runtime();try{
  await runtime.init({backendCode:$('backendCode').value,schemaCode:$('schemaCode').value});
  return await runAPI(runtime.request.bind(runtime));
 }finally{runtime.stop();}},
 edit:()=>window.AvighnaWorkstation.launch('editor'),
 handoff:()=>window.AvighnaWorkstation.launch('mail'),
 review:()=>go('uat')
});
