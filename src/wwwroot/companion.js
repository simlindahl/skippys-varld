// Joint coordinates use half-resolution source pixels. The two illustrations
// have different poses, but share the same animation clock and gesture curves.
const poses={
 title:{
  width:876,height:448.5, neck:[690,218], heart:[665,348],
  base:'M0 0H673L670 54L628 91L624 94L606 131L620 191L662 220L771 207L804 291L876 300V449H0Z',
  head:'M598 145Q627 49 690 62Q777 69 777 166Q775 260 667 223Q581 196 598 145',
  ears:[[698,68,'M663 83Q705 -6 765 1Q853 1 852 63Q851 105 776 92L724 86Z'],
        [757,109,'M726 94Q865 77 875 209Q874 282 829 280Q795 281 782 208L756 141Z']],
  eyes:[[642,117,18,23],[715,145,29,30]],fur:[686,103],mouth:[657,178,27,21],
  paw:[727,242,'M723 222Q750 228 740 255Q708 281 668 281Q638 278 644 253Q669 220 723 222']
 },
 home:{
  width:836,height:470.5,neck:[649,198],heart:[620,277],
  base:'M526 256Q521 217 565 207Q562 177 594 179L679 191L688 227Q724 236 707 275L693 281L678 293L662 301Q631 344 595 314L572 318Q529 310 526 256',
  head:'M584 156Q598 103 636 95L648 78L654 85L657 77L662 86L672 81L673 94Q723 108 716 169Q708 216 659 210Q594 207 584 156',
  ears:[[681,100,'M651 103Q697 49 762 89Q812 124 795 155Q778 180 741 136L684 117Z'],
        [699,112,'M671 101Q745 89 782 175Q794 215 765 218Q735 222 719 160L690 122Z']],
  eyes:[[620,137,16,18],[681,151,18,19]],fur:[642,112],mouth:[642,180,17,13],
  paw:[675,233,'M671 216Q694 219 680 240Q656 259 632 248Q611 227 647 220Z']
 }
};
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const pulse=(t,start,peak,hold,end)=>ease((t-start)/(peak-start))*(1-ease((t-hold)/(end-hold)));
const blink=(t,start)=>pulse(t,start,start+.09,start+.14,start+.28);

function render(canvas,img,chair,p){
 const c=canvas.getContext('2d'),home=!!chair;
 const x0=home?505:0,y0=home?40:0;
 canvas.width=home?662:1752;canvas.height=home?600:897;
 c.setTransform(2,0,0,2,-2*x0,-2*y0);
 const parts=new Map([p.base,p.head,p.paw[2],...p.ears.map(e=>e[2])].map(d=>[d,new Path2D(d)]));
 function draw(path){
  c.save();c.clip(parts.get(path));c.drawImage(img,0,0,p.width,p.height);c.restore();
 }
 function joint(x,y,angle,sx=1,sy=1){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);c.translate(-x,-y);
 }
 // Upper and lower lids meet on a curved seam. Fur comes from the forehead.
 function face(closed,smile){
  for(const [x,y,w,h] of p.eyes){
   if(closed<.001)continue;
   joint(x,y,.23);
   c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.clip();
   const line=y-h+closed*h*2.08;
   c.beginPath();c.rect(x-w,y-h,w*2,line-y+h);c.clip();
   const [u,v]=p.fur;
   c.drawImage(img,(u-11)*2,(v-10)*2,44,40,x-w,y-h,w*2,h*2);
   c.restore();
   if(closed>.55){
    joint(x,y,.23);c.globalAlpha=ease((closed-.55)/.4);
    c.beginPath();c.moveTo(x-w*.68,y);c.quadraticCurveTo(x,y+h*.89,x+w*.68,y);
    c.lineWidth=home?3.3:4.7;c.lineCap='round';c.strokeStyle='#47251a';c.stroke();c.restore();
   }
  }
  if(smile>.001){
   const [x,y,w,h]=p.mouth;
   joint(x,y,.15);c.globalAlpha=smile;
   c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.clip();
   c.drawImage(img,home?1214:1230,home?312:291,24,24,x-w,y-h,2*w,2*h);
   c.strokeStyle='#532417';c.lineWidth=2.4;c.lineCap='round';c.beginPath();
   c.moveTo(x-w*.7,y-3);c.quadraticCurveTo(x,y+6,x+w*.7,y-3);c.stroke();c.restore();
  }
 }
 return (t,action,a,touch,age)=>{
  const laugh=touch==='belly'?pulse(age,0,.12,.76,1.08):0;
  const bounce=laugh*(.5+.5*Math.sin(19*age-1.6));
  const happy=touch==='face'?pulse(age,0,.19,.39,.78):0;
  const sleep=action==='sleep'?ease(a/1.15):action==='wake'?1-ease(a/.6):0;
  const hug=action==='hug'?pulse(a,.12,.55,1.28,1.98):0;
  const reach=action==='feed'?pulse(a,.12,.59,.79,1.34):0;
  const chew=action==='feed'?pulse(a,.61,.7,1.27,1.5)*(.5+.5*Math.cos((a-.75)*34)):0;
  const prep=action==='feed'||action==='hug'?pulse(a,0,.1,.13,.33):0;
  const wake=action==='wake'?pulse(a,.2,.58,.64,1.04):0;
  const breath=Math.sin(t*1.92-.32)*(1-.55*sleep);
  const nod=3*laugh-(home?10:6)*bounce+4*happy+2.7*sleep+3.8*hug+2.8*reach-2*prep-3*wake+1.6*chew;
  const tilt=-(home?.085:.037)*happy+.034*laugh*Math.sin(age*12)+.013*Math.sin(t*1.27)+.072*hug+.096*sleep-.05*reach-.033*wake;
  const close=Math.max(laugh,happy,sleep,hug,blink(t%8.7,1.8),blink(t%8.7,5.62),blink(t%8.7,5.97),
    action==='feed'?pulse(a,.64,.74,.87,1.04):0);
  c.clearRect(x0,y0,canvas.width/2,canvas.height/2);
  if(home){
   c.drawImage(chair,0,0,p.width,p.height);
   c.fillStyle='#4b132a60';c.beginPath();c.ellipse(611,310,78,13,0,0,Math.PI*2);c.fill();
  }
  joint(...p.heart,0,1+.025*(laugh-bounce)+.006*breath+.012*hug,1-.023*laugh+.037*bounce+.019*breath-.025*hug);
  draw(p.base);
  const [px,py,path]=p.paw;
  joint(px,py,.12*hug+.012*breath);draw(path);c.restore();
  c.save();c.translate(-4*reach-2*hug,nod-1.6*breath);
  joint(...p.neck,tilt);
  p.ears.forEach(([x,y,d],i)=>{
   const u=(t+2.4)%6.3-i*.14;
   const flick=.052*pulse(u,.1,.23,.26,.38)-.18*pulse(u,.24,.46,.54,.79)+.047*pulse(u,.61,.79,.81,1.05);
   const swing=(1-sleep)*(flick+.023*Math.sin(2.2*t-i*.7))+.13*sleep+.04*hug-.075*reach-.12*wake;
   const delay=touch==='ear'+i?0:.115;
   const beat=age-delay;
   const wag=touch.startsWith('ear')?(.28-.18*sleep)*pulse(beat,0,.12,.36,.95)*Math.sin(beat*16):0;
   const follow=wag-.085*bounce+.09*happy;
   // Both title ears sit against the image edge. Swing inward to keep the tips visible.
   const angle=home?swing+follow:Math.abs(follow)*.73+(i===0?.046-.46*swing:Math.max(0,swing));
   joint(x,y,angle);draw(d);c.restore();
  });
  draw(p.head);face(close,Math.max(hug,sleep,chew));
  c.restore();c.restore();c.restore();
 };
}

export function companion(host,kind,save){
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');canvas.className='companion';
 const home=kind==='home';
 let act='',began=0,touch='',tapped=-Infinity;
 const giggle=new Audio('giggle.mp3');
 giggle.volume=.82;
 function resetTouch(){
  touch='';tapped=-Infinity;
  giggle.pause();
 }
 const react=name=>{resetTouch();act=name;began=performance.now()};
 // Use the full illustration bounds, including the cropped edges of the room.
 const pose=poses[kind];
 const paths=pose.ears.map(e=>new Path2D(e[2]));
 const hit=document.createElement('canvas').getContext('2d');
 hit.lineWidth=home?30:48;
 function poke(e){
  if(!host.isConnected||e.target.closest('button,a,input,[role=button],.passage'))return;
  const r=host.getBoundingClientRect();
  if(!r.width||!r.height)return;
  const x=(e.clientX-r.left)*pose.width/r.width,y=(e.clientY-r.top)*pose.height/r.height;
  const inside=(cx,cy,w,h)=>((x-cx)/w)**2+((y-cy)/h)**2<=1;
  const face=home?inside(650,151,66,62):inside(682,149,93,89);
  const ear=paths.findIndex(d=>hit.isPointInPath(d,x,y)||hit.isPointInStroke(d,x,y));
  const belly=home?inside(603,257,88,65):inside(663,335,132,112);
  const zone=face?'face':ear>=0?'ear'+ear:belly?'belly':'';
  const now=performance.now();
  if(!zone||now-tapped<(zone===touch?450:120))return;
  touch=act==='sleep'?'ear1':zone;
  tapped=now;
  if(touch==='belly'&&save?.sound&&giggle.paused){
   giggle.currentTime=0;
   giggle.play().catch(()=>{});
  }
 }
 async function source(url){const img=new Image();img.src=url;await img.decode();return img}
 Promise.all([source(home?'nest.webp':'start-brand.webp'),home?source('chair.webp'):null]).then(([img,chair])=>{
  if(!host.isConnected)return;
  host.prepend(canvas);
  const paint=render(canvas,img,chair,poses[kind]);
  let last=-100,start=performance.now();
  function frame(ms){
   if(!canvas.isConnected)return;
   if(motion.matches)return;
   if(ms-last>=32){
    paint((ms-start)/1000,act,(ms-began)/1000,touch,(ms-tapped)/1000);last=ms;
   }
   pending=requestAnimationFrame(frame);
  }
  // Resume only when motion is enabled and the scene is still mounted.
  const observer=new MutationObserver(()=>{
   if(canvas.isConnected)return;
   motion.removeEventListener('change',resume);
   document.removeEventListener('click',poke,true);
   resetTouch();
   observer.disconnect();
  });
  document.addEventListener('click',poke,true);
  observer.observe(document.body,{childList:true,subtree:true});
  function resume(){
   cancelAnimationFrame(pending);
   frame(performance.now());
  }
  let pending;
  motion.addEventListener('change',resume);
  frame(start);
 }).catch(()=>canvas.remove());
 return react;
}
