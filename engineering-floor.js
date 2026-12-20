/* AVIGHNA Engineering floor: procedural 3D dressing on the existing renderer. */
window.AvighnaEngineeringDesign=(()=>{
 const colors={green:0x43b891,navy:0x142c3b,slate:0x526876,oak:0xa6754e,cloth:0x557178,white:0xeaf1ef,sky:0xb6d0db};
 function texture(T,w,h,paint){
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   paint(canvas.getContext('2d'),w,h);
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex;
 }
 function ink(ctx,text,x,y,size=18,color='#e9f5f2',weight='600'){ctx.fillStyle=color;ctx.font=weight+' '+size+'px system-ui,sans-serif';ctx.fillText(text,x,y);}
 function board(T,scene,x,y,z,w,h,paint){
   const map=texture(T,640,340,paint);
   const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
   board.position.set(x,y,z);scene.add(board);return board;
 }
 function decorate(T,scene){
   const {green,navy,slate,oak,cloth,white,sky}=colors;
   window.AvighnaWorkspace?.engrave(T,scene,false);
   const mats=new Map(), geoms=new Map();
   function material(color){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.74}));return mats.get(color);}
   function box(w,h,d,x,y,z,color,parent=scene){
     const key=[w,h,d].join(',');if(!geoms.has(key))geoms.set(key,new T.BoxGeometry(w,h,d));
     const mesh=new T.Mesh(geoms.get(key),material(color));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
   }
   // Outside the east-side glazing, low detail scenery reads clearly at a glance.
   for(let i=0;i<12;i++){
     const h=.65+((i*37)%13)*.23;
     box(.65,h,1.08,11.4+(i%3)*.52,h/2-.04,-8.2+i*1.4,i%3===0?0x6c8c9b:0x899da8);
   }
   for(let z=-7;z<8;z+=2){
     box(.16,.055,1.92,8.82,1.1,z+.84,navy);box(.16,.055,1.92,8.82,2.77,z+.84,navy);
   }
   // Each team pod uses sound-absorbing desk dividers, a pin board, and a simple carpet tile.
   const screens=texture(T,256,144,(c,w,h)=>{
     c.fillStyle='#10212d';c.fillRect(0,0,w,h);c.fillStyle='#243b4a';c.fillRect(0,0,w,24);
     ink(c,'MERIDIAN  /  SPRINT 04',10,16,10,'#a8e8db');
     for(let row=0;row<6;row++){
       c.fillStyle=['#63b9a8','#c2a4dc','#86a5b6'][row%3];c.fillRect(16+(row%3)*8,38+row*14,112-(row*11)%65,3);
     }
     c.fillStyle='#314b5d';c.fillRect(166,38,77,89);ink(c,'WORKSPACE',174,53,9);
     for(let row=0;row<4;row++){c.fillStyle='#678997';c.fillRect(176,66+row*14,50-row*5,2);}
   });
   const screenGeo=new T.PlaneGeometry(.82,.48), screenMat=new T.MeshBasicMaterial({map:screens});
   for(const z of [-4,0,4]) for(const x of [-5,1,5]){
     const student=x===1&&z===4;
     box(2.92,.015,2.45,x,.013,z+.36,student?0x49776f:0x576d72);
     box(2.31,.31,.065,x,1.09,z-.51,student?0x568f81:cloth);
     box(2.25,.035,.072,x,1.263,z-.505,0x809592);
     box(.22,.025,.165,x-.89,.905,z+.32,student?0xf5e0a4:0xb9d0d0);
     box(.012,.016,.145,x-.89,.920,z+.32,0x8b855d);
     box(.20,.08,.12,x+.98,.933,z+.24,navy);
     const screen=new T.Mesh(screenGeo,screenMat);screen.position.set(x-.55,1.23,z-.194);scene.add(screen);
   }
   // Put the player's identifier on the desk rather than floating above the monitor.
   box(.49,.036,.18,1.78,.91,4.34,0x6e5541);
   const deskPlate=board(T,scene,1.78,.985,4.40,.44,.145,(c,w,h)=>{
    c.fillStyle='#283d35';c.fillRect(0,0,w,h);ink(c,'YOUR DESK',45,124,83,'#ebf2df','800');ink(c,'JUNIOR DEVELOPER',45,230,45,'#bcd7c8');
   });
   deskPlate.name='Player desk plaque face';
   box(.475,.148,.044,1.78,.982,4.36,0x6e5541).name='Player desk plaque backing';
   if(!window.AvighnaOfficeLayout){
   // Meeting-room glass, door trim and wall panels make the floor look like a real shared space.
   for(const x of [-7.25,-6.2,-5.15,-4.1]){
     box(.05,2.6,.07,x,1.48,-6.25,navy);
     if(x< -4.2){const pane=box(1.00,2.48,.03,x+.51,1.48,-6.25,sky);
       pane.material=new T.MeshStandardMaterial({color:sky,transparent:true,opacity:.20,roughness:.14});}
   }
   box(3.28,.07,.07,-5.7,2.77,-6.25,navy);box(3.28,.07,.07,-5.7,.21,-6.25,navy);
   box(2.66,.11,.82,-5.7,.81,-7.12,oak);
   for(const x of [-6.64,-4.76])box(.09,.76,.51,x,.4,-7.12,navy);
   board(T,scene,-5.74,2.3,-6.202,1.54,.82,(c,w,h)=>{c.fillStyle='#17323f';c.fillRect(0,0,w,h);ink(c,'MEETING 01',42,155,70,'#cfede8','800');ink(c,'Engineering huddle',45,230,45,'#a8c8c8');});
   }
   board(T,scene,5.25,2.02,-7.86,3.1,1.64,(c,w,h)=>{
     c.fillStyle='#ecf0e8';c.fillRect(0,0,w,h);ink(c,'MERIDIAN  /  SPRINT BOARD',35,57,31,'#163b43','760');
     ['ASSIGNED','QA','RELEASE'].forEach((x,i)=>{const left=32+i*196;c.fillStyle='#d0ddd9';c.fillRect(left,85,184,220);ink(c,x,left+12,122,21,'#31545a');});
     c.fillStyle='#ffdea3';c.fillRect(45,144,150,48);c.fillStyle='#a9d8c6';c.fillRect(45,203,150,48);
     ink(c,'AV-101  Validation',53,173,17,'#274753');ink(c,'AV-102  Status filter',53,232,17,'#274753');
     ink(c,'Meera',245,172,19,'#31545a');ink(c,'Lead approval',441,172,19,'#31545a');
   });
   for(const z of [-6.4,6.1])for(const x of [-8.37,8.34]){box(.21,3.35,.21,x,1.64,z,slate);}
   const flat=new T.MeshBasicMaterial({color:0xf4f6ee});
   for(const z of [-6,-2,2,6]){
     const light=new T.Mesh(new T.BoxGeometry(.16,.015,3.65),flat);light.position.set(-2.9,3.32,z);scene.add(light);
   }
 }
 function dress(T,person,height,seated){
   const skin=new T.MeshStandardMaterial({color:0xc88c6f}), cloth=new T.MeshStandardMaterial({color:0x176d64}), white=new T.MeshStandardMaterial({color:0xeaf3eb}), dark=new T.MeshStandardMaterial({color:0x24313c});
   const joint=new T.SphereGeometry(.045,8,6),eye=new T.SphereGeometry(.014,7,6);
   function mesh(geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);person.add(m);return m;}
   for(const side of [-1,1]){
     mesh(eye,dark,side*.045,height+.395,.128);
     mesh(joint,skin,side*.255,height-(seated?.118:.21),seated?.075:.04);
     const strap=mesh(new T.BoxGeometry(.018,.19,.011),cloth,side*.038,height+.113,.135);strap.rotation.z=side*.22;
   }
   mesh(new T.BoxGeometry(.081,.119,.014),white,0,height-.025,.142);
   mesh(new T.BoxGeometry(.053,.012,.017),cloth,0,height-.004,.15);
 }
 const clear=(x,z)=>![-4,0,4].some(row=>[-5,1,5].some(col=>Math.abs(x-col)<1.40&&Math.abs(z-row)<.78));
 
 const coworkers=[
  {id:'rohan',x:1.1,z:3.05,name:'Rohan',role:'Technical Lead',line:'Morning. You own AV-101 and AV-102 this sprint. Read the handover at your desk before changing the sample ticket app. Meera will run QA; you do not own the release.'},
  {id:'meera',x:-5,z:-3,name:'Meera',role:'QA Engineer',line:'When you can reproduce the blank-title and status-filter issues, attach your project snapshot in our simulated mail. I’ll reply with the exact checks that passed or failed.'},
  {id:'nisha',x:5,z:-3,name:'Nisha',role:'Frontend Developer',line:'Hey, I’m Nisha, the frontend developer. Tell me which ticket you’re working on and I’ll give you a hint. If you’re ready to try it, I can open your workstation.'},
  {id:'kabir',x:5,z:5,name:'Kabir',role:'DevOps',line:'I own deployment, so you don’t need to touch it for these tickets. If you’re curious, visit my optional Docker lab. It’s a safe simulation, not a real container.'}
 ];
 let nearest=null;
 function updateNearby(x,z,actors){
   const distance=person=>{const p=actors?.get(person.id)?.position||person;return Math.hypot(x-p.x,z-p.z);};
   const next=coworkers.reduce((a,b)=>distance(b)<distance(a)?b:a);
   const active=distance(next)<=2.25?next:null;
   if(active===nearest)return;nearest=active;
   const button=document.getElementById('devOfficeSpeak');
   if(button){button.disabled=!nearest;button.textContent=nearest?'Talk to '+nearest.name+' [F]':'Talk to teammate [F]';}
 }
 function endConversation(){
   const panel=document.getElementById('officeConversation');if(panel)panel.hidden=true;
 }
 function bindConversations(openDesk,currentTicket){
   const el=id=>document.getElementById(id),speak=el('devOfficeSpeak'),panel=el('officeConversation');
   if(!speak||!panel)return;
   const coach=el('nishaCoaching'),topic=el('nishaTopic'),reply=el('nishaReply'),ask=el('nishaAsk');
   const hints={
    'AV-101':[
     'Start by reproducing the problem. In API Client, choose Check blank-title validation. What does your backend return, and what did the contract say it should return?',
     'Check the POST /api/tickets handler in backend.js. Find where it trims the title and description, then find the INSERT. Which line should prevent an invalid ticket from reaching the database?',
     'After editing, reload the practice backend and repeat the same blank-title request. Then try a valid ticket. A fix is useful only if the bad request fails and the good one still works.'
    ],
    'AV-102':[
     'Try a GET for resolved tickets while there is still an open ticket in the practice database. Should that open ticket appear in your results?',
     'Trace the selected status from the dropdown in frontend.html to the GET request, then check how backend.js uses the query parameter. Which of those two steps is missing?',
     'After editing, check Open, Resolved and All in the working preview. Share the changed build with Meera so she can test the result independently.'
    ]
   };
   let nextHint=0;
   const reset=()=>{nextHint=0;reply.textContent='';ask.textContent='Ask Nisha for a hint';ask.disabled=false;};
   topic.onchange=reset;
   ask.onclick=()=>{const lines=hints[topic.value];if(nextHint>=lines.length)return;reply.textContent=lines[nextHint++];ask.disabled=nextHint===lines.length;ask.textContent=ask.disabled?'No more hints for this ticket':'Ask for another hint';};
   function talk(){if(!nearest||el('devOffice').hidden||!panel.hidden)return;
    el('officePerson').textContent=nearest.name+' · '+nearest.role;el('officeBriefing').textContent=nearest.line;
    el('officePrompt').textContent=nearest.id==='nisha'?'Ask Nisha about the code, or have her open your workstation.':nearest.id==='rohan'?'Read the handover at your desk when you’re ready. If you’re stuck on code, find Nisha.':'Explore the floor or sit down when you’re ready.';
    el('officeOpenDesk').textContent=nearest.id==='nisha'?'Nisha, take me to my desk':'Sit at my workstation';
    coach.hidden=nearest.id!=='nisha';if(!coach.hidden){topic.value=currentTicket?.()||'AV-101';reset();}
    panel.hidden=false;el('officeCloseTalk').focus();
   }
   speak.onclick=talk;
   el('officeCloseTalk').onclick=()=>{endConversation();speak.focus();};
   el('officeOpenDesk').onclick=()=>{endConversation();openDesk();};
   window.addEventListener('keydown',e=>{if(el('devOffice').hidden||e.repeat)return;
     if(e.key.toLowerCase()==='f'&&panel.hidden){e.preventDefault();talk();}
     else if(e.key==='Escape'&&!panel.hidden){e.preventDefault();el('officeCloseTalk').click();}
   });
 }

 return {decorate,dress,clear,updateNearby,bindConversations,endConversation};
})();