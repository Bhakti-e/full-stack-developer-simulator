/* Simulated engineering desktop. Only in-game apps are available. */
window.AvighnaWorkstation=(()=>{
 const tools=[
  ['files','Files','Project workspace','▤','#7dd7be'],
  ['editor','Editor & Preview','Edit the Meridian app','‹›','#c0a9f1'],
  ['paint','Paint','Free-draw scratchpad','✎','#ecb39e'],
  ['mail','Mail','QA handoff and replies','✉','#9bcff6'],
  ['docs','Writer','Editable classroom notes','≡','#f4ca83'],
  ['browser','Browser','Bundled training library','◉','#88c7ed'],
  ['devops','Docker / DevOps','Optional simulated terminal','▧','#82b8e7'],
  ['dashboard','Work Dashboard','Sprint, tickets and report','▦','#b6d389'],
 ];
 const $=id=>document.getElementById(id);
 let selected='',lastTap={id:'',at:0},dispatch=()=>{};const running=new Set();
 function choose(id){selected=id;for(const icon of $('devDesktopIcons').querySelectorAll('button'))icon.setAttribute('aria-pressed',String(icon.dataset.app===id));$('devDesktopOpen').disabled=!selected;$('devDesktopOpen').textContent=id?'Open '+tools.find(x=>x[0]===id)[1]:'Open selected app';}
 function launch(id){
   if(!tools.some(x=>x[0]===id))return;lastTap={id:'',at:0};running.add(id);setStart(false);dispatch(id);
 }
 function setStart(open){$('devStartMenu').hidden=!open;$('devStart').setAttribute('aria-expanded',String(open));}
 function renderRunning(app){const list=$('devRunningApps');list.replaceChildren();for(const id of running){const b=document.createElement('button');b.type='button';b.textContent=tools.find(t=>t[0]===id)[1];b.title='Switch to '+b.textContent;b.setAttribute('aria-current',String(id===app));b.onclick=()=>launch(id);list.append(b);}}
 function enter(which,app){
   document.body.dataset.devApp=which;
   $('devDesktop').hidden=which!=='desktop';$('devDocsPanel').hidden=which!=='docs';$('devPaintPanel').hidden=which!=='paint';$('devBrowserPanel').hidden=which!=='browser';
   const title=$('devAppWindowTitle');title.hidden=which==='desktop';title.textContent=(tools.find(t=>t[0]===app)?.[1]??'Work Dashboard')+'  /  AVIGHNA OS';setStart(false);renderRunning(app);
   const bar=$('devDesktopHome');bar.setAttribute('aria-current',which==='desktop'?'page':'false');
   if(which==='desktop'){lastTap={id:'',at:0};choose('');}
 }
 function activateOffice(active){document.body.classList.toggle('av-workstation',active);}
 function mountExtras(){
   const paper=$('devPaint'),c=paper.getContext('2d');
   const persist=(k,v)=>{try{localStorage.setItem('avighna-desktop-'+k,v)}catch{}};
   const restore=(k)=>{try{return localStorage.getItem('avighna-desktop-'+k)||''}catch{return ''}};
   const canvasReset=()=>{c.fillStyle='#fff';c.fillRect(0,0,paper.width,paper.height);};
   canvasReset();const saved=restore('drawing');
   if(saved.startsWith('data:image/png;base64,')){const im=new Image();im.onload=()=>c.drawImage(im,0,0);im.src=saved;}
   const point=e=>{const r=paper.getBoundingClientRect();return [(e.clientX-r.x)*paper.width/r.width,(e.clientY-r.y)*paper.height/r.height]};
   let down=false;
   function style(){c.strokeStyle=$('devPaintColor').value;c.lineWidth=Number($('devPaintWidth').value);c.lineCap='round';c.lineJoin='round';}
   paper.addEventListener('pointerdown',e=>{paper.setPointerCapture(e.pointerId);down=true;const [x,y]=point(e);style();c.beginPath();c.moveTo(x,y);c.lineTo(x+.5,y);c.stroke();});
   paper.addEventListener('pointermove',e=>{if(!down)return;const [x,y]=point(e);c.lineTo(x,y);c.stroke();});
   for(const name of ['pointerup','pointercancel','lostpointercapture'])paper.addEventListener(name,()=>{if(down){down=false;persist('drawing',paper.toDataURL('image/png'));}});
   function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();}
   $('devPaintExport').onclick=()=>download(paper.toDataURL('image/png'),'avighna-drawing.png');
   $('devPaintClear').onclick=()=>{if(confirm('Clear this drawing?')){canvasReset();persist('drawing','');}};
   const note=$('devNote');note.value=restore('notes');
   note.addEventListener('input',()=>persist('notes',note.value));
   $('devNoteExport').onclick=()=>{const url=URL.createObjectURL(new Blob([note.value],{type:'text/plain'}));download(url,'avighna-desk-notes.txt');setTimeout(()=>URL.revokeObjectURL(url),1000);};
 }

 function mountBrowser(){
   const records=[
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
    results.replaceChildren();display.hidden=true;frame.hidden=true;frame.removeAttribute('src');download.hidden=true;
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
   nav({query:''});
 }

 function mount(callback){mountExtras();mountBrowser();
   dispatch=callback;const icons=$('devDesktopIcons');const menu=$('devStartMenu');
   $('devStart').onclick=()=>setStart(menu.hidden);
   const clock=()=>{const now=new Date(),c=$('devDesktopClock');c.dateTime=now.toISOString();c.textContent=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});};clock();setInterval(clock,30000);
   for(const [id,title,desc,symbol,color] of tools){
    const button=document.createElement('button');button.type='button';button.className='desktop-icon';button.dataset.app=id;button.setAttribute('aria-pressed','false');
    const art=document.createElement('span');art.className='desktop-art';art.textContent=symbol;art.style.setProperty('--tint',color);art.setAttribute('aria-hidden','true');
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
   const docs={crs:['Client requirements','./docs/crs.html'],srs:['Software requirements','./docs/srs.html'],api:['API contract','./docs/api-contract.md']};
   for(const b of $('devDocsPanel').querySelectorAll('button[data-doc]'))b.addEventListener('click',()=>{
    const [label,url]=docs[b.dataset.doc];const frame=$('devDocsFrame');frame.title=label;frame.src=url;frame.hidden=false;
    $('devDocTitle').textContent=label;$('devDocLink').href=url;$('devDocLink').hidden=false;
   });
 }
 return {mount,enter,activateOffice};
})();