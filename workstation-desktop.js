/* Simulated engineering desktop. Only in-game apps are available. */
window.AvighnaWorkstation=(()=>{
 const tools=[
  ['files','File Explorer','Project workspace','','#ffcf57'],
  ['editor','VS Code','Edit the Meridian app','‹›','#c0a9f1'],
  ['photos','Photos','View the bundled training screenshot','▧','#f7b975'],
  ['paint','Paint','Free-draw scratchpad','✎','#ecb39e'],
  ['teamChat','Team Chat','Fictional team channels and threads','••','#d7c7fb'],
  ['mail','Mail','QA handoff and replies','✉','#9bcff6'],
  ['powerpoint','PowerPoint','Create and present practice slides','P','#d86747'],
  ['writer','MS Word','Simulated document editor','W','#3e79c9'],
  ['notepad','Notepad','Plain-text notes','≡','#f4ca83'],
  ['docs','Project Docs','Folder: CRS, SRS and API contract PDFs','','#ffcf57'],
  ['browser','Browser','Bundled training library','◉','#88c7ed'],
  ['github','GitHub','Open the local Meridian training repository','GH','#dedafb'],
  ['figma','Figma','Open Design and FigJam inside the in-game Browser','','#bba4ee'],
  ['devops','Docker Desktop','Containers, images, volumes and builds','','#1686e6'],
  ['apiClient','Postman','Compose, test and save Meridian requests','➚','#f3aa78'],
  ['swagger','Swagger UI','Read the Meridian API contract and try its endpoints','{}','#abd579'],
  ['database','Database Workspace','Query the Meridian SQLite practice database','▤','#92b9ed'],
  ['illustrator','Illustrator Practice','Draw and export vector artwork','Ai','#743100'],
  ['recycle','Recycle Bin','Restore your virtual files','♲','#a2d9e4'],
  ['dashboard','Work Dashboard','Sprint, tickets and report','▦','#b6d389'],
 ];
 // The GitHub mark is from Primer Octicons (see octicons-license.txt).
 const launcherMarks={
  powerpoint:'<circle cx="23.5" cy="20" r="15.5" fill="#f45b46"/><path d="M23.5 4.5A15.5 15.5 0 0 1 39 20H23.5z" fill="#ff9e45"/><path d="M23.5 4.5V20H8A15.5 15.5 0 0 1 23.5 4.5" fill="#e94041"/><path d="M23.5 20h15.5a15.5 15.5 0 0 1-15.5 15.5z" fill="#f15d48"/><rect x="1" y="18" width="18" height="18" rx="4" fill="#b81835"/><path d="M7 31v-8h3.4a2.55 2.55 0 1 1 0 5.1H8.7V31zm1.7-4.4h1.55a1.05 1.05 0 0 0 0-2.1H8.7z" fill="white"/>',
  swagger:'<circle cx="20" cy="20" r="18.5" fill="#85ea2d" stroke="#173645" stroke-width="1.7"/><path d="M14 11.5c-2.2 0-2.8.8-2.8 3v2.8c0 1.7-.7 2.7-2.2 2.7 1.5 0 2.2.9 2.2 2.7v2.8c0 2.2.6 3 2.8 3m12-17c2.2 0 2.8.8 2.8 3v2.8c0 1.7.7 2.7 2.2 2.7-1.5 0-2.2.9-2.2 2.7v2.8c0 2.2-.6 3-2.8 3" fill="none" stroke="#173645" stroke-width="2" stroke-linecap="round"/><path d="M16 20h.2m3.7 0h.2m3.7 0h.2" stroke="#173645" stroke-width="2.3" stroke-linecap="round"/>',
  github:'<rect width="40" height="40" rx="7" fill="#080d13"/><path fill="#f0f6fc" transform="translate(3 3) scale(2.125)" d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/>',
  illustrator:'<rect width="40" height="40" rx="8" fill="#330000"/><path fill="#ff9a00" d="M8 29 14.7 11h5.2l6.6 18H22l-1.4-4.2h-6.7L12.5 29zm7-7.7h4.6l-2.3-7zM28 16h4v13h-4z"/><circle cx="30" cy="12.2" r="2.1" fill="#ff9a00"/>',
  apiClient:'<circle cx="20" cy="20" r="19.5" fill="#ff6c37"/><path d="m8.8 31.4 2.9-3.5m2-2.1 11.4-13.2 3.4 3.1-12.7 11.6-3.9 1.6zm11.4-13.2 1.7-2 3.5 3.1-1.8 2m.1-6.2a2.05 2.05 0 0 1 2.9 2.9m-17.9 14 2.1.9" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="30.7" cy="9.3" r=".8" fill="#fff"/>',

  figma:'<path fill="#f24e1e" d="M13 2h7v12h-7a6 6 0 0 1 0-12Z"/><path fill="#ff7262" d="M20 2h7a6 6 0 0 1 0 12h-7Z"/><path fill="#a259ff" d="M13 14h7v12h-7a6 6 0 0 1 0-12Z"/><circle cx="26" cy="20" r="6" fill="#1abcfe"/><path fill="#0acf83" d="M13 26h7v6a6 6 0 1 1-7-6Z"/>',

  notepad:'<path fill="#1c718a" d="M5 8h29v25c0 2-1 4-3 4H8c-2 0-3-2-3-4z"/><path fill="#ebfbff" d="M8 30h26v4c0 1.7-1.1 3-3 3H9c-1.7 0-3-1.3-3-3v-3z"/><path fill="#be7550" d="M7 35h26v1.1c-.5.6-1.2.9-2 .9H9c-1.1 0-1.7-.4-2-1z"/><rect x="5" y="6" width="29" height="27" rx="2.6" fill="#50d1ea"/><path fill="#7feafb" d="M7.6 6h23.8c1.4 0 2.6 1 2.6 2v.9H5V8.5C5 7.1 6.2 6 7.6 6z"/><path fill="none" stroke="#176984" stroke-width="2.25" stroke-linecap="round" d="M10.2 8V5.4c0-1.2 1-2.1 2.2-2.1s2.2.9 2.2 2.1V8m1.9 0V5.4c0-1.2 1-2.1 2.2-2.1s2.2.9 2.2 2.1V8m1.9 0V5.4c0-1.2 1-2.1 2.2-2.1s2.2.9 2.2 2.1V8m1.9 0V5.4c0-1.2 1-2.1 2.2-2.1s2.2.9 2.2 2.1V8"/><path fill="none" stroke="#168ca6" stroke-width="1.7" stroke-linecap="round" d="M11 15h17m-17 5h17m-17 5h17"/>',
  recycle:'<path fill="#d1e8f4" d="m5 11 3 22c.3 2.2 2 3.4 4.4 3.6h15.2c2.4-.2 4.1-1.4 4.4-3.6l3-22z"/><path fill="#b0ccda" d="m22 12-1 24.6h6.6c2.4-.2 4.1-1.4 4.4-3.6l3-22z" opacity=".7"/><ellipse cx="20" cy="11" rx="15" ry="5" fill="#9cb9c8"/><path fill="#f5fbff" stroke="#a9bdcb" stroke-width=".9" d="m10 9 5-5 7 1 4 4-3 5-6-1-5 1z"/><path fill="#dcebf4" stroke="#a9bdcb" stroke-width=".9" d="m21 9 5-4 5 2 1 5-5 2-5-1z"/><path fill="none" stroke="#e8f6ff" stroke-width="1.5" d="M5.6 12.5c4.3 4.2 23 4.2 28.8 0"/><path fill="none" stroke="#7198ae" stroke-width=".8" d="M5 11l3 22c.3 2.2 2 3.4 4.4 3.6h15.2c2.4-.2 4.1-1.4 4.4-3.6l3-22"/><path fill="#216eaf" d="m19 17 3.5 2-1.3 2.4-.8-.5-1.1-1.8-1.6 2.7-2-1.2 1.5-2.6c.4-.7 1.1-1 1.8-1zm7.5 5.2 1.5 2.7c.4.7.2 1.5-.4 2.1l-3.7 1.7-1.3-2.4.8-.4 2.2-.1-1.6-2.7zm-10.8.9 2.7 1.4-.5.7-1.8 1.2 3.1.1v2.4l-3-.1c-.8 0-1.5-.6-1.7-1.4z"/>',
  paint:'<path fill="#1365c5" d="M18 5C8 5 2 12 2 20c0 9 7 15 15 15 5 0 7-2 7-5 0-2-2-3-2-5 0-3 3-4 6-4 4 0 7-2 7-5C35 9 27 5 18 5Z"/><path fill="#43a7ff" d="M18 5C8 5 2 12 2 20c0 6 4 10 9 12 2 1 5 1 8 0-2-2-2-5 0-8 3-5 8-5 12-7 2-1 3-2 3-4C32 8 26 5 18 5Z"/><circle cx="10" cy="15" r="3" fill="#f0486e"/><circle cx="17" cy="11" r="2.9" fill="#ffd457"/><circle cx="25" cy="13" r="2.9" fill="#4cdb9f"/><circle cx="8" cy="23" r="2.7" fill="#e7faff"/><circle cx="15" cy="28" r="2.5" fill="#bd89ff"/><path d="M25 30 36 14" stroke="#2a3c56" stroke-width="4.1" stroke-linecap="round"/><path d="M27 28 32 21" stroke="#d4e6f3" stroke-width="3.7" stroke-linecap="round"/><path fill="#ffbd7c" d="M27 28c-5-1-7 2-6 6 0 1-1 2-1 3 5 0 8-3 8-6z"/><path fill="#fc825c" d="M20 37c3-1 5-3 5-6l2 1c0 2-4 5-7 5z"/>',
  browser:'<path fill="#e2473e" d="M20 20 4.41 11a18 18 0 0 1 31.18 0Z"/><path fill="#f4c345" d="M20 20 35.59 11A18 18 0 0 1 20 38Z"/><path fill="#30a66a" d="M20 20v18A18 18 0 0 1 4.41 11Z"/><circle cx="20" cy="20" r="8.7" fill="#ddecff"/><circle cx="20" cy="20" r="7" fill="#287ace"/>',
  editor:'<path fill="#2888d9" d="M3 14.2 6.2 11l17 13.3v7.1L3 17.8Z"/><path fill="#32a2ef" d="m3 25.8 3.2 3.2 17-13.3V8.6L3 22.2Z"/><path fill="#70c6ff" d="m23.2 8.6 6.3-5.1 7.5 3.6v25.8l-7.5 3.6-6.3-5.1 6.3-3.5V12.1Z"/>',
 };
 function stampIcon(art,id,symbol){
  if(id==='devops'){
   const img=document.createElement('img');img.src='./docker-whale.svg';img.alt='';img.style.width='100%';img.style.height='100%';img.style.objectFit='contain';art.style.background='transparent';art.style.borderColor='transparent';art.style.boxShadow='none';art.append(img);return;
  }
  if(!Object.hasOwn(launcherMarks,id)){art.textContent=symbol;return;}
  art.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="100%" height="100%" focusable="false" aria-hidden="true">'+launcherMarks[id]+'</svg>';
  art.style.background='transparent';art.style.borderColor='transparent';art.style.boxShadow='none';
 }
 const $=id=>document.getElementById(id);
 let selected='',lastTap={id:'',at:0},dispatch=()=>{},allowSwitch=()=>true,closeBrowser=()=>{},refreshBrowser=()=>{},openBrowserDocument=()=>{},openPreview=()=>{},openRepoLink=()=>{};const running=new Set();
 function choose(id){selected=id;for(const icon of $('devDesktopIcons').querySelectorAll('button'))icon.setAttribute('aria-pressed',String(icon.dataset.app===id));$('devDesktopOpen').disabled=!selected;$('devDesktopOpen').textContent=id?'Open '+tools.find(x=>x[0]===id)[1]:'Open selected app';}
 function launch(id){
   if(!allowSwitch()||!tools.some(x=>x[0]===id))return;
   if(id==='figma'||id==='github'){launch('browser');if(document.body.dataset.devWindow==='browser')openBrowserDocument(id==='github'?'github-practice':'figma-practice');return;}
   lastTap={id:'',at:0};running.add(id);setStart(false);dispatch(id);
 }
 function setStart(open){$('devStartMenu').hidden=!open;$('devStart').setAttribute('aria-expanded',String(open));}
 function renderRunning(app){const list=$('devRunningApps');list.replaceChildren();for(const id of running){const b=document.createElement('button');b.type='button';b.textContent=tools.find(t=>t[0]===id)[1];b.title='Switch to '+b.textContent;b.setAttribute('aria-current',String(id===app));b.onclick=()=>launch(id);list.append(b);}}
 function enter(which,app){
   document.body.dataset.devApp=which;document.body.dataset.devWindow=app;
   $('devDesktop').hidden=which!=='desktop';$('devDocsPanel').hidden=which!=='docs';$('devWriterPanel').hidden=which!=='writer';$('devNotePanel').hidden=which!=='notepad';$('devPaintPanel').hidden=which!=='paint';$('devBrowserPanel').hidden=which!=='browser';
   $('devPowerPoint').hidden=which!=='powerpoint';
   $('devPhotos').hidden=which!=='photos';if(which==='browser')refreshBrowser();$('devRecyclePanel').hidden=which!=='recycle';
   if(which==='files')window.AvighnaWritingApps.refreshExplorer();if(which==='recycle')window.AvighnaWritingApps.refreshRecycle();
   const label=tools.find(t=>t[0]===app)?.[1];if(label)running.add(app);
   $('devAppWindowTitle').hidden=!label||!document.body.classList.contains('av-workstation');$('devAppWindowLabel').textContent=(label??'')+' / AVIGHNA OS';
   for(const [id,action] of [['devWindowMin','Minimize'],['devWindowClose','Close']]){const button=$(id);button.title=action+' '+(label??'app');button.setAttribute('aria-label',button.title);}
   setStart(false);renderRunning(app);
   const bar=$('devDesktopHome');bar.setAttribute('aria-current',which==='desktop'?'page':'false');
   if(which==='desktop'){window.AvighnaWritingApps.refreshDesktopFiles();lastTap={id:'',at:0};choose('');}
 }
 function activateOffice(active){document.body.classList.toggle('av-workstation',active);}
 function mountExtras(){window.AvighnaPaint.mount();}


 function mountBrowser(){
   const coach=window.AvighnaWorkCoach.mount();
   const figma=window.AvighnaFigmaPractice.mount($('devFigmaPractice'),{openEditor:()=>launch('editor')});
   let shownPublished='';const repoBridge=window.AvighnaGitHubBridge,repo=window.AvighnaGitHubPractice.mount($('devGitHubPractice'),repoBridge,{open:id=>go({type:'published',id}),share:link=>repoBridge.share(link)});
   const pdfPages={'crs-pdf':['CRS.pdf','crs',3],'srs-pdf':['SRS.pdf','srs',3],'api-pdf':['API Contract.pdf','api-contract',1],release:['Meridian Release Checklist.pdf','release-checklist',1]};
   const docs=[
    {id:'figma-practice',title:'Figma · Design Practice',body:'Open the fictional Meridian wireframe, edit layers and inspect layout measurements. Local simulation; no real Figma sign-in or sharing.',tags:'figma design practice ux ui wireframe handoff prototype inspector',figma:true},
    {id:'github-practice',title:'GitHub · Training repository',body:'Practice staging, committing, pushing, pulling and review in the simulated Meridian repository.',tags:'github git repository commits commit stage push pull merge pr hosting pages',repo:true},
    {id:'coach',title:'ChatGPT · Simulation',body:'Scripted Full Stack hints, not ChatGPT or an OpenAI service. Five free practice replies per day; no account or billing.',tags:'chatgpt chat gpt ai work coach assistant chatbot openai training help no billing',coach:true},
    {id:'crs-pdf',title:'Customer requirements (CRS.pdf)',body:'The original fictional customer requirements from Asha Rao.',url:'./docs/CRS.pdf',tags:'pdf crs customer requirements asha ba attachment',pdf:true},
    {id:'crs',title:'Client Requirements (CRS)',body:'What Meridian staff need to file and resolve facilities tickets.',url:'./docs/crs.html',tags:'customer client requirements brief tickets'},
    {id:'srs-pdf',title:'Software Requirements (SRS.pdf)',body:'PDF reading copy of the approved Meridian software requirements.',url:'./docs/SRS.pdf',tags:'software requirements specification srs pdf qa av-101 av-102',pdf:true},
    {id:'api-pdf',title:'Service Desk API Contract (PDF)',body:'PDF reading copy of the approved Meridian API contract.',url:'./docs/API-Contract.pdf',tags:'api endpoints contract pdf json request http',pdf:true},
    {id:'srs',title:'Software Requirements (SRS)',body:'Ticket validation, status filtering and what QA checks.',url:'./docs/srs.html',tags:'software requirements specification srs qa av-101 av-102'},
    {id:'api',title:'API Contract',body:'Fictional API paths, request fields and response codes for Meridian.',url:'./docs/api-contract.md',tags:'api endpoints contract json request http documentation',text:true},
    {id:'release',title:'Meridian Release Checklist (PDF)',body:'Developer self-check, QA, lead sign-off and the optional DevOps handoff.',url:'./docs/meridian-release-checklist.pdf',tags:'pdf release checklist qa handoff docker devops developer lead',pdf:true},
    {id:'docker',title:'Docker Compose · training guide',body:'Check service status and logs in the simulator’s Docker / DevOps app. It does not start real containers or use the host network.',tags:'docker compose containers logs devops terminal app-port setup install software',info:'From the in-game Desktop, open Docker / DevOps. Use the incident brief, logs and configuration to identify the service port mismatch before verifying the health endpoint.'},
    {id:'editor',title:'Code Editor · live preview',body:'Edit the Meridian portal. Use npm run dev in the simulated terminal to load your practice app here.',tags:'vs code vscode visual studio code editor ide frontend npm run dev software install',info:'Open Code Editor on the Desktop, select frontend.html and use npm run dev or dev run. These exact shortcuts start the in-game preview only; they do not run npm or a shell on your device.'},
    {id:'bi',title:'Power BI · software reference',body:'A real analytics product, represented here by a local reference only.',tags:'power bi powerbi analytics dashboard software download install',info:'Power BI is not installed or downloadable from this simulator. This entry is only a bundled search example; no external website or account is opened.'}
   ];
   const q=$('devBrowserQuery'),results=$('devBrowserResults'),display=$('devBrowserDisplay'),frame=$('devBrowserFrame'),suggest=$('devBrowserSuggestions'),home=$('devBrowserHome'),entry=$('devBrowserAddress'),strip=$('devBrowserTabs'),preview=$('devBrowserPreview');
   const pdfPreferenceKey='avighna-browser-pdf-preferences',pdfZoomChoices=[75,100,125,150,200];
   let viewingPdf=null,pdfPrefs={};
   try{pdfPrefs=JSON.parse(localStorage.getItem(pdfPreferenceKey)||'{}')||{};}catch{}
   const pdfWidth=1040,pdfHeight=1471,pdfGap=18;
   function setSlice(img,page,total){
    const top=(page-1)*(pdfHeight+pdfGap), full=total*pdfHeight+(total-1)*pdfGap;
    img.style.transform='translateY('+(-100*top/full)+'%)';
   }
   function updatePdf(resetScroll=false){
    if(!viewingPdf)return;const {id,filename,slug,count,page,zoom}=viewingPdf;
    const image=$('devPdfImage');
    $('devPdfTitle').textContent=filename;$('devPdfPage').value=String(page);$('devPdfPage').max=String(count);
    $('devPdfPageCount').textContent='/ '+count;$('devPdfPageCount').setAttribute('aria-label',count+' total pages');
    $('devPdfZoom').value=String(zoom);$('devPdfPages').style.setProperty('--pdf-zoom',String(zoom/100));
    $('devPdfPrev').disabled=page<=1;$('devPdfNext').disabled=page>=count;
    const url='./docs/'+slug+'-pages.webp';if(image.getAttribute('src')!==url)image.src=url;
    image.alt='Page '+page+' of '+count+' from '+filename;setSlice(image,page,count);
    for(const b of $('devPdfThumbs').querySelectorAll('button'))b.setAttribute('aria-current',String(Number(b.dataset.page)===page));
    if(resetScroll){$('devPdfScroll').scrollLeft=0;$('devPdfScroll').scrollTop=0;}
    pdfPrefs[id]={page,zoom};try{localStorage.setItem(pdfPreferenceKey,JSON.stringify(pdfPrefs));}catch{}
   }
   function selectPdfPage(page){if(!viewingPdf)return;viewingPdf.page=Math.max(1,Math.min(viewingPdf.count,Number(page)||viewingPdf.page));updatePdf(true);}
   function launchPdf(id,fixture){
    const [filename,slug,count]=fixture,pref=pdfPrefs[id]||{};
    const page=Number.isInteger(pref.page)?Math.min(count,Math.max(1,pref.page)):1,zoom=pdfZoomChoices.includes(pref.zoom)?pref.zoom:100;
    viewingPdf={id,filename,slug,count,page,zoom};
    const thumbs=$('devPdfThumbs');thumbs.replaceChildren();
    for(let n=1;n<=count;n++){
     const b=document.createElement('button'),paper=document.createElement('span'),image=document.createElement('img'),label=document.createElement('span');
     b.type='button';b.dataset.page=String(n);b.setAttribute('aria-label','Go to PDF page '+n);paper.className='sim-pdf-thumb';image.src='./docs/'+slug+'-pages.webp';image.alt='';setSlice(image,n,count);paper.append(image);label.textContent=String(n);b.append(paper,label);b.onclick=()=>selectPdfPage(n);thumbs.append(b);
    }
    $('devBrowserPdf').hidden=false;updatePdf(true);
   }
   let serial=0,current=0,revision=0,activeSuggestion=-1;
   const homeEntry=()=>({type:'home'});
   const tabs=[{id:serial,trail:[homeEntry()],idx:0}];
   const tab=()=>tabs.find(t=>t.id===current);
   const state=()=>tab().trail[tab().idx];
   const words=s=>s.toLowerCase().match(/[\p{L}\p{N}-]+/gu)||[];
   const ignore=new Set(['a','the','how','what','do','i','to','about','for','and','can','is','my','it','use','me','please','search','google','get','ask','open']);
   function matches(query){
    const tokens=words(query).filter(w=>!ignore.has(w));if(!tokens.length)return [];
    return docs.filter(d=>tokens.every(t=>words(d.title+' '+d.tags).some(w=>w===t||(t.length>=3&&w.startsWith(t)))));
   }
   const title=s=>s.type==='doc'?s.doc.title:s.type==='search'?s.query:s.type==='preview'?'Meridian app':s.type==='published'?'Published preview':'New tab';
   function go(s){const t=tab();t.trail.splice(t.idx+1);t.trail.push(s);t.idx=t.trail.length-1;render();}
   function newTab(){current=++serial;tabs.push({id:current,trail:[homeEntry()],idx:0});render();q.focus();}
   function closeTab(id){
    if(tabs.length===1){go(homeEntry());return;}
    const at=tabs.findIndex(x=>x.id===id);tabs.splice(at,1);if(current===id)current=tabs[Math.max(0,at-1)].id;
    render();strip.querySelector('[aria-pressed="true"]')?.focus();
   }
   function drawTabs(){
    strip.replaceChildren();for(const t of tabs){const wrap=document.createElement('div'),choose=document.createElement('button'),close=document.createElement('button');choose.type=close.type='button';
     wrap.className='sim-tab';choose.textContent=title(t.trail[t.idx]);choose.setAttribute('aria-pressed',String(t.id===current));choose.onclick=()=>{current=t.id;render();strip.querySelector('[aria-pressed="true"]')?.focus();};
     close.textContent='×';close.className='sim-tab-close';close.setAttribute('aria-label','Close '+choose.textContent);close.onclick=()=>closeTab(t.id);wrap.append(choose,close);strip.append(wrap);}
    const add=document.createElement('button');add.type='button';add.id='devBrowserNewTab';add.textContent='+';add.setAttribute('aria-label','New tab');add.onclick=newTab;strip.append(add);
   }
   function hideSuggestions(){suggest.hidden=true;activeSuggestion=-1;q.setAttribute('aria-expanded','false');}
   function accept(query){
    const value=String(query).trim().slice(0,140);
    const live=value.match(/^avighna:\/\/preview\/meridian\/([a-f0-9]{8})$/i);
    const github=/^(?:https?:\/\/)?(?:www\.)?github\.com(?:\/(?:avighna-training(?:\/meridian-service-desk)?\/?)?)?$/i.test(value);
    const design=/^(?:(?:https?:\/\/)?(?:www\.)?figma\.com\/?|avighna:\/\/training\/figma-practice)$/i.test(value);
    if(design)go({type:'doc',doc:docs.find(d=>d.figma)});
    else if(live)go({type:'published',id:live[1].toLowerCase()});
    else if(github)go({type:'doc',doc:docs.find(d=>d.repo)});
    else if(value)go({type:'search',query:value});else go(homeEntry());q.blur();
   }
   function suggestQuery(){
    const input=q.value.trim(),choices=input?matches(input).slice(0,4).map(d=>({label:d.title,run:()=>go({type:'doc',doc:d})})):docs.slice(0,3).map(d=>({label:d.title,run:()=>go({type:'doc',doc:d})}));
    if(input)choices.unshift({label:'Search locally: '+input,run:()=>accept(input)});
    suggest.replaceChildren();activeSuggestion=-1;
    for(const choice of choices){const b=document.createElement('button');b.type='button';b.textContent=choice.label;b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{choice.run();q.blur();};suggest.append(b);}
    suggest.hidden=!choices.length;q.setAttribute('aria-expanded',String(choices.length>0));
   }
   function addResult(d){const row=document.createElement('article'),head=document.createElement('small'),b=document.createElement('button'),p=document.createElement('p');head.textContent=d.coach?'Local training tool':d.info?'Local software reference':'Bundled company library';b.type='button';b.textContent=d.title;b.onclick=()=>go({type:'doc',doc:d});p.textContent=d.body;row.append(head,b,p);results.append(row);}
   async function render(){
    const ticket=++revision,s=state();drawTabs();hideSuggestions();
    const t=tab();$('devBrowserBack').disabled=t.idx===0;$('devBrowserNext').disabled=t.idx===t.trail.length-1;
    results.replaceChildren();$('devFigmaPractice').hidden=!(s.type==='doc'&&s.doc.figma);$('devGitHubPractice').hidden=!(s.type==='doc'&&s.doc.repo);$('devPublishedPreview').hidden=s.type!=='published';$('devBrowserPdf').hidden=true;$('devWorkCoach').hidden=!(s.type==='doc'&&s.doc.coach);results.hidden=s.type!=='search';display.hidden=true;frame.hidden=true;frame.removeAttribute('src');preview.hidden=s.type!=='preview';home.hidden=s.type!=='home';
    entry.dataset.page=s.type;
    q.value=s.type==='search'?s.query:s.type==='doc'?(s.doc.repo?'github.com/avighna-training/meridian-service-desk':'avighna://training/'+s.doc.id):s.type==='published'?'avighna://preview/meridian/'+s.id:s.type==='preview'?'avighna://local/meridian':'';
    if(s.type==='home'||s.type==='preview')return;
    if(s.type==='published'){if(shownPublished!==s.id){shownPublished=s.id;repoBridge.publishPreview(repo?.lookup(s.id));}return;}
    if(s.type==='search'){
      const matched=matches(s.query),reference=window.AvighnaBrowserReference,blocked=reference?.blocked(s.query)??/\b(?:download|install)(?:s|ing)?\b/i.test(s.query),heading=document.createElement('h2');heading.textContent='Results for “'+s.query+'”';results.append(heading);
      if(blocked){const warning=document.createElement('p');warning.className='sim-reference-blocked';warning.setAttribute('role','status');warning.textContent='Browser downloads and installs are blocked in this simulation. In-game work-file saves and exports are separate.';results.append(warning);}
      if(!matched.length){const tip=document.createElement('p');tip.textContent='No local results. Try “requirements”, “API”, “Docker”, “ChatGPT” or “GitHub”.';results.append(tip);}
      else matched.forEach(addResult);
      if(!blocked&&!matched.some(d=>d.figma)&&reference&&typeof reference.offer==='function')reference.offer(results,s.query,()=>ticket===revision&&state()===s);
      return;
    }
    const d=s.doc;if(d.figma){figma?.render();return;}if(d.repo){repo?.render();return;}if(d.coach){coach.announce();return;}if(d.info){display.hidden=false;display.textContent=d.title+'\n\n'+d.info;return;}
    if(d.text){display.hidden=false;display.textContent='Loading bundled reference…';try{const r=await fetch(d.url);if(!r.ok)throw Error();const v=await r.text();if(ticket===revision)display.textContent=v;}catch{if(ticket===revision)display.textContent='This bundled reference could not be opened.';}return;}
    if(d.pdf){
     const fixture=Object.hasOwn(pdfPages,d.id)?pdfPages[d.id]:null;
     if(!fixture){display.hidden=false;display.textContent='No local page rendering is available for this PDF.';return;}
     launchPdf(d.id,fixture);return;
    }
    frame.title=d.title;frame.setAttribute('sandbox','');frame.src=d.url;frame.hidden=false;
   }
   $('devBrowserSearch').onsubmit=e=>{e.preventDefault();if(activeSuggestion>=0&&!suggest.hidden&&suggest.children[activeSuggestion]){suggest.children[activeSuggestion].click();return;}accept(q.value);};
   q.oninput=suggestQuery;q.onfocus=()=>{q.select();suggestQuery();};q.onblur=e=>{if(!suggest.contains(e.relatedTarget))hideSuggestions();};
   q.onkeydown=e=>{
     if(e.key==='Escape'){hideSuggestions();return;}
     if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(suggest.hidden)suggestQuery();const items=[...suggest.children];if(!items.length)return;activeSuggestion=e.key==='ArrowDown'?(activeSuggestion+1)%items.length:(activeSuggestion<1?items.length-1:activeSuggestion-1);items.forEach((b,i)=>b.classList.toggle('sim-suggest-active',i===activeSuggestion));items[activeSuggestion].scrollIntoView({block:'nearest'});}
     if(e.key==='Tab'&&!suggest.hidden&&suggest.firstElementChild){e.preventDefault();suggest.firstElementChild.focus();}
   };
   suggest.addEventListener('focusout',e=>{if(!suggest.contains(e.relatedTarget)&&e.relatedTarget!==q)hideSuggestions();});
   $('devBrowserBack').onclick=()=>{if(tab().idx>0){tab().idx--;render();}};
   $('devBrowserNext').onclick=()=>{if(tab().idx<tab().trail.length-1){tab().idx++;render();}};
   $('devBrowserReset').onclick=()=>go(homeEntry());
   $('devPdfZoom').onchange=e=>{const zoom=Number(e.target.value);if(viewingPdf&&pdfZoomChoices.includes(zoom)){viewingPdf.zoom=zoom;updatePdf();}};
   $('devPdfPrev').onclick=()=>selectPdfPage(viewingPdf.page-1);$('devPdfNext').onclick=()=>selectPdfPage(viewingPdf.page+1);
   $('devPdfPage').onchange=e=>selectPdfPage(Math.round(Number(e.target.value)));
   $('devPdfPage').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();selectPdfPage(Math.round(Number(e.target.value)));}};
   $('devPdfToggle').onclick=()=>{const panel=$('devPdfThumbs'),button=$('devPdfToggle');panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));};
   $('devPdfScroll').onkeydown=e=>{if(!viewingPdf||!['ArrowLeft','ArrowRight'].includes(e.key))return;if(viewingPdf.zoom>100)return;e.preventDefault();selectPdfPage(viewingPdf.page+(e.key==='ArrowRight'?1:-1));};
   $('devBrowserHomeSearch').onsubmit=e=>{e.preventDefault();accept($('devBrowserHomeQuery').value);};
   for(const b of home.querySelectorAll('[data-local-query]'))b.onclick=()=>accept(b.dataset.localQuery);
   openBrowserDocument=id=>{const doc=docs.find(d=>d.id===id);if(doc)go({type:'doc',doc});};
   openRepoLink=link=>{const m=String(link).match(/^avighna:\/\/preview\/meridian\/([a-f0-9]{8})$/);if(m)go({type:'published',id:m[1]});};
   openPreview=()=>{if(state().type!=='preview')go({type:'preview'});};
   refreshBrowser=()=>{const s=state();if(s.type==='published')shownPublished='';render();};
   closeBrowser=()=>{shownPublished='';current=++serial;tabs.splice(0,tabs.length,{id:current,trail:[homeEntry()],idx:0});$('devBrowserHomeQuery').value='';coach.reset();render();};
   render();
 }

 function mount(callback,canSwitch){mountExtras();mountBrowser();window.AvighnaWritingApps.mount();
   dispatch=callback;allowSwitch=canSwitch||(()=>true);
   $('devWindowMin').onclick=()=>{if(allowSwitch())dispatch('desktop');};
   $('devWindowClose').onclick=()=>{if(!allowSwitch())return;const app=document.body.dataset.devWindow;if(!running.has(app))return;const finish=()=>{running.delete(app);if(app==='paint')window.AvighnaPaint.reset();if(app==='browser')closeBrowser();document.dispatchEvent(new CustomEvent('avighna-window-close',{detail:app}));dispatch('desktop');};if(app==='writer')window.AvighnaWritingApps.requestWriterClose(finish);else finish();};
   const icons=$('devDesktopIcons');const menu=$('devStartMenu');
   $('devStart').onclick=()=>setStart(menu.hidden);
   const clock=()=>{const now=new Date(),c=$('devDesktopClock');c.dateTime=now.toISOString();c.textContent=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});};clock();setInterval(clock,30000);
   for(const [id,title,desc,symbol,color] of tools){
    const button=document.createElement('button');button.type='button';button.className='desktop-icon';button.dataset.app=id;button.setAttribute('aria-pressed','false');
    const art=document.createElement('span');art.className='desktop-art'+((id==='files'||id==='docs')?' folder-art':id==='writer'?' writer-icon-art':'');stampIcon(art,id,symbol);art.style.setProperty('--tint',color);art.setAttribute('aria-hidden','true');
    const label=document.createElement('strong');label.textContent=title;
    const body=document.createElement('span');body.textContent=desc;
    button.title=desc;button.setAttribute('aria-label',title);button.append(art,label,body);icons.append(button);
    if(id==='recycle'){button.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('application/x-avighna-virtual-file')){e.preventDefault();e.dataTransfer.dropEffect='move';}});button.addEventListener('drop',e=>{const ref=e.dataTransfer?.getData('application/x-avighna-virtual-file');if(!ref)return;e.preventDefault();window.AvighnaWritingApps.recycleFromDesktop(ref);});}
    const shortcut=document.createElement('button');shortcut.type='button';shortcut.textContent=title;shortcut.onclick=()=>launch(id);menu.append(shortcut);
    button.addEventListener('click',e=>{
     if(e.detail===0){launch(id);return;} // Native keyboard/assistive activation.
     const at=performance.now(),second=lastTap.id===id&&at-lastTap.at<650;choose(id);
     if(second)launch(id);else lastTap={id,at};
    });
    button.addEventListener('dblclick',()=>{if(!$('devDesktop').hidden)launch(id);});
   }
   $('devDesktopOpen').addEventListener('click',()=>launch(selected));
 }
 return {mount,enter,activateOffice,launch,openPreview:()=>openPreview(),openBrowserDocument:(id)=>openBrowserDocument(id),openRepoLink:(link)=>openRepoLink(link),reloadView:()=>refreshBrowser()};
})();