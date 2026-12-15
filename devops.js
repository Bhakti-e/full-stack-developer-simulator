export const starter = 'services:\n  app:\n    image: meridian-training:local\n    environment:\n      APP_PORT: "3000"\n    ports:\n      - "127.0.0.1:8080:8080"\n';
export const fresh = () => ({running:null, history:[], observedFailure:false, readLogs:false, complete:false});
function config(text){
 const appMatches=[...text.matchAll(/^\s*APP_PORT:\s*["']?(\d{1,5})["']?\s*(?:#.*)?$/gm)];
 const mapMatches=[...text.matchAll(/^\s*-\s*["']?127\.0\.0\.1:8080:(\d{1,5})["']?\s*(?:#.*)?$/gm)];
 if(appMatches.length!==1 || mapMatches.length!==1) return null;
 const appPort=+appMatches[0][1],target=+mapMatches[0][1];
 return appPort>0 && appPort<=65535 && target>0 && target<=65535 ? {appPort,target}:null;
}
export function execute(state,line,text){
 const command=line.trim().replace(/\s+/g,' ');
 const run=state.running;
 if(command==='help')return 'This workstation supports:\n  docker compose config\n  docker compose up -d\n  docker compose ps\n  docker compose logs app\n  curl http://localhost:8080/health\n  docker compose down\n  clear';
 if(command==='docker compose config'){
  const c=config(text);return c ? 'app: APP_PORT='+c.appPort+'\nports: 127.0.0.1:8080 → '+c.target : 'Invalid exercise configuration. Keep exactly one APP_PORT and one 127.0.0.1:8080:<container port> mapping.';
 }
 if(command==='docker compose up -d'){
  const c=config(text); if(!c)return 'Compose rejected the config. Run docker compose config to see what needs fixing.';
  const changed=!run||run.appPort!==c.appPort||run.target!==c.target;
  state.running=c;
  return '[+] Running 1/1\n ✔ Container meridian-app-1  '+(run?(changed?'Recreated':'Running'):'Started')+'\nTest the published endpoint; a running container does not prove traffic can reach the application.';
 }
 if(command==='docker compose ps'){
  return run?'NAME            STATUS    PORTS\nmeridian-app-1  Up        127.0.0.1:8080->'+run.target+'/tcp':'NAME            STATUS    PORTS\n(no running services)';
 }
 if(command==='docker compose logs app'){
  if(!run)return 'No container logs yet. Start the service first.';
  if(run.appPort!==run.target)state.readLogs=true;
  return 'app-1  | Meridian Service Desk starting\napp-1  | Listening on 0.0.0.0:'+run.appPort+'\napp-1  | Health endpoint ready at /health';
 }
 if(command==='docker compose down'){state.running=null;return '[+] Running 1/1\n ✔ Container meridian-app-1  Removed';}
 if(/^curl(?: -i)? http:\/\/(?:localhost|127\.0\.0\.1):8080\/health$/.test(command)){
  if(!run)return 'curl: (7) Failed to connect to localhost port 8080: connection refused';
  if(run.appPort!==run.target){
   state.observedFailure=true;
   return 'curl: (56) Connection reset by peer\nPort 8080 reaches the container, but no service accepts that connection. Check container logs and published ports.';
  }
  if(state.readLogs && state.observedFailure)state.complete=true;
  return (command.includes(' -i ')?'HTTP/1.1 200 OK\nContent-Type: application/json\n\n':'')+'{"status":"ok","service":"meridian"}\n'+(state.complete?'Kabir: Verified. You reproduced the failure, used the logs, fixed the port mismatch, and checked the endpoint.':'Endpoint is healthy. To finish the incident exercise, reproduce the broken configuration and read the service logs before fixing it.');
 }
 return 'Command isn’t part of this exercise. Type help for the available commands.';
}
const q=id=>document.getElementById(id);
const key='avighna-devops-shift-v1';
export function mountDevOps(){
 if(!q('devopsPanel'))return;
 let state=fresh(),text=starter;
 try { const saved=JSON.parse(localStorage.getItem(key)); if(saved?.state && Array.isArray(saved.state.history) && typeof saved.text==='string'){state=saved.state;text=saved.text;} }catch{}
 const configEditor=q('opsConfig'),terminal=q('opsTerminal'),input=q('opsCommand'),status=q('opsProgress');
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({state,text:configEditor.value}));}catch{}};
 const render=()=>{
  terminal.textContent=state.history.join('\n\n')||'Kabir left you a broken local deployment. Type help for the available commands.';
  terminal.scrollTop=terminal.scrollHeight;
  status.textContent=state.complete?'Shift complete: endpoint verified.':(state.observedFailure?'Failure reproduced. ':'')+(state.readLogs?'Container logs inspected. ':'')+(state.running?'Container running.':'Container not running.');
  q('opsDebrief').hidden=!state.complete;
 };
 configEditor.value=text;configEditor.addEventListener('input',save);
 q('opsForm').addEventListener('submit',e=>{
  e.preventDefault(); const cmd=input.value.trim(); if(!cmd)return;
  if(cmd==='clear')state.history=[];
  else {const result=execute(state,cmd,configEditor.value);state.history.push('$ '+cmd+'\n'+result);state.history=state.history.slice(-24);}
  input.value=''; save();render();input.focus();
 });
 for(const b of q('opsCommands').querySelectorAll('button'))b.addEventListener('click',()=>{input.value=b.dataset.command; q('opsForm').requestSubmit();});
 q('opsReset').addEventListener('click',()=>{if(!window.confirm('Reset this DevOps shift? Your development and QA work will stay saved.'))return;state=fresh(); configEditor.value=starter;save();render();});
 render();
}