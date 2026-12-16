export const starter = `services:
  app:
    build: .
    image: meridian-training:local
    environment:
      APP_PORT: "3000"
    ports:
      - "127.0.0.1:8080:8080"
    depends_on:
      - db
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: training-only
    volumes:
      - db-data:/var/lib/postgresql/data
volumes:
  db-data:
`;
const legacy = 'services:\n  app:\n    image: meridian-training:local\n    environment:\n      APP_PORT: "3000"\n    ports:\n      - "127.0.0.1:8080:8080"\n';
const imageApp = 'meridian-training:local', imageDb = 'postgres:16', volume = 'meridian_db-data';
const app = 'meridian-app-1', db = 'meridian-db-1';
const stamp = () => new Date().toISOString();
export const fresh = () => ({running:null,history:[],observedFailure:false,readLogs:false,complete:false,images:[],volumes:[],builds:[],sequence:0,dbActive:false,stopped:false,eventLog:[]});
function config(text){
 const trimmed=text.trim().replace(/\r/g,'');
 const mask=[/APP_PORT: ["']?(\d{1,5})["']?/,/127\.0\.0\.1:8080:(\d{1,5})/];
 const values=mask.map(r=>trimmed.match(r)?.[1]);
 if(values.some(v=>!v || +v<1 || +v>65535))return null;
 const normalize=s=>s.trim().replace(/\r/g,'').split('\n').map(l=>l.replace(/\s+#.*$/,'').trimEnd()).filter(l=>l.trim()&&!l.trimStart().startsWith('#')).join('\n')
  .replace(/APP_PORT: ["']?\d+["']?/, 'APP_PORT: PORT').replace(/127\.0\.0\.1:8080:\d+/,'127.0.0.1:8080:PORT');
 const format=normalize(text);
 if(format!==normalize(starter) && format!==normalize(legacy))return null;
 return {appPort:+values[0],target:+values[1],db:format===normalize(starter)};
}
function identity(state){ return (++state.sequence).toString(16).padStart(12,'0'); }
function addImage(state,name,size,replace=false){
 const found=state.images.find(x=>x.name===name);
 if(found&&!replace)return found;
 const image={name,size,id:identity(state),created:stamp()};
 state.images=state.images.filter(x=>x.name!==name).concat(image);
 return image;
}
function build(state){
 const image=addImage(state,imageApp,'42 MB',true);
 state.builds=[{name:'app',id:image.id,status:'Succeeded',created:stamp()},...state.builds].slice(0,24);
 return image;
}
function logs(state,service){
 if(!state.running || service==='db' && !state.running.db)return 'No container logs yet. Create the service first.';
 if(service==='db')return state.eventLog.join('\n');
 return 'app-1  | Meridian Service Desk starting\napp-1  | Listening on 0.0.0.0:'+state.running.appPort+'\napp-1  | Health endpoint ready at /health';
}
const validServices=/^(app|db)$/;
export function getDockerState(state){
 const run=state.running;
 return {
  containers:run?[{name:app,image:imageApp,status:state.stopped?'Exited':'Running',ports:state.stopped?'—':'127.0.0.1:8080 → '+run.target+'/tcp',id:run.appId,logs:logs(state,'app')},...(run.db?[{name:db,image:imageDb,status:state.dbActive?'Running':'Exited',ports:'5432/tcp (internal only)',id:run.dbId,logs:logs(state,'db')}]:[])]:[],
  images:state.images.map(im=>({...im,inUse:!!run && (im.name===imageApp ? run.imageId===im.id : im.name===imageDb && !!run.db)})),
  volumes:state.volumes.map(v=>({...v,inUse:v.name===volume&&!!run?.db})),
  builds:state.builds.slice(),
  healthy:!!run&&!state.stopped&&(!run.db||state.dbActive)&&run.appPort===run.target,
  incidentComplete:state.complete
 };
}
export function execute(state,line,text){
 const cmd=line.trim().replace(/\s+/g,' '),run=state.running;
 if(/^(help|docker --help)$/.test(cmd))return 'Meridian training engine · one allowlisted project, no host commands\n\n  docker compose config | build | pull\n  docker compose up -d [--build]\n  docker compose ps [-a] | logs [app|db]\n  docker compose start | stop | restart | down\n  docker image ls · docker volume ls\n  docker volume create NAME | rm NAME\n  curl -i http://localhost:8080/health\n  clear';
 if(cmd==='docker compose config'){
  const c=config(text);
  return c ? 'name: meridian\nservices:\n  app:\n    image: '+imageApp+'\n    environment:\n      APP_PORT: "'+c.appPort+'"\n    ports:\n      - target: '+c.target+'\n        published: "8080"\n        host_ip: 127.0.0.1'+(c.db?'\n  db:\n    image: '+imageDb+'\n    volume: db-data':'') : 'Invalid or unsupported training configuration. In this exercise, keep the supplied compose.yaml structure and edit APP_PORT or the container-side port.';
 }
 if(cmd==='docker compose build' || cmd==='docker compose build app'){
  return config(text)?'[+] Built '+imageApp+'  '+build(state).id:'Invalid training configuration. Run docker compose config.';
 }
 if(cmd==='docker compose pull' || cmd==='docker compose pull db'){
  if(!config(text)?.db)return 'No db service in the current training configuration.';
  const had=state.images.some(im=>im.name===imageDb);
  addImage(state,imageDb,'155 MB');
  return had?imageDb+': Image is up to date':imageDb+': Loaded from the bundled training registry';
 }
 if(/^docker compose up (?:-d(?: --build)?|--build -d)$/.test(cmd)){
  const c=config(text);
  if(!c)return 'Compose rejected the configuration. Run docker compose config to see what needs fixing.';
  const im=cmd.includes('--build')||!state.images.some(x=>x.name===imageApp)?build(state):state.images.find(x=>x.name===imageApp);
  let dbIsNew=false;
  if(c.db){
   addImage(state,imageDb,'155 MB');
   if(!state.volumes.some(v=>v.name===volume)){
    state.volumes.push({name:volume,created:stamp(),size:'1 MB'});
    dbIsNew=true;
   }
   if(!state.dbActive)state.eventLog=['db-1   | '+(dbIsNew?'Initializing the training database in db-data':'Existing training database found in db-data'),'db-1   | PostgreSQL ready to accept connections on port 5432'];
   state.dbActive=true;
  }else state.dbActive=false;
  const changed=!run||run.appPort!==c.appPort||run.target!==c.target||run.imageId!==im.id||!!run.db!==c.db;
  const start=!run||state.stopped;
  state.running={...c,appId:changed?identity(state):run.appId,dbId:c.db?(run?.dbId||identity(state)):undefined,imageId:im.id};
  state.stopped=false;
  return '[+] Running '+(c.db?'2/2':'1/1')+'\n'+(c.db?' ✔ Container '+db+'  Running\n':'')+' ✔ Container '+app+'  '+(!run?'Started':changed?'Recreated':start?'Started':'Running')+'\nCheck the published endpoint; a running container does not prove it is reachable.';
 }
 if(/^docker compose (?:start|stop|restart)$/.test(cmd)){
  if(!run)return 'No containers yet. Use docker compose up -d to create them.';
  const stop=cmd.endsWith(' stop'); state.stopped=stop; state.dbActive=!!run.db&&!stop;
  return (stop?'Stopped ':'Started ')+(run.db?db+' and ':'')+app+' with the existing configuration.';
 }
 if(/^docker compose (?:down)(?: --volumes| -v)?$/.test(cmd)){
  if(!run && !/ (-v|--volumes)$/.test(cmd))return 'No project containers to remove.';
  state.running=null;state.stopped=false;state.dbActive=false;state.eventLog=[];
  if(/ (-v|--volumes)$/.test(cmd))state.volumes=state.volumes.filter(v=>v.name!==volume);
  return 'Project containers and network removed. '+(/ (-v|--volumes)$/.test(cmd)?'Training volume removed.':'Named volumes kept.');
 }
 if(/^docker compose ps(?: -a| --all)?$/.test(cmd) || /^docker (?:ps|container ls)(?: -a)?$/.test(cmd)){
  const rows=getDockerState(state).containers.filter(c=>c.status==='Running'||/( -a| --all)$/.test(cmd));
  return 'NAME  STATUS  PORTS\n'+(rows.map(c=>[c.name,c.status,c.ports].join('  ')).join('\n')||'(no containers match)');
 }
 const req=cmd.match(/^docker compose logs(?: ([a-z]+))?$/);
 if(req&&(!req[1]||validServices.test(req[1]))){
  if(run&&(!req[1]||req[1]==='app')&&run.appPort!==run.target)state.readLogs=true;
  return req[1]?logs(state,req[1]):logs(state,'app')+(run?.db?'\n'+logs(state,'db'):'');
 }
 if(/^docker (?:image ls|images)$/.test(cmd))return 'REPOSITORY:TAG  IMAGE ID  SIZE\n'+state.images.map(im=>[im.name,im.id,im.size].join('  ')).join('\n');
 if(cmd==='docker volume ls')return 'DRIVER  VOLUME NAME\n'+state.volumes.map(v=>'local  '+v.name).join('\n');
 if(cmd.startsWith('docker image rm ')){
  const name=cmd.slice(16);const found=getDockerState(state).images.find(im=>im.name===name);
  if(!found)return 'No such local training image.';
  if(found.inUse)return 'Cannot remove an image used by an existing container. Remove the containers first.';
  state.images=state.images.filter(im=>im.name!==name);return 'Removed '+name;
 }
 const volumeCommand=/^docker volume (create|rm) ([a-zA-Z0-9][a-zA-Z0-9_.-]{0,63})$/.exec(cmd);
 if(volumeCommand){
  const [,operation,name]=volumeCommand;
  if(operation==='create'){
   if(state.volumes.some(v=>v.name===name))return name;
   if(state.volumes.length>=24)return 'Training volume limit reached (24). Remove an unused volume first.';
   state.volumes.push({name,created:stamp(),size:'0 B'});return name;
  }
  if(name===volume&&run?.db)return 'Cannot remove a volume used by an existing container. Remove the containers first.';
  if(!state.volumes.some(v=>v.name===name))return 'No such local training volume.';
  state.volumes=state.volumes.filter(v=>v.name!==name);return name;
 }
 if(/^docker volume (?:create|rm)(?: |$)/.test(cmd))return 'Enter a volume name with 1–64 letters, numbers, dots, underscores or hyphens. Start with a letter or number.';
 if(/^curl(?: -i)? http:\/\/(?:localhost|127\.0\.0\.1):8080\/health$/.test(cmd)){
  if(!run||state.stopped)return 'curl: (7) Failed to connect to localhost port 8080: connection refused';
  if(run.appPort!==run.target){
   state.observedFailure=true;
   return 'curl: (56) Connection reset by peer\nPort 8080 reaches the wrong container port. Check the published ports and application logs.';
  }
  if(run.db&&!state.dbActive)return 'HTTP/1.1 503 Service Unavailable\n{"status":"unavailable","dependency":"db"}';
  if(state.readLogs&&state.observedFailure)state.complete=true;
  return (cmd.includes(' -i ')?'HTTP/1.1 200 OK\nContent-Type: application/json\n\n':'')+'{"status":"ok","service":"meridian"}\n'+(state.complete?'Kabir: Verified. You reproduced the failure, checked the logs, fixed the mapping and verified the endpoint.':'Healthy. To finish the incident, first reproduce the original failure and check the logs.');
 }
 return 'Command isn’t supported in this training engine. Type help for available commands.';
}
const q=id=>document.getElementById(id);
const key='avighna-devops-shift-v1';
export function mountDevOps(){
 if(!q('devopsPanel'))return;
 let state=fresh(),text=starter;
 try{const s=JSON.parse(localStorage.getItem(key));if(s?.state&&Array.isArray(s.state.history)&&typeof s.text==='string'){
  state={...fresh(),...s.state}; text=s.text===legacy?starter:s.text;
  if(state.running&&!state.running.appId){
   const image=addImage(state,imageApp,'42 MB');
   state.running={...state.running,appId:identity(state),imageId:image.id};
  }
 }}catch{}
 const configEditor=q('opsConfig'),terminal=q('opsTerminal'),input=q('opsCommand'),status=q('opsProgress'),listeners=new Set();
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({state,text:configEditor.value}));}catch{}};
 const render=()=>{
  terminal.textContent=state.history.join('\n\n')||'Kabir left you an unreachable local deployment. Type help for the available commands.';
  terminal.scrollTop=terminal.scrollHeight;
  status.textContent=state.complete?'Shift complete: endpoint verified.':(state.observedFailure?'Failure reproduced. ':'')+(state.readLogs?'Container logs inspected. ':'')+(state.running&&!state.stopped?'App container is running.':'App container is not running.');
  q('opsDebrief').hidden=!state.complete;
 };
 function command(raw){
  const cmd=String(raw).slice(0,160).trim();if(!cmd)return '';
  let result='';
  if(cmd==='clear')state.history=[];
  else{result=execute(state,cmd,configEditor.value);state.history.push('$ '+cmd+'\n'+result);state.history=state.history.slice(-24);}
  save();render();
  for(const fn of listeners)fn();
  return result;
 }
 configEditor.value=text;configEditor.addEventListener('input',save);
 q('opsForm').addEventListener('submit',e=>{e.preventDefault();command(input.value);input.value='';input.focus();});
 for(const b of q('opsCommands').querySelectorAll('button'))b.addEventListener('click',()=>command(b.dataset.command));
 q('opsReset').addEventListener('click',()=>{if(!window.confirm('Reset this DevOps shift? Your development and QA work will stay saved.'))return;state=fresh();configEditor.value=starter;save();render();for(const fn of listeners)fn();});
 render();
 return {getState:()=>getDockerState(state),command,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);}};
}
