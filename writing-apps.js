/* Writing tools run inside the simulator; all draft storage is on this device. */
window.AvighnaWritingApps=(()=>{
 const q=id=>document.getElementById(id), key='avighna-suite-';
 const get=k=>{try{return localStorage.getItem(key+k)||''}catch{return ''}};
 function set(k,v){try{localStorage.setItem(key+k,v);return true}catch{return false}}
 function filename(value,fallback){return String(value||fallback).trim().replace(/[^a-z0-9_. -]/gi,'_').slice(0,90).replace(/\.(txt|html)$/i,'')||fallback;}
 function saveAs(name,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const writerFonts=['Aptos','Calibri','Arial','Georgia','Times New Roman','Courier New'];
 const writerSizes=[0,8,10,11,14,18,24,36];
 function clean(raw){
  const parsed=new DOMParser().parseFromString(raw,'text/html'), result=document.createElement('div'), tags=new Set(['P','DIV','BR','H1','H2','H3','B','STRONG','I','EM','U','UL','OL','LI','BLOCKQUOTE','HR','SPAN','FONT']);
  function copy(node,parent){if(node.nodeType===3){parent.append(document.createTextNode(node.textContent));return;}if(node.nodeType!==1||['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(node.tagName))return;
    const el=tags.has(node.tagName)?document.createElement(node.tagName.toLowerCase()):parent;
    if(el!==parent){if(['left','center','right'].includes(node.style.textAlign))el.style.textAlign=node.style.textAlign;const face=(node.getAttribute('face')||node.style.fontFamily.split(',')[0]).replace(/["']/g,'').trim();
      if(writerFonts.includes(face))el.style.fontFamily=face;
      const legacy=node.getAttribute('size');const pt=/^[1-7]$/.test(legacy||'')?writerSizes[Number(legacy)]:Number(node.style.fontSize.match(/^(\d+)pt$/)?.[1]);
      if(pt&&writerSizes.includes(pt))el.style.fontSize=pt+'pt';
      parent.append(el);}
    for(const child of node.childNodes)copy(child,el);
  }
  for(const child of parsed.body.childNodes)copy(child,result);
  return result.innerHTML;
 }
 const folders=['Desktop','Documents','Downloads'];
 const codeTypes={js:'JavaScript source',mjs:'JavaScript source',cjs:'JavaScript source',jsx:'JSX source',tsx:'TSX source',java:'Java source',cc:'C++ source',hpp:'C++ header',html:'HTML source',css:'CSS source',py:'Python source',c:'C source',h:'C header',cpp:'C++ source',sql:'SQL source',json:'JSON source',ts:'TypeScript source',md:'Markdown source',xml:'XML source',yaml:'YAML source',yml:'YAML source',sh:'Shell source'};
 const types={...codeTypes,docx:'Word document',html:'HTML document',txt:'Plain text',pdf:'PDF document',png:'PNG image',pptx:'PowerPoint presentation'};
 const fileType=f=>f.kind==='code'?(codeTypes[f.format]||'Source file'):types[f.format];
 const virtualKey='writer-virtual-files';
 function allVirtualFiles(){try{const data=JSON.parse(get(virtualKey)||'[]');return Array.isArray(data)?data.filter(f=>f&&typeof f.id==='string'&&typeof f.name==='string'&&typeof f.body==='string'&&folders.includes(f.folder)&&Object.hasOwn(types,f.format)):[];}catch{return [];}}
 function virtualFiles(){return allVirtualFiles().filter(f=>!f.recycled);}
 function writeVirtual(file){return set(virtualKey,JSON.stringify([file,...allVirtualFiles().filter(x=>x.id!==file.id)]));}
 function knownName(v){return v.trim().replace(/\.(docx|html|txt)$/i,'').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim().slice(0,85);}
 const fileLabel=f=>f.name+'.'+f.format;
 let virtualOpen=()=>{},noteOpen=()=>true,noteMayTrash=()=>true,noteTrashed=()=>{},requestWriterClose=done=>done(), explorerFolder='Documents',desktopSelected='',explorerSelected='';
 const bundledMail={
  crs:{name:'CRS',format:'pdf',resource:'crs-pdf',body:''},
  srs:{name:'SRS',format:'docx',resource:'srs-docx',body:''},
  welcome:{name:'First-shift welcome',format:'txt',kind:'note',body:'Welcome to the Meridian training team.\n\nOpen the project requirements from Asha\u2019s inbox message. Check Work Dashboard for assignments and send your first build to the simulated QA desk.\n\nAll people and records in this practice office are fictional.'},
  screenshot:{name:'workstation-screenshot',format:'png',resource:'workstation-png',body:''}
 };
 function codeList(){return virtualFiles().filter(f=>f.kind==='code'&&Object.hasOwn(codeTypes,f.format)).map(f=>({...f}));}
 function codeRead(id){return codeList().find(f=>f.id===id)||null;}
 function codeEntry(folder,name,format){return virtualFiles().find(f=>f.folder===folder&&f.format===format&&f.name.toLowerCase()===name.toLowerCase())||null;}
 function codeWrite(file){
  if(!folders.includes(file.folder)||!Object.hasOwn(codeTypes,file.format)||typeof file.name!=='string'||!file.name.trim()||file.name.length>88||/[\\/:*?"<>|\u0000-\u001f]/.test(file.name)||typeof file.body!=='string'||file.body.length>100000)return null;
  const current=file.id?codeRead(file.id):null;if(file.id&&!current)return null;
  const clash=codeEntry(file.folder,file.name,file.format);if(clash&&clash.id!==current?.id)return null;
  const saved={id:current?.id||crypto.randomUUID(),kind:'code',name:file.name,format:file.format,folder:file.folder,body:file.body};
  if(!writeVirtual(saved))return null;explorerFolder=saved.folder;refreshExplorer();refreshDesktopFiles();return saved;
 }
 function textFromVirtual(file){
  if(file.kind==='note')return file.body;
  const node=document.createElement('div');node.innerHTML=clean(file.body);
  const blocks=new Set(['P','DIV','H1','H2','H3','BLOCKQUOTE','LI','UL','OL','HR']);let out='';
  function walk(parent){for(const child of parent.childNodes){
   if(child.nodeType===3){out+=child.textContent;continue;}
   if(child.nodeType!==1)continue;
   const boundary=blocks.has(child.tagName);
   if(boundary&&out&&!out.endsWith('\n'))out+='\n';
   if(child.tagName==='BR')out+='\n';else walk(child);
   if(boundary&&!out.endsWith('\n'))out+='\n';
  }}
  walk(node);return out.replace(/\n$/,'');
 }
 function launchVirtual(file){
  const os=window.AvighnaWorkstation;
  if(file.kind==='presentation'&&file.format==='pptx'){os.launch('powerpoint');return window.AvighnaPowerPoint.open(file.id);}
  if(file.kind==='code'&&Object.hasOwn(codeTypes,file.format))return window.AvighnaCodeFiles?.open(file.id)??false;
  if(file.resource==='crs-pdf'&&file.format==='pdf'){os.launch('browser');os.openBrowserDocument('crs-pdf');return true;}
  if(file.resource==='srs-docx'&&file.format==='docx'){os.launch('writer');openSrs();return true;}
  if(file.resource==='workstation-png'&&file.format==='png'){os.launch('photos');return true;}
  if(!['docx','html','txt'].includes(file.format))return false;
  const note=file.format==='txt';if(note&&!noteOpen({...file,body:textFromVirtual(file)}))return false;os.launch(note?'notepad':'writer');if(!note)virtualOpen(file);return true;
 }
 function mailFileList(folder){return virtualFiles().filter(f=>f.folder===folder&&(['docx','html','txt','png','pdf','pptx'].includes(f.format)||f.kind==='code'&&Object.hasOwn(codeTypes,f.format))).map(f=>({id:f.id,name:fileLabel(f),type:fileType(f)})).sort((a,b)=>a.name.localeCompare(b.name));}
 function mailSnapshot(id){const file=virtualFiles().find(f=>f.id===id);if(!file||file.body.length>160000)return null;return {id:file.id,name:fileLabel(file),format:file.format,resource:file.resource||'',body:file.kind==='code'||file.format==='pptx'?file.body:file.format==='txt'?textFromVirtual(file):clean(file.body)};}
 function saveMailPresentation(messageId,file){
  if(typeof messageId!=='string'||!file||file.format!=='pptx'||typeof file.id!=='string'||typeof file.name!=='string'||typeof file.body!=='string'||file.body.length>50000)return null;
  try{const deck=JSON.parse(file.body);if(!Array.isArray(deck?.slides)||!deck.slides.length)return null;}catch{return null;}
  const source=messageId+'/'+file.id,files=presentationFiles().filter(f=>f.folder==='Downloads');
  const prior=files.find(f=>f.mailSource===source);if(prior)return {...prior,already:true};
  const base=knownName(file.name.replace(/\.pptx$/i,''))||'Meeting slides';let name=base;
  for(let n=2;files.some(f=>f.name.toLowerCase()===name.toLowerCase());n++)name=base.slice(0,71)+' ('+n+')';
  const saved={id:crypto.randomUUID(),kind:'presentation',format:'pptx',folder:'Downloads',name,body:file.body,mailSource:source};
  if(!writeVirtual(saved))return null;
  refreshExplorer();refreshDesktopFiles();return saved;
 }
 function saveBundledMail(id){
   const item=Object.hasOwn(bundledMail,id)?bundledMail[id]:null;if(!item)return null;
   const active=virtualFiles().filter(f=>f.folder==='Downloads');const before=active.find(f=>f.mailSource===id&&f.body===item.body&&f.resource===item.resource);if(before)return {name:fileLabel(before),id:before.id,already:true};
   let name=item.name;for(let n=2;active.some(f=>f.format===item.format&&f.name.toLowerCase()===name.toLowerCase());n++)name=item.name+' ('+n+')';
   const copy={...item,id:crypto.randomUUID(),folder:'Downloads',mailSource:id,name};
   if(!writeVirtual(copy))return null;explorerFolder='Downloads';refreshExplorer();return {name:fileLabel(copy),id:copy.id,already:false};
 }
 function viewBundledMail(id){
   if(!Object.hasOwn(bundledMail,id))return false;const f=bundledMail[id];
   if(f.format==='txt')return false;return launchVirtual(f);
 }
 function fileList(el,folder,choose,select){
  el.replaceChildren();const files=virtualFiles().filter(x=>x.folder===folder).sort((a,b)=>fileLabel(a).localeCompare(fileLabel(b)));
  if(!files.length){const note=document.createElement('p');note.textContent='This in-game folder is empty.';el.append(note);return;}
  for(const f of files){const b=document.createElement('button'),n=document.createElement('span'),t=document.createElement('small');b.type='button';n.textContent=fileLabel(f);t.textContent=fileType(f);b.append(n,t);b.onclick=()=>choose(f);
   if(select){const row=document.createElement('div');row.className='virtual-explorer-row';row.append(b,select(f));el.append(row);}else el.append(b);}
 }
 function folderNav(nav,current,choose){nav.replaceChildren();for(const folder of folders){const b=document.createElement('button');b.type='button';b.textContent=folder;b.setAttribute('aria-pressed',String(current===folder));b.onclick=()=>choose(folder);nav.append(b);}}
 function selectControl(file,mode){
  const input=document.createElement('input'),box=document.createElement('label');input.type='checkbox';input.setAttribute('aria-label','Select '+fileLabel(file));box.className='virtual-select';
  const key=mode==='desktop'?'devDesktopFiles':'devExplorerEntries';input.dataset.ref=file.id;input.checked=(mode==='desktop'?desktopSelected:explorerSelected)===file.id;box.append(input);
  input.onchange=()=>{const id=input.checked?file.id:'';if(mode==='desktop')desktopSelected=id;else explorerSelected=id;for(const x of q(key).querySelectorAll('input[data-ref]'))x.checked=x.dataset.ref===id;selectionState();};
  return box;
 }
 function selectionState(){q('devDesktopDelete').hidden=!desktopSelected;q('devExplorerDelete').hidden=!explorerSelected;}
 function refreshExplorer(){
  const crumb=q('devExplorerBreadcrumb');crumb.textContent='This game › '+explorerFolder;
  folderNav(q('devExplorerFolders'),explorerFolder,f=>{explorerFolder=f;explorerSelected='';refreshExplorer();});
  const files=virtualFiles();if(!files.some(f=>f.id===explorerSelected&&f.folder===explorerFolder))explorerSelected='';
  fileList(q('devExplorerEntries'),explorerFolder,launchVirtual,f=>selectControl(f,'explorer'));selectionState();
 }
 function refreshDesktopFiles(){
  const area=q('devDesktopFiles');area.replaceChildren();
  const files=virtualFiles().filter(x=>x.folder==='Desktop');area.hidden=files.length===0;if(!files.some(f=>f.id===desktopSelected))desktopSelected='';
  for(const file of files){const tile=document.createElement('div'),button=document.createElement('button'),art=document.createElement('span'),label=document.createElement('strong');
   tile.className='desktop-document-tile';button.type='button';button.className='desktop-icon desktop-document';button.draggable=true;button.setAttribute('aria-label','Open '+fileLabel(file));
   art.className='desktop-art desktop-document-art';art.setAttribute('aria-hidden','true');art.textContent=file.kind==='note'?'≡':file.format==='docx'?'W':file.format==='pptx'?'P':file.format.toUpperCase();label.textContent=fileLabel(file);button.append(art,label);button.onclick=()=>launchVirtual(file);
   button.ondragstart=e=>{if(!e.dataTransfer)return;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('application/x-avighna-virtual-file',file.id);};
   button.oncontextmenu=e=>{e.preventDefault();const check=tile.querySelector('input[data-ref]');check.checked=true;check.dispatchEvent(new Event('change'));check.focus();};
   tile.append(button,selectControl(file,'desktop'));area.append(tile);}
  selectionState();
 }
 function recycle(id,fromDesktop){
  const file=virtualFiles().find(f=>f.id===id&&(!fromDesktop||f.folder==='Desktop'));if(!file)return;
  if(file.format==='txt'&&!noteMayTrash(id))return;
  const status=q(fromDesktop?'devDesktopFileStatus':'devExplorerFileStatus');if(!writeVirtual({...file,recycled:true})){status.textContent='Could not move the file; browser storage is unavailable.';return;}
  if(file.format==='txt')noteTrashed(id);
  if(desktopSelected===id)desktopSelected='';if(explorerSelected===id)explorerSelected='';
  status.textContent='Moved '+fileLabel(file)+' to Recycle Bin.';refreshDesktopFiles();refreshExplorer();refreshRecycle();
 }
 function refreshRecycle(){
  const area=q('devRecycleEntries');area.replaceChildren();const files=allVirtualFiles().filter(f=>f.recycled);
  q('devRecycleEmpty').disabled=!files.length;
  if(!files.length){const empty=document.createElement('p');empty.textContent='Recycle Bin is empty.';area.append(empty);return;}
  for(const file of files){const row=document.createElement('article'),name=document.createElement('strong'),where=document.createElement('span'),button=document.createElement('button');
   name.textContent=fileLabel(file);where.textContent='Original folder: '+file.folder;button.type='button';button.textContent='Restore';button.setAttribute('aria-label','Restore '+fileLabel(file));
   button.onclick=()=>{
    const active=virtualFiles();let rename=file.name,seq=1;while(active.some(f=>f.folder===file.folder&&f.format===file.format&&f.name.toLowerCase()===rename.toLowerCase())){rename=file.name+' (restored'+(seq===1?'': ' '+seq)+')';seq++;}
    const status=q('devRecycleStatus');if(!writeVirtual({...file,name:rename,recycled:false})){status.textContent='Could not restore the file; browser storage is unavailable.';return;}
    status.textContent='Restored '+rename+'.'+file.format+' to '+file.folder+'.';refreshDesktopFiles();refreshExplorer();refreshRecycle();
   };
   row.append(name,where,button);area.append(row);}
 }
 function recycleControls(){
  q('devRecycleEmpty').onclick=()=>{
   const all=allVirtualFiles(), files=all.filter(f=>f.recycled);if(!files.length)return;
   if(!confirm('Permanently delete '+files.length+' file(s) from this simulator’s Recycle Bin?'))return;
   const status=q('devRecycleStatus');
   if(!set(virtualKey,JSON.stringify(all.filter(f=>!f.recycled)))){status.textContent='Could not empty Recycle Bin.';return;}
   for(const f of files)if(f.format==='txt')noteTrashed(f.id);
   refreshDesktopFiles();refreshExplorer();refreshRecycle();status.textContent='Recycle Bin emptied.';
  };
  q('devDesktopDelete').onclick=()=>recycle(desktopSelected,true);
  q('devExplorerDelete').onclick=()=>recycle(explorerSelected,false);
  document.addEventListener('keydown',e=>{if(e.key!=='Delete'||e.repeat||e.target.closest('textarea,[contenteditable],input:not([type=checkbox])'))return;
    const app=document.body.dataset.devApp;if(app==='desktop'&&desktopSelected){e.preventDefault();recycle(desktopSelected,true);}else if(app==='files'&&explorerSelected){e.preventDefault();recycle(explorerSelected,false);}
  });
 }
 function writer(){
  const edit=q('devWriterEdit'), title=q('devWriterName'), status=q('devWriterStatus');
  const commands={bold:['bold'],italic:['italic'],underline:['underline'],bullet:['insertUnorderedList'],ordered:['insertOrderedList'],left:['justifyLeft'],center:['justifyCenter'],right:['justifyRight'],undo:['undo'],redo:['redo']};
  const margin=q('devWriterMargin'),paper=q('devWriterPaper'),zoom=q('devWriterZoom');
  const archiveName='writer-library';
  let range=null,timer,id=get('writer-id'),virtualId=get('writer-virtual-id'),library=[];
  try{const parsed=JSON.parse(get(archiveName)||'[]');if(Array.isArray(parsed))library=parsed.filter(x=>x&&typeof x.id==='string'&&typeof x.title==='string'&&typeof x.body==='string').slice(0,12);}catch{}
  const control=(input,value,fallback)=>{input.value=Array.from(input.options).some(x=>x.value===value)?value:fallback;};
  title.value=get('writer-name');edit.innerHTML=clean(get('writer-draft'));
  control(margin,get('writer-margin'),'normal');control(paper,get('writer-paper'),'a4');control(zoom,get('writer-zoom'),'1');
  const pages=()=>Array.from(edit.children).filter(n=>n.classList.contains('writer-page'));
  let pageSize='',reflowing=false,composing=false,fragmentId=0;
  const undo=[],redo=[];
  function makePage(){
   const p=document.createElement('section');p.className='writer-page';edit.append(p);return p;
  }
  function eachBlock(root,fn){
   for(const n of [...root.childNodes]){
    if(n.nodeType===1&&n.classList.contains('writer-page'))eachBlock(n,fn);else fn(n);
   }
  }
  function collect(root,out,clone=false){
   eachBlock(root,node=>{
    const n=clone?node.cloneNode(true):node, prev=out.lastChild;
    if(n.nodeType===1&&n.dataset.flow&&prev?.dataset?.flow===n.dataset.flow){
     prev.append(...n.childNodes);if(!clone)n.remove();
    }else out.append(n);
   });
  }
  function body(){
   const out=document.createElement('div');collect(edit,out,true);
   for(const b of out.querySelectorAll('[data-word-caret]'))b.remove();
   return clean(out.innerHTML);
  }
  function units(node){
   // Word-start boundaries preferred; use character boundaries only for an unbroken token.
   const breaks=[],words=[];
   const walk=n=>{
    if(n.nodeType===3){
     const s=n.data;
     for(let i=1;i<=s.length;i++){
      if(i<s.length&&/^[\uDC00-\uDFFF]$/.test(s[i]))continue;
      const point=[n,i];breaks.push(point);if(/\s/.test(s[i-1]))words.push(point);
     }
    }else if(n.nodeType===1){
     if(n.matches('[data-word-caret]'))return;
     if(n.matches('br,hr')){const point=[n.parentNode,[...n.parentNode.childNodes].indexOf(n)+1];breaks.push(point);words.push(point);}
     else for(const c of n.childNodes)walk(c);
    }
   };
   walk(node);return [breaks.slice(0,-1),words.slice(0,-1)];
  }
  function splitBlock(block,page,fits){
   // Find the last rendered line that fits, keeping inline formatting in both halves.
   if(block.matches('hr'))return null;
   const list=block.matches('ul,ol'), points=list?[[...block.children].slice(1).map((_,i)=>[block,i+1]),[]]:units(block);
   const probe=block.cloneNode(false);
   const prefix=document.createRange();prefix.setStart(block,0);
   page.append(probe);
   function search(options){
    let lo=0,hi=options.length-1,best=null;
    while(lo<=hi){
     const mid=(lo+hi)>>1,point=options[mid];prefix.setEnd(...point);probe.replaceChildren(prefix.cloneContents());
     if(fits(page)){best=point;lo=mid+1;}else hi=mid-1;
    }
    return best;
   }
   const point=search(points[1])||search(points[0]);probe.remove();
   if(!point)return null;
   const suffix=document.createRange();suffix.setStart(...point);suffix.setEnd(block,block.childNodes.length);
   const next=block.cloneNode(false);next.append(suffix.extractContents());
   const flow=block.dataset.flow||String(++fragmentId);block.dataset.flow=next.dataset.flow=flow;
   if(block.matches('ol'))next.start=(block.start||1)+block.children.length;
   page.append(block);
   return next;
  }
  function reflow(force=false,anchor=false){
   if(reflowing||composing||!edit.clientWidth)return;
   const old=pages(),metric=getComputedStyle(edit),size=edit.clientWidth+':'+metric.getPropertyValue('--page-ratio')+':'+margin.value+':'+zoom.value;
   const fits=p=>{
    if(p.scrollHeight>p.clientHeight+1)return false;
    const tail=p.lastElementChild;if(!tail)return true;
    return tail.getBoundingClientRect().bottom<=p.getBoundingClientRect().bottom-parseFloat(getComputedStyle(p).paddingBottom)+1;
   };
   const overflow=old.some(p=>!fits(p));
   if(!force&&size===pageSize&&!overflow&&old.length&&edit.children.length===old.length)return;
   reflowing=true;pageSize=size;
   const sel=getSelection(),marks=[];
   if(sel.rangeCount&&edit.contains(sel.anchorNode)&&edit.contains(sel.focusNode)){
    const r=sel.getRangeAt(0).cloneRange();
    function mark(atEnd){const m=document.createElement('span'),pos=r.cloneRange();m.dataset.wordCaret='';pos.collapse(!atEnd);pos.insertNode(m);marks.push(m);}
    if(!r.collapsed)mark(true);mark(false);
   }
   const content=document.createElement('div');collect(edit,content);
   edit.replaceChildren();
   let p=makePage();
   function add(n){
    p.append(n);
    if(fits(p))return;
    n.remove();
    if(n.nodeType===1){
     const rest=splitBlock(n,p,fits);
     if(rest){p=makePage();p.dataset.continued='true';add(rest);return;}
    }
    if(p.hasChildNodes()){p=makePage();add(n);}
    else p.append(n);
   }
   let inline=null;
   for(const n of [...content.childNodes]){
    if(n.nodeType===1&&n.matches('p,div,h1,h2,h3,ul,ol,blockquote,hr')){inline=null;add(n);}
    else {if(!inline){inline=document.createElement('p');content.insertBefore(inline,n);}inline.append(n);
     // Flush contiguous inline input as a single paragraph.
     if(!inline.nextSibling||inline.nextSibling.nodeType===1&&inline.nextSibling.matches('p,div,h1,h2,h3,ul,ol,blockquote,hr')){add(inline);inline=null;}
    }
   }
   if(inline)add(inline);
   if(!p.hasChildNodes())p.innerHTML='<p><br></p>';
   if(marks.length&&marks.every(m=>m.isConnected)){
    const r=document.createRange();r.setStartBefore(marks.at(-1));
    if(marks.length===2)r.setEndBefore(marks[0]);else r.collapse(true);
    const hit=marks.at(-1).closest('.writer-page');
    marks.forEach(m=>m.remove());sel.removeAllRanges();sel.addRange(r);
    if(anchor&&hit&&old.indexOf(hit)<0){
     const rect=r.getBoundingClientRect();const bounds=q('devWriterCanvas').getBoundingClientRect();
     if(!rect.height||rect.bottom>innerHeight-95||rect.top<Math.max(0,bounds.top))r.startContainer.parentElement?.scrollIntoView({block:'nearest',inline:'nearest'});
    }
   }else marks.forEach(m=>m.remove());
   for(const [i,sheet] of pages().entries())sheet.setAttribute('aria-label','Page '+(i+1));
   reflowing=false;count();
  }
  function position(){
   const s=getSelection();if(!s.rangeCount||!edit.contains(s.anchorNode))return null;
   const r=document.createRange();r.selectNodeContents(edit);r.setEnd(s.anchorNode,s.anchorOffset);return r.toString().length;
  }
  function setPosition(offset){
   if(offset==null)return;
   const nodes=document.createTreeWalker(edit,NodeFilter.SHOW_TEXT);
   let n;while((n=nodes.nextNode())){if(offset<=n.length){getSelection().collapse(n,offset);return;}offset-=n.length;}
   getSelection().selectAllChildren(pages().at(-1)||edit);getSelection().collapseToEnd();
  }
  function snapshot(){return {body:body(),at:position()};}
  function checkpoint(){
   undo.push(snapshot());if(undo.length>50)undo.shift();redo.length=0;
  }
  function history(from,to){
   if(!from.length)return;
   to.push(snapshot());const state=from.pop();
   range=null;edit.innerHTML=state.body;reflow(true);edit.focus({preventScroll:true});setPosition(state.at);debounce();
  }
  edit.addEventListener('beforeinput',e=>{
   if(e.inputType==='historyUndo'||e.inputType==='historyRedo'){e.preventDefault();const back=e.inputType==='historyUndo';history(back?undo:redo,back?redo:undo);}
   else if(!composing)checkpoint();
  });
  edit.addEventListener('compositionstart',()=>{checkpoint();composing=true;});
  edit.addEventListener('compositionend',()=>{composing=false;reflow(true,true);debounce();});
  edit.addEventListener('keydown',e=>{
   if(!(e.ctrlKey||e.metaKey)||!['z','y'].includes(e.key.toLowerCase()))return;
   e.preventDefault();const back=e.key.toLowerCase()==='z'&&!e.shiftKey;history(back?undo:redo,back?redo:undo);
  });
  edit.addEventListener('input',e=>{reflow(e.inputType?.startsWith('delete'),true);});
  new ResizeObserver(()=>reflow()).observe(edit);
  function count(){const words=edit.innerText.trim().split(/\s+/).filter(Boolean).length;q('devWriterWords').textContent=words+(words===1?' word':' words');q('devWriterPages').textContent=pages().length+' '+(pages().length===1?'page':'pages');}
  function layout(){edit.dataset.margin=margin.value;edit.dataset.paper=paper.value;edit.style.setProperty('--document-zoom',zoom.value);reflow(true);count();}
  function persist(){
   clearTimeout(timer);const cleanBody=body();const records=title.value.trim()||edit.textContent.trim()||edit.querySelector('hr');
   if(records){id=id||crypto.randomUUID();library=[{id,virtualId,title:title.value,body:cleanBody,margin:margin.value,paper:paper.value},...library.filter(x=>x.id!==id)].slice(0,12);}
   const saved=[set('writer-name',title.value),set('writer-draft',cleanBody),set('writer-id',id),set('writer-virtual-id',virtualId),set('writer-margin',margin.value),set('writer-paper',paper.value),set('writer-zoom',zoom.value),set(archiveName,JSON.stringify(library))].every(Boolean);
   status.textContent=saved?'Saved on this device':'Could not save locally; export a copy';
  }
  function tab(name){const file=name==='file';q('devWriterFileRibbon').hidden=!file;q('devWriterCanvas').hidden=file;q('devWriterFooter').hidden=file;for(const b of document.querySelectorAll('[data-writer-ribbon]'))b.setAttribute('aria-pressed',String(b.dataset.writerRibbon===name));for(const p of document.querySelectorAll('[data-writer-pane]'))p.hidden=p.dataset.writerPane!==name;if(file)backstage('recent');else reflow();}
  function backstage(view){
    q('devWriterExportPanel').hidden=view!=='export';q('devWriterRecentPanel').hidden=view!=='recent';
    q('devWriterRecent').setAttribute('aria-pressed',String(view==='recent'));q('devWriterDownloadCopy').setAttribute('aria-pressed',String(view==='export'));
    const list=q('devWriterRecentList');list.replaceChildren();
    for(const file of virtualFiles().filter(f=>['docx','html','txt'].includes(f.format)&&!f.resource&&f.kind!=='code'&&f.kind!=='note').slice(0,12)){const b=document.createElement('button');b.type='button';b.textContent=fileLabel(file);b.onclick=()=>virtualOpen(file);list.append(b);}
    for(const record of library.filter(x=>!x.virtualId).slice(0,8)){const b=document.createElement('button');b.type='button';b.textContent=(record.title||'Untitled')+' · Draft';b.onclick=()=>{persist();id=record.id;virtualId='';title.value=record.title;edit.innerHTML=clean(record.body);control(margin,record.margin,'normal');control(paper,record.paper,'a4');range=null;undo.length=redo.length=0;layout();tab('home');persist();count();edit.focus();};list.append(b);}
    if(!list.children.length)list.textContent='No saved documents yet.';
  }
  const debounce=()=>{clearTimeout(timer);count();status.textContent='Editing…';timer=setTimeout(persist,250);};
  for(const target of [title,edit]){target.addEventListener('input',debounce);target.addEventListener('blur',persist);}
  for(const control of [paper,margin,zoom])control.onchange=()=>{layout();persist();};
  for(const b of document.querySelectorAll('[data-writer-ribbon]'))b.onclick=()=>{persist();tab(b.dataset.writerRibbon);};
  q('devWriterBack').onclick=()=>tab('home');q('devWriterRecent').onclick=()=>backstage('recent');q('devWriterDownloadCopy').onclick=()=>backstage('export');q('devWriterSaveAs').onclick=pickerOpen;q('devWriterFileSave').onclick=()=>{if(quickSave())tab('home');};
  layout();count();
  document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&edit.contains(s.anchorNode)&&edit.contains(s.focusNode))range=s.getRangeAt(0).cloneRange();});
  function doFormat(command,value){
   edit.focus({preventScroll:true});if(range&&edit.contains(range.startContainer)){const s=getSelection();s.removeAllRanges();s.addRange(range);}
   if(command==='undo'||command==='redo'){const back=command==='undo';history(back?undo:redo,back?redo:undo);return;}
   checkpoint();document.execCommand(command,false,value);reflow(true,true);debounce();
  }
  q('devWriterTools').querySelectorAll('[data-format]').forEach(b=>{b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=()=>doFormat(...commands[b.dataset.format]);});
  q('devWriterFont').onchange=e=>doFormat('fontName',e.target.value);
  q('devWriterSize').onchange=e=>doFormat('fontSize',e.target.value);
  q('devWriterBlock').onchange=e=>doFormat('formatBlock',e.target.value);
  edit.addEventListener('paste',e=>{e.preventDefault();checkpoint();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));reflow(true,true);debounce();});
  edit.addEventListener('drop',e=>e.preventDefault());
  q('devWriterSave').onclick=quickSave;
  const dialog=q('devWriterPicker'),closePrompt=q('devWriterClosePrompt'),pickerName=q('devPickerFilename'), pickerFormat=q('devPickerFormat'), pickerStatus=q('devPickerStatus');
  let pickerFolder='Documents',closeAfterSave=null;
  function pickerRender(){
    q('devPickerFolder').textContent=pickerFolder;pickerStatus.textContent='';
    folderNav(q('devPickerFolders'),pickerFolder,f=>{pickerFolder=f;pickerRender();});
    fileList(q('devPickerEntries'),pickerFolder,f=>{pickerName.value=f.name;pickerFormat.value=f.format;pickerName.focus();pickerName.select();});
  }
  function pickerOpen(){
    persist();const saved=virtualFiles().find(x=>x.id===virtualId&&x.kind!=='note');pickerFolder=saved?.folder||'Documents';pickerName.value=knownName(title.value)||'Untitled document';pickerFormat.value=saved?.format||'docx';pickerRender();dialog.showModal();pickerName.focus();pickerName.select();
  }
  function payload(){const content=body();return {body:content,plain:textFromVirtual({body:content}),paper:paper.value,margin:margin.value};}
  function quickSave(){
    const items=virtualFiles(),file=items.find(x=>x.id===virtualId&&x.kind!=='note'&&x.kind!=='code'&&!x.resource);
    if(!file){pickerOpen();return false;}
    const ok=writeVirtual({...file,...payload()});persist();
    status.textContent=ok?'Saved in '+file.folder+' as '+fileLabel(file):'Could not update the saved file; download a copy.';
    return ok;
  }
  q('devPickerClose').onclick=q('devPickerCancel').onclick=()=>{closeAfterSave=null;dialog.close();};
  dialog.addEventListener('cancel',e=>{closeAfterSave=null;e.stopPropagation();});
  q('devPickerForm').onsubmit=e=>{
    e.preventDefault();const name=knownName(pickerName.value),format=pickerFormat.value;
    if(!name||!['docx','html','txt'].includes(format)){pickerStatus.textContent='Enter a valid name and choose a format.';return;}
    const files=virtualFiles(),exists=files.find(x=>x.folder===pickerFolder&&x.format===format&&x.name.toLowerCase()===name.toLowerCase());
    if(exists&&(exists.kind==='code'||exists.kind==='note'||exists.resource)){pickerStatus.textContent='That filename belongs to a different in-game file. Choose another name.';return;}
    if(exists&&exists.id!==virtualId&&!confirm('Replace '+fileLabel(exists)+' in '+pickerFolder+'?')){pickerStatus.textContent='No file was replaced.';return;}
    const file={id:exists?.id||crypto.randomUUID(),name,format,folder:pickerFolder,...payload()};
    if(!writeVirtual(file)){pickerStatus.textContent='Storage is full or unavailable. Download a copy instead.';return;}
    virtualId=file.id;title.value=name;persist();explorerFolder=pickerFolder;refreshExplorer();dialog.close();tab('home');status.textContent='Saved in '+pickerFolder+' as '+fileLabel(file);
    if(closeAfterSave){const done=closeAfterSave;closeAfterSave=null;clearSession();done();}
  };
  virtualOpen=f=>{
    persist();q('devWriterImported').hidden=true;q('devWriterDraft').hidden=false;virtualId=f.id;id='file-'+f.id;title.value=f.name;edit.innerHTML=clean(f.body);control(margin,f.margin,'normal');control(paper,f.paper,'a4');range=null;undo.length=redo.length=0;layout();persist();tab('home');count();
  };
  q('devWriterDivider').onclick=()=>{if(range)range.collapse(false);doFormat('insertHorizontalRule');};
  q('devWriterNew').onclick=()=>{persist();id='';virtualId='';title.value='';edit.replaceChildren();range=null;undo.length=redo.length=0;persist();tab('home');reflow(true);count();edit.focus();};
  q('devWriterExport').onclick=()=>{persist();const content=body(), name=filename(title.value,'document');const head='<!doctype html><html lang="en"><meta charset="utf-8"><title>AVIGHNA Writer export</title><body>';saveAs(name+'.html',head+content+'</body></html>','text/html;charset=utf-8');};
  q('devWriterDocx').onclick=()=>{persist();const safe=document.createElement('div');safe.innerHTML=body();window.AvighnaDocx.download(safe,filename(title.value,'document'),{paper:paper.value==='letter'?'Letter':'A4',margins:margin.value});};
  q('devWriterText').onclick=()=>{persist();saveAs(filename(title.value,'document')+'.txt',textFromVirtual({body:body()}),'text/plain;charset=utf-8');};
  function clearSession(){
    clearTimeout(timer);library=library.filter(x=>x.id!==id&&!(virtualId&&x.virtualId===virtualId));id='';virtualId='';title.value='';edit.replaceChildren();range=null;undo.length=redo.length=0;
    control(margin,'normal','normal');control(paper,'a4','a4');tab('home');layout();persist();count();
  }
  function dirty(){
    const f=virtualFiles().find(x=>x.id===virtualId&&!x.resource&&x.kind!=='note'&&x.kind!=='code');
    if(!f)return !!(title.value.trim()||edit.textContent.trim()||edit.querySelector('hr'));
    return body()!==clean(f.body)||title.value!==f.name||paper.value!==(f.paper||'a4')||margin.value!==(f.margin||'normal');
  }
  requestWriterClose=done=>{
    if(!q('devWriterImported').hidden){q('devWriterImported').hidden=true;q('devWriterDraft').hidden=false;done();return;}
    if(!dirty()){clearSession();done();return;}
    closeAfterSave=null;
    q('devWriterCloseName').textContent=title.value.trim()||'Untitled document';
    q('devWriterCloseCancel').onclick=()=>closePrompt.close();
    q('devWriterCloseDiscard').onclick=()=>{closePrompt.close();clearSession();done();};
    q('devWriterCloseSave').onclick=()=>{
      closePrompt.close();if(quickSave()){clearSession();done();return;}
      if(dialog.open)closeAfterSave=done;
    };
    closePrompt.showModal();q('devWriterCloseCancel').focus();
  };
  document.addEventListener('keydown',e=>{
   if(e.key.toLowerCase()!=='s'||!(e.ctrlKey||e.metaKey)||q('devWriterPanel').hidden||q('devWriterDraft').hidden||document.querySelector('dialog[open]'))return;
   e.preventDefault();if(e.shiftKey)pickerOpen();else if(quickSave())tab('home');
  });
  window.addEventListener('pagehide',persist);
 }
 function notepad(){
  const edit=q('devNotepadText'),panel=q('devNotePanel'),status=q('devNoteStatus'),count=q('devNotepadCount'),caret=q('devNoteCaret');
  const dialog=q('devNotePicker'),name=q('devNotePickerName'),pickerStatus=q('devNotePickerStatus');
  let tabs=[],current,folder='Documents',theme=get('notepad-theme')==='light'?'light':'dark',wrap=get('notepad-wrap')!=='off';
  function create(text='',filename='',fileId=''){return {id:crypto.randomUUID(),text,name:filename,fileId};}
  try{const data=JSON.parse(get('notepad-tabs')||'[]');if(Array.isArray(data))tabs=data.filter(x=>x&&typeof x.id==='string'&&typeof x.text==='string'&&typeof x.name==='string'&&typeof x.fileId==='string');}catch{}
  const liveNotes=new Set(virtualFiles().filter(f=>f.format==='txt').map(f=>f.id));
  tabs=tabs.filter(t=>!t.fileId||liveNotes.has(t.fileId));
  if(!tabs.length){
   let original='';const migrate=!get('notepad-initialized');
   if(migrate){try{original=get('notepad-draft')||localStorage.getItem('avighna-desktop-notes')||'';}catch{}}
   tabs.push(create(original,migrate?get('notepad-name'):''));
  }
  set('notepad-initialized','1');current=tabs.find(t=>t.id===get('notepad-current'))||tabs[0];
  function notify(message){status.textContent=message;}
  function persist(){const ok=set('notepad-tabs',JSON.stringify(tabs))&&set('notepad-current',current.id);notify(ok?'Draft kept in this game':'Could not keep draft: browser storage full');return ok;}
  function metrics(){const v=edit.value,pre=v.slice(0,edit.selectionStart).split('\n'),words=v.trim().split(/\s+/).filter(Boolean).length;caret.textContent='Ln '+pre.length+', Col '+(Array.from(pre.at(-1)).length+1);count.textContent=Array.from(v).length+' characters · '+words+' '+(words===1?'word':'words');}
  const tabName=(item,i)=>item.name?(item.fileId?item.name+'.txt':item.name):(i===0?'Untitled':'Untitled '+(i+1));
  function hasChanges(item){
   const file=virtualFiles().find(f=>f.id===item.fileId&&f.format==='txt');
   return item.text!==(file?textFromVirtual(file):'');
  }
  function discardTabs(matches){
   const index=tabs.indexOf(current), closing=matches(current);
   tabs=tabs.filter(item=>!matches(item));
   if(!tabs.length)tabs.push(create());
   if(closing){current=tabs[Math.min(index,tabs.length-1)];edit.value=current.text;}
   drawTabs();metrics();persist();
  }
  function drawTabs(){
   const list=q('devNoteTabs');list.replaceChildren();tabs.forEach((item,i)=>{
    const row=document.createElement('span'),b=document.createElement('button'),x=document.createElement('button'),label=tabName(item,i);
    row.className='dev-note-tab';b.type=x.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(item===current));b.onclick=()=>switchTo(item);
    x.textContent='×';x.className='dev-note-tab-close';x.setAttribute('aria-label','Close '+label);
    x.onclick=()=>{if(hasChanges(item)&&!confirm('Close this tab and discard its unsaved changes?'))return;discardTabs(t=>t===item);edit.focus();};
    row.append(b,x);list.append(row);
   });
  }
  noteMayTrash=id=>!tabs.some(t=>t.fileId===id&&hasChanges(t))||confirm('Move this file to Recycle Bin and discard its unsaved tab changes?');
  noteTrashed=id=>{if(tabs.some(t=>t.fileId===id))discardTabs(t=>t.fileId===id);};

  function switchTo(item){if(item!==current)current.text=edit.value;current=item;edit.value=item.text;drawTabs();metrics();persist();}
  function chrome(){panel.dataset.theme=theme;edit.wrap=wrap?'soft':'off';q('devNoteWrap').setAttribute('aria-pressed',String(wrap));q('devNoteTheme').textContent=theme==='dark'?'Light theme':'Dark theme';}
  edit.value=current.text;drawTabs();metrics();chrome();
  if(persist()){try{localStorage.removeItem(key+'notepad-draft');localStorage.removeItem(key+'notepad-name');localStorage.removeItem('avighna-desktop-notes');}catch{}}
  edit.addEventListener('input',()=>{current.text=edit.value;persist();metrics();});
  for(const e of ['click','keyup','select','focus'])edit.addEventListener(e,metrics);
  q('devNoteNewTab').onclick=()=>{const tab=create();tabs.push(tab);switchTo(tab);edit.focus();};
  q('devNoteUndo').onclick=()=>{edit.focus();document.execCommand('undo');};
  q('devNoteSelectAll').onclick=()=>{edit.focus();edit.select();metrics();};
  q('devNoteTheme').onclick=()=>{theme=theme==='dark'?'light':'dark';set('notepad-theme',theme);chrome();};
  q('devNoteWrap').onclick=()=>{wrap=!wrap;set('notepad-wrap',wrap?'on':'off');chrome();};
  panel.querySelector('.note-menu-bar').addEventListener('click',e=>{if(e.target.closest('button'))e.target.closest('details').open=false;});
  function showFolder(){
   q('devNotePickerFolder').textContent=folder;pickerStatus.textContent='';
   folderNav(q('devNotePickerFolders'),folder,f=>{folder=f;showFolder();});
   fileList(q('devNotePickerEntries'),folder,f=>{if(f.format==='txt'){name.value=f.name;name.focus();name.select();}else pickerStatus.textContent='Notepad can save only plain text (.txt).';});
  }
  function picker(){const saved=virtualFiles().find(f=>f.id===current.fileId);folder=saved?.folder||'Documents';name.value=knownName(current.name)||'Untitled';showFolder();dialog.showModal();name.focus();name.select();}
  function saveRecord(filename,place,existing,files){
   const file={id:existing?.id||crypto.randomUUID(),kind:'note',name:filename,format:'txt',folder:place,body:edit.value};
   if(!writeVirtual(file))return false;
   current.fileId=file.id;current.name=filename;persist();drawTabs();notify('Saved in '+place+' as '+fileLabel(file));explorerFolder=place;refreshExplorer();return true;
  }
  function save(){const files=virtualFiles(),existing=files.find(f=>f.id===current.fileId&&f.format==='txt');if(!existing){picker();return;}if(!saveRecord(existing.name,existing.folder,existing,files))notify('Could not save: browser storage full');}
  q('devNoteSave').onclick=save;q('devNoteSaveAs').onclick=picker;
  q('devNotePickerClose').onclick=q('devNotePickerCancel').onclick=()=>dialog.close();
  q('devNotePickerForm').onsubmit=e=>{e.preventDefault();const filename=knownName(name.value);if(!filename){pickerStatus.textContent='Enter a file name.';return;}
    const files=virtualFiles(),existing=files.find(f=>f.format==='txt'&&f.folder===folder&&f.name.toLowerCase()===filename.toLowerCase());
    if(existing&&current.fileId!==existing.id&&!confirm('Replace '+fileLabel(existing)+' in '+folder+'?'))return;
    if(!saveRecord(filename,folder,existing,files)){pickerStatus.textContent='Could not save: browser storage full';return;}dialog.close();
  };
  document.addEventListener('keydown',e=>{if(!panel.hidden&&!dialog.open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();if(e.shiftKey)picker();else save();}});
  noteOpen=file=>{
    if(current.fileId===file.id)return true;
    const saved=virtualFiles().find(f=>f.id===current.fileId&&f.format==='txt');
    if(edit.value!==(saved?textFromVirtual(saved):'')&&!confirm('Keep your unsaved draft in its tab and open the other note?'))return false;
    let tab=tabs.find(t=>t.fileId===file.id);if(!tab){tab=create(file.body,file.name,file.id);tabs.push(tab);}switchTo(tab);return true;
  };
 }
 function docs(){
  const ids=new Set(['crs-pdf','srs-pdf','api-pdf']);
  for(const button of q('devDocsPanel').querySelectorAll('[data-project-pdf]'))button.onclick=()=>{
   const id=button.dataset.projectPdf;if(!ids.has(id))return;
   const os=window.AvighnaWorkstation;os.launch('browser');os.openBrowserDocument(id);
  };
 }
 function openSrs(){q('devWriterDraft').hidden=true;q('devWriterImported').hidden=false;q('devWriterSrsFrame').src='./docs/srs.html';}
 function presentationFiles(){return virtualFiles().filter(f=>f.kind==='presentation'&&f.format==='pptx');}
 function savePresentation(folder,name,body,id){
   if(!folders.includes(folder)||!name||name.length>85||knownName(name)!==name||typeof body!=='string'||body.length>50000)return null;
   const prior=presentationFiles().find(f=>f.id===id);
   if(presentationFiles().some(f=>f.folder===folder&&f.name.toLowerCase()===name.toLowerCase()&&f.id!==prior?.id))return null;
   const file={id:prior?.id||crypto.randomUUID(),folder,name,body,kind:'presentation',format:'pptx'};
   if(!writeVirtual(file))return null;
   refreshExplorer();refreshDesktopFiles();return file;
 }
 return {presentationFiles,savePresentation,openSrs,requestWriterClose:done=>requestWriterClose(done),codeList,codeRead,codeEntry,codeWrite,mailFileList,mailSnapshot,saveMailPresentation,saveBundledMail,viewBundledMail,refreshExplorer,refreshDesktopFiles,refreshRecycle,recycleFromDesktop:id=>recycle(id,true),mount(){writer();notepad();docs();recycleControls();refreshExplorer();refreshRecycle();q('devWriterBackToDraft').onclick=()=>{q('devWriterImported').hidden=true;q('devWriterDraft').hidden=false;q('devWriterEdit').focus();};}};
})();
