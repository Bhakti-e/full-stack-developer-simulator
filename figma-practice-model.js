/* Independent local state model. All names, layers and geometry are virtual. */
(function(){
  'use strict';
  const key='avighna-fullstack-figma-practice-v1', maxFiles=12,maxLayers=60;
  const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const clone=v=>JSON.parse(JSON.stringify(v));
  const plain=(v,fallback='',limit=90)=>typeof v==='string'?v.slice(0,limit):fallback;
  const n=(v,fallback,min,max)=>Number.isFinite(Number(v))?Math.min(max,Math.max(min,Math.round(Number(v)))):fallback;
  const color=(v,fallback)=>/^#[0-9a-f]{6}$/i.test(v??'')?v:fallback;
  const shape=(id,name,type,x,y,w,h,fill,text='',font=16,radius=0)=>({id,name,type,x,y,w,h,fill,text,font,radius});
  const base=(id,name,layers=[])=>({id,name,w:720,h:500,layers,updated:0});
  const sample=base('meridian-wireframe','Meridian · Ticket inbox',[
    shape('bar','Top navigation','rect',0,0,720,68,'#243750'),
    shape('product','Meridian wordmark','text',24,19,340,28,'#ffffff','Meridian Service Desk',21),
    shape('title','Page title','text',32,98,640,41,'#182634','Ticket inbox',30),
    shape('sub','Page description','text',32,147,640,24,'#4b5e72','Review, filter, and update customer tickets.',14),
    shape('input','Search field','rect',32,200,448,46,'#e7eef6','',16,8),
    shape('placeholder','Search placeholder','text',47,213,365,24,'#466175','Search tickets',15),
    shape('primary','New ticket button','rect',520,200,168,46,'#216de0','',16,8),
    shape('cta','New ticket label','text',547,213,132,24,'#ffffff','+ New ticket',15),
    shape('table','Tickets panel','rect',32,276,656,170,'#edf2f7','',16,8),
    shape('head','Table header','text',52,294,612,24,'#253a54','Ticket                                        Priority                         Status',14),
    shape('r1','Ticket row 1','text',52,342,612,22,'#34485f','#102 · Login issue                      High                            Open',14),
    shape('r2','Ticket row 2','text',52,392,612,22,'#34485f','#104 · Billing query                   Medium                       In progress',14)
  ]);
  sample.screenName='Ticket inbox';
  sample.layers.find(x=>x.id==='primary').target='create-ticket';
  sample.layers.find(x=>x.id==='cta').target='create-ticket';
  sample.screens=[{id:'create-ticket',name:'Create ticket',layers:[
    {...shape('back','Back to inbox','text',32,26,195,34,'#216de0','← Back to inbox',18),target:'main'},
    shape('title','Page title','text',32,104,620,48,'#182634','Create ticket',32),
    shape('label','Subject label','text',32,191,640,28,'#182634','Subject',17),
    shape('field','Subject field','rect',32,226,656,52,'#e7eef6','',16,8),
    shape('description','Description label','text',32,316,640,28,'#182634','Description',17),
    shape('details','Description field','rect',32,353,656,96,'#e7eef6','',16,8)
  ]}];
  function sanitizeLayer(v,w,h){
    const id=plain(v?.id,uid());
    const type=['text','ellipse','line','arrow'].includes(v?.type)?v.type:'rect';
    const width=n(v?.w,100,12,w),height=n(v?.h,42,12,h);
    return {...shape(id,plain(v?.name,type==='text'?'Text':'Rectangle'),type,n(v?.x,20,0,Math.max(0,w-width)),n(v?.y,20,0,Math.max(0,h-height)),width,height,color(v?.fill,type==='text'?'#172537':'#90bbff'),plain(v?.text,'',240),n(v?.font,16,8,72),n(v?.radius,0,0,80)),target:plain(v?.target)};
  }
  function sanitize(v){
    if(!v||typeof v.id!=='string'||!Array.isArray(v.layers))return null;
    const w=n(v.w,720,240,1280),h=n(v.h,500,200,960);
    const cleanLayers=values=>{const seen=new Set();return values.slice(0,maxLayers).map(x=>sanitizeLayer(x,w,h)).filter(x=>{if(seen.has(x.id))return false;seen.add(x.id);return true;});};
    const layers=cleanLayers(v.layers),ids=new Set(['main']);
    const screens=(Array.isArray(v.screens)?v.screens:[]).slice(0,7).filter(x=>x&&Array.isArray(x.layers)).map(x=>({id:plain(x.id,uid()),name:plain(x.name,'Screen')||'Screen',layers:cleanLayers(x.layers)})).filter(x=>!ids.has(x.id)&&ids.add(x.id));
    return {id:plain(v.id,uid()),name:plain(v.name,'Untitled design')||'Untitled design',w,h,layers,screens,screenName:plain(v.screenName,'Page 1')||'Page 1',updated:n(v.updated,0,0,Number.MAX_SAFE_INTEGER)};
  }
  let files=[];
  try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))files=saved.map(sanitize).filter(Boolean).slice(0,maxFiles);}catch{}
  function save(file){
    const item=sanitize(file);if(!item)return false;
    item.updated=Date.now();
    if(!files.some(x=>x.id===item.id)&&files.length>=maxFiles)return false;
    const next=[item,...files.filter(x=>x.id!==item.id)];
    try{localStorage.setItem(key,JSON.stringify(next));files=next;return true;}catch{return false;}
  }
  function open(id){
    const item=files.find(x=>x.id===id)||(id===sample.id?sample:null);return item?clone(item):null;
  }
  function create(name='Untitled design'){return {...base(uid(),plain(name,'Untitled design')||'Untitled design'),screenName:'Page 1',screens:[]};}
  function addScreen(file){if(file.screens.length>=7)return null;const item={id:uid(),name:'Page '+(file.screens.length+2),layers:[]};file.screens.push(item);return item;}
  function add(file,type,x,y){
    if(!file||file.layers.length>=maxLayers)return null;
    const label={text:'Text',rect:'Rectangle',ellipse:'Ellipse',line:'Line',arrow:'Arrow'}[type]||'Rectangle';
    const layer=sanitizeLayer({type,id:uid(),name:label+' '+(file.layers.length+1),text:type==='text'?'New label':'',x,y,w:type==='text'?180:120,h:['line','arrow'].includes(type)?12:type==='text'?36:70},file.w,file.h);
    file.layers.push(layer);return layer;
  }
  function update(file,id,props){
    const i=file?.layers.findIndex(x=>x.id===id);if(i==null||i<0)return null;
    const item=sanitizeLayer({...file.layers[i],...props,id},file.w,file.h);file.layers[i]=item;return item;
  }
  function spec(layer){
    if(!layer)return '';
    const values=['left: '+layer.x+'px;','top: '+layer.y+'px;','width: '+layer.w+'px;','height: '+layer.h+'px;'];
    if(layer.type==='text')values.push('color: '+layer.fill+';','font-size: '+layer.font+'px;');else values.push('background: '+layer.fill+';','border-radius: '+(layer.type==='ellipse'?'50%':layer.radius+'px')+';');
    return values.join('\n');
  }
  window.AvighnaFigmaModel={sampleId:sample.id,list:()=>clone(files),open,create,save,addScreen,add,update,spec,maxFiles,maxLayers};
})();
