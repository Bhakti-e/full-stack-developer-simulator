// This worker runs learner code on the learner's own browser, never the host server.
let db,handle;
self.onmessage=async({data:m})=>{try{if(m.kind==='init'){
 importScripts('./sql-asm.js');
 const SQL=await initSqlJs();db=new SQL.Database();db.run(m.schema);
 // Limit API surface to parameterized SQL helpers. This is not a hardened hostile-code sandbox.
 const api={all:(s,p=[])=>{const q=db.prepare(s);try{q.bind(p);let out=[];while(q.step())out.push(q.getAsObject());return out}finally{q.free()}},run:(s,p=[])=>{db.run(s,p);return {changes:db.getRowsModified()}}};
 const fn=new Function('"use strict";\n'+m.code+'\nreturn typeof handle === "function" ? handle : null;')();if(!fn)throw Error('Define async function handle(req, db)');handle=req=>fn(req,api);self.postMessage({id:m.id,ok:true});
 }else if(m.kind==='request'){
 if(!handle)throw Error('Build backend first');const u=new URL(m.path,'https://avighna.invalid');const result=await handle({method:m.method,path:u.pathname,query:Object.fromEntries(u.searchParams),body:m.body});if(!result||!Number.isInteger(result.status)||result.status<100||result.status>599)throw Error('Return {status, body} with HTTP status');self.postMessage({id:m.id,result:{status:result.status,body:result.body??null}});
 }}catch(e){self.postMessage({id:m.id,error:String(e.message||e)})}};
