/* Read-only local training query runner; no host or project-preview database. */
importScripts('./sql-asm.js');
const rows=[
 [101,'Replace east hall lamp','Fictional maintenance report','Normal','Open'],
 [102,'Restore reception network','Fictional connectivity report','High','Open'],
 [103,'Repair training room display','Fictional equipment report','Normal','Resolved'],
 [104,'Check basement leak sensor','Fictional facilities report','High','Open'],
 [105,'Repair badge reader','Fictional accessibility report','High','Resolved'],
 [106,'Replace meeting room chair','Fictional facilities report','Normal','Open']
];
self.onmessage=async({data:{schema,sql}})=>{
 let db,stmt;
 try{
  if(typeof sql!=='string'||sql.length>4000||!/^(SELECT|WITH)\b/i.test(sql.trim()))throw Error('Use a read-only SELECT or WITH query.');
  const SQL=await initSqlJs();db=new SQL.Database();db.run(schema);
  for(const row of rows)db.run('INSERT INTO tickets VALUES (?,?,?,?,?)',row);
  db.run('PRAGMA query_only=ON;');
  // prepare() compiles one SQL statement, never executes a trailing statement.
  stmt=db.prepare(sql);const columns=stmt.getColumnNames(), result=[];
  if(!columns.length)throw Error('Use a read-only SELECT or WITH query.');
  while(result.length<100&&stmt.step())result.push(stmt.get().map(v=>typeof v==='string'?v.slice(0,2000):v instanceof Uint8Array?null:v));
  self.postMessage({columns,rows:result,extra:result.length===100&&stmt.step()});
 }catch(e){self.postMessage({error:'Query not run: '+e.message});}
 finally{stmt?.free();db?.close();}
};
