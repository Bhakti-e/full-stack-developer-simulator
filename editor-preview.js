const tags=new Set('main section article div span header footer nav aside h1 h2 h3 h4 h5 h6 p em b strong i small mark ul ol li dl dt dd blockquote pre code hr br table caption thead tbody tfoot tr th td details summary address time figure figcaption img a'.split(' '));
const copyAttrs=new Set('id class title role lang dir alt width height colspan rowspan datetime aria-label'.split(' '));
const skipTags=new Set(['script','noscript','iframe','object','embed','textarea','style','link','meta','svg','math','template','base']);
const localCSS=/^(?:\.\/)?([\w .-]+\.css)$/i;

export function localPage(source,getCSS){
 const tmpl=document.createElement('template');tmpl.innerHTML=String(source||'').slice(0,180000);
 const styles=[];
 for(const node of tmpl.content.querySelectorAll('style,link[rel~="stylesheet"]')){
  if(node.localName==='style')styles.push(node.textContent);
  else{const match=node.getAttribute('href')?.match(localCSS);if(match)styles.push(getCSS(match[1])||'');}
 }
 const result=document.createElement('div');
 let count=0;
 function visit(node,parent,depth){
  if(++count>5000||depth>80)return;
  if(node.nodeType===Node.TEXT_NODE){parent.append(document.createTextNode(node.data));return;}
  if(node.nodeType!==Node.ELEMENT_NODE||skipTags.has(node.localName))return;
  const out=tags.has(node.localName)?document.createElement(node.localName):parent;
  if(out!==parent){
   for(const attr of node.attributes){
    if(copyAttrs.has(attr.name)||attr.name==='style')out.setAttribute(attr.name,attr.value);
    // srcdoc resolves ordinary relative URLs against the containing page. Keep
    // only plain, same-document fragments and explicitly target this srcdoc.
    if(attr.name==='href'&&node.localName==='a'&&/^#[A-Za-z][A-Za-z0-9_-]{0,64}$/.test(attr.value))out.setAttribute('href','about:srcdoc'+attr.value);
    // srcdoc resolves ordinary relative URLs against the containing page. Keep
    // only plain, same-document fragments and explicitly target this srcdoc.
    if(attr.name==='href'&&node.localName==='a'&&/^#[A-Za-z][A-Za-z0-9_-]{0,64}$/.test(attr.value))out.setAttribute('href','about:srcdoc'+attr.value);
    // srcdoc resolves ordinary relative URLs against the containing page. Keep
    // only plain, same-document fragments and explicitly target this srcdoc.
    if(attr.name==='href'&&node.localName==='a'&&/^#[A-Za-z][A-Za-z0-9_-]{0,64}$/.test(attr.value))out.setAttribute('href','about:srcdoc'+attr.value);
    if(attr.name==='src'&&node.localName==='img'&&/^data:image\/(png|jpeg|webp|gif);base64,[a-z\d+/=]+$/i.test(attr.value))out.setAttribute('src',attr.value);
   }
   parent.append(out);
  }
  for(const child of node.childNodes)visit(child,out,depth+1);
 }
 for(const node of tmpl.content.childNodes)if(node.nodeType!==Node.ELEMENT_NODE||node.localName!=='title')visit(node,result,0);
 const css=styles.join('\n').slice(0,160000).replace(/<\/style/gi,'');
 return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'"><style>body{font:16px system-ui,sans-serif;margin:16px}'+css+'</style></head><body>'+result.innerHTML+'</body></html>';
}
