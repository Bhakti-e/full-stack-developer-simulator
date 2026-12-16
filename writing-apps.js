/* Writing tools run inside the simulator; all draft storage is on this device. */
window.AvighnaWritingApps=(()=>{
 const q=id=>document.getElementById(id), key='avighna-suite-';
 const get=k=>{try{return localStorage.getItem(key+k)||''}catch{return ''}};
 function set(k,v){try{localStorage.setItem(key+k,v);return true}catch{return false}}
 function filename(value,fallback){return String(value||fallback).trim().replace(/[^a-z0-9_. -]/gi,'_').slice(0,90).replace(/\.(txt|html)$/i,'')||fallback;}
 function saveAs(name,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function clean(raw){
  const parsed=new DOMParser().parseFromString(raw,'text/html'), result=document.createElement('div'), tags=new Set(['P','DIV','BR','H1','H2','H3','B','STRONG','I','EM','U','UL','OL','LI','BLOCKQUOTE','HR']);
  function copy(node,parent){if(node.nodeType===3){parent.append(document.createTextNode(node.textContent));return;}if(node.nodeType!==1||['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(node.tagName))return;
    const el=tags.has(node.tagName)?document.createElement(node.tagName.toLowerCase()):parent;
    if(el!==parent){if(['left','center','right'].includes(node.style.textAlign))el.style.textAlign=node.style.textAlign;parent.append(el);}
    for(const child of node.childNodes)copy(child,el);
  }
  for(const child of parsed.body.childNodes)copy(child,result);
  return result.innerHTML;
 }
 const folders=['Desktop','Documents','Downloads'];
 const types={docx:'Word document',html:'HTML document',txt:'Plain text'};
 const virtualKey='writer-virtual-files';
 function virtualFiles(){try{const data=JSON.parse(get(virtualKey)||'[]');return Array.isArray(data)?data.filter(f=>f&&typeof f.id==='string'&&typeof f.name==='string'&&typeof f.body==='string'&&folders.includes(f.folder)&&Object.hasOwn(types,f.format)):[];}catch{return [];}}
 function knownName(v){return v.trim().replace(/\.(docx|html|txt)$/i,'').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim().slice(0,85);}
 const fileLabel=f=>f.name+'.'+f.format;
 let virtualOpen=()=>{}, explorerFolder='Documents';
 function fileList(el,folder,choose){
  el.replaceChildren();const files=virtualFiles().filter(x=>x.folder===folder).sort((a,b)=>fileLabel(a).localeCompare(fileLabel(b)));
  if(!files.length){const note=document.createElement('p');note.textContent='This in-game folder is empty.';el.append(note);return;}
  for(const f of files){const b=document.createElement('button'),n=document.createElement('span'),t=document.createElement('small');b.type='button';n.textContent=fileLabel(f);t.textContent=types[f.format];b.append(n,t);b.onclick=()=>choose(f);el.append(b);}
 }
 function folderNav(nav,current,choose){nav.replaceChildren();for(const folder of folders){const b=document.createElement('button');b.type='button';b.textContent=folder;b.setAttribute('aria-pressed',String(current===folder));b.onclick=()=>choose(folder);nav.append(b);}}
 function refreshExplorer(){
  const crumb=q('devExplorerBreadcrumb');crumb.textContent='This game › '+explorerFolder;
  folderNav(q('devExplorerFolders'),explorerFolder,f=>{explorerFolder=f;refreshExplorer();});fileList(q('devExplorerEntries'),explorerFolder,f=>{window.AvighnaWorkstation.launch('writer');virtualOpen(f);});
 }
 function refreshDesktopFiles(){
  const area=q('devDesktopFiles');area.replaceChildren();
  const files=virtualFiles().filter(x=>x.folder==='Desktop');area.hidden=files.length===0;
  for(const file of files){const button=document.createElement('button'),art=document.createElement('span'),label=document.createElement('strong');button.type='button';button.className='desktop-icon desktop-document';button.setAttribute('aria-label','Open '+fileLabel(file));art.className='desktop-art desktop-document-art';art.setAttribute('aria-hidden','true');art.textContent=file.format==='docx'?'W':file.format.toUpperCase();label.textContent=fileLabel(file);button.append(art,label);button.onclick=()=>{window.AvighnaWorkstation.launch('writer');virtualOpen(file);};area.append(button);}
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
  function count(){const words=edit.innerText.trim().split(/\s+/).filter(Boolean).length;q('devWriterWords').textContent=words+(words===1?' word':' words');}
  function layout(){edit.dataset.margin=margin.value;edit.dataset.paper=paper.value;edit.style.setProperty('--document-zoom',zoom.value);}
  function persist(){
   clearTimeout(timer);const cleanBody=clean(edit.innerHTML);const records=title.value.trim()||edit.textContent.trim()||edit.querySelector('hr');
   if(records){id=id||crypto.randomUUID();library=[{id,virtualId,title:title.value,body:cleanBody,margin:margin.value,paper:paper.value},...library.filter(x=>x.id!==id)].slice(0,12);}
   const saved=[set('writer-name',title.value),set('writer-draft',cleanBody),set('writer-id',id),set('writer-virtual-id',virtualId),set('writer-margin',margin.value),set('writer-paper',paper.value),set('writer-zoom',zoom.value),set(archiveName,JSON.stringify(library))].every(Boolean);
   status.textContent=saved?'Saved on this device':'Could not save locally; export a copy';
  }
  function tab(name){const file=name==='file';q('devWriterFileRibbon').hidden=!file;q('devWriterCanvas').hidden=file;q('devWriterFooter').hidden=file;for(const b of document.querySelectorAll('[data-writer-ribbon]'))b.setAttribute('aria-pressed',String(b.dataset.writerRibbon===name));for(const p of document.querySelectorAll('[data-writer-pane]'))p.hidden=p.dataset.writerPane!==name;if(file)backstage('recent');}
  function backstage(view){
    q('devWriterExportPanel').hidden=view!=='export';q('devWriterRecentPanel').hidden=view!=='recent';
    q('devWriterRecent').setAttribute('aria-pressed',String(view==='recent'));q('devWriterDownloadCopy').setAttribute('aria-pressed',String(view==='export'));
    const list=q('devWriterRecentList');list.replaceChildren();if(!library.length){list.textContent='No saved documents yet.';return;}
    for(const record of library){const b=document.createElement('button');b.type='button';b.textContent=record.title||'Untitled document';b.onclick=()=>{persist();id=record.id;virtualId=record.virtualId||'';title.value=record.title;edit.innerHTML=clean(record.body);control(margin,record.margin,'normal');control(paper,record.paper,'a4');range=null;layout();persist();tab('home');count();edit.focus();};list.append(b);}
  }
  const debounce=()=>{clearTimeout(timer);count();status.textContent='Editing…';timer=setTimeout(persist,250);};
  for(const target of [title,edit]){target.addEventListener('input',debounce);target.addEventListener('blur',persist);}
  for(const control of [paper,margin,zoom])control.onchange=()=>{layout();persist();};
  for(const b of document.querySelectorAll('[data-writer-ribbon]'))b.onclick=()=>{persist();tab(b.dataset.writerRibbon);};
  q('devWriterBack').onclick=()=>tab('home');q('devWriterRecent').onclick=()=>backstage('recent');q('devWriterDownloadCopy').onclick=()=>backstage('export');q('devWriterSaveAs').onclick=pickerOpen;q('devWriterFileSave').onclick=()=>{quickSave();tab('home');};
  layout();count();
  document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&edit.contains(s.anchorNode)&&edit.contains(s.focusNode))range=s.getRangeAt(0).cloneRange();});
  function doFormat(command,value){
   edit.focus();if(range&&edit.contains(range.startContainer)){const s=getSelection();s.removeAllRanges();s.addRange(range);}
   document.execCommand(command,false,value);debounce();
  }
  q('devWriterTools').querySelectorAll('[data-format]').forEach(b=>{b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=()=>doFormat(...commands[b.dataset.format]);});
  q('devWriterBlock').onchange=e=>doFormat('formatBlock',e.target.value);
  edit.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));debounce();});
  edit.addEventListener('drop',e=>e.preventDefault());
  q('devWriterSave').onclick=quickSave;
  const dialog=q('devWriterPicker'), pickerName=q('devPickerFilename'), pickerFormat=q('devPickerFormat'), pickerStatus=q('devPickerStatus');
  let pickerFolder='Documents';
  function pickerRender(){
    q('devPickerFolder').textContent=pickerFolder;pickerStatus.textContent='';
    folderNav(q('devPickerFolders'),pickerFolder,f=>{pickerFolder=f;pickerRender();});
    fileList(q('devPickerEntries'),pickerFolder,f=>{pickerName.value=f.name;pickerFormat.value=f.format;pickerName.focus();pickerName.select();});
  }
  function pickerOpen(){
    persist();const saved=virtualFiles().find(x=>x.id===virtualId);pickerFolder=saved?.folder||'Documents';pickerName.value=knownName(title.value)||'Untitled document';pickerFormat.value=saved?.format||'docx';pickerRender();dialog.showModal();pickerName.focus();pickerName.select();
  }
  function payload(){return {body:clean(edit.innerHTML),plain:edit.textContent||'',paper:paper.value,margin:margin.value};}
  function writeVirtual(file,items){return set(virtualKey,JSON.stringify([file,...items.filter(x=>x.id!==file.id)]));}
  function quickSave(){
    const items=virtualFiles(),file=items.find(x=>x.id===virtualId);
    const ok=!file||writeVirtual({...file,...payload()},items);persist();
    if(!ok)status.textContent='Could not update the saved file; download a copy.';
    return ok;
  }
  q('devPickerClose').onclick=q('devPickerCancel').onclick=()=>dialog.close();
  q('devPickerForm').onsubmit=e=>{
    e.preventDefault();const name=knownName(pickerName.value),format=pickerFormat.value;
    if(!name||!Object.hasOwn(types,format)){pickerStatus.textContent='Enter a valid name and choose a format.';return;}
    const files=virtualFiles(),exists=files.find(x=>x.folder===pickerFolder&&x.format===format&&x.name.toLowerCase()===name.toLowerCase());
    if(exists&&exists.id!==virtualId&&!confirm('Replace '+fileLabel(exists)+' in '+pickerFolder+'?')){pickerStatus.textContent='No file was replaced.';return;}
    const file={id:exists?.id||crypto.randomUUID(),name,format,folder:pickerFolder,...payload()};
    if(!writeVirtual(file,files)){pickerStatus.textContent='Storage is full or unavailable. Download a copy instead.';return;}
    virtualId=file.id;title.value=name;persist();explorerFolder=pickerFolder;refreshExplorer();dialog.close();tab('home');status.textContent='Saved in '+pickerFolder+' as '+fileLabel(file);
  };
  virtualOpen=f=>{
    persist();q('devWriterImported').hidden=true;q('devWriterDraft').hidden=false;virtualId=f.id;id='file-'+f.id;title.value=f.name;edit.innerHTML=clean(f.body);control(margin,f.margin,'normal');control(paper,f.paper,'a4');range=null;layout();persist();tab('home');count();
  };
  q('devWriterDivider').onclick=()=>{if(range)range.collapse(false);doFormat('insertHorizontalRule');};
  q('devWriterNew').onclick=()=>{persist();id='';virtualId='';title.value='';edit.replaceChildren();range=null;persist();tab('home');count();edit.focus();};
  q('devWriterExport').onclick=()=>{persist();const content=clean(edit.innerHTML), name=filename(title.value,'document');const head='<!doctype html><html lang="en"><meta charset="utf-8"><title>AVIGHNA Writer export</title><body>';saveAs(name+'.html',head+content+'</body></html>','text/html;charset=utf-8');};
  q('devWriterDocx').onclick=()=>{persist();const safe=document.createElement('div');safe.innerHTML=clean(edit.innerHTML);window.AvighnaDocx.download(safe,filename(title.value,'document'),{paper:paper.value==='letter'?'Letter':'A4',margins:margin.value});};
  q('devWriterText').onclick=()=>{persist();saveAs(filename(title.value,'document')+'.txt',edit.innerText,'text/plain;charset=utf-8');};
 }
 function notepad(){
  const edit=q('devNotepadText'),name=q('devNotepadName'),status=q('devNotepadStatus');
  let older='';try{older=localStorage.getItem('avighna-desktop-notes')||'';}catch{}
  if(!get('notepad-initialized')&&older){set('notepad-draft',older);}
  set('notepad-initialized','1');edit.value=get('notepad-draft');name.value=get('notepad-name');
  function persist(){const saved=set('notepad-draft',edit.value)&&set('notepad-name',name.value);status.textContent=saved?'Saved on this device':'Export a copy to keep this note';}
  edit.oninput=()=>{persist();q('devNotepadCount').textContent=edit.value.length+' characters';};name.oninput=persist;
  q('devNotepadCount').textContent=edit.value.length+' characters';
  q('devNotepadSave').onclick=()=>{persist();saveAs(filename(name.value,'notes')+'.txt',edit.value,'text/plain;charset=utf-8');};
 }
 function docs(){
   const records={crs:['Client requirements','./docs/crs.html'],srs:['Software requirements','./docs/srs.html'],api:['API contract','./docs/api-contract.md']};let serial=0;
   for(const b of q('devDocsPanel').querySelectorAll('button[data-doc]'))b.onclick=async()=>{
     const seq=++serial,[name,url]=records[b.dataset.doc], frame=q('devDocsFrame'), body=q('devDocText');
     for(const button of q('devDocsPanel').querySelectorAll('[data-doc]'))button.setAttribute('aria-pressed',String(button===b));
     q('devDocTitle').textContent=name;q('devDocLink').href=url;q('devDocLink').hidden=false;
     body.hidden=b.dataset.doc!=='api';frame.hidden=!body.hidden;
     if(body.hidden){frame.title=name;frame.src=url;}
     else{frame.removeAttribute('src');body.textContent='Loading bundled API contract…';try{const r=await fetch(url);if(!r.ok)throw Error();const data=await r.text();if(seq===serial)body.textContent=data;}catch{if(seq===serial)body.textContent='Could not load the bundled API contract.';}}
   };
 }
 function openSrs(){q('devWriterDraft').hidden=true;q('devWriterImported').hidden=false;q('devWriterSrsFrame').src='./docs/srs.html';}
 return {openSrs,refreshExplorer,refreshDesktopFiles,mount(){writer();notepad();docs();refreshExplorer();q('devWriterBackToDraft').onclick=()=>{q('devWriterImported').hidden=true;q('devWriterDraft').hidden=false;q('devWriterEdit').focus();};}};
})();
