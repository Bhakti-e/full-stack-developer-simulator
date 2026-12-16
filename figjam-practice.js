window.AvighnaFigJamPractice=(()=>{
  'use strict';
  const key='avighna-figjam-boards-v1';
  const sample={id:'meridian',name:'Meridian · Ticket triage',nodes:[
    {id:'a',type:'process',text:'Receive a new ticket',x:54,y:64},
    {id:'b',type:'decision',text:'Urgent issue?',x:292,y:64},
    {id:'c',type:'process',text:'Escalate to on-call',x:535,y:64},
    {id:'d',type:'sticky',text:'Otherwise, assign in the regular queue.',x:293,y:240}
  ],links:[['a','b'],['b','c'],['b','d']]};
  const uid=()=>crypto.randomUUID();
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
  const btn=(text,fn)=>{const n=el('button',text);n.type='button';n.onclick=fn;return n;};
  const clone=x=>JSON.parse(JSON.stringify(x));
  const size=()=>[144,84];
  function list(){try{const saved=JSON.parse(localStorage.getItem(key));return Array.isArray(saved)?saved.filter(b=>b&&Array.isArray(b.nodes)&&Array.isArray(b.links)):[];}catch{return [];}}
  function mount(host,back){
    let board=clone(sample),selected=null,connect=false,source=null,drag=null,dirty=false;
    const root=el('section',null,'fj-shell'),head=el('header',null,'fj-head'),scroller=el('div',null,'fj-scroll'),stage=el('div',null,'fj-stage'),toolbar=el('nav',null,'fj-toolbar'),feedback=el('div',null,'fj-feedback'),dialog=el('dialog',null,'fj-dialog'),saved=el('div',null,'fj-recent');
    const name=el('input');name.setAttribute('aria-label','Board name');name.maxLength=70;
    const editor=el('input');editor.placeholder='Select a shape to edit its text';editor.setAttribute('aria-label','Selected shape text');editor.maxLength=120;
    feedback.setAttribute('role','status');toolbar.setAttribute('aria-label','FigJam tools');
    const say=message=>feedback.textContent=message;
    const confirmChange=()=>!dirty||confirm('Leave the unsaved board changes?');
    function load(next){board=clone(next);selected=source=null;connect=dirty=false;render();say('Opened '+board.name+'.');}
    function write(){const copy={...board,name:name.value.trim()||'Untitled board'};const records=[copy,...list().filter(b=>b.id!==copy.id)];if(records.length>15){say('This browser already has 15 saved boards. Edit and save an existing board.');return;}try{localStorage.setItem(key,JSON.stringify(records));board.name=copy.name;dirty=false;say('Saved on this browser.');}catch{say('Could not save to this browser.');}}
    const save=btn('Save board',write);
    function add(type,text){if(board.nodes.length>=40){say('Board supports up to 40 shapes.');return;}const n={id:uid(),type,text,x:Math.max(8,Math.min(690,scroller.scrollLeft+28+(board.nodes.length%3)*32)),y:Math.max(8,Math.min(516,scroller.scrollTop+24+(board.nodes.length%5)*82))};board.nodes.push(n);connect=false;source=null;selected=n.id;dirty=true;render();editor.focus();editor.select();say('Added '+type+'.');}
    function recent(){saved.replaceChildren();const files=list();for(const b of files)saved.append(btn(b.name,()=>{if(confirmChange()){dialog.close();load(b);}}));if(!files.length)saved.append(el('p','No saved boards yet.'));dialog.showModal();}
    head.append(btn('← Figma Recents',()=>{if(confirmChange())back();}),el('strong','FigJam Practice'),name,btn('New board',()=>{if(confirmChange())load({id:uid(),name:'Untitled board',nodes:[],links:[]});}),btn('Example flow',()=>{if(confirmChange())load(sample);}),btn('Saved boards',recent),save);
    dialog.append(el('h2','Saved FigJam boards'),saved,btn('Close',()=>dialog.close()));
    const connectBtn=btn('↗ Connect',()=>{connect=!connect;source=null;render();say(connect?'Select the starting shape, then the destination.':'Connector tool closed.');});
    toolbar.append(btn('↖ Select',()=>{connect=false;source=null;render();say('Select or drag a shape.');}),btn('▭ Process',()=>add('process','Process step')),btn('◇ Decision',()=>add('decision','Decision?')),btn('▤ Sticky',()=>add('sticky','Add a note')),connectBtn,btn('Delete selected',()=>{if(!selected)return;board.nodes=board.nodes.filter(n=>n.id!==selected);board.links=board.links.filter(x=>!x.includes(selected));selected=source=null;dirty=true;render();say('Removed shape and its connectors.');}));
    editor.oninput=()=>{const item=board.nodes.find(n=>n.id===selected);if(!item)return;item.text=editor.value;stage.querySelectorAll('.fj-node').forEach(n=>{if(n.dataset.id===selected)n.firstChild.textContent=item.text;});dirty=true;};
    name.oninput=()=>{board.name=name.value;dirty=true;};
    scroller.append(stage);root.append(head,scroller,toolbar,editor,feedback,dialog);host.replaceChildren(root);
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');svg.classList.add('fj-links');svg.setAttribute('viewBox','0 0 850 620');svg.setAttribute('aria-hidden','true');
    function center(n){const [w,h]=size(n);return [n.x+w/2,n.y+h/2];}
    function drawLinks(){svg.replaceChildren();for(const [from,to] of board.links){const a=board.nodes.find(n=>n.id===from),b=board.nodes.find(n=>n.id===to);if(!a||!b)continue;const [x,y]=center(a),[xx,yy]=center(b),dx=xx-x,dy=yy-y,m=Math.hypot(dx,dy);if(m<2)continue;
      const edge=n=>{const [w,h]=size(n);return n.type==='decision'?1/(Math.abs(dx)/(w/2)+Math.abs(dy)/(h/2)):Math.min((w/2)/Math.abs(dx),(h/2)/Math.abs(dy));};const fa=edge(a),fb=edge(b);const sx=x+dx*fa,sy=y+dy*fa,ex=xx-dx*fb,ey=yy-dy*fb;if(fa+fb>=1)continue;
      const ax=dx/m,ay=dy/m,svgPath=document.createElementNS(ns,'path');svgPath.setAttribute('d',`M ${sx} ${sy} L ${ex} ${ey} M ${ex-12*ax+5*ay} ${ey-12*ay-5*ax} L ${ex} ${ey} L ${ex-12*ax-5*ay} ${ey-12*ay+5*ax}`);svg.append(svgPath);
    }}
    function select(id){if(connect){if(!source){source=id;say('Now select the destination shape.');}else if(source!==id){if(!board.links.some(l=>l[0]===source&&l[1]===id)){board.links.push([source,id]);dirty=true;}source=null;connect=false;say('Arrow connected.');}}selected=id;sync();}
    function sync(){name.value=board.name;const n=board.nodes.find(x=>x.id===selected);editor.disabled=!n;editor.value=n?.text||'';connectBtn.setAttribute('aria-pressed',String(connect));stage.querySelectorAll('.fj-node').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===selected)));drawLinks();}
    function render(){stage.replaceChildren(svg);for(const n of board.nodes){const b=btn('',()=>{if(!drag?.moved)select(n.id);});b.append(el('span',n.text));b.className='fj-node fj-'+n.type;b.dataset.id=n.id;place(b,n);stage.append(b);}sync();}
    function place(el,n){el.style.left=n.x+'px';el.style.top=n.y+'px';}
    stage.addEventListener('pointerdown',event=>{const el=event.target.closest('.fj-node');if(connect||!el||event.button!==0)return;const n=board.nodes.find(x=>x.id===el.dataset.id);drag={el,n,id:event.pointerId,x:event.clientX,y:event.clientY,sx:n.x,sy:n.y,moved:false};el.setPointerCapture(event.pointerId);});
    stage.addEventListener('pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<4)return;drag.moved=true;selected=drag.n.id;drag.n.x=Math.max(0,Math.min(706,drag.sx+dx));drag.n.y=Math.max(0,Math.min(536,drag.sy+dy));place(drag.el,drag.n);dirty=true;sync();});
    for(const type of ['pointerup','pointercancel'])stage.addEventListener(type,()=>setTimeout(()=>{drag=null;},0));
    root.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();e.stopPropagation();write();}});
    render();say('Try dragging a shape or use Connect to link two steps.');
  }
  return {mount};
})();
