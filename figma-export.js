/* Turn a local wireframe into a self-contained, script-free HTML prototype. */
window.AvighnaFigmaExport=(()=>{
 'use strict';
 const escape=(v,max=240)=>String(v??'').slice(0,max).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const number=(v,fallback,min,max)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):fallback;
 const color=(v,fallback)=>/^#[0-9a-f]{6}$/i.test(v??'')?v:fallback;
 const pct=(value,base)=>+(100*value/base).toFixed(4);
 const frameStyle=(layer,w,h)=>{
  const width=number(layer.w,100,1,w),height=number(layer.h,42,1,h),x=number(layer.x,0,0,w-width),y=number(layer.y,0,0,h-height);
  const shape=layer.type,fill=color(layer.fill,shape==='text'?'#172537':'#90bbff');
  let css='left:'+pct(x,w)+'%;top:'+pct(y,h)+'%;width:'+pct(width,w)+'%;height:'+pct(height,h)+'%;';
  if(shape==='text')return css+'color:'+fill+';font-size:'+pct(number(layer.font,16,8,72),w)+'cqw;';
  css+='background:'+fill+';';
  if(shape==='ellipse')return css+'border-radius:50%;';
  if(shape==='arrow')return css+'clip-path:polygon(0 37%,89% 37%,89% 0,100% 50%,89% 100%,89% 63%,0 63%);';
  if(shape==='line')return css+'clip-path:inset(40% 0);';
  return css+'border-radius:'+pct(number(layer.radius,0,0,80),w)+'cqw;';
 };
 function generate(project){
  if(!project||!Array.isArray(project.layers))throw new TypeError('Open a design before making code.');
  const w=Math.round(number(project.w,720,240,1280)),h=Math.round(number(project.h,500,200,960));
  const pages=[{id:'main',name:project.screenName||'Page 1',layers:project.layers},...(Array.isArray(project.screens)?project.screens.slice(0,7):[])].filter(p=>p&&typeof p.id==='string'&&Array.isArray(p.layers));
  const ids=new Map(pages.map((p,i)=>[p.id,'screen-'+(i+1)]));
  const html=pages.map(p=>{
   const layers=p.layers.slice(0,60).filter(x=>x&&typeof x==='object').map(x=>{
    const link=ids.get(x.target);
    const type=['text','rect','ellipse','line','arrow'].includes(x.type)?x.type:'rect';
    const label=escape(x.name||x.text||'Go to screen',90),style=frameStyle(x,w,h);
    const attrs=' class="layer '+type+'" style="'+style+'"';
    const content=type==='text'?escape(x.text):'';
    if(link)return '    <a'+attrs+' href="#'+link+'" aria-label="'+label+'">'+content+'</a>';
    return '    '+(type==='text'?'<span'+attrs+'>'+content+'</span>':'<div'+attrs+'></div>');
   }).join('\n');
   return '  <section class="screen" id="'+ids.get(p.id)+'" aria-label="'+escape(p.name||'Screen',90)+'">\n'+layers+'\n  </section>';
  }).join('\n');
  const out='<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>'+escape(project.name||'Website prototype',90)+'</title>\n  <style>\n'
   +'    * { box-sizing: border-box; }\n'
   +'    body { margin: 0; min-height: 100vh; background: #e8edf3; font: 16px system-ui, sans-serif; }\n'
   +'    main { padding: clamp(8px, 3vw, 28px); }\n'
   +'    .screen { display: none; position: relative; width: min(100%, '+w+'px); aspect-ratio: '+w+' / '+h+'; margin-inline: auto; background: #fff; container-type: inline-size; overflow: hidden; }\n'
   +'    .screen:first-child, .screen:target { display: block; }\n'
   +'    main:has(.screen:not(:first-child):target) .screen:first-child { display: none; }\n'
   +'    .layer { position: absolute; display: block; overflow: hidden; }\n'
   +'    .text { white-space: pre; line-height: 1.25; font-weight: 650; }\n'
   +'    a.layer { text-decoration: none; cursor: pointer; }\n'
   +'    a.layer:focus-visible { outline: 2px solid #168dff; outline-offset: -2px; }\n'
   +'    .layer:not(a) { pointer-events: none; }\n'
   +'  </style>\n</head>\n<body>\n<!-- Prototype from the design canvas. Links navigate locally; there is no backend. -->\n<main>\n'
   +html+'\n</main>\n</body>\n</html>\n';
  if(out.length>98000)throw new RangeError('This design exceeds the simulator’s HTML file limit. Remove unused screens or layers and try again.');
  return out;
 }
 return {generate};
})();
