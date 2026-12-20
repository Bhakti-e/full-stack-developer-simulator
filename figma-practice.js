window.AvighnaFigmaPractice=(()=>{
  'use strict';
  function mount(host,{openEditor}={}){
    const model=window.AvighnaFigmaModel;
    if(!host||!model)return null;
    const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n;};
    const button=(label,fn)=>{const b=el('button',label);b.type='button';b.onclick=fn;return b;};
    const append=(parent,...items)=>{parent.append(...items);return parent;};
    const shell=el('section',null,'fd-shell'), top=el('header',null,'fd-top'), side=el('section',null,'fd-sidebar'), layerList=el('div',null,'fd-layers'), canvas=el('div',null,'fd-canvas'), board=el('div',null,'fd-board'), layerControls=el('div',null,'fd-props'), property=el('section',null,'fd-inspector'), tools=el('nav',null,'fd-tools'), title=el('strong'), hint=el('p',null,'fd-status'), dlg=el('dialog',null,'fd-dialog'), recent=el('div',null,'fd-recents'), nameBox=el('input'), modeNav=el('nav',null,'fd-modes');
    modeNav.setAttribute('aria-label','Workspace modes');tools.setAttribute('aria-label','Design tools');layerList.setAttribute('aria-label','Layers');canvas.setAttribute('aria-label','Meridian design canvas');board.setAttribute('aria-label','Design frame');canvas.tabIndex=0;hint.setAttribute('role','status');
    nameBox.type='text';nameBox.maxLength=90;nameBox.setAttribute('aria-label','Design name');
    let file=model.open(model.sampleId),selected='primary',mode='design',zoom=null,drag=null,dirty=false,screenId='main';
    const screens=()=>[{id:'main',name:file.screenName,layers:file.layers},...file.screens];
    const active=()=>screenId==='main'?file:file.screens.find(x=>x.id===screenId)||file;
    const layers=()=>active().layers;
    const status=m=>{hint.textContent=m;};
    let showing='recents';
    const changeMode=m=>{mode=m;render();};
    const design=button('Design',()=>changeMode('design')),inspect=button('Dev Mode',()=>changeMode('inspect'));
    const prototype=button('Prototype',()=>changeMode('prototype')), preview=button('▶ Play preview',()=>changeMode('preview')), exitPreview=button('Exit preview',()=>changeMode('prototype'));
    const pages=el('div',null,'fd-screen-list');pages.setAttribute('aria-label','Project screens');
    function switchScreen(id){screenId=id;selected=null;render();}
    function renderScreens(){pages.replaceChildren();for(const screen of screens()){const b=button(screen.name,()=>switchScreen(screen.id));b.setAttribute('aria-pressed',String(screen.id===screenId));pages.append(b);}}
    append(modeNav,design,prototype,inspect);
    const openBtn=button('Open / Recent',()=>showLanding('recents')),saveBtn=button('Save',()=>save()),newBtn=button('New file',()=>newFile());
    const codeDialog=el('dialog',null,'fd-dialog fd-code-dialog'),htmlBox=el('textarea');htmlBox.readOnly=true;htmlBox.setAttribute('aria-label','Standalone HTML code');codeDialog.setAttribute('aria-label','Export website code');
    const code=button('Code',()=>{const exporter=window.AvighnaFigmaExport;if(!exporter){status('Code export is not available in this build.');return;}try{htmlBox.value=exporter.generate(file);codeDialog.showModal();}catch(error){status(error.message);}});
    append(codeDialog,el('h2','Website code'),el('p','Copy into index.html in VS Code. The HTML and CSS include your screens and click-through links.'),htmlBox,button('Copy HTML',async()=>{htmlBox.focus();htmlBox.select();try{await navigator.clipboard.writeText(htmlBox.value);copyStatus.textContent='HTML copied.';}catch{copyStatus.textContent='HTML selected. Copy it using your device.';}}),button('Close',()=>codeDialog.close()));
    const copyStatus=el('p');copyStatus.setAttribute('role','status');codeDialog.append(copyStatus);
    append(top,el('span','◈','fd-mark'),title,el('span','DESIGN SIMULATION','fd-badge'),openBtn,newBtn,saveBtn,code,preview,exitPreview);
    append(side,el('p','Meridian workspace','fd-overline'),el('h3','Screens'),pages,button('＋ Add screen',()=>{const screen=model.addScreen(file);if(!screen){status('This file supports up to 8 screens.');return;}dirty=true;switchScreen(screen.id);status('Screen added. Rename it in Design.');}),el('h3','Layers'),layerList);
    const steps=[.05,.1,.125,.25,.33,.5,.67,.75,1,1.25,1.5,2,3,4];
    const zoomText=el('output'), stage=el('div',null,'fd-stage'), zoomBar=el('div',null,'fd-zoom');
    zoomText.setAttribute('aria-live','polite');zoomBar.setAttribute('aria-label','Canvas zoom');
    canvas.tabIndex=0;canvas.setAttribute('role','region');
    function setZoom(next){
      const current=Number(board.dataset.scale)||1;
      const x=(canvas.scrollLeft+canvas.clientWidth/2)/current,y=(canvas.scrollTop+canvas.clientHeight/2)/current;
      zoom=next;renderCanvas();
      if(next===null){canvas.scrollTo(0,0);return;}
      canvas.scrollTo(x*zoom-canvas.clientWidth/2,y*zoom-canvas.clientHeight/2);
    }
    const fit=button('Fit',()=>setZoom(null)), zoomIn=button('+',()=>setZoom(steps.find(x=>x>(Number(board.dataset.scale)||1)+.001)??4)), zoomOut=button('−',()=>setZoom([...steps].reverse().find(x=>x<(Number(board.dataset.scale)||1)-.001)??.05));
    fit.setAttribute('aria-label','Fit canvas');zoomIn.setAttribute('aria-label','Zoom in');zoomOut.setAttribute('aria-label','Zoom out');
    append(zoomBar,zoomOut,zoomText,zoomIn,fit);
    const selectTool=button('↖ Select',()=>{changeMode('design');status('Select a layer on the canvas or in Layers.');});selectTool.className='fd-primary-tool';
    const shapeMenu=el('details',null,'fd-shape-menu'),shapeLabel=el('summary','▭ Shape ▾'),shapeItems=el('div',null,'fd-shape-items');
    for(const [label,type] of [['Rectangle','rect'],['Ellipse','ellipse'],['Line','line'],['Arrow','arrow']])shapeItems.append(button(label,()=>{add(type);shapeMenu.open=false;}));
    append(shapeMenu,shapeLabel,shapeItems);
    const text=button('T Text',()=>add('text')),devTool=button('〈/〉 Inspect',()=>changeMode('inspect'));
    append(tools,selectTool,shapeMenu,text,devTool);
    const artLabel=el('p','Ticket inbox · design frame','fd-frame-name');append(canvas,artLabel,board);append(stage,zoomBar,canvas,tools);
    append(property,modeNav,layerControls);
    const workspace=append(el('div',null,'fd-workspace'),side,stage,property);
    const dlgHeading=el('h2','Open a design'), close=button('Close',()=>dlg.close());dlg.setAttribute('aria-label','Open a design');
    append(dlg,dlgHeading,el('p','These design files stay in this simulator.'),button('Open Meridian example',()=>openFile(model.sampleId)),el('h3','Recent files'),recent,close);
    const landing=el('section',null,'fd-landing'), rail=el('nav',null,'fd-landing-nav'), listing=el('section',null,'fd-file-listing'), fileHead=el('header',null,'fd-file-head'), fileTitle=el('h2','Recents'), cards=el('div',null,'fd-file-cards'), search=el('input');
    search.type='search';search.placeholder='Search designs';search.setAttribute('aria-label','Search designs');
    const recents=button('◷ Recents',()=>showLanding('recents')),drafts=button('▤ Drafts',()=>showLanding('drafts')),team=button('◇ Meridian team',()=>showLanding('team'));
    const launchJam=button('FigJam',()=>{const jam=window.AvighnaFigJamPractice;if(!jam)return;landing.hidden=true;jamHost.hidden=false;jam.mount(jamHost,()=>{jamHost.hidden=true;showLanding('recents');});});const jamHost=el('div');jamHost.hidden=true;
    const launchDesign=button('＋ Design',()=>newFile());launchDesign.className='fd-create';
    append(rail,el('p','◈ Meridian workspace','fd-landing-brand'),search,recents,drafts,team);append(fileHead,fileTitle,append(el('div',null,'fd-file-actions'),launchDesign,launchJam));append(listing,fileHead,cards);append(landing,rail,listing);
    append(shell,landing,jamHost,top,workspace,hint,dlg,codeDialog);host.replaceChildren(shell);
    function showLanding(which){
      if(!permit())return;
      showing=which;landing.hidden=false;top.hidden=workspace.hidden=hint.hidden=true;
      recents.setAttribute('aria-pressed',String(which==='recents'));drafts.setAttribute('aria-pressed',String(which==='drafts'));team.setAttribute('aria-pressed',String(which==='team'));
      fileTitle.textContent=which==='drafts'?'Drafts':which==='team'?'Meridian team':'Recents';
      drawCards();
    }
    function drawCards(){
      cards.replaceChildren();const value=search.value.trim().toLowerCase(), options=model.list();
      const list=showing==='drafts'?options:showing==='team'?[]:options;
      if(showing!=='drafts'&&!list.some(f=>f.id===model.sampleId))list.push(model.open(model.sampleId));
      for(const item of list.filter(f=>f.name.toLowerCase().includes(value))){
        const card=button('',()=>openFile(item.id));card.className='fd-file-card';
        const thumb=el('div',null,'fd-card-preview');thumb.setAttribute('aria-hidden','true');
        if(item.layers.length){const f=el('div',null,'fd-thumb-board');for(const layer of item.layers.slice(0,24)){const mark=el('span',layer.type==='text'?layer.text:null);mark.className='fd-thumb-layer';Object.assign(mark.style,{left:layer.x/item.w*100+'%',top:layer.y/item.h*100+'%',width:layer.w/item.w*100+'%',height:layer.h/item.h*100+'%',background:layer.type==='text'?'transparent':layer.fill,color:layer.fill});f.append(mark);}thumb.append(f);}
        else thumb.append(el('span','Blank design','fd-thumb-blank'));
        const desc=append(el('span',null,'fd-file-desc'),el('strong',item.name),el('small',item.id===model.sampleId&&!item.updated?'Shared training example':'Saved in this browser'));
        card.append(thumb,desc);cards.append(card);
      }
      if(!cards.children.length)cards.append(el('p',value?'No matching designs.':'No drafts yet. Choose Design to create one.'));
    }
    search.oninput=drawCards;
    function showEditor(){landing.hidden=true;top.hidden=workspace.hidden=hint.hidden=false;}
    function permit(){return !dirty||confirm('Leave the unsaved design changes?');}
    function openFile(id){const next=model.open(id);if(!next||(!landing.hidden?false:!permit()))return;showEditor();file=next;selected=file.layers.at(-1)?.id||null;dirty=false;screenId='main';mode='design';zoom=null;if(dlg.open)dlg.close();render();status('Opened '+file.name+'.');}
    function newFile(){if(landing.hidden&&!permit())return;showEditor();file=model.create();selected=null;dirty=false;screenId='main';zoom=null;mode='design';render();status('Blank design opened. Add a rectangle or text layer.');}
    function save(){if(model.save(file)){dirty=false;renderTitle();status('Saved in this browser.');}else status('Could not save. Up to '+model.maxFiles+' local designs are supported.');}
    function openDialog(){recent.replaceChildren();const files=model.list();if(!files.length)recent.append(el('p','No saved designs yet.'));files.forEach(f=>recent.append(button(f.name,()=>openFile(f.id))));dlg.showModal();}
    function renderTitle(){title.textContent=file.name+(dirty?' •':'');artLabel.textContent=screens().find(x=>x.id===screenId).name+' · '+file.w+' × '+file.h;}
    function select(id){selected=id;renderLayers();renderInspector();markSelected();}
    function add(type){if(mode!=='design')return;const layer=model.add({...file,layers:layers()},type,55+layers().length*8,95+layers().length*7);if(!layer){status('This design already has the maximum number of layers.');return;}selected=layer.id;dirty=true;render();status('Added '+layer.name+'.');}
    function renderLayers(){
      layerList.replaceChildren();
      if(!layers().length){layerList.append(el('p','No layers yet.'));return;}
      for(const layer of [...layers()].reverse()){const b=button((layer.type==='text'?'T  ':'▭  ')+layer.name,()=>select(layer.id));b.setAttribute('aria-pressed',String(layer.id===selected));layerList.append(b);}
    }
    const dims=el('span',null,'fd-dimensions');dims.setAttribute('aria-hidden','true');
    const connection=el('span',null,'fd-prototype-connection');
    connection.setAttribute('aria-hidden','true');
    function markSelected(){
      for(const item of board.querySelectorAll('.fd-layer'))item.setAttribute('aria-pressed',String(item.dataset.layer===selected));
      const item=layers().find(l=>l.id===selected), scale=Number(board.dataset.scale)||1;
      const target=mode==='prototype'&&item?screens().find(screen=>screen.id===item.target):null;
      if(target){
       const right=(item.x+item.w)*scale,left=item.x*scale,width=file.w*scale,top=(item.y+item.h/2)*scale;
       const goesRight=width-right>145||left<145;
       connection.hidden=false;connection.classList.toggle('fd-connect-left',!goesRight);
       connection.textContent=target.name;
       connection.style.left=(goesRight?Math.min(right,Math.max(0,width-120)):Math.max(0,left-150))+'px';
       connection.style.top=Math.max(7,Math.min(file.h*scale-22,top))+'px';
       if(!connection.isConnected)board.append(connection);
      }else connection.hidden=true;
      dims.hidden=!item;if(item){dims.textContent=item.w+' × '+item.h;dims.style.left=(item.x+item.w/2)*scale+'px';dims.style.top=Math.min(file.h*scale-20,(item.y+item.h)*scale+4)+'px';if(!dims.isConnected)board.append(dims);}
    }
    function place(n,layer){const scale=Number(board.dataset.scale)||1;Object.assign(n.style,{left:layer.x*scale+'px',top:layer.y*scale+'px',width:layer.w*scale+'px',height:layer.h*scale+'px',borderRadius:layer.type==='ellipse'?'50%':layer.radius*scale+'px'});if(layer.type==='text'){n.style.color=layer.fill;n.style.fontSize=layer.font*scale+'px';n.textContent=layer.text;}else n.style.background=layer.fill;}
    function renderCanvas(){
      const scale=zoom??Math.min(1,Math.max(1,canvas.clientWidth-28)/file.w,Math.max(1,canvas.clientHeight-52)/file.h);zoomOut.disabled=scale<=.05;zoomIn.disabled=scale>=4;fit.setAttribute('aria-pressed',String(zoom===null));board.dataset.scale=String(scale);board.style.width=file.w*scale+'px';board.style.height=file.h*scale+'px';zoomText.textContent=Math.round(scale*100)+'%';
      board.replaceChildren();
      for(const layer of layers()){const target=screens().find(x=>x.id===layer.target);
        const live=mode==='preview', n=live&&!target?el('div',layer.type==='text'?layer.text:null):button(layer.type==='text'?layer.text:'',()=>{live?switchScreen(target.id):select(layer.id);});
        if(live&&target)n.classList.add('fd-preview-target');
        n.className+=' fd-layer fd-'+layer.type;n.dataset.layer=layer.id;n.setAttribute('aria-label',mode==='preview'?(target?'Go to '+target.name:layer.name):'Canvas layer '+layer.name);place(n,layer);board.append(n);}
      if(mode!=='preview')markSelected();
    }
    board.addEventListener('pointerdown',e=>{const n=e.target.closest('.fd-layer');if(mode==='preview'||!n||e.button!==0)return;const id=n.dataset.layer, layer=layers().find(x=>x.id===id);if(!layer)return;select(id);if(mode==='design'){drag={node:n,id,xx:e.clientX,yy:e.clientY,x:layer.x,y:layer.y,pointer:e.pointerId,scale:Number(board.dataset.scale)||1,moved:false};try{n.setPointerCapture(e.pointerId);}catch{}}});
    board.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pointer)return;const dx=e.clientX-drag.xx,dy=e.clientY-drag.yy;if(!drag.moved&&Math.hypot(dx,dy)<4)return;drag.moved=true;dirty=true;const item=model.update({...file,layers:layers()},drag.id,{x:drag.x+dx/drag.scale,y:drag.y+dy/drag.scale});if(item){place(drag.node,item);markSelected();}});
    function endDrag(){if(drag?.moved){renderTitle();renderInspector();status('Moved selected layer. Save to keep this change.');}drag=null;}
    board.addEventListener('pointerup',endDrag);board.addEventListener('pointercancel',endDrag);
    function renderInspector(){
      layerControls.replaceChildren();design.setAttribute('aria-pressed',String(mode==='design'));inspect.setAttribute('aria-pressed',String(mode==='inspect'));prototype.setAttribute('aria-pressed',String(mode==='prototype'));shapeMenu.hidden=text.disabled=mode!=='design';
      const layer=layers().find(x=>x.id===selected);
      if(mode==='prototype'){
        layerControls.append(el('h3','Click-through prototype'),el('p','Select a button or any layer, then choose the screen it opens. Use Play preview to test. Links stay in this design.'));
        if(!layer)return;
        layerControls.append(el('h4',layer.name));
        const label=el('label','On click, go to screen'),dest=el('select');dest.setAttribute('aria-label','On click, go to screen');
        const none=el('option','No action');none.value='';dest.append(none);
        for(const screen of screens().filter(x=>x.id!==screenId)){const opt=el('option',screen.name);opt.value=screen.id;dest.append(opt);}
        dest.value=layer.target||'';dest.onchange=()=>{model.update({...file,layers:layers()},selected,{target:dest.value});dirty=true;renderTitle();status(dest.value?'On click → '+screens().find(x=>x.id===dest.value)?.name:'Prototype link removed.');markSelected();};
        layerControls.append(append(label,dest));return;
      }
      if(mode==='inspect'){
        if(!layer){layerControls.append(el('p','Select a layer to inspect it.'));return;}
        const spec=el('textarea');spec.readOnly=true;spec.value=model.spec(layer);spec.setAttribute('aria-label','Layer CSS reference');
        append(layerControls,el('h3',layer.name),el('p','Measure from the frame’s top and left; use the size and color below in your implementation.'),spec,button('Select CSS',()=>{spec.focus();spec.select();}));
        if(openEditor)layerControls.append(button('Open VS Code',()=>openEditor()));return;
      }
      const field=(label,key,value,type='text')=>{
        const l=el('label',label), input=el('input');input.type=type;input.value=value;input.setAttribute('aria-label',label);
        input.onchange=()=>{if(type==='number'&&!input.value.trim())return;if(key==='file'){file.name=input.value.trim().slice(0,90)||'Untitled design';}else if(key==='screen'){const name=input.value.trim().slice(0,90)||'Screen';if(screenId==='main')file.screenName=name;else active().name=name;}else model.update({...file,layers:layers()},selected,{[key]:input.value});dirty=true;render();};
        return append(l,input);
      };
      layerControls.append(field('Design name','file',file.name),field('Screen name','screen',screens().find(x=>x.id===screenId).name));
      if(!layer){layerControls.append(el('p','Select or add a layer to edit its properties.'));return;}
      layerControls.append(el('h3',layer.name),field('Layer name','name',layer.name));const geo=el('div',null,'fd-geometry');
      for(const [label,key] of [['X','x'],['Y','y'],['Width','w'],['Height','h']])geo.append(field(label,key,layer[key],'number'));layerControls.append(el('h4','Position & layout'),geo,el('h4','Appearance'));
      layerControls.append(field(layer.type==='text'?'Text color':'Fill','fill',layer.fill,'color'));
      if(layer.type==='text')layerControls.append(field('Text','text',layer.text),field('Font size','font',layer.font,'number'));
      else layerControls.append(field('Corner radius','radius',layer.radius,'number'));
      const z=el('div',null,'fd-layer-tools');
      z.append(button('Bring forward',()=>reorder(1)),button('Send backward',()=>reorder(-1)),button('Delete layer',()=>{active().layers=layers().filter(x=>x.id!==selected);selected=layers().at(-1)?.id||null;dirty=true;render();}));
      layerControls.append(z);
    }
    function reorder(by){const i=layers().findIndex(x=>x.id===selected),j=i+by;if(i<0||j<0||j>=layers().length)return;[layers()[i],layers()[j]]=[layers()[j],layers()[i]];dirty=true;render();}
    function render(){shell.classList.toggle('fd-playing',mode==='preview');code.hidden=preview.hidden=mode==='preview';exitPreview.hidden=mode!=='preview';renderTitle();renderScreens();renderLayers();renderInspector();renderCanvas();}
    const observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(!drag&&zoom===null)renderCanvas();}):null;
    if(observer)observer.observe(canvas);
    shell.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save();}});
    render();showLanding('recents');status('Design handoff: select New ticket button in Layers, then switch to Dev Mode to read its dimensions and fill.');
    return {render:()=>!jamHost.hidden?undefined:landing.hidden?render():drawCards(),openSample:()=>openFile(model.sampleId)};
  }
  return {mount};
})();
