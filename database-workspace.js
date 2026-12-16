/* Independent, browser-local database practice for the Meridian app. */
import {schemaStarter} from './scenario.js?v=sprint2';

export function mountDatabase(){
 const panel=document.createElement('section');
 panel.id='devDatabasePanel';panel.hidden=true;
 panel.innerHTML=`<style>
 #devDatabasePanel{margin:16px auto;width:min(100% - 24px,1120px);color:#e8f0fa;background:#101c2b;border:1px solid #38516b;border-radius:12px;overflow:hidden;font:15px/1.5 system-ui,sans-serif}
 #devDatabasePanel[hidden]{display:none!important}
 #devDatabasePanel .db-title{padding:16px;background:#19334c}#devDatabasePanel h1,#devDatabasePanel h2,#devDatabasePanel p{margin:0 0 8px;color:inherit}#devDatabasePanel h1{font-size:24px}
 #devDatabasePanel .db-grid{display:grid;grid-template-columns:minmax(180px,26%) minmax(0,1fr)}
 #devDatabasePanel .db-meta,#devDatabasePanel form{padding:14px;min-width:0}#devDatabasePanel .db-meta{background:#142235}
 #devDatabasePanel .db-meta h2{font-size:16px}#devDatabasePanel .db-meta p,#devDatabasePanel .db-meta li{font-size:13px}
 #devDatabasePanel textarea{box-sizing:border-box;display:block;width:100%;min-height:110px;margin:5px 0 10px;padding:10px;background:#090f19;border:1px solid #6b8095;border-radius:5px;color:#f1f7ff;font:14px ui-monospace,monospace}
 #devDatabasePanel button{min-height:42px;border-radius:5px;margin:0 5px 5px 0}
 #devDatabasePanel .db-output{max-height:360px;overflow:auto;border:1px solid #38516b}
 #devDatabasePanel table{border-collapse:collapse;width:100%;text-align:left}#devDatabasePanel th,#devDatabasePanel td{padding:6px 8px;border:1px solid #27394b;overflow-wrap:anywhere}#devDatabasePanel th{background:#1b3650;position:sticky;top:0}
 @media(max-width:620px){#devDatabasePanel .db-grid{grid-template-columns:minmax(0,1fr)}}
 </style><div class="db-title"><h1>Database Workspace</h1><p>Meridian Service Desk · SQLite practice</p><p>Read-only fictional data. Separate from app preview and QA. No live server or PostgreSQL/MySQL/Oracle connection.</p></div>
 <div class="db-grid"><div class="db-meta"><h2>Schema: tickets</h2><p>id · title · description · priority · status</p><p>Priority: Normal or High. Status: Open or Resolved.</p><h2>Practice</h2><p>Find the High-priority tickets still Open. Compare the database result with the app’s status filter when working on AV-102.</p><button type="button" id="dbAll">List tickets</button><button type="button" id="dbCount">Count by status</button></div>
 <form><label for="dbQuery">SQLite query</label><textarea id="dbQuery" maxlength="4000" spellcheck="false" autocapitalize="off"></textarea><button type="submit">Run query</button><button type="button" id="dbStop" disabled>Cancel query</button><output id="dbStatus" role="status">Enter one SELECT or WITH query.</output><div class="db-output" id="dbOutput" hidden></div></form></div>`;
 document.getElementById('devopsPanel').after(panel);
 const $=id=>panel.querySelector('#'+id), query=$('dbQuery'), status=$('dbStatus'), output=$('dbOutput'), stop=$('dbStop'), form=panel.querySelector('form'), run=form.querySelector('[type=submit]');
 let worker=null,timer=0;
 const all='SELECT id, title, priority, status FROM tickets ORDER BY id;';
 query.value=all;
 $('dbAll').onclick=()=>{query.value=all;query.focus();};
 $('dbCount').onclick=()=>{query.value='SELECT status, COUNT(*) AS tickets FROM tickets GROUP BY status ORDER BY status;';query.focus();};
 function finish(message){
  clearTimeout(timer);worker?.terminate();worker=null;stop.disabled=true;run.disabled=false;status.textContent=message;
 }
 function render(columns,rows){
  const table=document.createElement('table'),head=table.createTHead().insertRow(),body=table.createTBody();
  table.setAttribute('aria-label','Query results');
  for(const title of columns){const cell=document.createElement('th');cell.scope='col';cell.textContent=title;head.append(cell);}
  for(const values of rows){const row=body.insertRow();for(const v of values)row.insertCell().textContent=v===null?'NULL':v instanceof Uint8Array?'[binary data]':String(v);}
  output.append(table);output.hidden=false;
 }
 stop.onclick=()=>finish('Query canceled.');
 document.addEventListener('avighna-window-close',e=>{if(e.detail==='database'&&worker)finish('Query canceled.');});
 form.onsubmit=e=>{
  e.preventDefault();if(worker)return;
  output.replaceChildren();output.hidden=true;
  const sql=query.value.trim();
  if(!/^(SELECT|WITH)\b/i.test(sql)){status.textContent='Only a read-only SELECT or WITH query is supported.';return;}
  try{
   worker=new Worker(new URL('./database-query-worker.js?v=1',import.meta.url));run.disabled=true;stop.disabled=false;status.textContent='Running query…';
   timer=setTimeout(()=>finish('Query timed out. Try fewer joins or a smaller result.'),5000);
   worker.onerror=()=>finish('The local database could not start. Please try again.');
   worker.onmessage=e=>{
    const {columns,rows,extra,error}=e.data;
    if(error){finish(error);return;}
    render(columns,rows);finish(extra?'Showing first 100 rows.':rows.length+' '+(rows.length===1?'row':'rows')+'.');
   };
   worker.postMessage({schema:schemaStarter,sql});
  }catch{finish('The local database is unavailable in this browser.');}
 };
}
