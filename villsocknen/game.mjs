import {createLoop} from './runtime/loop.mjs';
import {createInput} from './runtime/input.mjs';
import {createEffects} from './runtime/effects.mjs';
import {damp,pulse} from './runtime/feel.mjs';
const $=q=>document.querySelector(q), book=$('#book'),canvas=$('canvas'),c=canvas.getContext('2d');
const cast=new Image();cast.src='cast.webp';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const input=createInput({root:book,onDisconnect:pause,bindings:{
 left:{keys:['ArrowLeft','KeyA'],buttons:[14],axis:[0,-1]},
 right:{keys:['ArrowRight','KeyD'],buttons:[15],axis:[0,1]},
 use:{keys:['Space','Enter','KeyE'],buttons:[0]},pause:{keys:['Escape','KeyP'],buttons:[9]}
}});
const sound=createEffects({page:[['noise',450,2500,.52,.11]],drop:[['sine',520,890,.16,.18]],mail:[['triangle',410,1100,.36,.15],['sine',690,1390,.4,.09]],quack:[['sawtooth',430,210,.14,.045]]});
let muted=false;
const fx=key=>sound.play([key]);
const sin=Math.sin, clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
let launch=0;
let mode='cover',x=760,face=-1,v=0,t=0,steps=0,task=0,goal=null,auto=false,house=1240,fly=0,from,age=0,shy=false,particles=[],start=0;
const names=['Väck kvarnen med solbrevet','Skicka pappersbåten till ankungarna','Lämna hjärtbrevet till huset'];
const target=()=>[392,623,house-176][task];
const road=x=>639-35*Math.exp(-(((x-582)/109)**2))-6*Math.cos(x/140);
const colors=['#efa622','#208694','#be3726'];
const active=()=>mode==='play'&&!fly;
function setMode(m){
 mode=book.dataset.mode=m;$('#pause').hidden=m!=='play';
 $('#panel').hidden=!['pause','done'].includes(m);
 $('#cover').hidden=m!=='cover'&&m!=='opening';
 if(m==='pause'||m==='done'){
  const win=m==='done';
  $('h2').textContent=win?'Posten är framme!':'En liten rast';
  $('p').textContent=win?'Kvarnen är vaken, ankorna har fått en kapten och det blyga huset har fått sitt allra första brev.':names[task]||'Alla tre brev är framme.';
  $('#resume').textContent=win?'Spela igen':'Fortsätt';
 }
}
function begin(){
 sound.unlock();fx('page');setMode('opening');start=0;
 x=760;face=-1;v=t=steps=task=fly=age=0;house=1240;shy=auto=false;goal=null;particles=[];
 $('output').textContent=names[0];
}
function pause(){if(mode==='play')setMode('pause')}
function act(){
 sound.unlock();
 if(mode==='cover'||mode==='done')return begin();
 if(mode==='pause')return setMode('play');
 if(!active()||task===3)return;
 if(Math.abs(x-target())>87){goal=target();auto=true;return}
 fly=.001;from=[x+face*99,road(x)-98];v=0;goal=null;auto=false;fx('drop');
}
$('#open').onclick=$('#resume').onclick=act;
$('#pause').onclick=pause;
$('#volume').onclick=()=>{muted=!muted;sound.mute(muted);$('#volume').textContent=muted?'Ljud av':'Ljud på'};
addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
canvas.onpointerdown=e=>{
 sound.unlock();if(!active()||task===3)return;
 const r=canvas.getBoundingClientRect(),a=(e.clientX-r.left)*1600/r.width,b=(e.clientY-r.top)*900/r.height;
 if(Math.abs(a-target())<125 || (task===0&&a<500)||(task===1&&b>665)||(task===2&&a>house-245)|| (Math.abs(a-x)<88&&b>390))act();
 else{auto=false;goal=Math.max(86,Math.min(1500,a))}
};
function update(dt){
 const {pressed,held}=input.sample();
 if(pressed.has('pause')){if(mode==='pause')setMode('play');else pause();return}
 if(pressed.has('use'))act();
 if(mode==='opening'){
  start+=dt*(reduce.matches?6:1);
  if(start>=2.2)setMode('play');
  return;
 }
 if(mode!=='play')return;
 t+=dt;age+=dt;
 if(task===3&&age>3.1){setMode('done');return}
 if(task===2&&x>880&&!shy){shy=true;fx('quack')}
 house=damp(house,shy?1370:1240,5,dt);
 if(fly){
  fly+=dt*1.35;
  if(fly>=1){
   fly=0;age=0;fx('mail');pulse(60,.2);
   const [a,b]=dest();
   for(let i=0;i<24;i++)particles.push({a,b,u:0,k:i*2.4});
   if(task===1){launch=t;fx('quack')}
   task++;$('output').textContent=names[task]||'Posten är framme!';
  }
 }else if(task<3){
  let dir=Number(held.has('right'))-Number(held.has('left'));
  if(dir){goal=null;auto=false}
  if(auto)goal=target();
  if(goal!=null){
   dir=Math.sign(goal-x);
   if(Math.abs(goal-x)<6){x=goal;goal=null;dir=v=0;if(auto)act()}
  }
  v=damp(v,dir*335,25,dt);x=Math.max(86,Math.min(1510,x+v*dt));
  if(dir)face=dir;
  steps+=Math.abs(v)*dt*.042;
 }
 for(const p of particles)p.u+=dt;
 particles=particles.filter(p=>p.u<1);
}
function dest(){return [[365,404],[626,778],[house-95,493]][task]}
function at(x,y,r,fn){c.save();c.translate(x,y);c.rotate(r);fn();c.restore()}
function box(x,y,w,h,r,fill,line){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
 if(line){c.lineWidth=3;c.strokeStyle=line;c.stroke()}
}
function poly(points,fill){
 c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fillStyle=fill;c.fill();
}
function text(s,x,y,size,color='#633318'){
 c.fillStyle=color;c.textAlign='center';c.font='bold '+size+'px Georgia';c.fillText(s,x,y)
}
function letter(a,b,k,scale=1,angle=0){
 at(a,b,angle,()=>{
  c.scale(scale,scale);c.shadowColor='#ffad39';c.shadowBlur=22;
  box(-44,-29,88,58,5,'#fff2c6','#a25925');c.shadowBlur=0;
  poly([-42,-26,0,9,42,-26,0,16],'#ae6337');
  box(-15,-12,30,30,16,colors[k]);text(['☀','≈','♥'][k],0,11,23,'#fff4cd')
 })
}
function render(){
 const opening=mode==='opening',s=opening?start:mode==='cover'?0:3;
 const cover=$('#cover'),page=$('#turn');
 cover.style.transform='rotateY('+(-95*ease(s/.8))+'deg)';
 cover.style.visibility=s>.78?'hidden':'visible';
 page.style.display=s>.35&&s<1.38?'block':'none';
 page.style.transform='rotateY('+(-180*ease((s-.35)/1.03))+'deg)';
 const fold=(q,delay,tilt=0)=>{
  let f=ease((s-delay)/.73);
  $(q).style.transform='rotateX('+(82*(1-f))+'deg) rotateZ('+tilt+'deg)';
  $(q).style.opacity=clamp(f*4);
 };
 const jig=reduce.matches?0:1;
 fold('.sky',.52);fold('.path',.72);fold('.bank',.94);
 fold('#mill',.98,task===1?sin(age*12)*5*Math.exp(-age*2)*jig:0);
 $('#house').style.left=(house/16-15)+'%';
 fold('#house',1.22,jig*(sin(t*1.6)*1.3+(task===3?sin(age*10)*6:shy?sin(t*16)*(1370-house)*.06:0)));
 c.clearRect(0,0,1600,900);
 if(s<1.52||!cast.naturalWidth)return;
 c.globalAlpha=ease((s-1.52)/.65);
 const beat=jig*sin(t*3);
 if(task===0){text('z',352,220+beat*6,33,'#fff9ce');text('Z',384,177+beat*9,45,'#fff9ce')}
 else{
  for(const a of [298,357]){
   box(a-14,330,28,25,15,'#fff0c8','#674029');box(a-6,336,13,16,10,'#4d281b')
  }
  for(let i=0;i<9;i++){
   const u=(t*1.25+i/9)%1;
   box(192+sin(i*4)*47+28*u,498+75*u-34*sin(u*Math.PI),6,9,4,'#e3fbff')
  }
 }
 const boatX=620+(task>=2?clamp((t-launch)/5)*385:0);
 for(let i=0;i<3;i++){
  const a=boatX-96-74*i;
  c.drawImage(cast,627,627,627,627,a-52,705+5*jig*sin(t*3+i),103,103);
 }
 at(boatX,760+4*beat,.05*beat,()=>{
  poly([-65,-10,66,-10,35,23,-34,23],'#fff4c9');poly([-65,-10,35,23,-33,23],'#e1a15e');
  poly([-38,-10,0,-66,40,-10],'#ffda88');poly([0,-66,40,-10,0,-10],'#fff7dd')
 });
 const y=road(x),speed=Math.min(1,Math.abs(v)/290);
 c.fillStyle='#65372455';c.beginPath();c.ellipse(x,y,66,8,0,0,7);c.fill();
 at(x,y-jig*(12*Math.abs(sin(steps))*speed+beat*2),face*jig*(speed*.09*sin(steps)+.025*beat),()=>{
  c.scale(face,1);c.drawImage(cast,0,627,627,627,-100,-175,200,200);
  if(!fly&&task<3)letter(99,-98,task,.78,-.16)
 });
 if(task<3){
  const [a,b]=dest();
  if(fly)letter(from[0]+(a-from[0])*fly,from[1]+(b-from[1])*fly-185*sin(fly*Math.PI),task,1,-.28+fly*.52);
  else{
   const h=task===1?681:b-60;
   const marker=task===0?452:task===2?house-210:a;
   letter(marker,h+beat*6,task,1.05,-.09);
   poly([marker-13,h+47,marker+13,h+47,marker,h+62],'#fff9db')
  }
 }
 for(const p of particles){
  const r=150*p.u;
  at(p.a+r*Math.cos(p.k),p.b+r*sin(p.k)-125*p.u+145*p.u*p.u,p.k+p.u*4,()=>{
   const z=(1-p.u)*10;box(-z,-z,2*z,2*z,2,p.k%2>1?'#ffbf35':'#fffbdd')
  })
 }
 if(task===3)for(let i=0;i<4;i++)text('♥',house+65*sin(i*7),410-age*112+i*23,36,'#cc3b29');
 box(33,30,245,80,31,'#fff0c8','#975129');letter(85,70,Math.min(task,2),.86,-.1);
 for(let i=0;i<3;i++)box(146+40*i,57,25,25,16,i<task?'#b83621':'#f9dca0','#894423');
 c.globalAlpha=1;
}
await Promise.all([cast.decode(),Object.assign(new Image(),{src:'dawn.webp'}).decode()]);
createLoop({update,render}).start();
