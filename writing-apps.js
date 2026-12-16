/* Writing tools run inside the simulator; all draft storage is on this device. */
window.AvighnaWritingApps=(()=>{
 const q=id=>document.getElementById(id), key='avighna-suite-';
 const get=k=>{try{return localStorage.getItem(key+k)||''}catch{return ''}};
 function set(k,v){try{localStorage.setItem(key+k,v);return true}catch{return false}}
 function filename(value,fallback){return String(value||fallback).trim().replace(/[^a-z0-9_. -]/gi,'_').slice(0,90).replace(/\.(txt|html)$/i,'')||fallback;}
 function saveAs(name,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function clean(raw){
  const parsed=new DOMParser().parseFromString(raw,'text/html'), result=document.createElement('div'), tags=new Set(['P','DIV','BR','H1','H2','H3','B','STRONG','I','EM','U','UL','OL','LI','BLOCKQUOTE']);
  function copy(node,parent){if(node.nodeType===3){parent.append(document.createTextNode(node.textContent));return;}if(node.nodeType!==1||['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(node.tagName))return;
    const el=tags.has(node.tagName)?document.createElement(node.tagName.toLowerCase()):parent;
    if(el!==parent){if(['left','center','right'].includes(node.style.textAlign))el.style.textAlign=node.style.textAlign;parent.append(el);}
    for(const child of node.childNodes)copy(child,el);
  }
  for(const child of parsed.body.childNodes)copy(child,result);
  return result.innerHTML;
 }
 function writer(){
  const edit=q('devWriterEdit'), title=q('devWriterName'), status=q('devWriterStatus');
  const commands={bold:['bold'],italic:['italic'],underline:['underline'],bullet:['insertUnorderedList'],ordered:['insertOrderedList'],left:['justifyLeft'],center:['justifyCenter'],right:['justifyRight'],undo:['undo'],redo:['redo']};
  let range=null, timer;
  title.value=get('writer-name');
  edit.innerHTML=clean(get('writer-draft'));
  const state=(message)=>{status.textContent=message;};
  function persist(){const saved=set('writer-name',title.value)&&set('writer-draft',clean(edit.innerHTML));state(saved?'Saved on this device':'Could not save locally; export a copy');}
  const debounce=()=>{clearTimeout(timer);state('Editing…');timer=setTimeout(persist,250);};
  for(const target of [title,edit]){target.addEventListener('input',debounce);target.addEventListener('blur',persist);}
  document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&edit.contains(s.anchorNode)&&edit.contains(s.focusNode))range=s.getRangeAt(0).cloneRange();});
  function doFormat(command,value){
   edit.focus();if(range&&edit.contains(range.startContainer)){const s=getSelection();s.removeAllRanges();s.addRange(range);}
   document.execCommand(command,false,value);debounce();
  }
  q('devWriterTools').querySelectorAll('[data-format]').forEach(b=>{b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=()=>doFormat(...commands[b.dataset.format]);});
  q('devWriterBlock').onchange=e=>doFormat('formatBlock',e.target.value);
  edit.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));debounce();});
  edit.addEventListener('drop',e=>e.preventDefault());
  q('devWriterSave').onclick=persist;
  q('devWriterNew').onclick=()=>{if(edit.textContent.trim()&&!confirm('Start a blank document? Export the current draft first if you need to keep it.'))return;title.value='';edit.replaceChildren();range=null;persist();edit.focus();};
  q('devWriterExport').onclick=()=>{persist();const content=clean(edit.innerHTML), name=filename(title.value,'document');const head='<!doctype html><html lang="en"><meta charset="utf-8"><title>AVIGHNA Writer export</title><body>';saveAs(name+'.html',head+content+'</body></html>','text/html;charset=utf-8');};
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
 return {openSrs,mount(){writer();notepad();docs();q('devWriterBackToDraft').onclick=()=>{q('devWriterImported').hidden=true;q('devWriterDraft').hidden=false;q('devWriterEdit').focus();};}};
})();
