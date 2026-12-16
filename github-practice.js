/* Simulated GitHub web workflow: all repo objects remain on this device. */
window.AvighnaGitHubPractice=(()=>{
'use strict';
const keys=['frontendCode','backendCode','schemaCode'], names={frontendCode:'frontend.html',backendCode:'backend.js',schemaCode:'migration.sql'},key='avighna-meridian-github-practice-v1';
const path='avighna://preview/meridian/',kind=/^[a-f0-9]{8}$/;
const clean=files=>Object.fromEntries(keys.map(f=>[f,String(files?.[f]??'').slice(0,100000)]));
const equal=(a,b)=>keys.every(f=>a[f]===b[f]);
function mount(root,bridge,links){
 if(!root||!bridge)return null;
 let state,section='changes',notice='';
 const initial=()=>({commits:[{id:'00000000',parent:null,msg:'Meridian training starter',author:'AVIGHNA Training',files:clean(bridge.starter())}],local:'00000000',remote:'00000000',staged:{},reviews:[]});
 try{state=JSON.parse(localStorage.getItem(key)||'null');}catch{}
 if(!state||!Array.isArray(state.commits)||!state.commits.some(c=>c.id===state.local)||!state.commits.some(c=>c.id===state.remote))state=initial();
 state.staged=state.staged||{};state.reviews=Array.isArray(state.reviews)?state.reviews:[];
 const lookup=id=>state.commits.find(c=>c.id===id), local=()=>lookup(state.local), remote=()=>lookup(state.remote);
 const publish=(msg)=>{notice=msg;try{localStorage.setItem(key,JSON.stringify(state));}catch{notice+=' Browser storage is full; changes for this session may not survive reload.';}render();};
 function ancestor(id,head){const seen=new Set();while(head&&!seen.has(head)){if(id===head)return true;seen.add(head);head=lookup(head)?.parent;}return false;}
 function add(parent,msg,files,author){let id;do{id=crypto.randomUUID().slice(0,8);}while(lookup(id));const c={id,parent,msg,author,files:clean(files)};state.commits.push(c);return c;}
 function canStage(){return state.commits.length<24;}
 const create=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;};
 function button(text,fn,disabled=false){const b=create('button',text);b.type='button';b.disabled=disabled;b.onclick=fn;return b;}
 function fail(msg){notice=msg;render();}
 function changes(panel){
  const work=clean(bridge.read()), head=local().files;
  const row=create('div');row.className='repo-command-row';
  row.append(button('Stage all changes',()=>{for(const f of keys)if(work[f]!==head[f])state.staged[f]=work[f];publish('Staged changed files.');},!keys.some(f=>work[f]!==head[f])));
  panel.append(row);
  for(const f of keys){const changed=work[f]!==head[f],staged=Object.hasOwn(state.staged,f);
   const line=create('div');line.className='repo-file-row';
   line.append(create('strong',names[f]),create('span',staged?(work[f]!==state.staged[f]?'Staged + newer edit':'Staged'):changed?'Modified':'Unchanged'));
   line.append(staged?button('Unstage '+names[f],()=>{delete state.staged[f];publish('Unstaged '+names[f]+'.');}):button('Stage '+names[f],()=>{state.staged[f]=work[f];publish('Staged '+names[f]+'.');},!changed));panel.append(line);
  }
  const form=create('form');form.className='repo-commit-form';const label=create('label','Commit message');const input=create('input');input.maxLength=100;input.required=true;input.placeholder='Summarize the changes';label.append(input);const commit=create('button','Commit staged changes');commit.type='submit';commit.disabled=!keys.some(f=>Object.hasOwn(state.staged,f));form.append(label,commit);
  form.onsubmit=e=>{e.preventDefault();const msg=input.value.trim();if(!msg)return;if(!canStage()){fail('This practice repository has reached its 24-commit limit.');return;}const snapshot=clean(local().files);for(const f of keys)if(Object.hasOwn(state.staged,f))snapshot[f]=state.staged[f];state.local=add(state.local,msg,snapshot,'Junior Developer').id;state.staged={};publish('Created commit '+state.local+' locally. Push it to publish the simulation preview.');};
  panel.append(form);
 }
 function push(){
  if(state.remote===state.local){fail('Everything is already pushed to the simulated origin.');return;}
  if(!ancestor(state.remote,state.local)){fail('Push blocked: simulated origin has changes. Pull if your local branch is behind. Divergent merges are not simulated.');return;}
  state.remote=state.local;publish('Pushed '+state.remote+' to simulated origin/practice. A local published preview is available.');
 }
 function pull(){
  if(!equal(clean(bridge.read()),local().files)||Object.keys(state.staged).length){fail('Pull blocked: save your local edits in a commit or unstage them first. No files were changed.');return;}
  if(state.remote===state.local){fail('Already up to date with simulated origin/practice.');return;}
  if(!ancestor(state.local,state.remote)){fail('Pull blocked: this is not a fast-forward. Divergent merges are not simulated.');return;}
  const copied=clean(remote().files);if(!bridge.write(copied)){fail('Wait for the current workstation operation before pulling.');return;}
  state.local=state.remote;publish('Pulled '+state.local+' into Code Editor.');
 }
 function teammate(){
  if(state.remote!==state.local||!equal(clean(bridge.read()),local().files)||Object.keys(state.staged).length){fail('Start from a clean, synced workspace to simulate a teammate update.');return;}
  if(!canStage()){fail('The practice repository has reached its commit limit.');return;}
  const files=clean(remote().files);files.frontendCode=files.frontendCode+'\n<!-- Meridian training: reviewed by Nisha. -->\n';
  if(files.frontendCode.length>100000){fail('The training source is too large for a simulated teammate update.');return;}
  state.remote=add(state.remote,'Record Nisha’s training review',files,'Nisha · Simulated teammate').id;publish('Nisha added a harmless source comment to simulated origin. Use Pull to receive it.');
 }
 function history(panel){
  const list=create('ol');list.className='repo-history';
  for(const item of state.commits.slice().reverse()){const li=create('li'),name=create('strong',item.msg);li.append(name,create('span',item.id+' · '+item.author+(item.id===state.local?' · local HEAD':'')+(item.id===state.remote?' · origin/practice':'')));list.append(li);}panel.append(list);
 }
 function reviews(panel){
  const head=remote();
  panel.append(create('p','Practice review records are tied to a pushed commit. No real GitHub pull request or teammate notification is created.'));
  panel.append(button('Open practice pull request',()=>{if(state.reviews.some(x=>x.id===head.id)){fail('A practice pull request already exists for this commit.');return;}state.reviews.unshift({id:head.id,comments:[]});publish('Opened a local practice pull request for '+head.id+'.');},head.id==='00000000'));
  for(const pr of state.reviews){
   const card=create('article');card.className='repo-pr';card.append(create('h3','Practice pull request · '+pr.id));
   for(const comment of pr.comments){const p=create('p');p.append(create('strong',comment.author+': '),create('span',comment.body));card.append(p);}
   const form=create('form');form.className='repo-commit-form';const label=create('label','Review comment');const input=create('input');input.maxLength=240;input.required=true;label.append(input);const send=create('button','Add local comment');send.type='submit';form.append(label,send);
   form.onsubmit=e=>{e.preventDefault();if(!input.value.trim())return;if(pr.comments.length>=12){fail('This practice review already has 12 comments.');return;}pr.comments.push({author:'Junior Developer',body:input.value.trim()});publish('Added a local review comment.');};
   card.append(form,button('Request simulated review',()=>{if(pr.comments.some(x=>x.author==='Rohan · Simulated reviewer')){fail('Rohan’s practice review is already attached.');return;}pr.comments.push({author:'Rohan · Simulated reviewer',body:'Check the changes in Code Editor, then send Meera the actual project snapshot for QA. Pushing does not replace testing.'});publish('Rohan’s simulated review comment is ready.');}));
   panel.append(card);
  }
 }
 function render(){
  root.replaceChildren();
  const title=create('h1','GitHub · Training repository'),intro=create('p','Simulated guest session. No account, real repository, network push, or public deployment.');
  const header=create('header');header.className='repo-site-heading';header.append(title,intro,create('strong','avighna-training / meridian-service-desk'));
  const nav=create('nav');nav.setAttribute('aria-label','Training repository sections');
  for(const [id,label] of [['changes','Changes'],['history','Commits'],['review','Pull requests']]){const b=button(label,()=>{section=id;render();});b.setAttribute('aria-pressed',String(section===id));nav.append(b);}
  const refs=create('div');refs.className='repo-refs';refs.append(create('span','Local practice · '+state.local),create('span','Simulated origin · '+state.remote));
  const actions=create('div');actions.className='repo-command-row';actions.append(button('Push',push),button('Pull',pull),button('Simulate teammate update',teammate),button('Open published preview',()=>links.open(state.remote),state.remote==='00000000'),button('Share preview in Mail',()=>links.share(path+state.remote),state.remote==='00000000'));
  const status=create('p',notice);status.id='devRepoStatus';status.setAttribute('role','status');
  const panel=create('section');panel.className='repo-panel';(section==='changes'?changes:section==='history'?history:reviews)(panel);
  root.append(header,nav,refs,actions,status,panel);
 }
 return {render,lookup(id){if(!kind.test(id||'')||id==='00000000'||!ancestor(id,state.remote))return null;const c=lookup(id);return c?{...c,files:clean(c.files)}:null;}};
}
return {mount};
})();
