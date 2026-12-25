(() => {
 const panel=document.createElement('aside');
 panel.id='install';
 panel.innerHTML='<span role="status">Förbereder offlinespel…</span><button hidden>Installera</button>';
 document.body.append(panel);
 const label=panel.firstChild,button=panel.lastChild;
 const status=text=>label.textContent=text;
 let promptEvent;
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();promptEvent=event;
  button.hidden=matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches||!!navigator.standalone;
 });
 window.addEventListener('appinstalled',()=>{button.hidden=true;promptEvent=null});
 button.onclick=async()=>{
  if(!promptEvent)return;
  const event=promptEvent;promptEvent=null;button.hidden=true;
  await event.prompt();
 };
 if(!('serviceWorker' in navigator)){status('Offlinespel saknas i den här webbläsaren');return}
 const sw=navigator.serviceWorker;
 let controller=sw.controller, pending=false, reloading=false;
 function applyIfSafe(){
  if(!pending||reloading||document.hidden)return;
  const screen=document.querySelector('#message');
  if(screen&&(screen.hidden||!screen.classList.contains('title')))return;
  reloading=true;
  location.reload();
 }
 sw.addEventListener('controllerchange',()=>{
  const next=sw.controller;
  if(controller&&next&&controller!==next)pending=true;
  controller=next;
  applyIfSafe();
 });
 window.addEventListener('skippy-title',applyIfSafe);
 async function setup(){
  try{
   const reg=await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
   const ready=()=>status('✓ Redo för offlinespel');
   function watch(worker){
    if(!worker)return;
    const onState=()=>{
     if(worker.state==='installed'&&reg.active)worker.postMessage('activate');
     if(worker.state==='activated')ready();
     if(worker.state==='redundant'){
      if(reg.active)ready();
      else status('Offlinespel kunde inte sparas. Öppna igen med internet.');
     }
    };
    worker.addEventListener('statechange',onState);
    onState();
   }
   function check(){
    applyIfSafe();
    if(reloading||!reg.active||reg.installing||navigator.onLine===false)return;
    reg.update().catch(()=>{}); // Keep the installed version on a poor connection.
   }
   if(reg.active)ready();
   reg.addEventListener('updatefound',()=>watch(reg.installing));
   watch(reg.installing||reg.waiting);
   check();
   window.addEventListener('online',check);
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  }catch{status(controller?'✓ Redo för offlinespel':'Offlinespel kunde inte aktiveras')}
 }
 setup();

})();

// Prefer manifest fullscreen. Some installed apps need an explicit user gesture.
(() => {
 const fullscreen=matchMedia('(display-mode: fullscreen)');
 const installed=fullscreen.matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 if(!installed)return;
 async function lock(){
  try{await screen.orientation?.lock?.('landscape')}catch{/* The rotation screen remains active. */}
 }
 async function enter(e){
  if(e.type==='keydown'&&!['Space','Enter'].includes(e.code))return;
  if(!fullscreen.matches&&!document.fullscreenElement&&document.fullscreenEnabled){
   try{await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch{}
  }
  lock();
  document.removeEventListener('click',enter,true);
  document.removeEventListener('keydown',enter,true);
 }
 lock();
 document.addEventListener('click',enter,true);
 document.addEventListener('keydown',enter,true);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)lock()});
 document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)lock()});
})();
