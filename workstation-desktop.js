/* Simulated engineering desktop. Only in-game apps are available. */
window.AvighnaWorkstation=(()=>{
 const tools=[
  ['files','File Explorer','Project workspace','','#ffcf57'],
  ['editor','Code Editor','Edit the Meridian app','‹›','#c0a9f1'],
  ['photos','Photos','View the bundled training screenshot','▧','#f7b975'],
  ['paint','Paint','Free-draw scratchpad','✎','#ecb39e'],
  ['mail','Mail','QA handoff and replies','✉','#9bcff6'],
  ['writer','MS Word','Simulated document editor','W','#3e79c9'],
  ['notepad','Notepad','Plain-text notes','≡','#f4ca83'],
  ['docs','Project Docs','CRS, SRS and API contract','▥','#b4d8e9'],
  ['browser','Browser','Bundled training library','◉','#88c7ed'],
  ['devops','Docker / DevOps','Optional simulated terminal','▧','#82b8e7'],
  ['dashboard','Work Dashboard','Sprint, tickets and report','▦','#b6d389'],
 ];
 const launcherMarks={
  paint:'<path fill="#1365c5" d="M18 5C8 5 2 12 2 20c0 9 7 15 15 15 5 0 7-2 7-5 0-2-2-3-2-5 0-3 3-4 6-4 4 0 7-2 7-5C35 9 27 5 18 5Z"/><path fill="#43a7ff" d="M18 5C8 5 2 12 2 20c0 6 4 10 9 12 2 1 5 1 8 0-2-2-2-5 0-8 3-5 8-5 12-7 2-1 3-2 3-4C32 8 26 5 18 5Z"/><circle cx="10" cy="15" r="3" fill="#f0486e"/><circle cx="17" cy="11" r="2.9" fill="#ffd457"/><circle cx="25" cy="13" r="2.9" fill="#4cdb9f"/><circle cx="8" cy="23" r="2.7" fill="#e7faff"/><circle cx="15" cy="28" r="2.5" fill="#bd89ff"/><path d="M25 30 36 14" stroke="#2a3c56" stroke-width="4.1" stroke-linecap="round"/><path d="M27 28 32 21" stroke="#d4e6f3" stroke-width="3.7" stroke-linecap="round"/><path fill="#ffbd7c" d="M27 28c-5-1-7 2-6 6 0 1-1 2-1 3 5 0 8-3 8-6z"/><path fill="#fc825c" d="M20 37c3-1 5-3 5-6l2 1c0 2-4 5-7 5z"/>',
  browser:'<path fill="#e2473e" d="M20 20 4.41 11a18 18 0 0 1 31.18 0Z"/><path fill="#f4c345" d="M20 20 35.59 11A18 18 0 0 1 20 38Z"/><path fill="#30a66a" d="M20 20v18A18 18 0 0 1 4.41 11Z"/><circle cx="20" cy="20" r="8.7" fill="#ddecff"/><circle cx="20" cy="20" r="7" fill="#287ace"/>',
  editor:'<path fill="#2888d9" d="M3 14.2 6.2 11l17 13.3v7.1L3 17.8Z"/><path fill="#32a2ef" d="m3 25.8 3.2 3.2 17-13.3V8.6L3 22.2Z"/><path fill="#70c6ff" d="m23.2 8.6 6.3-5.1 7.5 3.6v25.8l-7.5 3.6-6.3-5.1 6.3-3.5V12.1Z"/>',
 };
 function stampIcon(art,id,symbol){
  if(!Object.hasOwn(launcherMarks,id)){art.textContent=symbol;return;}
  art.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="100%" height="100%" focusable="false" aria-hidden="true">'+launcherMarks[id]+'</svg>';
  art.style.background='transparent';art.style.borderColor='transparent';art.style.boxShadow='none';
 }
 const $=id=>document.getElementById(id);
 let selected='',lastTap={id:'',at:0},dispatch=()=>{},openBrowserDocument=()=>{},openPreview=()=>{};const running=new Set();
 function choose(id){selected=id;for(const icon of $('devDesktopIcons').querySelectorAll('button'))icon.setAttribute('aria-pressed',String(icon.dataset.app===id));$('devDesktopOpen').disabled=!selected;$('devDesktopOpen').textContent=id?'Open '+tools.find(x=>x[0]===id)[1]:'Open selected app';}
 function launch(id){
   if(!tools.some(x=>x[0]===id))return;lastTap={id:'',at:0};running.add(id);setStart(false);dispatch(id);
 }
 function setStart(open){$('devStartMenu').hidden=!open;$('devStart').setAttribute('aria-expanded',String(open));}
 function renderRunning(app){const list=$('devRunningApps');list.replaceChildren();for(const id of running){const b=document.createElement('button');b.type='button';b.textContent=tools.find(t=>t[0]===id)[1];b.title='Switch to '+b.textContent;b.setAttribute('aria-current',String(id===app));b.onclick=()=>launch(id);list.append(b);}}
 function enter(which,app){
   if(document.body.dataset.devApp==='paint'&&which!=='paint'){window.AvighnaPaint.reset();running.delete('paint');}
   document.body.dataset.devApp=which;document.body.dataset.devWindow=app;
   $('devDesktop').hidden=which!=='desktop';$('devDocsPanel').hidden=which!=='docs';$('devWriterPanel').hidden=which!=='writer';$('devNotePanel').hidden=which!=='notepad';$('devPaintPanel').hidden=which!=='paint';$('devBrowserPanel').hidden=which!=='browser';
   $('devPhotos').hidden=which!=='photos';if(which==='files')window.AvighnaWritingApps.refreshExplorer();const title=$('devAppWindowTitle');title.hidden=which==='desktop';title.textContent=(tools.find(t=>t[0]===app)?.[1]??'Work Dashboard')+'  /  AVIGHNA OS';setStart(false);renderRunning(app);
   const bar=$('devDesktopHome');bar.setAttribute('aria-current',which==='desktop'?'page':'false');
   if(which==='desktop'){window.AvighnaWritingApps.refreshDesktopFiles();lastTap={id:'',at:0};choose('');}
 }
 function activateOffice(active){document.body.classList.toggle('av-workstation',active);}
 function mountExtras(){window.AvighnaPaint.mount();}

 function mountBrowser(){
   const records=[
    {id:'crs-pdf',title:'Customer requirements attachment (CRS.pdf)',body:'Reading copy of the original fictional CRS for the Meridian Facilities ticket app.',url:'./docs/CRS.pdf',terms:'PDF CRS customer requirement Asha BA attachment',pdf:true},
    {id:'crs',title:'Client Requirements (CRS)',body:'What Meridian staff need to file and resolve facilities tickets. Search, priority, status and customer acceptance.',url:'./docs/crs.html',terms:'customer client requirements brief tickets'},
    {id:'srs',title:'Software Requirements (SRS)',body:'The requirements for the demo ticket app and expected validation behaviour.',url:'./docs/srs.html',terms:'validate app software requirements specification AV-101 AV-102'},
    {id:'api',title:'API Contract',body:'Fictional API paths, request fields and status codes used in the training app.',url:'./docs/api-contract.md',terms:'API endpoints contract JSON request HTTP documentation',text:true},
    {id:'release',title:'Meridian Release Checklist (PDF)',body:'A fictional handoff reference: developer self-check, QA, lead sign-off and optional DevOps checks.',url:'./docs/meridian-release-checklist.pdf',terms:'pdf release checklist qa handoff docker devops developer lead',pdf:true},
   ];
   const input=$('devBrowserQuery'), results=$('devBrowserResults'), display=$('devBrowserDisplay'), frame=$('devBrowserFrame'), address=$('devBrowserAddress'), download=$('devBrowserDownload'), trail=[];
   let offset=-1,renderSeq=0;
   function nav(item){trail.splice(offset+1);trail.push(item);offset=trail.length-1;render();}
   function addResult(r){const article=document.createElement('article'), b=document.createElement('button'), p=document.createElement('p');b.type='button';b.textContent=r.title;b.onclick=()=>nav({record:r});p.textContent=r.body;article.append(b,p);results.append(article);}
   async function render(){
    const seq=++renderSeq;const t=trail[offset];if(!t)return;
    $('devBrowserBack').disabled=offset<=0;$('devBrowserNext').disabled=offset>=trail.length-1;
    results.replaceChildren();display.hidden=true;frame.hidden=true;frame.removeAttribute('src');download.hidden=true;$('devBrowserPreview').hidden=!t.preview;
    if(t.preview){address.textContent='avighna://local/meridian';return;}
    if(t.record){
      const r=t.record;address.textContent='avighna://training/'+r.id;
      download.href=r.url;download.download=r.url.split('/').at(-1);download.hidden=false;download.textContent=r.pdf?'Download PDF':'Download file';
      if(r.text){display.hidden=false;display.textContent='Loading bundled reference…';try{const file=await fetch(r.url);if(!file.ok)throw Error('unavailable');const data=await file.text();if(renderSeq===seq)display.textContent=data;}catch{if(renderSeq===seq)display.textContent='Could not read this bundled reference. You can still try downloading it.';}}
      else{frame.title=r.title;if(r.pdf)frame.removeAttribute('sandbox');else frame.setAttribute('sandbox','');frame.src=r.url;frame.hidden=false;}
    }else {
      const query=t.query??'';input.value=query;address.textContent=query?'avighna://training/search':'avighna://training/home';
      const tokens=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
      const matches=records.filter(r=>tokens.every(k=>(r.title+' '+r.body+' '+r.terms).toLowerCase().includes(k)));
      const title=document.createElement('h3');title.textContent=query?(matches.length?'Training results':'No bundled results'):'Training knowledge base';results.append(title);
      if(!matches.length){const tip=document.createElement('p');tip.textContent='Try “QA”, “PDF”, “API” or “requirements”. This office browser does not access the public internet.';results.append(tip);}
      matches.forEach(addResult);
    }
   }
   $('devBrowserSearch').addEventListener('submit',e=>{e.preventDefault();nav({query:input.value.trim()});});
   $('devBrowserBack').onclick=()=>{if(offset>0){offset--;render();}};
   $('devBrowserNext').onclick=()=>{if(offset<trail.length-1){offset++;render();}};
   $('devBrowserReset').onclick=()=>nav({query:''});
   openBrowserDocument=id=>{const record=records.find(x=>x.id===id);if(record)nav({record});};
   openPreview=()=>{if(!trail[offset]?.preview)nav({preview:true});};
   nav({query:''});
 }

 function mount(callback){mountExtras();mountBrowser();window.AvighnaWritingApps.mount();
   dispatch=callback;const icons=$('devDesktopIcons');const menu=$('devStartMenu');
   $('devStart').onclick=()=>setStart(menu.hidden);
   const clock=()=>{const now=new Date(),c=$('devDesktopClock');c.dateTime=now.toISOString();c.textContent=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});};clock();setInterval(clock,30000);
   for(const [id,title,desc,symbol,color] of tools){
    const button=document.createElement('button');button.type='button';button.className='desktop-icon';button.dataset.app=id;button.setAttribute('aria-pressed','false');
    const art=document.createElement('span');art.className='desktop-art'+(id==='files'?' folder-art':id==='writer'?' writer-icon-art':'');stampIcon(art,id,symbol);art.style.setProperty('--tint',color);art.setAttribute('aria-hidden','true');
    const label=document.createElement('strong');label.textContent=title;
    const body=document.createElement('span');body.textContent=desc;
    button.title=desc;button.setAttribute('aria-label',title);button.append(art,label,body);icons.append(button);
    const shortcut=document.createElement('button');shortcut.type='button';shortcut.textContent=title;shortcut.onclick=()=>launch(id);menu.append(shortcut);
    button.addEventListener('click',e=>{
     if(e.detail===0){launch(id);return;} // Native keyboard/assistive activation.
     const at=performance.now(),second=lastTap.id===id&&at-lastTap.at<650;choose(id);
     if(second)launch(id);else lastTap={id,at};
    });
    button.addEventListener('dblclick',()=>{if(!$('devDesktop').hidden)launch(id);});
   }
   $('devDesktopOpen').addEventListener('click',()=>launch(selected));
 }
 return {mount,enter,activateOffice,launch,openPreview:()=>openPreview(),openBrowserDocument:(id)=>openBrowserDocument(id)};
})();