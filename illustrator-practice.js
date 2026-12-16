/* Local vector artboard. No Adobe service, filesystem import, or arbitrary SVG markup. */
export function mountIllustrator(){
 const panel=document.createElement('section'), ns='http://www.w3.org/2000/svg', key='avighna-vector-art-v1', width=720,height=450;
 panel.id='devIllustrator';panel.hidden=true;panel.setAttribute('aria-label','Illustrator vector practice');
 panel.innerHTML=`<div class="iv-title"><b>Ai</b><strong>Illustrator Practice</strong><span>AVIGHNA · Simulation</span></div>
 <div class="iv-file"><button data-iv="new">New</button><button data-iv="open">Open</button><button data-iv="save">Save</button><button data-iv="copy">Save As</button><button data-iv="export">Export SVG</button><button data-iv="undo" disabled>Undo</button><strong id="iv-name">Untitled</strong></div>
 <div class="iv-body"><div class="iv-tools" role="toolbar" aria-label="Vector drawing tools"><button data-tool="select" aria-pressed="true">↖ Select</button><button data-tool="rect" aria-pressed="false">▭ Rectangle</button><button data-tool="ellipse" aria-pressed="false">○ Ellipse</button><button data-tool="line" aria-pressed="false">╱ Line</button><button data-tool="text" aria-pressed="false">T Text</button><button data-tool="path" aria-pressed="false">✎ Pencil</button></div>
 <div class="iv-stage"><svg id="iv-board" viewBox="0 0 720 450" role="img" aria-label="720 by 450 vector artboard"></svg></div>
 <div class="iv-side"><section><h2>Properties</h2><div class="iv-fields"><label>Fill <input id="iv-fill" type="color" value="#e27b34"></label><label>Stroke <input id="iv-stroke" type="color" value="#23262b"></label><label>Stroke width <input id="iv-strokeWidth" type="number" min="0" max="20" value="2"></label><label>X <input id="iv-x" type="number" min="0" max="719" disabled></label><label>Y <input id="iv-y" type="number" min="0" max="449" disabled></label><label>Width <input id="iv-w" type="number" min="1" max="720" disabled></label><label>Height <input id="iv-h" type="number" min="1" max="450" disabled></label><label>Text <input id="iv-text" type="text" maxlength="100" value="Sample text"></label></div></section>
 <section><h2>Layers</h2><div id="iv-layers"></div><div class="iv-order"><button data-iv="raise" disabled>Bring forward</button><button data-iv="lower" disabled>Send back</button><button data-iv="remove" disabled>Delete</button></div></section></div></div>
 <div class="iv-status"><span>Artboard 1 · 720 × 450</span><output id="iv-status" aria-live="polite">Select a drawing tool, then drag on the artboard.</output></div><dialog id="iv-picker"></dialog>`;
 document.getElementById('devopsPanel').after(panel);
 const $=id=>panel.querySelector('#iv-'+id), board=$('board'), status=$('status'), picker=$('picker'), tools=panel.querySelectorAll('[data-tool]'), buttons=Object.fromEntries([...panel.querySelectorAll('[data-iv]')].map(b=>[b.dataset.iv,b]));
 const fields=Object.fromEntries(['fill','stroke','strokeWidth','x','y','w','h','text'].map(k=>[k,$(k)]));
 const types=['rect','ellipse','line','text','path'], labels={rect:'Rectangle',ellipse:'Ellipse',line:'Line',text:'Text',path:'Pencil path'};
 const clone=v=>JSON.parse(JSON.stringify(v)), clamp=(v,min,max,fallback=min)=>Number.isFinite(+v)?Math.max(min,Math.min(max,Math.round(+v))):fallback, color=(v,d)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:d;
 const tag=(name,text)=>{const e=document.createElement(name);if(text!==undefined)e.textContent=text;return e;};
 const svg=(name,attrs={})=>{const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
 const makeId=()=>crypto.randomUUID();
 const toolDefaults={fill:'#e27b34',stroke:'#23262b',strokeWidth:2,text:'Sample text'};
 let doc={id:null,name:'Untitled',shapes:[]},files=[],selection=null,tool='select',gesture=null,history=[],dirty=false;
 function readShape(s){
  const x=clamp(s.x,0,width-1),y=clamp(s.y,0,height-1),w=clamp(s.w,1,width-x),h=clamp(s.h,1,height-y);
  return {id:makeId(),kind:s.kind,x,y,w,h,fill:color(s.fill,toolDefaults.fill),stroke:color(s.stroke,toolDefaults.stroke),strokeWidth:clamp(s.strokeWidth,0,20,2),text:String(s.text??'').slice(0,100),points:Array.isArray(s.points)?s.points.slice(0,360).filter(p=>Array.isArray(p)&&p.length===2).map(p=>[clamp(p[0],0,1000),clamp(p[1],0,1000)]):[],rev:!!s.rev};
 }
 try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))files=saved.filter(f=>typeof f?.name==='string'&&typeof f.id==='string'&&Array.isArray(f.shapes)).slice(0,35);}catch{}
 const picked=()=>doc.shapes.find(s=>s.id===selection);
 const viewText=(s)=>s.text||'Text';
 function shape(s,editor){
  const {kind,x,y,w,h,fill,stroke,strokeWidth}=s;
  const style={fill,stroke,'stroke-width':strokeWidth,'stroke-linecap':'round','stroke-linejoin':'round'};
  let n;
  if(kind==='rect')n=svg(kind,{x,y,width:w,height:h,...style});
  if(kind==='ellipse')n=svg(kind,{cx:x+w/2,cy:y+h/2,rx:w/2,ry:h/2,...style});
  if(kind==='line')n=svg(kind,{x1:x,y1:s.rev?y+h:y,x2:x+w,y2:s.rev?y:y+h,...style,fill:'none'});
  if(kind==='path')n=svg('polyline',{points:s.points.map(([px,py])=>(x+px*w/1000)+','+(y+py*h/1000)).join(' '),...style,fill:'none'});
  if(kind==='text'){n=svg(kind,{x,y:y+h*.82,'font-family':'sans-serif','font-size':h,fill});n.textContent=viewText(s);}
  if(editor&&n)n.setAttribute('data-object',s.id);
  return n;
 }
 function rectBorder(s){return svg('rect',{x:s.x,y:s.y,width:s.kind==='text'?Math.min(width-s.x,s.h*.58*viewText(s).length):s.w,height:s.h,fill:'none',stroke:'#0678df','stroke-width':'2','stroke-dasharray':'5 3','pointer-events':'none'});}
 function draw(){
  board.replaceChildren();
  for(const s of doc.shapes){const n=shape(s,true);if(n)board.append(n);}
  const s=picked();if(s)board.append(rectBorder(s));
 }
 function render(){
  draw();const s=picked(),list=$('layers');list.replaceChildren();
  for(const obj of [...doc.shapes].reverse()){
   const b=tag('button',obj.kind==='text'?viewText(obj):labels[obj.kind]);b.type='button';b.setAttribute('aria-pressed',String(obj===s));b.onclick=()=>{selection=obj.id;use('select');};list.append(b);
  }
  if(!doc.shapes.length)list.append(tag('small','No layers yet'));
  for(const [k,f] of Object.entries(fields)){f.disabled=['x','y','w','h'].includes(k)&&(!s||(s.kind==='text'&&k==='w'));if(s&&Object.hasOwn(s,k))f.value=s[k];else if(Object.hasOwn(toolDefaults,k))f.value=toolDefaults[k];else f.value='';}
  $('name').textContent=doc.name+(dirty?' •':'');buttons.undo.disabled=!history.length;
  buttons.remove.disabled=!s;buttons.raise.disabled=!s||doc.shapes.at(-1)===s;buttons.lower.disabled=!s||doc.shapes[0]===s;
 }
 function remember(){history.push({shapes:clone(doc.shapes),selection});if(history.length>35)history.shift();}
 function changed(){dirty=true;render();}
 function use(k){tool=k;if(k!=='select')selection=null;for(const b of tools)b.setAttribute('aria-pressed',String(k===b.dataset.tool));board.dataset.tool=k;render();}
 function point(e){const box=board.getBoundingClientRect();return [clamp((e.clientX-box.left)*width/box.width,0,width-1),clamp((e.clientY-box.top)*height/box.height,0,height-1)];}
 function make(kind,x,y){return {...toolDefaults,id:makeId(),kind,x,y,w:1,h:kind==='text'?30:1,points:[],rev:false};}
 board.addEventListener('pointerdown',e=>{
  if(gesture||e.button!==0)return;
  const [x,y]=point(e), old=clone(doc.shapes), before=selection;
  if(tool==='select'){selection=e.target.closest('[data-object]')?.dataset.object||null;render();if(!picked())return;gesture={id:e.pointerId,x,y,old,before,origin:clone(picked()),moved:false};}
  else{
   if(doc.shapes.length>=150){status.textContent='This artboard supports up to 150 objects.';return;}
   const s=make(tool,x,y);s.h=Math.min(s.h,height-y);selection=s.id;doc.shapes.push(s);gesture={id:e.pointerId,x,y,old,before,raw:[[x,y]],moved:true,adding:true};draw();
  }
  board.setPointerCapture(e.pointerId);e.preventDefault();
 });
 board.addEventListener('pointermove',e=>{
  if(e.pointerId!==gesture?.id)return;
  const s=picked(),g=gesture,[x,y]=point(e);if(!s)return;
  if(!g.adding){s.x=clamp(g.origin.x+x-g.x,0,width-s.w);s.y=clamp(g.origin.y+y-g.y,0,height-s.h);g.moved||=s.x!==g.origin.x||s.y!==g.origin.y;}
  else if(s.kind!=='text'){
   let xx=x,yy=y;if(s.kind==='path'){if(g.raw.length<360)g.raw.push([x,y]);xx=Math.max(...g.raw.map(p=>p[0]));yy=Math.max(...g.raw.map(p=>p[1]));}
   s.x=s.kind==='path'?Math.min(...g.raw.map(p=>p[0])):Math.min(g.x,x);s.y=s.kind==='path'?Math.min(...g.raw.map(p=>p[1])):Math.min(g.y,y);
   s.w=Math.max(1,Math.abs(xx-s.x),s.kind!=='path'?Math.abs(x-g.x):1);s.h=Math.max(1,Math.abs(yy-s.y),s.kind!=='path'?Math.abs(y-g.y):1);
   s.rev=(x<g.x)!==(y<g.y);if(s.kind==='path')s.points=g.raw.map(([px,py])=>[Math.round(1000*(px-s.x)/s.w),Math.round(1000*(py-s.y)/s.h)]);
  }
  draw();
 });
 function finish(e,cancel){
  if(e.pointerId!==gesture?.id)return;const g=gesture;gesture=null;
  if(cancel){doc.shapes=g.old;selection=g.before;render();return;}
  if(g.moved){
   const s=picked();if(g.adding&&s.kind!=='path'&&s.kind!=='text'&&s.w===1&&s.h===1){s.w=Math.min(95,width-s.x);s.h=Math.min(52,height-s.y);}
   if(s.kind==='path'&&!s.points.length){s.w=Math.min(15,width-s.x);s.points=[[0,0],[1000,0]];}
   history.push({shapes:g.old,selection:g.before});if(history.length>35)history.shift();
   changed();status.textContent=g.adding?labels[s.kind]+' added.':'Object moved.';
  }else render();
 }
 board.addEventListener('pointerup',e=>finish(e,false));board.addEventListener('pointercancel',e=>finish(e,true));
 for(const b of tools){
  b.onclick=()=>use(b.dataset.tool);
  // Choose the tool directly for touch; some mobile browsers defer the
  // compatibility click after a captured canvas stroke.
  let finger=null;
  b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')finger=e.pointerId;});
  b.addEventListener('pointerup',e=>{if(e.pointerId===finger){finger=null;use(b.dataset.tool);}});
  b.addEventListener('pointercancel',()=>{finger=null;});
 }
 for(const [k,f] of Object.entries(fields))f.onchange=()=>{
  const s=picked();if(!s){if(k in toolDefaults)toolDefaults[k]=k==='strokeWidth'?clamp(f.value,0,20):f.value;return;}
  remember();
  if(k==='text'||k==='fill'||k==='stroke')s[k]=f.value;
  else if(k==='strokeWidth')s[k]=clamp(f.value,0,20);
  else if(k==='x')s.x=clamp(f.value,0,width-s.w);
  else if(k==='y')s.y=clamp(f.value,0,height-s.h);
  else if(k==='w')s.w=clamp(f.value,1,width-s.x);else if(k==='h')s.h=clamp(f.value,1,height-s.y);
  changed();
 };
 function shift(step){const index=doc.shapes.findIndex(s=>s.id===selection),next=index+step;if(index<0||next<0||next>=doc.shapes.length)return;remember();[doc.shapes[index],doc.shapes[next]]=[doc.shapes[next],doc.shapes[index]];changed();}
 buttons.raise.onclick=()=>shift(1);buttons.lower.onclick=()=>shift(-1);
 buttons.remove.onclick=()=>{if(!picked())return;remember();doc.shapes=doc.shapes.filter(s=>s.id!==selection);selection=null;changed();};
 buttons.undo.onclick=()=>{const s=history.pop();if(!s)return;doc.shapes=s.shapes;selection=s.selection;changed();status.textContent='Undid last artboard change.';};
 function replace(f){doc=f;selection=null;history=[];dirty=false;use('select');}
 function allow(){return !dirty||confirm('Switch artwork? Unsaved artboard changes will be lost.');}
 function box(title){if(picker.open)return false;const b=tag('button','Cancel');b.type='button';b.onclick=()=>picker.close();picker.setAttribute('aria-label',title);picker.replaceChildren(tag('h2',title),b);picker.showModal();return true;}
 buttons.new.onclick=()=>{if(allow()){replace({id:null,name:'Untitled',shapes:[]});status.textContent='New blank artboard.';}};
 buttons.open.onclick=()=>{
  if(!box('Open in-game artwork'))return;
  if(!files.length)picker.append(tag('p','No artwork saved in this game.'));
  for(const f of files){const b=tag('button',f.name);b.type='button';b.className='iv-recent';b.onclick=()=>{if(!allow())return;replace({id:f.id,name:f.name,shapes:f.shapes.filter(s=>types.includes(s?.kind)).slice(0,150).map(readShape)});picker.close();status.textContent='Opened '+f.name+'.';};picker.append(b);}
 };
 function write(id,name){
  if(!id&&files.length>=35)return 'This practice app can store 35 artwork files.';
  if(files.some(f=>f.id!==id&&f.name.toLowerCase()===name.toLowerCase()))return 'A saved artwork already uses this name.';
  const record={...clone(doc),id:id||makeId(),name}, next=[record,...files.filter(f=>f.id!==record.id)];
  try{localStorage.setItem(key,JSON.stringify(next));}catch{return 'Artwork could not be saved in this browser.';}
  files=next;doc.id=record.id;doc.name=name;dirty=false;render();status.textContent='Saved '+doc.name+' in this game.';return '';
 }
 function saveAs(){
  if(!box('Save artwork in this game'))return;
  const form=tag('form'),input=tag('input'),save=tag('button','Save artwork'),msg=tag('p');input.required=true;input.maxLength=80;input.value=doc.name;input.setAttribute('aria-label','Artwork name');save.type='submit';msg.setAttribute('role','status');form.append(input,save,msg);picker.append(form);input.focus();input.select();
  form.onsubmit=e=>{e.preventDefault();const name=input.value.trim();if(!name||/[\\/:*?"<>|]/.test(name)){msg.textContent='Enter a valid artwork name.';return;}const result=write(null,name);if(result)msg.textContent=result;else picker.close();};
 }
 buttons.copy.onclick=saveAs;buttons.save.onclick=()=>{if(!doc.id){saveAs();return;}const result=write(doc.id,doc.name);if(result)status.textContent=result;};
 buttons.export.onclick=()=>{
  const out=svg('svg',{viewBox:'0 0 720 450',width,height});out.append(svg('rect',{width,height,fill:'#ffffff'}));
  for(const s of doc.shapes)out.append(shape(s,false));
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(out)],{type:'image/svg+xml;charset=utf-8'})),a=tag('a');
  a.href=url;a.download=(doc.name.replace(/[^\w .-]/g,'_')||'artwork').replace(/\.svg$/i,'')+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='SVG export started.';
 };
 panel.addEventListener('keydown',e=>{if(picker.open)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();buttons[e.shiftKey?'copy':'save'].click();}if(!e.target.closest('input,textarea')&&e.key==='Delete')buttons.remove.click();});
 render();
}
