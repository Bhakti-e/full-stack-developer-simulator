/* Local editable source files: content is text, never evaluated by the file picker. */
window.AvighnaCodeFiles=(()=>{
'use strict';
const formats={
 js:['JavaScript','javascript'],mjs:['JavaScript','javascript'],cjs:['JavaScript','javascript'],jsx:['JSX','javascript'],tsx:['TSX','typescript'],java:['Java','java'],cc:['C++','c'],hpp:['C++ header','c'],html:['HTML','html'],css:['CSS','css'],py:['Python','python'],c:['C','c'],h:['C header','c'],cpp:['C++','cpp'],sql:['SQL','sql'],json:['JSON','json'],ts:['TypeScript','typescript'],md:['Markdown','markdown'],xml:['XML','xml'],yaml:['YAML','yaml'],yml:['YAML','yaml'],sh:['Shell source','shell']
};
const folders=['Desktop','Documents','Downloads'],draftKey='avighna-code-working-drafts-v1',MAX=100000;
let bridge=null,textArea=null,picker=null,virtualId='',activeId='',working={},tabDrafts={},folder='Documents',mode='open',picked='';
const clean=v=>String(v??'').slice(0,MAX);
const $=id=>document.getElementById(id);
const storage=()=>window.AvighnaWritingApps;
const extension=name=>String(name??'').match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase()||'';
const isExt=ext=>Object.hasOwn(formats,ext);
const isVirtual=id=>typeof id==='string'&&/^(file|draft):[a-z0-9-]+$/i.test(id);
function filename(file){return file.name+'.'+file.format;}
function info(file){const ext=file.format;return {id:'file:'+file.id,filename:filename(file),folder:file.folder,extension:ext,mode:formats[ext]?.[1]||'text',readOnly:false,virtual:true};}
function lookup(id){
 if(!isVirtual(id))return null;
 if(id.startsWith('draft:')){const d=tabDrafts[id];if(!d)return null;return {...d,id,body:working[id]??d.body};}
 const idRaw=id.slice(5),f=storage()?.codeRead(idRaw);return f?{...info(f),id,body:working[id]??f.body,storedBody:f.body}:null;
}
const nativeInfo=id=>{const f=bridge?.native(id);if(!f)return null;const ext=extension(f.filename);return {...f,id,folder:'Meridian project',extension:ext,mode:formats[ext]?.[1]||'text',virtual:false};};
function list(){return [...(bridge?.builtins()||[]).map(nativeInfo).filter(Boolean),...(storage()?.codeList()||[]).map(info),...Object.keys(tabDrafts).map(id=>{const f=lookup(id);return f?{id,filename:f.filename,extension:f.extension,mode:f.mode,readOnly:false,virtual:true,folder:'Drafts'}:null;}).filter(Boolean)];}
function read(id){const source=normalize(id);const item=lookup(source)||nativeInfo(source);return item?{...item,body:item.textarea?.value??item.body??''}:null;}
function normalize(id){
 if(typeof id!=='string')return '';
 if(isVirtual(id)||nativeInfo(id))return id;
 if(storage()?.codeRead(id))return 'file:'+id;
 return list().find(f=>f.filename===id)?.id||'';
}
function getActive(){
 const result=lookup(activeId)||nativeInfo(activeId);if(!result)return null;
 return {...result,readOnly:!!result.readOnly,virtual:isVirtual(activeId),textarea:isVirtual(activeId)?textArea:result.textarea};
}
function persist(){
 try{const captured={working:{},tabDrafts:{}};for(const id of Object.keys(working).slice(-16))captured.working[id]=clean(working[id]);
 for(const id of Object.keys(tabDrafts).slice(-12))captured.tabDrafts[id]=tabDrafts[id];localStorage.setItem(draftKey,JSON.stringify(captured));}catch{}
}
function announce(){document.dispatchEvent(new CustomEvent('avighna:code-file-change',{detail:getActive()}));}
function status(message){const log=$('buildLog');if(log)log.textContent=message;const notice=$('vscEditorNotice');if(notice)notice.textContent=message;}
function active(id){
 activeId=id;const item=lookup(id);
 textArea.hidden=!item;
 if(item){virtualId=id;textArea.value=clean(item.body);textArea.setAttribute('aria-label',item.filename+' source');textArea.dataset.mode=item.mode;}
 else virtualId='';
 announce();
}
function open(id){const normalized=normalize(id);if(!normalized||(!lookup(normalized)&&!nativeInfo(normalized)))return false;return bridge.open(normalized)!==false;}
function valid(id){return !!(lookup(id)||nativeInfo(id));}
function label(id){return lookup(id)?.filename||nativeInfo(id)?.filename||'';}
function newFile(extension='js',body=''){
 const ext=Object.hasOwn(formats,extension)?extension:'js';body=clean(body);
 const id='draft:'+crypto.randomUUID();tabDrafts[id]={id,filename:'Untitled.'+ext,extension:ext,mode:formats[ext][1],virtual:true,readOnly:false,body};working[id]=body;persist();open(id);return id;
}
function safeName(value){return String(value||'').trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,88);}
function syncFolder(view){
 const nav=$('codeFileFolders'),body=$('codeFileEntries'),action=$('codeFileApply');
 nav.replaceChildren();body.replaceChildren();
 $('codeFileBreadcrumb').textContent='This game › '+folder;
 for(const name of (mode==='open'?['Meridian project',...folders,'Drafts']:folders)){const b=document.createElement('button');b.type='button';b.textContent=name;b.setAttribute('aria-pressed',String(name===folder));b.onclick=()=>{folder=name;picked='';syncFolder();};nav.append(b);}
 const files=list().filter(f=>folder==='Meridian project'?!f.virtual:f.virtual&&f.folder===folder);
 if(!files.length){const p=document.createElement('p');p.textContent='No source files in this virtual folder.';body.append(p);}
 for(const f of files){
  const b=document.createElement('button'),n=document.createElement('span'),type=document.createElement('small');b.type='button';n.textContent=f.filename;type.textContent=(formats[f.extension]?.[0]||'Source')+(f.readOnly?' · Read only':'');b.setAttribute('aria-pressed',String(f.id===picked));b.append(n,type);
  b.onclick=()=>{picked=f.id;for(const row of body.querySelectorAll('button'))row.setAttribute('aria-pressed',String(row===b));
   if(mode==='open')action.disabled=false;else{$('codeFileName').value=f.filename;$('codeFileFormat').value=f.extension;}
  };
  b.ondblclick=()=>{if(mode==='open'){picked=f.id;choice();}};body.append(b);
 }
 action.disabled=mode==='open'&&!picked;
}
function show(next){
 if(!picker)return false;mode=next;picked='';const f=getActive();if(mode==='save'&&!f)return false;
 folder=mode==='open'?'Meridian project':f.folder||'Documents';
 $('codeFileTitle').textContent=mode==='open'?'Open source file':'Save source file as';
 $('codeFileFields').hidden=mode==='open';$('codeFileApply').textContent=mode==='open'?'Open':'Save';
 $('codeFileStatus').textContent='In-game files only. This is not your device’s file picker.';
 if(mode==='save'){$('codeFileName').value=f.filename||'Untitled.js';$('codeFileFormat').value=isExt(f.extension)?f.extension:'js';}
 syncFolder();if(!picker.open)picker.showModal();if(mode==='save'){$('codeFileName').focus();$('codeFileName').select();}
 return true;
}
function close(id){return bridge?.close(normalize(id)||id)??false;}
function pickOpen(){return show('open');}
function saveAs(){return show('save');}
function save(){
 const f=getActive();if(!f)return false;
 if(!f.virtual){if(f.readOnly)return saveAs();bridge.saveNative();status('Saved to the current in-game workspace. Use Save As for a named copy.');announce();return true;}
 if(!f.id.startsWith('file:'))return saveAs();
 const prior=storage().codeRead(f.id.slice(5));if(!prior)return saveAs();
 const result=storage().codeWrite({id:prior.id,name:prior.name,format:prior.format,folder:prior.folder,body:clean(textArea.value)});
 if(!result){status('Could not save this source file. Browser storage may be full.');return false;}
 delete working[f.id];persist();status('Saved '+f.filename+' in '+f.folder+'.');announce();return true;
}
function choice(){
 if(mode==='open'){if(picked&&open(picked))picker.close();return;}
 const f=getActive(),name=safeName($('codeFileName').value),format=$('codeFileFormat').value;
 if(!f||!name||!isExt(format)){$('codeFileStatus').textContent='Enter a source filename and format.';return;}
 const suffix=extension(name),base=isExt(suffix)?name.slice(0,-suffix.length-1):name;
 if(!base||base==='.'||base==='..'){$('codeFileStatus').textContent='Enter a source filename.';return;}
 const collision=storage().codeEntry(folder,base,format);
 if(collision&&collision.kind!=='code'){$('codeFileStatus').textContent='That name belongs to a different in-game file. Choose another filename.';return;}
 const original=f.id.startsWith('file:')?storage().codeRead(f.id.slice(5)):null;
 if(collision&&collision.id!==original?.id&&!confirm('Replace '+base+'.'+format+' in '+folder+'?'))return;
 const target=storage().codeWrite({id:collision?.id,name:base,format,folder,body:clean(f.textarea.value)});
 if(!target){$('codeFileStatus').textContent='Unable to save. Browser storage may be full.';return;}
 const id='file:'+target.id;delete working[id];
 if(f.id.startsWith('draft:')){delete working[f.id];delete tabDrafts[f.id];bridge.replaceTab(f.id,id);}else if(f.id===id)delete working[f.id];
 persist();picker.close();open(id);status('Saved '+filename(target)+' in '+folder+'.');
}
function mount(source,handlers){
 if(textArea)return;bridge=handlers;
 try{const saved=JSON.parse(localStorage.getItem(draftKey)||'{}');if(saved&&typeof saved.working==='object'&&saved.working)working=saved.working;if(saved&&typeof saved.tabDrafts==='object'&&saved.tabDrafts)tabDrafts=saved.tabDrafts;}catch{}
 textArea=document.createElement('textarea');textArea.id='virtualCode';textArea.className='code';textArea.spellcheck=false;textArea.autocapitalize='off';textArea.autocomplete='off';textArea.maxLength=MAX;textArea.hidden=true;source.append(textArea);
 textArea.addEventListener('input',()=>{if(virtualId){working[virtualId]=clean(textArea.value);persist();}});
 picker=document.createElement('dialog');picker.id='codeFilePicker';picker.className='code-file-picker';picker.setAttribute('aria-labelledby','codeFileTitle');
 picker.innerHTML='<form id="codeFileForm"><header><strong id="codeFileTitle">Open source file</strong><button type="button" id="codeFileCancel" aria-label="Close source file picker">×</button></header><div class="picker-path" id="codeFileBreadcrumb"></div><div class="picker-window"><nav id="codeFileFolders" aria-label="Virtual source folders"></nav><section><div class="picker-list-head"><span>Name</span><span>Type</span></div><div id="codeFileEntries"></div></section></div><div class="picker-fields" id="codeFileFields" hidden><label for="codeFileName">File name</label><input id="codeFileName" type="text" maxlength="88" autocomplete="off"><label for="codeFileFormat">File type</label><select id="codeFileFormat"></select></div><footer><span id="codeFileStatus" role="status"></span><button type="submit" id="codeFileApply">Open</button></footer></form>';
 document.body.append(picker);for(const [ext,[name]] of Object.entries(formats)){const option=document.createElement('option');option.value=ext;option.textContent=name+' (.'+ext+')';$('codeFileFormat').append(option);}
 $('codeFileCancel').onclick=()=>picker.close();$('codeFileName').oninput=e=>{const ext=extension(e.target.value);if(isExt(ext))$('codeFileFormat').value=ext;};
 $('codeFileForm').onsubmit=e=>{e.preventDefault();choice();};
}
return {mount,active,valid,label,open,close,pickOpen,newFile,save,saveAs,list,read,getActive};
})();
