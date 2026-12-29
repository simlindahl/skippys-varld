// Expand the world around the design rectangle, preserving its aspect ratio.
export function landscapeSize(w,h,designWidth,designHeight) {
  const width=Math.max(w,h), height=Math.min(w,h);
  const scale=Math.min(width/designWidth,height/designHeight);
  return {width,height,rotated:h>w,scale,
    worldWidth:Math.ceil(width/scale),worldHeight:Math.ceil(height/scale)};
}

export function mountLandscape(root,resize) {
  const old=root.style.cssText;
  const controller=new AbortController();
  const options={signal:controller.signal};
  function layout(){
    const w=innerWidth,h=innerHeight;
    if(!w||!h)return;
    const {width,height,rotated}=landscapeSize(w,h,1,1);
    Object.assign(root.style,{position:'fixed',left:'50%',top:'50%',
      width:width+'px',height:height+'px',margin:'0',
      transform:'translate(-50%,-50%)'+(rotated?' rotate(90deg)':'')});
    resize?.(width,height,rotated);
  }
  let requested=false;
  async function enter(e){
    if(requested||e.repeat||e.key==="Escape"||e.ctrlKey||e.altKey||e.metaKey)return;
    requested=true;
    try {
      if(!document.fullscreenElement)
        await document.documentElement.requestFullscreen?.();
    } catch { /* The rotated layout stays usable without fullscreen. */ }
    if(!controller.signal.aborted){
      try { await screen.orientation?.lock?.('landscape'); } catch {}
    }
  }
  addEventListener('resize',layout,options);
  document.addEventListener('fullscreenchange',layout,options);
  for(const name of ['click','keydown'])
    document.addEventListener(name,enter,{...options,capture:true});
  layout();
  return ()=>{controller.abort();root.style.cssText=old};
}
