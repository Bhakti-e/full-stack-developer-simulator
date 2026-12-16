/* In-game work coach: local canned guidance, no network, account or billing. */
window.AvighnaWorkCoach=(()=>{
 const key='avighna-full-stack-work-coach-usage',limit=5;
 const exhausted='Daily free practice limit reached. Come back tomorrow; paid access isn’t available in this playtest.';
 const rules=[
  [/\b(docker|compose|container|devops|health check|kabir)\b/i,'In the Docker / DevOps lab, check the simulated container status, then read the app logs. Compare the logged listening port with APP_PORT and the container-side port in the Compose config. After you fix the mismatch, run Start / apply config and check for HTTP 200.'],
  [/\b(qa|test plan|test cases?|regression|meera|handoff|fr[- ]?\d+)\b/i,'Reproduce each issue once before changing code. For AV-101, try an all-whitespace title and check it is rejected; for AV-102, try Open, Resolved and All. In Mail, send Meera a short note with what changed and attach the current project snapshot. Fix failed checks, then send the updated snapshot.'],
  [/\b(av[- ]?101|validation|trim|whitespace|blank title|description)\b/i,'AV-101 is a backend validation task. Check the trimmed title and description before saving; the SRS allows 1–100 and 1–500 characters respectively. Test empty, boundary and just-over-limit values. Look for the TODO in backend.js without changing the database schema.'],
  [/\b(av[- ]?102|filter|resolved|dropdown|select menu)\b/i,'AV-102 crosses frontend and backend. First inspect what the dropdown sends to GET /api/tickets. Compare its query to what backend.js reads, then check Open, Resolved and All with one known ticket of each status. Keep create and resolve working.'],
  [/\b(sql|sqlite|migration|database|query|parameters?)\b/i,'Inspect migration.sql in File Explorer to see the actual table and column names. It is read-only. Start with a SELECT to understand the rows, and pass user-entered values as SQL parameters rather than building SQL with string concatenation. Compare results against the API contract.'],
  [/\b(html|css|javascript|js|frontend|front-end|ui|browser preview|dev run|npm run dev|code editor)\b/i,'Start with frontend.html in File Explorer. Find the element you are changing, make one small edit, then enter npm run dev in Code Editor’s simulated terminal. The separate Browser window shows your actual preview. Try one expected input and one edge case.'],
  [/\b(api|backend|back-end|debug|request|response|endpoint|http|error|status code)\b/i,'Reproduce the failure in the local preview, then look at the API request trace. Compare the HTTP method, path and response with Project Docs → API contract, and find the matching handler in backend.js. Verify one expected success and one error before sending it to QA.'],
  [/\b(where to start|first task|assigned tickets|assignment|what should i do|what next)\b/i,'Start with the two tickets in Work Dashboard and read Asha’s requirements in Mail. Use Project Docs for the API contract, Code Editor for changes and Mail to hand them to Meera. Kabir’s DevOps exercise is optional.']
 ];
 const related=(text)=>rules.find(([pattern])=>pattern.test(text))?.[1]||'';
 let fallback={day:'',count:0};
 function today(){const d=new Date(),pad=x=>String(x).padStart(2,'0');return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
 function status(){
  const day=today();let data=fallback;
  try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&saved.day===day&&Number.isInteger(saved.count))data=saved;}catch{}
  return {day,count:data.day===day?Math.max(0,Math.min(limit,data.count)):0};
 }
 function tick(data){const updated={day:data.day,count:data.count+1};fallback=updated;try{localStorage.setItem(key,JSON.stringify(updated));}catch{}return updated;}
 function mount(){
  const $=id=>document.getElementById(id),input=$('devCoachInput'),thread=$('devCoachThread'),remaining=$('devCoachRemaining');
  function add(speaker,value){const message=document.createElement('article'),tag=document.createElement('strong'),body=document.createElement('p');message.className=speaker==='You'?'coach-message coach-user':'coach-message';tag.textContent=speaker;body.textContent=value;message.append(tag,body);thread.append(message);thread.scrollTop=thread.scrollHeight;}
  function announce(data=status()){const left=Math.max(0,limit-data.count);remaining.textContent=left===0?exhausted:left+' of '+limit+' free practice replies left today';}
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('devCoachForm').requestSubmit();}});
  $('devCoachForm').onsubmit=e=>{
   e.preventDefault();const prompt=input.value.trim().slice(0,600);if(!prompt)return;
   add('You',prompt);input.value='';const data=status();const reply=related(prompt);
   if(data.count>=limit){announce(data);add('Work Coach',exhausted);return;}
   if(!reply){announce(data);add('Work Coach','I only help with this Full Stack shift. Try a question about HTML/JavaScript, the Meridian API, SQL, QA or Kabir’s Docker lab. That didn’t use a reply.');return;}
   announce(tick(data));add('Work Coach',reply);
  };
  for(const b of document.querySelectorAll('[data-coach-prompt]'))b.onclick=()=>{input.value=b.dataset.coachPrompt;input.focus();};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)announce();});
  function reset(){thread.replaceChildren();input.value='';add('Work Coach','Ask me for a hint on today’s Meridian tickets, a debugging check, or how to send your work to QA. My responses are scripted for this game; this is not ChatGPT or any OpenAI service.');announce();}
  reset();return {announce,reset};
 }
 return {mount};
})();
