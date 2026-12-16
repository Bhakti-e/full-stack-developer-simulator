/* Optional offline slide editor. No mission integration or external accounts. */
window.AvighnaPowerPoint=(()=>{
 const $=id=>document.getElementById(id), key='avighna-sim-presentation-draft-v1';
 const layouts={summary:'Executive summary',evidence:'Evidence board',action:'Decision brief'};
 const text=(v,n)=>typeof v==='string'?v.slice(0,n):'';
 const layout=v=>Object.hasOwn(layouts,v)?v:'summary';
 const clean=s=>({title:text(s?.title,100),body:text(s?.body,1400),layout:layout(s?.layout)});
 const slide=()=>clean({});
 const sanitize=d=>({title:text(d?.title,85)||'Untitled presentation',slides:Array.isArray(d?.slides)&&d.slides.length?d.slides.slice(0,20).map(clean):[slide()]});
 const node=(tag,value)=>Object.assign(document.createElement(tag),{textContent:value||''});
 const button=(label,click)=>Object.assign(node('button',label),{type:'button',onclick:click});
 let panel,deck=sanitize(),fileId='',index=0,viewIndex=0;
 const store=()=>window.AvighnaWritingApps;
 const current=()=>store().presentationFiles().find(f=>f.id===fileId);
 function status(s){$('dapStatus').textContent=s;}
 function persist(){try{localStorage.setItem(key,JSON.stringify({deck,fileId,index}));status('Draft saved in this game.');}catch{status('Draft storage unavailable. Save or download a copy.');}}
 function openFromFile(id){
  const f=store().presentationFiles().find(x=>x.id===id);
  if(!f)return false;
  if(fileId===id){render();return true;}
  try{deck=sanitize(JSON.parse(f.body));}catch{status('This virtual presentation could not be opened.');return false;}
  deck.title=f.name;fileId=f.id;index=0;$('dapBackstage').close();render();persist();return true;
 }
 function render(){
  const s=deck.slides[index],p=$('slidePreview');p.dataset.slideLayout=s.layout;
  for(const [id,value] of [['slideTitle',s.title],['slideNotes',s.body],['slideLayout',s.layout]]){const e=$(id);if(e!==document.activeElement)e.value=value;}
  for(const [id,value] of [['dapCanvasTitle',s.title],['dapCanvasBody',s.body]]){const e=$(id);if(e!==document.activeElement&&e.textContent!==value)e.textContent=value;}
  $('dapSlideKicker').textContent=layouts[s.layout];$('dapName').textContent=deck.title;
  $('dapCount').value='Slide '+(index+1)+' of '+deck.slides.length;
  for(const id of ['dapAdd','dapInsert','dapDuplicate'])$(id).disabled=deck.slides.length===20;
  $('dapDelete').disabled=deck.slides.length===1;$('dapMoveUp').disabled=index===0;$('dapMoveDown').disabled=index===deck.slides.length-1;
  const thumbs=panel.querySelector('.dap-thumbs');thumbs.replaceChildren(...deck.slides.map((s,i)=>{
   const b=button('',()=>{index=i;render();persist();});b.dataset.layout=s.layout;b.setAttribute('aria-current',i===index?'page':'false');b.setAttribute('aria-label','Slide '+(i+1)+': '+(s.title||'Untitled'));b.append(node('small',String(i+1)),node('span',s.title||'Untitled slide'));return b;
  }));
  for(const b of panel.querySelectorAll('[data-ppt-layout]'))b.setAttribute('aria-pressed',String(b.dataset.pptLayout===s.layout));
 }
 function edit(key,value){deck.slides[index][key]=key==='layout'?layout(value):text(value,key==='title'?100:1400);render();persist();}
 function add(duplicate){if(deck.slides.length===20)return;deck.slides.splice(index+1,0,duplicate?clean(deck.slides[index]):slide());index++;render();persist();$('slideTitle').focus();}
 function move(delta){const to=index+delta;if(to<0||to>=deck.slides.length)return;[deck.slides[index],deck.slides[to]]=[deck.slides[to],deck.slides[index]];index=to;render();persist();}
 function fileMenu(saveAs=false){
  const host=$('dapRecent');host.replaceChildren(...store().presentationFiles().map(f=>button(f.name+'.pptx · '+f.folder,()=>openFromFile(f.id))));
  if(!host.children.length)host.append(node('p','No saved presentations in this game.'));
  $('dapSaveForm').hidden=!saveAs;$('dapSaveError').textContent='';
  if(!$('dapBackstage').open)$('dapBackstage').showModal();
  if(saveAs){$('dapFolder').value=current()?.folder||'Documents';$('dapFilename').value=deck.title;$('dapFilename').focus();$('dapFilename').select();}
 }
 function write(folder,name){
  name=name.trim().replace(/\.pptx$/i,'').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim().slice(0,85);
  if(!name){$('dapSaveError').textContent='Enter a presentation name.';return;}
  const prior=store().presentationFiles().find(f=>f.folder===folder&&f.name.toLowerCase()===name.toLowerCase());
  if(prior&&prior.id!==fileId&&!confirm('Replace '+prior.name+'.pptx in '+folder+'?'))return;
  const f=store().savePresentation(folder,name,JSON.stringify({...deck,title:name}),prior?.id);
  if(!f){$('dapSaveError').textContent='Could not save to this folder.';status('Could not save to this folder.');return;}
  fileId=f.id;deck.title=f.name;$('dapBackstage').close();render();persist();status('Saved '+f.name+'.pptx in '+folder+'.');
 }
 function save(){const f=current();if(f)write(f.folder,f.name);else fileMenu(true);}
 function present(n){const s=deck.slides[n],area=$('dapShowSlide');viewIndex=n;area.dataset.slideLayout=s.layout;area.replaceChildren(node('small',layouts[s.layout]),node('h2',s.title),node('p',s.body));$('dapShowCount').value='Slide '+(n+1)+' of '+deck.slides.length;$('dapShowPrev').disabled=n===0;$('dapShowNext').disabled=n===deck.slides.length-1;}
 function play(){present(index);$('dapShow').showModal();}
 function mount(){
  const t=$('devPowerPointTemplate');t.replaceWith(t.content);panel=$('devPowerPoint');
  try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved){deck=sanitize(saved.deck);fileId=text(saved.fileId,80);index=Math.min(Math.max(0,Number(saved.index)||0),deck.slides.length-1);}}catch{}
  for(const [id,key] of [['slideTitle','title'],['slideNotes','body'],['slideLayout','layout']])$(id).oninput=e=>edit(key,e.target.value);
  for(const [id,key] of [['dapCanvasTitle','title'],['dapCanvasBody','body']]){
   $(id).oninput=e=>edit(key,e.target.innerText);$(id).ondrop=e=>e.preventDefault();
   $(id).onkeydown=e=>{if(key==='title'&&e.key==='Enter')e.preventDefault();};
  }
  for(const id of ['slidePreviewEvidence','slidePreviewAction'])$(id).hidden=true;
  for(const b of panel.querySelectorAll('[data-ppt-tab]'))b.onclick=()=>{
   for(const tab of panel.querySelectorAll('[data-ppt-tab]'))tab.setAttribute('aria-pressed',String(tab===b));
   for(const pane of panel.querySelectorAll('[data-ppt-pane]'))pane.hidden=pane.dataset.pptPane!==b.dataset.pptTab;
  };
  for(const b of panel.querySelectorAll('[data-ppt-layout]'))b.onclick=()=>edit('layout',b.dataset.pptLayout);
  $('dapAdd').onclick=$('dapInsert').onclick=()=>add(false);$('dapDuplicate').onclick=()=>add(true);
  $('dapDelete').onclick=()=>{if(deck.slides.length>1&&confirm('Delete this slide?')){deck.slides.splice(index,1);index=Math.min(index,deck.slides.length-1);render();persist();}};
  $('dapMoveUp').onclick=()=>move(-1);$('dapMoveDown').onclick=()=>move(1);
  $('dapFile').onclick=()=>fileMenu();$('dapSaveAs').onclick=()=>fileMenu(true);$('dapFileClose').onclick=()=>$('dapBackstage').close();
  $('dapFileSave').onclick=$('dapSave').onclick=save;$('dapSaveForm').onsubmit=e=>{e.preventDefault();write($('dapFolder').value,$('dapFilename').value);};
  $('dapNewDeck').onclick=()=>{if(!current()&&deck.slides.some(s=>s.title||s.body)&&!confirm('Start over without saving this draft?'))return;deck=sanitize();fileId='';index=0;$('dapBackstage').close();render();persist();};
  $('slideExport').onclick=()=>window.AvighnaPptx.download(deck,deck.title);
  $('dapPlay').onclick=$('dapFooterPlay').onclick=play;$('dapShowPrev').onclick=()=>present(viewIndex-1);$('dapShowNext').onclick=()=>present(viewIndex+1);$('dapShowClose').onclick=()=>$('dapShow').close();
  $('dapShow').onkeydown=e=>{if(e.key==='ArrowRight'&&viewIndex<deck.slides.length-1){e.preventDefault();present(viewIndex+1);}if(e.key==='ArrowLeft'&&viewIndex>0){e.preventDefault();present(viewIndex-1);}};
  $('dapZoom').onclick=()=>{panel.classList.toggle('dap-large');$('dapZoom').setAttribute('aria-pressed',String(panel.classList.contains('dap-large')));};
  document.addEventListener('keydown',e=>{if(document.body.dataset.devApp==='powerpoint'&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&!document.querySelector('dialog[open]')){e.preventDefault();if(e.shiftKey)fileMenu(true);else save();}});
  render();
 }
 mount();
 return {open:openFromFile};
})();
