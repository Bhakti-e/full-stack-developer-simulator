const storageKey='avighna-sprint-board-v1';
const tickets=[
 {id:'AV-101',type:'Bug',priority:'High',title:'Reject invalid ticket input',requirements:['FR-03'],detail:'A trimmed title must contain 1–100 characters and the description 1–500. Invalid requests should return HTTP 400 without creating a ticket.'},
 {id:'AV-102',type:'Feature',priority:'Normal',title:'Integrate status filter',requirements:['FR-06','UI-04'],detail:'Connect the frontend status dropdown to the API. Open and Resolved show only matching tickets; All shows the complete list.'}
];
function node(tag,value,cls){const item=document.createElement(tag);if(value)item.textContent=value;if(cls)item.className=cls;return item;}
function button(label,run){const b=node('button',label);b.type='button';b.onclick=run;return b;}
export function mountSprintBoard(root,{readChecks,runChecks,edit,handoff,review}){
 let saved={};try{saved=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
 const started=saved.started||{},notes=saved.notes||{},runs=Array.isArray(saved.runs)?saved.runs:[];let selected=tickets[0].id,checking=false,activeRun=runs[0],nextRun=(runs[0]?.number||0)+1;
 const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify({started,notes,runs}));}catch{}};
 const board=root.querySelector('#sprint-columns'),detail=root.querySelector('#sprint-detail'),output=root.querySelector('#pipeline-output'),runList=root.querySelector('#pipeline-runs'),runButton=root.querySelector('#pipeline-run');
 const columns=['To do','In progress','Changes requested','Awaiting UI review','Verified'];
 function stage(ticket,checks){
  const results=ticket.requirements.map(id=>checks.find(x=>x.key===id));
  if(results.some(x=>x?.pass===false))return 'Changes requested';
  if(results.every(x=>x?.pass))return 'Verified';
  if(results.some(x=>x?.pass))return 'Awaiting UI review';
  return started[ticket.id]?'In progress':'To do';
 }
 function render(){
  const checks=readChecks(),show=document.activeElement?.dataset?.sprintTicket;
  const groups=columns.map(name=>{const group=node('section','','sprint-column');group.setAttribute('aria-label',name);group.append(node('h3',name));return group;});
  for(const t of tickets){
   const card=button(t.id+' · '+t.title,()=>{selected=t.id;render();detail.querySelector('h3').focus();});
   card.dataset.sprintTicket=t.id;card.setAttribute('aria-pressed',String(t.id===selected));card.append(node('small',t.type+' · '+t.priority));
   groups[columns.indexOf(stage(t,checks))].append(card);
  }
  board.replaceChildren(...groups);
  if(show)board.querySelector('[data-sprint-ticket="'+show+'"]')?.focus();
  const t=tickets.find(x=>x.id===selected),state=stage(t,checks),title=node('h3',t.id+' · '+t.title);
  title.tabIndex=-1;
  const chips=node('p',t.type+' · '+t.priority+' priority · Assigned to you · '+state);
  const controls=node('div','','sprint-actions');
  controls.append(button('Open VS Code',()=>{started[t.id]=true;save();render();edit();}),button('Open QA handoff',handoff),button('Open release review',review));
  const evidence=node('ul','','sprint-evidence');
  for(const id of t.requirements){
   const c=checks.find(x=>x.key===id);
   evidence.append(node('li',id+' · '+(c?(c.pass?'Passed':'Failed')+(c.actual?' — '+c.actual:''):'Not yet verified')));
  }
  const threads=node('ul','','sprint-evidence');for(const note of notes[t.id]||[])threads.append(node('li',note));
  const field=node('textarea');field.rows=2;field.maxLength=700;
  const label=node('label','Add a progress note');label.append(field);
  const add=button('Add note',()=>{const content=field.value.trim();if(!content){field.focus();return;}notes[t.id]=[...(notes[t.id]||[]),content].slice(-20);save();render();detail.querySelector('textarea').focus();});
  detail.replaceChildren(title,chips,node('p',t.detail),controls,node('h4','Acceptance evidence'),evidence,node('h4','Progress notes'),threads,label,add);
 }
 function renderRuns(){
  runList.replaceChildren();
  for(const run of runs){
   const b=button('Run #'+run.number+' · '+run.state,()=>{activeRun=run;renderRuns();output.focus();});
   b.setAttribute('aria-pressed',String(activeRun===run));runList.append(b);
  }
  output.replaceChildren();
  if(!activeRun){output.textContent='No workflow runs yet.';return;}
  output.append(node('h3','Run #'+activeRun.number+' · '+activeRun.state),node('p',new Date(activeRun.at).toLocaleString()+' · Workspace draft at run time'));
  if(activeRun.error)output.append(node('p',activeRun.error));
  if(activeRun.checks){
   const rows=node('ul','','sprint-evidence');for(const c of activeRun.checks)rows.append(node('li',(c.pass?'Pass':'Fail')+' · '+c.key+' · '+c.title+' — '+c.actual));output.append(rows);
  }
 }
 runButton.onclick=async()=>{
  if(checking)return;checking=true;runButton.disabled=true;runButton.textContent='Running checks…';
  const run={number:nextRun++,at:new Date().toISOString(),state:'Running'};
  activeRun=run;renderRuns();
  try{
   run.checks=await runChecks();const passed=run.checks.filter(x=>x.pass).length;
   run.state=(passed===run.checks.length?'Passed':'Failed')+' ('+passed+'/'+run.checks.length+')';
  }catch(e){run.state='Interrupted';run.error=e.message;}
  finally{runs.unshift(run);runs.splice(12);save();checking=false;runButton.disabled=false;runButton.textContent='Run workflow';renderRuns();}
 };
 root.querySelector('#sprint-show-ci').onclick=()=>{root.querySelector('#sprint-ci').open=true;runButton.focus();};
 document.addEventListener('avighna:sprint-checks',render);
 render();renderRuns();
}
