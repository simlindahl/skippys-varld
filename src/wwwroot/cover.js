// The regular HTML controls work immediately, even when WebGL is unavailable.
export function cover(message,reduce,portrait){
 const canvas=document.createElement('canvas'),button=message.querySelector('#resume');
 canvas.id='storybook';canvas.setAttribute('aria-hidden','true');
 const listeners=new AbortController();
 const on=(target,name,fn)=>target.addEventListener(name,fn,{signal:listeners.signal,passive:true});
 let active=false,failed=false,loading=false,dirty=true,scene,token,cleanup;
 let x=0,y=0,hover=false,down=false,dx=0,last=0,time=0;
 const enabled=()=>active&&!document.hidden&&!reduce.matches&&!portrait.matches&&!failed;
 function release(){
  canvas.remove();message.classList.remove('illustrated');
  scene?.dispose();token?.dispose();scene=token=null;
 }
 function fallback(error){
  failed=true;release();
  console.warn('Använder det stilla omslaget.',error);
 }
 async function start(){
  if(!enabled()||loading||scene)return;
  loading=true;
  try{
   const [{makeTitle},{playToken}]=await Promise.all([import('./title3d.js'),import('./playToken.js')]);
   if(!enabled())return;
   token=playToken();scene=makeTitle(canvas,token.render);
   message.prepend(canvas);dirty=true;
  }catch(error){fallback(error)}
  finally{loading=false}
 }
 function sync(){
  clearTimeout(cleanup);
  if(enabled()){dirty=true;last=0;start()}
  else{
   message.classList.remove('illustrated');
   down=hover=false;x=y=0;
   // Brief visits to the map should not repeatedly compile materials.
   if(scene)cleanup=setTimeout(release,1500);
  }
 }
 function point(e){
  if(!enabled())return;
  const r=message.getBoundingClientRect();
  x=2*(e.clientX-r.left)/r.width-1;y=2*(e.clientY-r.top)/r.height-1;
  hover=e.target===button;
  if(hover){
   const b=button.getBoundingClientRect();
   dx=2*(e.clientX-b.left)/b.width-1;
  }
 }
 on(message,'pointermove',point);
 on(message,'pointerdown',e=>{point(e);down=e.target===button});
 on(message,'pointerleave',()=>{x=y=0;hover=false});
 for(const name of ['pointerup','pointercancel'])on(window,name,e=>{
  down=false;if(e.pointerType==='touch'){x=y=0;hover=false}
 });
 on(canvas,'webglcontextlost',()=>fallback('WebGL'));
 on(document,'visibilitychange',sync);on(portrait,'change',sync);on(reduce,'change',sync);
 on(window,'resize',()=>{dirty=true});
 const bounds=new ResizeObserver(()=>{dirty=true});
 bounds.observe(button);bounds.observe(message);
 return {
  show(value){if(value!==active){active=value;sync()}},
  frame(ms){
   if(!enabled()||!scene||ms-last<32)return;
   try{
    if(dirty){
     const r=message.getBoundingClientRect(),b=button.getBoundingClientRect();
     if(!r.width||!b.width)return;
     scene.resize(r.width,r.height);
     token.fit(r.width,r.height,{x:b.left-r.left,y:b.top-r.top,width:b.width,height:b.height});
     dirty=false;
    }
    if(last)time+=Math.min(.08,(ms-last)/1000);
    last=ms;
    token.update(time,hover,down,dx);scene.draw(time,x,y);
    message.classList.add('illustrated');
   }catch(error){fallback(error)}
  },
  dispose(){active=false;clearTimeout(cleanup);listeners.abort();bounds.disconnect();release()}
 };
}
