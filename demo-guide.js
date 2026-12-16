/* Optional walkthrough for the actual AV-101 issue. Never changes source or marks work done. */
const q=id=>document.getElementById(id);
const key='avighna-full-stack-guide-v1';
const steps=[
 ['Enter the office','On desktop, move with WASD or arrows and drag to look. On touch, use the on-screen arrows and drag to look. Talk to Rohan with F or the Talk button when you are close. E or Access workstation opens your desk.','Go to my desk','desktop'],
 ['Reproduce AV-101','In API Client, choose “Check blank-title validation” and press Send. The acceptance criterion is 400 Bad Request. The starter code returns 201 Created; if your existing code already returns 400, note that the bug may already be fixed.','Open API Client','apiClient'],
 ['Fix the validation','In backend.js, find the AV-101 TODO in POST /api/tickets. Before the INSERT, check the lengths after trimming: title 1–100 and description 1–500. Return 400 for invalid input. Leave the priority check and database schema alone.','Open backend.js','editor'],
 ['Retest the same request','Click Reload backend to use your current source (only the temporary API practice database resets). Send the blank-title request again: it should return 400. Then send “Create a valid ticket”: it should still return 201. Your actual responses are the evidence; the guide does not award a pass.','Return to API Client','apiClient'],
 ['Explain your evidence','Name the bug, show the change, and show both response codes. In a normal shift, send the build to Meera through in-game Mail for regression. This quick demo does not finish the whole sprint.','Open in-game Mail','mail']
];
const solution="if (title.length < 1 || title.length > 100 || description.length < 1 || description.length > 500) {\n  return reply(400, {error: 'Invalid title or description'});\n}";
let step=0,started=false,opener;
try{const raw=localStorage.getItem(key);const n=Number(raw);if(raw!==null&&Number.isInteger(n)&&n>=0&&n<steps.length){step=n;started=true;}}catch{}
const dialog=document.createElement('dialog');dialog.id='fsDemoGuide';dialog.setAttribute('aria-labelledby','fg-title');
dialog.innerHTML='<header><h2 id="fg-title">How to play</h2><button type="button" id="fg-close" aria-label="Close guide">×</button></header><p class="fg-intro">5–7 minute Full Stack demo · one real ticket · your existing work stays as it is.</p><div id="fg-body"></div><footer><button type="button" id="fg-back">Previous step</button><button type="button" id="fg-next">Next step</button></footer>';
document.body.append(dialog);
const button=(label,handler)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=handler;return b;};
const desktop=q('devDesktop');
for(const mount of [document.querySelector('.office-actions'),desktop?.querySelector('.desktop-hero')??desktop,q('devAppWindowTitle')].filter(Boolean)){
 const open=button('How to play',e=>{opener=e.currentTarget;dialog.showModal();render(true);});open.className='fg-launch';mount.insertBefore(open,mount.querySelector(':scope > .sim-window-actions'));
}
function save(){try{localStorage.setItem(key,String(step));}catch{}}
function change(delta){step=Math.min(steps.length-1,Math.max(0,step+delta));save();render();}
function launch(target){
 dialog.close();
 if(!q('devOffice').hidden)q('devDesk').click();
 if(target!=='desktop'){
  window.AvighnaWorkstation.launch(target);
  if(target==='editor'&&document.body.dataset.devWindow==='editor')document.querySelector('#build [data-editor=backendCode]')?.click();
 }
}
function render(overview=false){
 const body=q('fg-body');body.replaceChildren();q('fg-back').hidden=overview||!step;q('fg-next').hidden=overview||step===steps.length-1;
 if(overview){
  body.append(button(started?'Continue walkthrough (step '+(step+1)+')':'Start guided demo',()=>{started=true;save();render();}));
  body.append(button('Back to my game',()=>dialog.close()));return;
 }
 const [title,description,action,target]=steps[step],heading=document.createElement('h3'),hint=document.createElement('p');
 heading.textContent=(step+1)+' / '+steps.length+' · '+title;hint.textContent=description;body.append(heading,hint);
 if(step===2){const more=document.createElement('details'),summary=document.createElement('summary'),code=document.createElement('pre');summary.textContent='Show a sample guard';code.textContent=solution;more.append(summary,code);body.append(more);}
 body.append(button(action,()=>launch(target)));
}
q('fg-close').onclick=()=>dialog.close();q('fg-next').onclick=()=>change(1);q('fg-back').onclick=()=>change(-1);
dialog.addEventListener('close',()=>{if(opener?.offsetParent)opener.focus();});
