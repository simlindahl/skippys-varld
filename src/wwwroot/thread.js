// The quilt and its stitches share the same 1600 × 900 coordinate system.
// IDs stay local even when a zoom briefly leaves two maps on screen.
let serial=0;
function layer(host,name,size='1600 900'){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 '+size);
 svg.setAttribute('preserveAspectRatio','none');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class',name);
 svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:1';
 host.prepend(svg);
 return svg;
}

function strand([x,y],[u,v]){
 const dx=u-x,dy=v-y;
 // The long crossing in the forest leaves a loop over the bridge.
 if(dx>520 && dy>270)return `M${x} ${y} C${x+190} ${y-40} ${u-325} ${v-125} ${u-180} ${v-170}
   c150 -47 23 -160 7 -70 C${u-185} ${v-170} ${u-45} ${v-210} ${u} ${v}`;
 const bend=Math.min(105,Math.hypot(dx,dy)*.26);
 if(Math.abs(dx)>Math.abs(dy))
  return `M${x} ${y} c${dx*.35} ${dy*.5+bend} ${dx*.72} ${dy*.5-bend} ${dx} ${dy}`;
 return `M${x} ${y} c${dx*.6-bend} ${dy*.32} ${dx*.35+bend} ${dy*.66} ${dx} ${dy}`;
}

function spool([x,y],id){
 return `<g transform="translate(${x} ${y}) rotate(-8)">
 <ellipse cy="41" rx="45" ry="15" fill="#613529" opacity=".36"/>
 <rect x="-43" y="20" width="86" height="25" rx="12" fill="#98532c"/>
 <ellipse cy="26" rx="43" ry="14" fill="#e1a15e" stroke="#fdd991" stroke-width="4"/>
 <rect x="-34" y="-32" width="68" height="62" rx="12" fill="#a70c46"/>
 ${Array.from({length:6},(_,i)=>`<path d="M-31 ${i*9-21} q30 15 62 -2" stroke="url(#yarn${id})" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}
 <rect x="-43" y="-42" width="86" height="26" rx="11" fill="#b77437"/>
 <ellipse cy="-39" rx="43" ry="15" fill="#f3bb76" stroke="#ffe0a2" stroke-width="4"/>
 <ellipse cy="-39" rx="14" ry="6" fill="#753519"/></g>`;
}

// Short diagonal ridges give the yarn a twist, without a texture fetch.
function ridges(path,length){
 let d='';
 for(let i=5;i<length-5;i+=10){
  const a=path.getPointAtLength(i-3),b=path.getPointAtLength(i+3);
  const x=b.y-a.y,y=a.x-b.x;
  d+=`M${Math.round(a.x+x)} ${Math.round(a.y+y)}q${5-x} ${-y} ${Math.round(b.x-a.x-2*x)} ${Math.round(b.y-a.y-2*y)}`;
 }
 return `<path d="${d}" stroke="#ff9aad" stroke-width="3" opacity=".64"/>`;
}

export function stitch(container,points,animate,onfinish){
 const svg=layer(container,'stitches'),id=++serial;
 const reveal=animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
 svg.innerHTML=`<defs>
 <linearGradient id="yarn${id}"><stop stop-color="#bf094b"/><stop offset=".44" stop-color="#ff597a"/><stop offset="1" stop-color="#d30955"/></linearGradient>
 <linearGradient id="steel${id}" x2="0" y2="100%"><stop stop-color="#627086"/><stop offset=".42" stop-color="#fff"/><stop offset="1" stop-color="#8998a9"/></linearGradient>
 </defs>`;
 for(let i=1;i<points.length;i++){
  const moving=reveal&&i===points.length-1,d=strand(points[i-1],points[i]);
  svg.insertAdjacentHTML('beforeend',`<path d="${d}" fill="none"/>`);
  const guide=svg.lastElementChild,len=guide.getTotalLength();
  svg.insertAdjacentHTML('beforeend',`
   ${moving?`<mask id="reveal${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900">
    <path d="${d}" stroke="white" fill="none" stroke-width="46" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${len}"/></mask>`:''}
   <g fill="none" stroke-linecap="round" ${moving?`mask="url(#reveal${id})"`:''}>
    <path d="${d}" stroke="#592039" stroke-width="26" opacity=".32" transform="translate(0 6)"/>
    <path d="${d}" stroke="#a60944" stroke-width="23"/>
    <path d="${d}" stroke="#e91a54" stroke-width="19" transform="translate(0 -1)"/>
    <path d="${d}" stroke="#ff5981" stroke-width="7" transform="translate(0 -5)"/>
    ${ridges(guide,len)}
   </g>`);
  if(!moving)continue;
  const mask=svg.querySelector('mask path');
  svg.insertAdjacentHTML('beforeend',`<g visibility="hidden">
   <path fill="url(#steel${id})" stroke="#5d4c50" stroke-width="2" fill-rule="evenodd"
    d="M0 -11Q-19 0 0 11L98 4L126 0L98 -4ZM1 0a10 4 0 1 0 20 0a10 4 0 1 0 -20 0"/>
   <path fill="none" stroke="#ed2559" stroke-width="6" d="M-14 1Q7 7 11 -3"/>
   <path fill="white" d="M74 -21L78 -5L92 -1L78 3L74 17L70 3L56 -1L70 -5Z"/>
  </g>`);
  const needle=svg.lastElementChild;
  let start;
  function sew(ms){
   if(!svg.isConnected)return;
   start??=ms;
   const t=Math.max(0,Math.min(1,(ms-start-180)/1450));
   const s=len*t*t*(3-2*t);
   const p=guide.getPointAtLength(s),q=guide.getPointAtLength(Math.min(s+18,len));
   const angle=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI;
   mask.setAttribute('stroke-dashoffset',len-s);
   const scale=Math.min(1,s/45,(len-s)/120);
   needle.setAttribute('visibility','visible');
   needle.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${angle}) scale(${scale} ${scale*(1+.18*Math.sin(t*35))})`);
   if(t<1)requestAnimationFrame(sew);
   else {
    needle.remove();mask.parentNode.remove();
    svg.querySelector('g[mask]').removeAttribute('mask');
    onfinish?.();
   }
  }
  requestAnimationFrame(sew);
 }
 if(points.length)svg.insertAdjacentHTML('beforeend',spool(points[0],id));
 if(animate&&(!reveal||points.length<2))queueMicrotask(()=>{if(svg.isConnected)onfinish?.()});
 return svg;
}

// Keep motion attached to the SVG nodes so leaving the map stops it.
function wobble(type,values,duration,delay=0){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return '';
 return `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${duration}s" begin="-${delay}s" repeatCount="indefinite"/>`;
}
export function swimmer(x,y,size,duck){
 const body=duck?'<image href="duck.webp" transform="scale(-1 1)" x="-46" y="-75" width="92" height="80"/>':
 `<path fill="#edc492" d="M-59 -43L-14 -34L-4 -73L58 -44L34 -4L-32 0Z"/>
 <path fill="#fff3cd" d="M-4 -73L29 -30L58 -44L34 -4L-22 -33Z"/>
 <path fill="#fff9e6" d="M-59 -43L29 -25L34 -4L-32 0Z"/>
 <path stroke="#b37c55" stroke-dasharray="4 4" stroke-width="2" fill="none" d="M-49 -36L-29 -6L28 -10"/>
 <path fill="#e33e62" d="M1 -40C-21 -48 -9 -61 -2 -54C3 -63 15 -53 1 -40Z"/>`;
 return `<g transform="translate(${x} ${y}) scale(${size})">
 <g>${wobble('translate','-14 0;-8 0;8 0;14 0;8 0;-8 0;-14 0',duck?6.8:10,duck?0:4)}
 <ellipse rx="47" ry="10" fill="#144c5b" opacity=".3"/>
 <g>${wobble('scale','1 1;1.09 1.24;1 1',2.4)}
 <path stroke="#ecfffc" opacity=".88" stroke-linecap="round" stroke-width="4" stroke-dasharray="22 9 10 5" fill="none" d="M-53 -8Q-92 9 -34 17M65 -4Q77 9 37 15M-21 22Q1 24 23 19"/>
 </g>
 <g>${wobble('translate','0 0;0 -3;0 -5;0 -2;0 2;0 3;0 0',duck?2:3)}
 <g>${wobble('rotate','-5;-2;4;6;4;-2;-5',duck?2.45:3.5)}${body}</g></g>
 </g></g>`;
}
function giggle(x,y,scale,phase){
 return `<g transform="translate(${x} ${y}) scale(${scale})">
 <ellipse rx="38" ry="9" fill="#432820" opacity=".38"/>
 <g>${wobble('rotate','0;0;0;0;-7;8;-9;7;0;0;0;0;0;0;0;0;0',4,phase)}
 <g>${wobble('scale','1 1;1 1;1 1;1 1;1.14 .85;.94 1.12;1.1 .9;.96 1.09;1 1;1 1;1 1;1 1;1 1;1 1;1 1;1 1;1 1',4,phase)}
 <image href="mushroom.webp" x="-80" y="-119" width="160" height="120"/>
 <path d="M-21 -33q5 -8 10 0M11 -33q5 -8 10 0" fill="none" stroke="#572a25" stroke-linecap="round" stroke-width="4"/>
 <path d="M-8 -29H9Q1 -9 -8 -29" fill="#542424"/>
 <ellipse cy="-22" rx="4" ry="2.5" fill="#f88571"/>
 </g></g></g>`;
}
export function wildlife(container,world){
 if(world!==-1&&world!==0)return;
 const svg=layer(container,'wildlife');
 if(world===-1){
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  svg.innerHTML=swimmer(585,478,.83,true)+swimmer(1053,463,.87,false);
 }else{
  svg.style.zIndex='0';
  svg.innerHTML=swimmer(1484,620,.98,true)+swimmer(1161,437,.67,false)+
   giggle(151,354,.55,1.4)+giggle(845,767,.48,1.1)+`
   <g transform="translate(621 384)">
    <ellipse rx="39" ry="10" fill="#523522" opacity=".42"/>
    <g>${wobble('rotate','-4;-3;1;4;5;3;1;-3;-4',5.5)}
     <svg x="-55" y="-109" width="110" height="110" viewBox="0 0 627 627" overflow="hidden">
      <image href="f-props.webp" width="1254" height="1254"/>
     </svg>
    </g>
   </g>`;
 }
 return svg;
}

export function wave(container){
 const svg=layer(container,'greeting','260 260'),id=++serial;
 svg.innerHTML=`<defs>
 <clipPath id="body${id}"><path d="M0 0H260V122H177Q214 166 171 211L260 215V260H0Z"/></clipPath>
 <radialGradient id="paw${id}" cx=".55" cy=".35" r=".65">
  <stop stop-color="#c5e464"/><stop offset="1" stop-color="#77912d"/>
 </radialGradient>
 </defs>
 <ellipse cx="134" cy="248" rx="69" ry="10" fill="#653428" opacity=".37"/>
 <g>${wobble('translate','0 0;0 0;0 0;0 0;0 -18;0 0;0 -8;0 0;0 0;0 0;0 0;0 0;0 0;0 0;0 0;0 0;0 0;0 0;0 0;0 0;0 0',3.6)}
 <g transform="translate(173 134)">
 <g>${wobble('rotate','0;-9;-42;-95;-74;-102;-75;-97;-67;-28;0;0;0;0;0;0;0;0;0;0;0',3.6)}
 <path d="M-11 0Q-7 -16 8 -6Q40 22 32 41Q12 56 -11 0" fill="url(#paw${id})" stroke="#748833" stroke-width="2"/>
 <ellipse cx="21" cy="33" rx="16" ry="18" fill="url(#paw${id})"/>
 <path d="M12 43l-1 5M21 45v5" stroke="#687e37" stroke-width="2" stroke-linecap="round"/>
 </g></g>
 <image href="idle.webp" width="260" height="260" clip-path="url(#body${id})"/>
 </g>
 <g transform="translate(223 53)">
 <g opacity="0">${matchMedia('(prefers-reduced-motion: reduce)').matches?'':'<animate attributeName="opacity" values="0;0;1;1;0;0;0;0;0;0;0" dur="3.6s" repeatCount="indefinite"/>'}
 ${wobble('translate','0 0;0 0;4 -10;12 -24;17 -47;17 -47;0 0;0 0;0 0;0 0;0 0',3.6)}
 <path fill="#f64d76" stroke="#fff1d2" stroke-width="3" d="M0 12C-38 -9 -9 -24 0 -12C16 -30 35 -6 0 12Z"/>
 </g></g>`;
 return svg;
}
