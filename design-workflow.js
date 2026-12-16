/* Optional Meridian workflow shortcuts. Never changes sprint grading or submits work. */
(() => {
 const panel=document.querySelector('#inbox.panel');
 if(!panel)return;
 const guide=document.createElement('details');
 guide.className='meridian-workflow';
 const heading=document.createElement('summary');heading.textContent='Practice workflow: from design to demo';
 const intro=document.createElement('p');
 intro.textContent='Use this optional route to practice design-to-development handoff. In Figma, Prototype links screens and Code makes editable HTML for a separate Go Live preview. Neither changes your assigned sprint.';
 const tools=[
  ['Inspect the wireframe','Open Meridian · Ticket inbox from Recents. In Dev Mode, inspect the New ticket button’s color, size, and corner radius.','Open Figma','figma'],
  ['Build and preview','Open frontend.html. Apply the design to the Create ticket button without changing its ID or submit behavior. Use Go Live to check it.','Open VS Code','editor'],
  ['Check the backend','Try a valid ticket and a blank title in API Client. Compare the actual status and JSON with the API contract. This is your developer self-check; Meera still owns regression.','Open API Client','apiClient'],
  ['Send to QA','Send Meera the project snapshot in in-game Mail. Tell her what changed and what you checked; review her reply separately from your visual check.','Open Mail','mail'],
  ['Prepare a short demo','Show what changed and how you checked it. Create a vector asset only if your design needs one.','Open PowerPoint','powerpoint']
 ];
 function button(label,id){
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.addEventListener('click',()=>{
   const workstation=window.AvighnaWorkstation;if(!workstation)return;
   if(id==='figma'){
    workstation.launch('browser');
    if(document.body.dataset.devWindow==='browser')workstation.openBrowserDocument('figma-practice');
   }else workstation.launch(id);
  });
  return b;
 }
 const list=document.createElement('ol');
 for(const [title,description,label,id] of tools){
  const item=document.createElement('li'), name=document.createElement('b'), text=document.createElement('p'),actions=document.createElement('div');
  name.textContent=title;text.textContent=description;actions.className='meridian-workflow-actions';
  actions.append(button(label,id));
  if(id==='powerpoint')actions.append(button('Open Illustrator','illustrator'));
  item.append(name,text,actions);list.append(item);
 }
 const checks=document.createElement('details');
 const criteria=document.createElement('summary');criteria.textContent='What to verify before sending to QA';
 const verdict=document.createElement('ul');
 for(const criterion of ['Prototype: clicking New ticket takes you to the form, and Back returns to the inbox.', 'Working app: an empty title is rejected without a new ticket. A valid ticket appears in the inbox.', 'Regression: the status filter still behaves as specified in AV-102. If it fails, describe what you expected and what you saw.']){
  const item=document.createElement('li');item.textContent=criterion;verdict.append(item);
 }
 checks.className='meridian-checks';checks.append(criteria,verdict);
 guide.append(heading,intro,list,checks);
 panel.querySelector('h1 + p')?.after(guide);
})();
