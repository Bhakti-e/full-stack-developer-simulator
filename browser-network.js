export function mountNetwork(root){
 const list=root.querySelector('select'), output=root.querySelector('pre'), entries=[];
 const safe=value=>{try{return (JSON.stringify(value,null,2)??'—').slice(0,5000);}catch{return 'Unavailable';}};
 function render(){
  const i=Number(list.value);const item=list.value===''?null:entries[i];
  if(!item){output.textContent='No requests captured. Interact with the Meridian preview first.';return;}
  const {method,path,status,time,body,result,error}=item;
  output.textContent=method+' '+path+'\n'+(error?'Backend error: '+error:status+' · '+Math.round(time)+' ms')+'\n\nRequest JSON\n'+safe(body)+'\n\nResponse JSON\n'+safe(result);
 }
 list.onchange=render;
 function refresh(){
  list.replaceChildren();
  if(!entries.length){list.append(new Option('No requests',''));list.disabled=true;}
  else{for(const [i,item] of entries.entries())list.append(new Option(item.method+' '+item.path+' · '+(item.error?'Backend error':item.status),String(i)));list.disabled=false;}
  render();
 }
 function clear(){entries.length=0;refresh();}
 root.querySelector('button').onclick=clear;
 return {capture(item){entries.unshift(item);if(entries.length>24)entries.pop();refresh();},clear};
}
