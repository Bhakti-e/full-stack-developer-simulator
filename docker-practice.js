export const dockerWhaleSVG='<svg viewBox="0 0 40 32" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M2 16h26c2 0 3-1 4-3 0-2 0-4 3-6 1 2 1 4 0 5 2 0 3 0 5 1-2 4-6 5-8 5C28 28 22 30 14 30 7 30 3 25 2 16Z"/><path fill="currentColor" d="M4 11h5v4H4zm6 0h5v4h-5zm6 0h5v4h-5zm6 0h5v4h-5zm-12-5h5v4h-5zm6 0h5v4h-5zm6 0h5v4h-5zm0-5h5v4h-5z"/><circle cx="12" cy="22" r="1.2" fill="#fff"/></svg>';
export function mountDockerDesktop(root,{getState,command,openLab,openPreview,subscribe}){
 if(!root || root.dataset.dockerMounted)return ()=>{};
 root.dataset.dockerMounted='true';
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n;};
 const button=(label,callback,cls)=>{const b=el('button',label,cls);b.type='button';b.addEventListener('click',callback);return b;};
 const block=(tag,cls)=>el(tag,null,cls);
 const tabs={
  containers:['Containers','Manage the services running inside this simulator.',['Name','Image','Status','Port(s)'],x=>[x.name,x.image,x.status,x.ports]],
  images:['Images','Review local simulated images available to your project.',['Image','Image ID','Size','Created'],x=>[x.name,x.id,x.size,x.created]],
  volumes:['Volumes','Inspect virtual data locations used by containers.',['Volume','Size','Created','In use'],x=>[x.name,x.size,x.created,x.inUse?'Yes':'No']],
  builds:['Builds','Review simulated image build history.',['Build','Build ID','Status','Created'],x=>[x.name,x.id,x.status,x.created]]
 };
 let current='containers', picked=null, detailsTab='logs', busy=false, destroyed=false, searchText='', onlyRunning=false;
 const shell=block('div','dock-console'), top=block('header','dock-top'), mark=block('span','dock-whale'), title=el('strong','Docker Desktop · Practice'), badge=el('span','ENGINE SIMULATION','dock-badge');
 mark.innerHTML=dockerWhaleSVG;top.append(mark,title,badge,el('span','AVIGHNA','dock-owner'));
 const footer=el('footer','Local training engine ready · no host services','dock-footer');
 const body=block('div','dock-body'), sidebar=block('nav','dock-side'), workspace=block('section','dock-workspace');
 sidebar.setAttribute('aria-label','Docker views');
 const heading=block('header','dock-heading'), tableWrap=block('div','dock-table-wrap'), details=block('section','dock-details');
 details.hidden=true;details.setAttribute('aria-label','Docker item details');
 const actions=block('div','dock-actions'), lab=button('Compose Lab',()=>openLab?.()), preview=button('Open Preview',()=>openPreview?.()), term=button('Terminal',()=>toggleTerminal(terminal.hidden));
 if(!openLab)lab.hidden=true;if(!openPreview)preview.hidden=true;
 term.setAttribute('aria-expanded','false');actions.append(lab,preview,term);
 const filters=block('div','dock-filters'), search=el('input'), runningLabel=el('label'), runningToggle=el('input');
 search.type='search';search.placeholder='Search this view';search.setAttribute('aria-label','Search Docker items');
 runningToggle.type='checkbox';runningLabel.append(runningToggle,' Only show running containers');
 search.oninput=()=>{searchText=search.value;render();};runningToggle.onchange=()=>{onlyRunning=runningToggle.checked;render();};
 filters.append(search,runningLabel);
 const terminal=block('section','dock-terminal');terminal.hidden=true;terminal.setAttribute('aria-label','Simulated terminal');
 const termHead=block('div','dock-term-head');
 termHead.append(el('strong','Terminal · simulation'),button('Clear',()=>{stdout.textContent='';}),button('Close terminal',()=>toggleTerminal(false)));
 const output=block('div','dock-output');output.setAttribute('role','log');
 const stdout=block('pre','dock-stdout');stdout.textContent='Virtual engine only. Try docker ps or docker images.';
 output.append(stdout);
 const form=block('form','dock-prompt'), prompt=el('span','$'), input=el('input'), go=el('button','Run');input.type='text';input.autocomplete='off';input.spellcheck=false;input.maxLength=240;input.placeholder='docker ps';input.setAttribute('aria-label','Docker command');go.type='submit';
 form.append(prompt,input,go);terminal.append(termHead,output,form);
 function toggleTerminal(visible){terminal.hidden=!visible;term.setAttribute('aria-expanded',String(visible));if(visible)input.focus();}
 async function runCommand(cmd){
  if(!cmd||busy)return;
  busy=true;go.disabled=true;appendOutput('$ '+cmd);
  try{const result=await command(cmd);if(!destroyed)appendOutput(result??'');}
  catch{if(!destroyed)appendOutput('The simulated command could not be completed.');}
  finally{busy=false;go.disabled=false;if(!destroyed)render();}
 }
 form.onsubmit=async e=>{e.preventDefault();const cmd=input.value.trim();if(!cmd||busy)return;input.value='';await runCommand(cmd);if(!destroyed)input.focus();};
 const commands={
  containers:[['Compose up','docker compose up -d'],['Start existing','docker compose start'],['Stop stack','docker compose stop'],['Restart','docker compose restart'],['Compose down','docker compose down'],['Health check','curl -i http://localhost:8080/health']],
  images:[['Pull images','docker compose pull']],
  volumes:[['List volumes','docker volume ls']],
  builds:[['Build','docker compose build']]
 };
 const cmdButton=(label,cmd)=>button(label,()=>{toggleTerminal(true);runCommand(cmd);});
 function appendOutput(line){stdout.textContent=(stdout.textContent+'\n'+String(line)).slice(-36000);output.scrollTop=output.scrollHeight;}
 const screenButtons={};for(const [key,info] of Object.entries(tabs)){
  screenButtons[key]=button(info[0],()=>{current=key;picked=null;detailsTab='logs';searchText='';search.value='';render();});
  sidebar.append(screenButtons[key]);
 }
 sidebar.append(el('p','Local project only. Kubernetes, Hub, Scout, Models, MCP, and Extensions aren’t connected in this lab.','dock-help'));
 const lesson=block('aside','dock-lesson');lesson.append(el('strong','Walkthrough · Recover Meridian Service Desk'),el('p','Bring the project up, look at the app logs, and test the health endpoint. If the app is running but unreachable, open Compose Lab and check the port mapping.'));
 workspace.append(heading,filters,tableWrap,details,terminal,lesson);body.append(sidebar,workspace);shell.append(top,body,footer);root.replaceChildren(shell);
 const showText=value=>Array.isArray(value)?value.map(String).join(' · '):value==null||value===''?'—':String(value);
 const keyOf=x=>String(x.id??x.name??'');
 function drawDetails(list){
  const item=list.find(x=>keyOf(x)===picked);details.hidden=!item;details.replaceChildren();if(!item)return;
  const bar=block('div','dock-detail-bar');bar.append(el('strong',item.name||picked),button('Close details',()=>{picked=null;drawDetails(list);}));
  if(current==='containers'){const logs=button('Logs',()=>{detailsTab='logs';drawDetails(list);});const inspect=button('Inspect',()=>{detailsTab='inspect';drawDetails(list);});logs.setAttribute('aria-pressed',String(detailsTab==='logs'));inspect.setAttribute('aria-pressed',String(detailsTab==='inspect'));bar.append(logs,inspect);}
  if(current==='images'&&item.name==='meridian-training:local')bar.append(cmdButton('Remove image','docker image rm meridian-training:local'));
  if(current==='volumes')bar.append(cmdButton('Remove volume','docker volume rm '+item.name));
  const values={...item};delete values.logs;
  const text=current==='containers'&&detailsTab==='logs'?(Array.isArray(item.logs)?item.logs.map(String).join('\n'):String(item.logs??''))||'No simulated logs yet.':JSON.stringify(values,null,2);
  details.append(bar,el('pre',text,'dock-detail-content'));
 }
 function render(){
  const [label,subtitle,columns,values]=tabs[current], state=getState?.()||{}, items=Array.isArray(state[current])?state[current].filter(Boolean):[], list=items.filter(x=>(current!=='containers'||!onlyRunning||x.status==='Running')&&values(x).join(' ').toLowerCase().includes(searchText.toLowerCase()));
  runningLabel.hidden=current!=='containers';lesson.hidden=current!=='containers';
  const count=state.containers?.filter(c=>c.status==='Running').length||0;footer.textContent='●  Local training engine ready  ·  '+count+' running '+(count===1?'container':'containers')+'  ·  No host services';
  for(const key of Object.keys(screenButtons)){if(key===current)screenButtons[key].setAttribute('aria-current','page');else screenButtons[key].removeAttribute('aria-current');}
  const copy=block('div','dock-heading-copy');copy.append(el('h2',label),el('p',subtitle));
  const controls=block('div','dock-actions dock-commands');for(const [label,cmd] of commands[current])controls.append(cmdButton(label,cmd));heading.replaceChildren(copy,controls,actions);
  if(current==='volumes'){
   const form=block('form','dock-actions');const name=el('input');name.setAttribute('aria-label','New volume name');name.placeholder='e.g. meridian-scratch';name.maxLength=64;name.required=true;
   const submit=el('button','Create volume');submit.type='submit';form.append(name,submit);form.onsubmit=e=>{e.preventDefault();toggleTerminal(true);runCommand('docker volume create '+name.value.trim());};controls.append(form);
  }
  const table=el('table'), head=table.createTHead().insertRow(), tbody=table.createTBody();table.setAttribute('aria-label',label);
  for(const title of columns){const th=el('th',title);th.scope='col';head.append(th);}
  const th=el('th','Details');th.scope='col';head.append(th);
  if(!list.length){const row=tbody.insertRow(), cell=row.insertCell();cell.colSpan=columns.length+1;cell.append(el('p',items.length?'No matching '+label.toLowerCase()+'.':'No simulated '+label.toLowerCase()+' yet.','dock-empty'));}
  for(const item of list){const row=tbody.insertRow();for(const [i,value] of values(item).entries()){const td=row.insertCell(); td.textContent=showText(value);if(current==='containers'&&i===2)td.dataset.dockStatus=String(value).toLowerCase();}
   const td=row.insertCell(), b=button(current==='containers'?'Logs / Inspect':'Inspect',()=>{picked=keyOf(item);detailsTab=current==='containers'?'logs':'inspect';if(current==='containers')command('docker compose logs '+(item.name==='meridian-db-1'?'db':'app'));drawDetails(list);});b.setAttribute('aria-label',b.textContent+' '+showText(item.name));td.append(b);
  }
  tableWrap.replaceChildren(table);drawDetails(list);
 }
 const release=subscribe?.(()=>{if(!destroyed)render();});
 render();
 return ()=>{destroyed=true;if(typeof release==='function')release();root.replaceChildren();delete root.dataset.dockerMounted;};
}
