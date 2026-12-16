/* Simulated engineering desktop. Only in-game apps are available. */
window.AvighnaWorkstation=(()=>{
 const tools=[
  ['files','Files','Project workspace','▤','#7dd7be'],
  ['editor','Editor & Preview','Edit the Meridian app','‹›','#c0a9f1'],
  ['paint','Paint','Free-draw scratchpad','✎','#ecb39e'],
  ['mail','Mail','QA handoff and replies','✉','#9bcff6'],
  ['docs','Docs','CRS, SRS and API contract','≡','#f4ca83'],
  ['devops','Docker / DevOps','Optional simulated terminal','▧','#82b8e7'],
  ['dashboard','Work Dashboard','Sprint, tickets and report','▦','#b6d389'],
 ];
 const $=id=>document.getElementById(id);
 let selected='',lastTap={id:'',at:0},dispatch=()=>{};
 function choose(id){selected=id;for(const icon of $('devDesktopIcons').querySelectorAll('button'))icon.setAttribute('aria-pressed',String(icon.dataset.app===id));$('devDesktopOpen').disabled=!selected;$('devDesktopOpen').textContent=id?'Open '+tools.find(x=>x[0]===id)[1]:'Open selected app';}
 function launch(id){
   if(!tools.some(x=>x[0]===id))return;lastTap={id:'',at:0};dispatch(id);
 }
 function enter(which){
   document.body.dataset.devApp=which;
   $('devDesktop').hidden=which!=='desktop';$('devDocsPanel').hidden=which!=='docs';$('devPaintPanel').hidden=which!=='paint';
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
 function mount(callback){mountExtras();
   dispatch=callback;const icons=$('devDesktopIcons'); 
   for(const [id,title,desc,symbol,color] of tools){
    const button=document.createElement('button');button.type='button';button.className='desktop-icon';button.dataset.app=id;button.setAttribute('aria-pressed','false');
    const art=document.createElement('span');art.className='desktop-art';art.textContent=symbol;art.style.setProperty('--tint',color);art.setAttribute('aria-hidden','true');
    const label=document.createElement('strong');label.textContent=title;
    const body=document.createElement('span');body.textContent=desc;
    button.append(art,label,body);icons.append(button);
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