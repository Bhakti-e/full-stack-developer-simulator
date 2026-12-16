import {basicSetup,EditorView,EditorState,keymap,Compartment,indentWithTab,indentUnit,oneDark,language} from './editor-engine.js?v=1';
const q=id=>document.getElementById(id);
const provider=()=>window.AvighnaCodeFiles;
const label=(ext='')=>({py:'Python',js:'JavaScript',mjs:'JavaScript',cjs:'JavaScript',jsx:'JavaScript JSX',ts:'TypeScript',tsx:'TypeScript JSX',c:'C',h:'C Header',cpp:'C++',cc:'C++',hpp:'C++ Header',java:'Java',html:'HTML',htm:'HTML',css:'CSS',sql:'SQL',json:'JSON',md:'Markdown',yaml:'YAML',yml:'YAML',txt:'Plain Text',sh:'Shell Script',ps1:'PowerShell'}[ext]||'Plain Text');
const extensions=[
 {id:'python',name:'Python Practice',text:'Enable Run Python for .py files. Runs a beginner Python subset locally in the browser (no imports, packages, filesystem or host shell).',pop:85,release:6},
 {id:'java',name:'Java Editing',text:'Enable Java-aware syntax colors for .java files. Editing only: this simulator does not contain a JDK or compiler.',pop:83,release:5},
 {id:'live',name:'Live Preview',text:'Open the current Meridian source or a saved HTML page in the in-game Browser.',pop:120,release:4},
 {id:'syntax',name:'Language Tools',text:'Syntax colors, auto-indent, matching brackets, and folding for the supported editor languages. No native compilers.',pop:100,release:2},
 {id:'containers',name:'Container Tools',text:'Inspect this game’s Docker practice stack without an engine on your device.',pop:41,release:3},
 {id:'git',name:'GitHub Practice',text:'Open the Meridian practice repository in the in-game Browser. This is not Codespaces.',pop:64,release:1}
];
export function mountWorkbench({preview,sourceControl,containers}){
 const build=q('build'), views=new Map(), workspace=build.querySelector('.code-source');
 if(!workspace)return;
 let showingWelcome=true,live=true,syntax=true,side='explorer',search='',sort='popular',python=false,java=false,runner=null;
 try{const s=JSON.parse(localStorage.getItem('avighna-vsc-tools-v1')); if(s){live=s.live!==false;syntax=s.syntax!==false;python=s.python===true;java=s.java===true;}}catch{}
 const controls={
  save:()=>provider().save(), 'save-as':()=>provider().saveAs(), open:()=>provider().pickOpen(), new:()=>{provider().newFile();provider().saveAs();},
  welcome:()=>welcome(true),'close-welcome':()=>welcome(false),
  explorer:()=>toggleSide('explorer'),extensions:()=>toggleSide('extensions'),
  'source-control':()=>sourceControl?.(),containers:()=>containers?.(),
  terminal:()=>terminal(true),'close-terminal':()=>terminal(false),
  'go-live':()=>{if(live)preview();else report('Live Preview is disabled. Enable it in Extensions.');},
 };
 const terminalPanel=build.querySelector('.code-terminal');
 const runPython=document.createElement('button');
 runPython.type='button';runPython.textContent='Run Python';runPython.hidden=true;
 (q('vscBreadcrumb')??workspace).after(runPython);
 let timer;
 const finish=text=>{
  clearTimeout(timer);runner?.terminate();runner=null;
  runPython.textContent='Run Python';
  if(text!==undefined){q('codeTerminalLog').textContent=text;report(text.split('\n').at(-1));}
 };
 runPython.onclick=()=>{
  if(runner){finish('Python run stopped.');return;}
  const current=provider()?.getActive(),source=current?.textarea?.value;
  if(!python||typeof source!=='string'||!/\.py$/i.test(current.filename))return;
  terminal(true);
  if(source.length>12000){finish('Keep Python practice exercises under 12,000 characters.');return;}
  q('codeTerminalLog').textContent='Loading browser Python runtime…';
  runPython.textContent='Stop Python';
  try{
   runner=new Worker('./python-practice-worker.js?v=1');
   timer=setTimeout(()=>finish('Python runtime could not load. Check your connection and retry.'),30000);
   runner.onmessage=({data})=>{
    if(data.ready){clearTimeout(timer);q('codeTerminalLog').textContent='Running…';timer=setTimeout(()=>finish('Python practice stopped: exceeded 2 seconds.'),2000);return;}
    finish(data.output);
   };
   runner.onerror=()=>finish('Could not start browser Python.');
   runner.postMessage(source);
  }catch{finish('Could not start browser Python.');}
 };

 function terminal(show){terminalPanel.hidden=!show;if(show){welcome(false);q('codeCommand').focus();}}
 terminal(false);
 function toggleSide(next){
  side=side===next?'':next;
  build.dataset.vscSidebar=side||'closed';
  for(const k of ['explorer','extensions']){
   const panel=k==='explorer'?build.querySelector('.code-tree'):q('vscExtensions');
   if(panel)panel.hidden=side!==k;
  }
  for(const k of ['explorer','extensions'])build.querySelector('.vsc-activity [data-vsc-action="'+k+'"]')?.setAttribute('aria-pressed',String(side===k));
  if(side==='extensions')drawExtensions();
 }
 function report(s){const t=q('vscEditorNotice')||q('buildLog');if(t)t.textContent=s;}
 function welcome(show){
  if(show)runPython.hidden=true;
  showingWelcome=show;
  build.classList.toggle('vsc-show-welcome',show);
  if(q('vscWelcome'))q('vscWelcome').hidden=!show;
  if(q('vscBreadcrumb'))q('vscBreadcrumb').hidden=show;
  if(!show)sync(provider()?.getActive());
 }
 function sync(entry){
  if(!entry?.textarea){runPython.hidden=true;return;}
  const field=entry.textarea, ext=(entry.extension||entry.filename?.split('.').pop()||'').toLowerCase().replace(/^\./,'');
  runPython.hidden=!python||ext!=='py';
  const size=['py','c','h','cpp','cc','hpp','java','cs'].includes(ext)?4:2;
  const lang=label(ext);
  const colors=syntax&&(ext!=='java'||java);
  let current=views.get(field);
  if(current&&current.entryId!==entry.id){
   current.view.destroy();current.host.remove();views.delete(field);current=null;
  }
  if(!current){
   if(views.size>=8&&!views.has(field)){
    const drop=[...views.entries()].find(([f])=>f!==field);
    if(drop){drop[1].view.destroy();drop[1].host.remove();drop[0].classList.remove('vsc-proxy');views.delete(drop[0]);}
   }
   const host=document.createElement('div');host.className='vsc-editor-host';
   const mode=new Compartment(), lock=new Compartment(), units=new Compartment();
   let fromTextarea=false;
   const view=new EditorView({parent:host,state:EditorState.create({
    doc:field.value,
    extensions:[basicSetup,oneDark,mode.of(colors?language(ext):[]),units.of(indentUnit.of(' '.repeat(size))),
     lock.of([EditorState.readOnly.of(!!(entry.readOnly||field.readOnly||field.disabled)),EditorView.editable.of(!(entry.readOnly||field.readOnly||field.disabled))]),
     keymap.of([indentWithTab]),EditorView.contentAttributes.of({'aria-label':'Source editor',spellcheck:'false',autocapitalize:'off',autocomplete:'off'}),
     EditorView.updateListener.of(update=>{
      if(update.docChanged&&!fromTextarea){field.value=update.state.doc.toString();field.dispatchEvent(new Event('input',{bubbles:true}));}
      if(update.docChanged||update.selectionSet){window.requestAnimationFrame(()=>{if(!host.hidden&&!showingWelcome)views.get(field)?.updateStatus?.();});}
     })]
   })});
   const refresh=()=>{if(view.state.doc.toString()===field.value)return;fromTextarea=true;try{view.dispatch({changes:{from:0,to:view.state.doc.length,insert:field.value}});}finally{fromTextarea=false;}};
   current={host,view,mode,lock,units,refresh,ext,size,readOnly:null,entryId:entry.id};
   field.classList.add('vsc-proxy');workspace.append(host);views.set(field,current);
  }
  field.classList.add('vsc-proxy');
  for(const [f,other] of views)other.host.hidden=f!==field;
  const readonly=!!(entry.readOnly||field.readOnly||field.disabled);
  const effects=[];
  if(ext!==current.ext||colors!==current.syntax){current.ext=ext;current.syntax=colors;effects.push(current.mode.reconfigure(colors?language(ext):[]));}
  if(size!==current.size){current.size=size;effects.push(current.units.reconfigure(indentUnit.of(' '.repeat(size))));}
  if(readonly!==current.readOnly){current.readOnly=readonly;effects.push(current.lock.reconfigure([EditorState.readOnly.of(readonly),EditorView.editable.of(!readonly)]));}
  if(effects.length)current.view.dispatch({effects});
  current.refresh();current.view.requestMeasure();
  if(q('vscBreadcrumb'))q('vscBreadcrumb').textContent='Meridian › '+entry.filename;
  function updateStatus(){
   const head=current.view.state.selection.main.head,line=current.view.state.doc.lineAt(head);
   const text='Ln '+line.number+', Col '+(head-line.from+1)+'    Spaces: '+size+'    UTF-8    '+lang+(readonly?'    Read-only':'');
   const output=q('vscEditorStatus')?.querySelector('[data-vsc-status-text]');if(output)output.textContent=text;
  }
  current.updateStatus=updateStatus;updateStatus();
 }
 function drawExtensions(){
  const p=q('vscExtensions');if(!p)return;
  let list=p.querySelector('[data-vsc-extension-list]');
  if(!list){
   p.replaceChildren();
   const heading=document.createElement('strong');heading.textContent='EXTENSIONS: IN-GAME';
   const input=document.createElement('input');input.type='search';input.placeholder='Search practice extensions';input.setAttribute('aria-label','Search extensions');input.oninput=()=>{search=input.value;drawExtensions();};
   const select=document.createElement('select');select.setAttribute('aria-label','Sort extensions');for(const [value,text] of [['popular','Most popular'],['recent','Recently published']])select.add(new Option(text,value));
   select.onchange=()=>{sort=select.value;drawExtensions();};
   const note=document.createElement('p');note.textContent='Bundled tools only. No Marketplace downloads or account sign-in.';
   list=document.createElement('div');list.dataset.vscExtensionList='';p.append(heading,input,select,note,list);
  }
  list.replaceChildren();
  const sorted=extensions.filter(x=>(x.name+' '+x.text).toLowerCase().includes(search.toLowerCase())).sort((a,b)=>sort==='recent'?b.release-a.release:b.pop-a.pop);
  for(const ext of sorted){
   const card=document.createElement('article'), title=document.createElement('b'), note=document.createElement('p'), b=document.createElement('button');
   title.textContent=ext.name;note.textContent=ext.text;b.type='button';b.textContent=ext.id==='live'?(live?'Disable':'Enable'):ext.id==='syntax'?(syntax?'Disable':'Enable'):ext.id==='python'?(python?'Disable':'Install in game'):ext.id==='java'?(java?'Disable':'Install in game'):'Open';
   b.onclick=()=>{
    if(ext.id==='containers')return containers?.();
    if(ext.id==='git')return sourceControl?.();
    if(ext.id==='live')live=!live;else if(ext.id==='python'){python=!python;if(!python&&runner)finish('Python Practice disabled.');}else if(ext.id==='java')java=!java;else syntax=!syntax;
    try{localStorage.setItem('avighna-vsc-tools-v1',JSON.stringify({live,syntax,python,java}));}catch{}
    drawExtensions();sync(provider()?.getActive());report(ext.name+' '+((ext.id==='live'?live:ext.id==='python'?python:ext.id==='java'?java:syntax)?'enabled.':'disabled.'));
   };
   card.append(title,note,b);
   if(ext.id==='python'&&python){
    const starter=document.createElement('button');starter.type='button';starter.textContent='New Python exercise';
    starter.onclick=()=>provider().newFile('py','# Count fictional ticket states\nrows = ["Open", "Resolved", "Open"]\ncounts = {"Open": 0, "Resolved": 0}\nfor state in rows:\n    counts[state] += 1\nprint(counts)\n');
    card.append(starter);
   }
   list.append(card);
  }
  if(!sorted.length){const p=document.createElement('p');p.textContent='No bundled extension matches.';list.append(p);}
 }
 const menus=[q('vscFileMenu'),q('vscTerminalMenu')].filter(Boolean);
 function closeMenus(){for(const menu of menus)menu.open=false;}
 build.addEventListener('click',e=>{
  const b=e.target.closest('[data-vsc-action]');
  if(!b)return;
  const action=b.dataset.vscAction;
  if(!controls[action])return;
  e.preventDefault();closeMenus();controls[action]();
 });
 document.addEventListener('click',e=>{if(!e.target.closest('#vscFileMenu,#vscTerminalMenu'))closeMenus();});
 document.addEventListener('keydown',e=>{
  if(document.body.dataset.devWindow!=='editor'||build.hidden||document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'&&menus.some(m=>m.open)){closeMenus();return;}
  if(!(e.ctrlKey||e.metaKey)||e.altKey)return;
  const k=e.key.toLowerCase(), action=k==='s'?(e.shiftKey?'save-as':'save'):k==='o'?'open':k==='n'?'new':k==='`'?'terminal':'';
  if(action){e.preventDefault();controls[action]();}
 },true);
 document.addEventListener('avighna:code-file-change',e=>{if(e.detail){welcome(false);if(side==='')toggleSide('explorer');}else welcome(true);});
 build.addEventListener('input',e=>{const active=provider()?.getActive();if(active?.textarea===e.target)sync(active);});
 document.addEventListener('avighna-window-close',e=>{if(e.detail==='editor'){if(runner)finish('Python run stopped.');welcome(true);}});
 new MutationObserver(()=>{const e=provider()?.getActive();if(!showingWelcome&&document.body.dataset.devWindow==='editor'&&e)sync(e);}).observe(document.body,{attributes:true,attributeFilter:['data-dev-window']});
 const frameObserver=new MutationObserver(()=>{if(!showingWelcome)sync(provider()?.getActive());});
 for(const field of workspace.querySelectorAll('textarea'))frameObserver.observe(field,{attributes:true,attributeFilter:['readonly','disabled','data-ready']});
 const extPanel=q('vscExtensions');if(extPanel){build.querySelector('.code-area').before(extPanel);extPanel.hidden=true;}
 toggleSide('explorer');
 welcome(true);
 return {sync:()=>{if(!showingWelcome)sync(provider()?.getActive());},terminal};
}
