import {sewMenu,sewHud,patch} from './icons.js';
import {welcome} from './welcome.js';
import {atlas} from './atlas.js';
import {sweet} from './sweet.js';
import {dream} from './dream.js';
import {furnish} from './home.js';
import {forest,rimLight} from './forest.js';
const worlds=[
 ['Fnisskogen','Herr Hicka','Hicka bort tre bubblor','Morgongläntan','Fjärilsdalen','Trädtopparna'],
 ['Godislandet','Prinsessan Pudding','Studsa på puddingen','Kolakroken','Kakbacken','Sockervaddsbron'],
 ['Bubbelbukten','Kapten Bläckfis','Lossa tre knutar','Korallrevet','Manetdansen','Pärlströmmen'],
 ['Kuddhimlen','Snarkus Maximus','Väck nallen','Får på vift','Fjäderfallet','Drömflykten'],
 ['Månskensslottet','Muffelmonstret','Ge bort tre hjärtan','Spökparaden','Stjärntrappan','Sista skuttet'],
 ['Kattens dockskåp','Fröken Trassel','Rulla ihop tre garnnystan','Kuddkojan','Garnhissen','Leksaksloftet']
];
// Obstacle centers and heights are shared with the physics engine.
const routes=[
 [[910,69],[1820,69]],[[730,72],[1250,95],[1610,108],[2250,68],[2690,88]],[[690,80],[1390,90],[1900,75],[3220,95],[3810,80]],
 [[800,76],[1420,110],[2010,70]],[[625,82],[1120,95],[1760,85],[2310,105],[3020,75]],[[725,93],[1350,114],[3260,110],[3840,80],[4380,112]],
 [[770,80],[1640,110],[2360,122]],[[880,98],[1780,126],[3160,105],[3910,115]],[[740,100],[1460,128],[2200,115],[3020,105],[3830,98],[4550,124]],
 [[680,88],[1290,115],[1940,110],[3260,95]],[[780,115],[1340,126],[2060,130],[2600,100],[3240,110]],[[750,96],[1440,126],[3200,90],[3890,122],[4540,116],[5120,90]],
 [[720,100],[1250,129],[1840,95],[2510,120],[3110,138]],[[810,108],[1720,133],[3200,100],[3760,122],[4320,99]],[[700,98],[1270,124],[1920,139],[3260,110],[3890,144],[4500,129],[5200,102]]
];
// Each beat gives the distance to the next obstacle and its height.
// A negative height marks a lift. Close pairs form steps or a longer tabletop.
const tails=[
 [[690,68],[670,85],[590,76],[660,96]],
 [[610,80],[500,98],[385,74],[590,115],[520,84]],
 [[580,90],[380,-70],[490,115],[330,85],[620,-82],[430,95]],
 [[590,80],[395,115],[610,-78],[520,115],[350,95],[480,122]],
 [[510,90],[310,125],[610,-85],[380,110],[490,88],[300,125],[530,100]],
 [[560,-80],[420,119],[290,92],[540,100],[300,140],[560,-88],[470,120]],
 [[590,80],[255,145],[560,-86],[440,118],[250,85],[590,-94],[450,130]],
 [[560,-85],[410,90],[230,145],[500,135],[220,90],[560,-95],[430,125],[295,150]],
 [[490,105],[220,148],[490,-88],[370,99],[225,130],[460,-100],[390,95],[230,154],[480,120]],
 [[525,94],[164,146],[540,-92],[430,112],[164,158],[480,104],[315,145],[540,-99]],
 [[520,-90],[440,92],[164,145],[164,172],[550,122],[230,86],[510,-93],[390,150],[310,115]],
 [[480,135],[164,135],[540,-85],[365,122],[220,160],[490,96],[164,146],[164,175],[490,-98],[395,148]],
 [[495,110],[164,166],[450,-93],[330,132],[230,158],[490,-98],[395,90],[164,140],[164,175],[490,132]],
 [[495,-100],[430,95],[164,140],[164,178],[455,-87],[330,144],[210,102],[465,-96],[355,123],[164,170],[410,145]],
 [[490,108],[164,150],[164,179],[465,-96],[345,110],[230,162],[465,-104],[380,135],[164,135],[490,-90],[390,118],[164,170]]
];
const approaches=[
 [[680,72],[570,95]],
 [[680,90],[410,120],[520,-80]],
 [[680,95],[260,145],[530,-90],[400,120]],
 [[680,-88],[490,104],[164,158],[455,-92],[350,133]],
 [[680,95],[164,148],[164,178],[510,-95],[390,115],[225,156],[460,-102]]
];
const encore=[
 [[590,99],[355,115]],[[515,-85],[335,134]],
 [[495,120],[245,148],[485,-95]],[[510,-92],[420,105],[164,168]],
 [[470,-97],[380,108],[164,155],[164,180]]
];
// Keep IDs stable for saves, artwork, routes, friends and soundtracks.
const itinerary=[0,1,2,5,3,4];
const campaign=itinerary.flatMap(w=>[0,1,2,3].map(i=>4*w+i));
const dollhouse=20, lastLevel=campaign.at(-1);
function nextStop(n){return campaign[campaign.indexOf(n)+1]??n}
const friendArt=w=>w===5?'kitten':'pal'+w;
const roomRoutes=[
 [[710,78],[1250,92],[1710,108],[2170,82,72,4.2],[2820,104],[3250,84],[3414,142],[3910,94],[4450,88,84,3.8],[5020,92],[5184,150],[5740,96,80,3.6],[6230,108],[6690,94]],
 [[720,82],[1210,98,60,4],[1740,116],[1904,162],[2450,91,85,3.9],[3010,93],[3410,98],[3574,154],[4090,99],[4600,94,83,3.6],[5150,110],[5314,156],[5830,82,88,3.5],[6380,116],[6850,107],[7014,169]],
 [[690,78],[1140,92],[1304,154],[1810,105],[2310,95,84,3.5],[2810,117],[2974,169],[3490,112],[3990,98,81,3.4],[4510,108],[4674,160],[5170,105,73,3.2],[5660,92],[5824,146],[5988,180],[6500,116],[6990,92,85,3.3],[7490,139]],
 [[690,95],[1170,108],[1334,165],[1860,98,86,3.4],[2400,112],[2564,165],[3080,90,90,3.3]]
];
function roomPlan(part,replay){
 const boss=part===3,obstacles=roomRoutes[part].map(p=>p.slice());
 const end=()=>obstacles.at(-1)[0];
 if(replay)obstacles.push([end()+520,101,70,3.5],[end()+1030,104],[end()+1194,166]);
 const arena=boss?end()+340:0,goal=boss?arena+1030:end()+620;
 const stars=[],items=[];
 if(!boss){
  const perches=[[1,7,12],[2,8,13],[3,9,15]][part];
  items.push([425,125]);
  obstacles.forEach(([x,h],i)=>{
   if(perches.includes(i))stars.push([x,h+180]);
   else items.push([x,h+211]);
  });
  items.push([goal-290,141]);
 }
 return {room:true,world:5,part,boss,arena,stream:false,obstacles,goal,
  items,stars,gravity:.92,name:worlds[5][boss?1:part+3]};
}
export function originalRoute(n,replay){
 if(n>=dollhouse)return roomPlan(n-dollhouse,replay);
 const world=Math.floor(n/4),part=n%4,boss=part===3,index=world*3+part;
 const stream=!boss&&[0,2,5,7,9,11,13,14].includes(index);
 const obstacles=boss?[]:routes[index].map(p=>p.slice());
 let cursor=boss?0:Math.max(stream?2660:0,obstacles.at(-1)[0]);
 const beats=boss?approaches[world]:tails[index];
 for(const [gap,height] of replay?beats.concat(encore[world]):beats){
  cursor+=gap;
  obstacles.push(height<0?[cursor,-height,65+world*11,4.6-.42*world]:[cursor,height]);
 }
 const arena=boss?cursor+340:0;
 const goal=boss?arena+1030:cursor+620;
 const items=[];
 if(!boss){
  items.push([440,122]);
  obstacles.forEach(([x,h],i)=>{
   items.push([x,264+h*.55]);
   if(i&&x-obstacles[i-1][0]>600&&(!stream||x<2150||obstacles[i-1][0]>2900))items.push([(x+obstacles[i-1][0])/2,130]);
  });
  if(stream)items.push([2340,305],[2480,387],[2620,285]);
 }
 const stars=boss?[]:[ [obstacles[0][0]-117,285], [stream?2500:obstacles[Math.floor(obstacles.length/2)][0]+80,stream?449:361], [goal-288,302] ];
 if(world===0&&!boss){
  // Optional high route: launch from the log to reach the star above the main path.
  stars[2]=[[4740,447],[4395,463],[5410,470]][part];
  if(part===1)stars[1]=[1745,452];
 }
 return {world,part,boss,arena,stream,obstacles,goal,items,stars,gravity:[1,.94,.68,.78,1][world],name:worlds[world][boss?1:part+3]};
}
let dispose;
// Keep the opening, creek, kittens and earned IDs intact. Extend the approach
// before moving the flag (or the entire boss arena) by the added distance.
export function design(n,round=0){
 const replay=round>0;
 const p=originalRoute(n,replay);
 const {world,part,boss,obstacles,items}=p;
 const rank=itinerary.indexOf(world);
 const lift=[94,65+rank*6,4.6-.25*rank];
 const patterns=[
  [[540,72],[600,95],[530,76]],
  [[510,85],[310,123],[570,85],[335,106]],
  [[560,...lift],[480,118],[300,83],[480,128]],
  [[510,90],[164,146],[530,...lift],[530,99]],
  [[540,...lift],[420,92],[240,140],[510,...lift]],
  [[500,90],[164,135],[164,166],[545,...lift],[435,127]]
 ];
 const theme=Math.min(rank+Number(!boss&&part===2),5);
 const path=patterns[theme].slice();
 if(part===1)path.push([505,104]);
 if(part===2)path.push([470,110],[rank<2?360:195,148]);
 if(boss)path.splice(2);
 // A low gate, a lift with a high ledge and a wave of staggered platforms.
 // Each timed obstacle can be retried from rest at its base.
 const hard=round>=2;
 const sections=[
  [['gate',550,replay?(hard?143:112):85,replay?(hard?178:151):90,hard?2.45:replay?3.25:3.8]],
  [['lift',540,85,replay?(hard?165:130):80,replay?3.8:4],['tower',164,replay?(hard?375:322):205]],
  replay?[['wave',540,90,120,3.6],['wave',164,148,128,3.6],['wave',164,201,125,3.6]]:
   [['wave',540,78,58,4],['wave',164,116,55,4],['wave',164,151,53,4]]
 ];
 // The first trip previews each shape without a mandatory wait.
 const groups=replay?1+Number(rank>=2||hard)+Number(hard&&rank>=3):Number(rank>=3&&!boss);
 for(let i=0;i<groups;i++)path.push(...sections[(rank+part+i)%3]);
 p.round=Number(round);
 p.features=new Map();
 const end=obstacles.at(-1)[0];
 let x=end;
 for(const beat of path){
  const tagged=typeof beat[0]==='string';
  const [gap,...shape]=tagged?beat.slice(1):beat;
  x+=gap;
  if(tagged)p.features.set(x,beat[0]);
  obstacles.push([x,...shape]);
 }
 p.goal+=x-end;
 if(boss)p.arena+=x-end;
 else {
  // Leave the sign bit free in Level's heart mask.
  const trail=obstacles.slice(-path.length);
  const count=Math.min(31-items.length,trail.length);
  for(let i=0;i<count;i++){
   const [pos,height]=trail[Math.floor(i*trail.length/count)];
   items.push([pos,height+168]);
  }
  if(world!==0&&!p.room)p.stars[2]=[x+120,Math.max(365,obstacles.at(-1)[1]+115)];
 }
 return p;
}
export function stop(){ dispose?.(); dispose=null; }

export async function start(root, game) {
 const $=s=>root.querySelector(s), canvas=$('canvas'), loading=$('#loading');
 const adult=new URLSearchParams(location.search).has('vuxen');
 document.body.classList.toggle('adult',adult);
 const app=new PIXI.Application();
 try {
  await app.init({canvas, preference:'webgl',antialias:true,autoStart:false,background:0x9bd4ef});
  const tex={};
  await Promise.all('f-sky f-leaves f-terrain f-props dollhouse kitten cloud idle blink stride heart flag mushroom duck water world1 world2 world3 world4 pal0 pal1 pal2 pal3 pal4 pal5 prop1 prop2 prop3 prop4 prop5 prop6 prop7 prop8 hat0 hat1 hat2 hat3 hat4 hat5'.split(' ').map(async name=>{
   const image=new Image();
   image.src=assets[name]||name+'.webp';
   await image.decode();
   tex[name]=PIXI.Texture.from(image);
  }));
  function sprite(texture){
   const s=new PIXI.Sprite(tex[texture]);
   app.stage.addChild(s);
   return s;
  }
  const sky=sprite('f-sky'), clouds=[sprite('cloud'),sprite('cloud'),sprite('cloud')];
  const banks=new PIXI.Graphics();app.stage.addChild(banks);
  const shore=new PIXI.Container();app.stage.addChild(shore);
  shore.mask=banks;
  const rug=new PIXI.Graphics();app.stage.addChild(rug);
  const pool=sprite('water'),rings=new PIXI.Graphics();
  app.stage.addChild(rings);
  const duck=sprite('duck'),cap=sprite('mushroom');
  duck.anchor.set(.5,.91);cap.anchor.set(.5,.98);
  let springFired=false,returnTime=0,lastDuck=2500,wasRiding=false;
  function creek(cam,x,y,face,ride,t,origin){
   const left=2350-cam,right=2650-cam;
   banks.clear().roundRect(-8000,floor-30,8000+left,H+300,29)
    .roundRect(right,floor-30,8000,H+300,29).fill(0xffffff);
   const wave=Math.sin(now*3),waterline=floor+45+wave*3;
   place(pool,left-10,floor+4+wave*3,320,Math.max(215,H-floor+30));
   rings.clear();

   // Sync the compression with the falling paws, then overshoot and settle.
   const spring=ride===1, launch=t-.36;
   const bow=!spring?0:launch<0?smooth((t-.155)/.205):
    Math.exp(-launch*9)*Math.cos(launch*26);
   const breathe=2*wave*(1-Math.abs(bow));
   cap.position.set(2250-cam,floor+7);
   cap.width=171+28*bow-breathe;cap.height=119-38*bow+breathe;
   cap.rotation=spring?.054*Math.sin(t*17)*Math.abs(bow):0;
   if(spring&&launch>0&&launch<1){
    // A fan of staggered arcs, behind the cap and clear of the rider.
    for(let i=0;i<16;i++){
     const side=i%2?1:-1;
     const u=(launch-.018*(i%4))/(.64+.07*(i%5));
     if(u<=0||u>=1)continue;
     const px=cap.x+side*(42+u*(52+(i*31)%89))+8*Math.sin(i+u*5);
     const py=floor-62-(55+(i*23)%94)*4*u*(1-u)+u*39;
     const r=(3+i%5)*smooth(u/.15)*(1-smooth((u-.56)/.44));
     const color=[0xffd26a,0xff967e,0xfff3bb][i%3];
     if(i%4===0)rings.star(px,py,4,r*1.6,r*.52,i+u*3).fill(color);
     else rings.circle(px,py,r).fill(color).circle(px-r*.25,py-r*.3,r*.4).fill(0xfffdeb);
    }
   }

   const bob=4*Math.sin(now*3.1),target=2500+18*Math.sin(now*1.6);
   let dx=target,dy=floor+45+bob,squash=0,tilt=.065*Math.sin(now*3.1-.6);
   if(ride===2){
    // Meet Skippy before the low point at 155 ms. The unloaded duck pops back up.
    const board=smooth(t/.145),exit=smooth((t-1.24)/.58);
    const start=origin>2350&&origin<2650?origin:target;
    dx=start+(x+face*55-start)*board;
    dx+=(Math.max(2385,Math.min(2615,dx))-dx)*exit;
    const age=Math.max(0,t-.155);
    squash=.18*smooth(t/.155)*Math.exp(-age*7)*Math.cos(age*20)-.08*Math.sin(exit*Math.PI);
    dy+=(floor-y+39+Math.max(0,y)*.72-36*squash-dy)*board*(1-exit);
    tilt+=face*(.13*Math.sin(t*13)*Math.exp(-t*3)-.08*Math.sin(exit*Math.PI));
    wasRiding=true;lastDuck=dx;
   }else{
    if(wasRiding){wasRiding=false;returnTime=now}
    dx=lastDuck+(target-lastDuck)*smooth((now-returnTime)/.72);
    if(spring)tilt+=.14*Math.sin(t*5);
   }
   if(!ride&&x>2350&&x<2650&&y===0){dx=x+face*55;dy=floor+39}
   duck.position.set(dx-cam,dy);
   duck.rotation=tilt;
   duck.scale.set((ride===2?face:1)*105*(1+squash*.72)/tex.duck.width,
    (91+bob*.35)*(1-squash)/tex.duck.height);

   // Keep the wake on the water even while the duck climbs the bank.
   const ripple=(center,u,size,strength)=>{
    const rx=32+size*(1-(1-u)**2),ry=5+u*13;
    const cx=Math.max(left+rx,Math.min(right-rx,center-cam));
    const cy=waterline+u*16,alpha=strength*Math.sin(Math.PI*u);
    rings.ellipse(cx,cy,rx,ry).stroke({color:0x1686b8,width:5,alpha:alpha*.5})
     .ellipse(cx,cy-2,rx,ry).stroke({color:0xf0ffff,width:2.5,alpha});
   };
   for(let i=0;i<2;i++){
    const u=(now*.85+i*.5)%1;
    ripple(dx-(ride===2?face*u*71:0),u,ride===2?78:45,.69);
   }
   if(ride===2&&t>.09&&t<1.09){
    ripple(origin,t-.09,99,.94);
    for(let i=0;i<12;i++){
     const u=(t-.09-.016*(i%4))/(.39+.05*(i%5));
     if(u<=0||u>=1)continue;
     const px=origin-cam+(i%2?1:-1)*(26+u*(44+i*6));
     const py=waterline-(46+(i*17)%65)*4*u*(1-u);
     const r=(4+i%4)*(1-u*u);
     rings.ellipse(px,py,r,r*(1+Math.abs(1-2*u)*.8)).fill(0x75dafa)
      .circle(px-r*.2,py-r*.4,r*.47).fill(0xffffff);
    }
   }
  }

  const profileKey='skippy.v1';
  let save={at:0,furthest:{},hits:{},catOpen:dollhouse-1,open:0,stars:{},hearts:{},done:{},style:0,hat:-1,sound:true};
  try{Object.assign(save,JSON.parse(localStorage.getItem(profileKey)||'{}'))}catch{}
  // Older saves had a separate shortcut. Keep previously unlocked stops.
  if(save.open>=12||save.done[11]||save.at>=dollhouse)
   save.catOpen=Math.max(save.catOpen,dollhouse,save.at);
  // Legacy saves prove one full journey at most. A repeat win on one boss
  // cannot advance the difficulty without the other 23 stages.
  const cleared=()=>campaign.every(n=>save.done[n]);
  save.round=save.round===2?2:cleared()?1:0;
  save.replayed??={};
  let mapWorld=0,newLink=false;
  for(const n of campaign)if(save.done[n]){
   save.furthest[n]=1;
   if(n%4===3)save.hits[n]=3;
  }
  let storageOK=true;
  function persist(){try{localStorage.setItem(profileKey,JSON.stringify(save))}catch{storageOK=false}}
  const src=n=>assets[n]||n+'.webp';
  // One music element keeps the playhead through pauses and changes in pace.
  let audioCtx,musicGain,tone,creekGain,brook,playing=false;
  const clips={},voices=new Set();
  let victoryTime=0,strideBeat=-1,lastPickup=-10,chime=0,won=false;
  const themes=['meadow','candy','bubble','pillow','moon','kittens'];
  const bosses=['hiccup','pudding','octopus','snore','muffel','yarn'];
  function themeFor(plan){return (plan.boss?bosses:themes)[plan.world]+'.mp3'}
  const music=new Audio();
  music.loop=true;music.preload='metadata';
  async function loadClip(name,url){
   try{
    const response=await fetch(url);
    if(!response.ok)return;
    const buffer=await audioCtx.decodeAudioData(await response.arrayBuffer());
    if(audioCtx.state!=='closed')clips[name]=buffer;
   }catch{ /* A missing effect should never interrupt a game. */ }
  }
  // Schedule ramps only on a change, not on every rendered frame.
  const targets=new Map();
  function fade(param,value,seconds){
   if(targets.get(param)===value)return;
   targets.set(param,value);
   param.setTargetAtTime(value,audioCtx.currentTime,seconds);
  }
  function stopSound(){
   targets.clear();
   playing=false;music.pause();
   if(!audioCtx)return;
   for(const node of voices)node.stop();
   voices.clear();
   brook?.stop();brook=null;
   creekGain.gain.cancelScheduledValues(audioCtx.currentTime);
   creekGain.gain.value=0;
   strideBeat=-1;
  }
  function soundtrack(){
   if(!audioCtx)return;
   if(!save.sound||mode!=='play'||document.hidden||hold){stopSound();return}
   if(playing&&!music.paused)return;
   playing=true;
   const at=audioCtx.currentTime;
   musicGain.gain.cancelScheduledValues(at);
   musicGain.gain.setValueAtTime(0,at);
   musicGain.gain.setTargetAtTime(.22,at,.16);
   music.play().catch(()=>{});
  }
  function unlock(){
   if(!save.sound||!window.AudioContext)return;
   if(!audioCtx){
    audioCtx=new AudioContext();
    musicGain=audioCtx.createGain();musicGain.gain.value=0;
    tone=audioCtx.createBiquadFilter();tone.type='lowpass';tone.Q.value=-3;
    tone.frequency.value=3100;
    audioCtx.createMediaElementSource(music).connect(tone).connect(musicGain).connect(audioCtx.destination);
    creekGain=audioCtx.createGain();creekGain.gain.value=0;creekGain.connect(audioCtx.destination);
    loadClip('sounds',assets.sfx||'sounds.mp3');
    for(const name of ['paw','brook','fanfare','heart-tone'])loadClip(name,name+'.mp3');
   }
   if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
   soundtrack();
  }
  function trackVoice(node){
   voices.add(node);
   node.onended=()=>voices.delete(node);
  }
  function playClip(name,volume,rate=1,offset=0,length){
   if(!clips[name]||!save.sound||document.hidden||(!playing&&mode!=='win'))return;
   const node=audioCtx.createBufferSource(),gain=audioCtx.createGain();
   gain.gain.value=volume;node.buffer=clips[name];node.playbackRate.value=rate;
   node.connect(gain).connect(audioCtx.destination);
   trackVoice(node);
   node.start(0,offset,length??node.buffer.duration);
  }
  function fx(ping=false){
   playClip('sounds',ping?1.12:.9,1,ping?1.02:0,ping?.53:.36);
  }
  function pickup(star){
   // Repitch the existing pickup sparkle. A gap starts a fresh phrase.
   chime=now-lastPickup>2.7?0:(chime+1)%5;
   lastPickup=now;
   playClip('heart-tone',star?.39:.30,2**((star?12:[0,2,4,7,9][chime])/12));
  }
  function foot(wood,strength){
   const rate=(wood?1.18:.68)*(strideBeat===0?1:.92);
   playClip('paw',strength*(wood?.13:.079),rate);
  }
  function mix(dt,x,y,vx,air,ride,landed,impact,run){
   if(!playing||!dt)return;
   const pace=Math.min(1,Math.abs(vx)/260);
   const moving=Math.max(air?.76:0,pace);
   const finish=celebration>0;
   if(finish&&!won)playClip('fanfare',.49);
   victoryTime=finish?victoryTime+dt:0;
   won=finish;
   const water=plan.stream?smooth(1-Math.max(0,Math.abs(x-2500)-200)/650):0;
   const bed=finish?(victoryTime<.95?.095:.21):plan.boss?.31:.195+.122*moving-.018*water;
   fade(musicGain.gain,bed,finish?(victoryTime<.95?.04:.36):moving?.19:.68);
   fade(tone.frequency,plan.boss?16000:2850+13200*moving,.35);
   if(water>0&&clips.brook&&!brook){
    brook=audioCtx.createBufferSource();brook.buffer=clips.brook;brook.loop=true;
    brook.connect(creekGain);brook.start();
   }
   if(brook){
    fade(creekGain.gain,.205*water,.17);
    if(!water&&creekGain.gain.value<.001){brook.stop();brook=null}
   }
   const wood=y>0;
   if(landed&&!ride&&!finish)foot(wood,1.3+impact);
   // Contact phases of the 36-frame gallop. No extra clock or timer.
   const beat=air||ride||pace<.25||finish?-1:Math.floor(run/.3)%2;
   if(beat>=0&&strideBeat>=0&&beat!==strideBeat&&!landed)foot(wood,pace);
   strideBeat=beat;
  }
  // A short, nasal rubber-duck squeak. Only the start of a ride calls this.
  function quack(){
   if(!playing)return;
   const start=audioCtx.currentTime;
   const reed=audioCtx.createOscillator(),beak=audioCtx.createBiquadFilter(),volume=audioCtx.createGain();
   reed.type='sawtooth';
   reed.frequency.setValueAtTime(285,start);
   reed.frequency.exponentialRampToValueAtTime(430,start+.043);
   reed.frequency.exponentialRampToValueAtTime(197,start+.204);
   beak.type='bandpass';beak.Q.value=2.8;
   beak.frequency.setValueAtTime(1540,start);
   beak.frequency.linearRampToValueAtTime(860,start+.21);
   volume.gain.setValueAtTime(0,start);
   volume.gain.linearRampToValueAtTime(.22,start+.016);
   volume.gain.exponentialRampToValueAtTime(.095,start+.16);
   volume.gain.linearRampToValueAtTime(0,start+.225);
   reed.connect(beak).connect(volume).connect(audioCtx.destination);
   trackVoice(reed);reed.start(start);reed.stop(start+.23);
  }
  let arenaTime=0,level=save.at,plan,hearts=[],tally=0,starMask=0,bossHits=0,cool=0,levelTime=0,celebration=0,oldVy=0,oldRide=0;
  let chapter=0,captionUntil=0,bubblePopped=false,hugFrom=0;
  function caption(text){
   $('#banner').textContent=text;
   captionUntil=levelTime+1.65;
  }
  let menuIndex=0,menuButtons=[],navHeld=0;
  const count=m=>m.toString(2).split('1').length-1;
  const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
  const layouts=Array.from({length:campaign.length},(_,i)=>design(i,2));
  const logs=Array.from({length:Math.max(...layouts.map(l=>l.obstacles.length))},()=>sprite('f-props')),flag=sprite('flag');
  const collectibles=Array.from({length:Math.max(...layouts.map(l=>l.items.length+l.stars.length))},()=>sprite('heart'));
  const pal=sprite('pal0'),target=sprite('heart'),guide=new PIXI.Graphics();
  pal.anchor.set(.5,1);target.anchor.set(.5);app.stage.addChild(guide);
  const friends=Array.from({length:worlds.length},(_,i)=>{const a=sprite(friendArt(i));a.visible=false;a.anchor.set(.5,1);return a});
  const partyHearts=Array.from({length:8},()=>{
   const s=sprite('heart');s.visible=false;s.anchor.set(.5);return s;
  });
  const particles=[],colors=[0xffbd36,0xfa6093,0x7debfc,0xfffcf4,0xa9ea66];
  function burst(x,y,n=12){
   for(let i=0;i<n;i++)particles.push({x,y,vx:Math.random()*450-225,vy:-80-Math.random()*360,t:.6+Math.random()*.5,color:colors[i%5]});
  }
  function hud(){
   if(plan.room&&!plan.boss){
    $('#score').innerHTML=patch('heart')+tally+'/'+plan.items.length+' <img alt="Kattungar" src="kitten.webp">'+count(starMask)+'/3';
    return;
   }
   if(level===3){
    $('#score').innerHTML=[0,1,2].map(i=>'<span style="opacity:'+(i<bossHits?1:.27)+'">'+patch('heart')+'</span>').join('');
    return;
   }
   $('#score').innerHTML=plan.boss?patch('heart')+bossHits+' / 3':patch('heart')+tally+'/'+plan.items.length+' <b>'+patch('star')+count(starMask)+'</b>';
  }
  function select(n){
   for(const s of partyHearts)s.visible=false;
   chapter=captionUntil=0;bubblePopped=false;
   friends.forEach(a=>a.visible=false);level=n;plan=design(n,save.round);
   stopSound();won=false;lastPickup=-10;
   const track=themeFor(plan);
   if(music.getAttribute('src')!==track){music.src=track}
   save.at=n;persist()
   game.invokeMethod('Configure',plan.items,plan.obstacles,plan.goal,plan.stream,plan.gravity);
   arenaTime=0;bannerDone=false;reset=true;run=28/60;tally=starMask=bossHits=levelTime=celebration=previous=oldVy=oldRide=0;
   particles.length=0;cool=.45;springFired=wasRiding=false;lastDuck=2500;returnTime=0;
   const w=plan.world;
   sky.texture=tex[plan.room?'dollhouse':w?'world'+w:'f-sky'];
   shore.visible=!plan.room;rug.visible=!!plan.room;
   const inForest=w===0&&!plan.room;
   root.dataset.world=plan.room?'dollhouse':String(w);
   if(light)for(const pose of [runner,resting,bunny,flight])pose.filters=inForest?[light]:null;
   clouds.forEach(s=>s.visible=w===3);
   cap.texture=tex[plan.room?'prop5':w?'prop'+(w+4):'mushroom'];
   logs.forEach((s,i)=>{s.visible=i<plan.obstacles.length;s.texture=tex[plan.room?['prop3','prop5','prop4'][(Math.floor(i/4)+plan.part)%3]:w?'prop'+w:'feltLog']});
   pal.texture=tex[friendArt(w)];pal.visible=target.visible=plan.boss;flag.visible=!plan.boss;
   for(const s of collectibles)s.visible=false;
   hearts=[...plan.items,...plan.stars].map(([x,y],i)=>{
    const s=collectibles[i];s.visible=true;s.texture=i<plan.items.length?tex.heart:plan.room?tex.kitten:tex.pal5;
    return {x,y,s,hit:null};
   });
   $('#atlas').textContent=(itinerary.indexOf(w)+1)+'·'+(plan.part+1);
   $('#banner').textContent=plan.name+(plan.room&&!plan.boss?' · Hitta tre kattungar':plan.boss?' · '+worlds[w][2]:'');
   hud();
  }
  function completed(){
   const destination=nextStop(level);
   newLink=level!==lastLevel&&destination>(destination>=dollhouse?save.catOpen:save.open);
   if(save.round===1)save.replayed[level]=true;
   save.done[level]=true;
   if(save.round===0&&cleared())save.round=1;
   else if(save.round===1&&campaign.every(n=>save.replayed[n]))save.round=2;
   save.furthest[level]=1;
   if(plan.boss)save.hits[level]=3;
   if(plan.room)save.kittens=Math.max(save.kittens||0,count(starMask));
   save.at=destination;
   if(save.at>=dollhouse)save.catOpen=Math.max(save.catOpen,save.at);
   else save.open=Math.max(save.open,save.at);
   save.hearts[level]=Math.max(tally,save.hearts[level]||0);
   save.stars[level]=Math.max(count(starMask),save.stars[level]||0);
   persist();change('win');
  }
  // Light parallax effects make each place readable even before the first jump.
  function atmosphere(w,cam){
   const t=now;
   for(let i=0;i<13;i++){
    const u=(i*.618+t*(.053+i%4*.014))%1;
    const px=((i*317+cam*.23+Math.sin(t+i)*23)%W+W)%W;
    const py=floor*(w===2?1-u:u);
    if(w===2){
     const r=6+i%4*4;
     guide.circle(px,py,r).stroke({color:0xffffff,width:2,alpha:.42});
     guide.circle(px-r*.32,py-r*.35,2.3).fill({color:0xffffff,alpha:.78});
    }else if(w===4||w===0){
     guide.star(px,py,4,3+3*Math.sin(t*2+i)).fill({color:0xfff3a5,alpha:.78});
    }else if(w===1){
     guide.roundRect(px,py,5,12,2).fill({color:colors[i%5],alpha:.63});
    }else{
     guide.ellipse(px,py,6,3).fill({color:0xffffff,alpha:.7});
    }
   }
  }
  function decorate(dt,cam,x,y,face,air,ride){
   const w=plan.world;
   guide.clear();atmosphere(w,cam);
   if(w===0)for(const {x:hx,y:hy,hit} of hearts){
     if(hy>440&&hit===null&&hx!==2500&&hx-cam>-50&&hx-cam<W+140){
      // A dotted arc starts on the optional upper path.
      for(let j=1;j<=4;j++){
       const u=j/5;
       guide.circle(hx-cam-139*(1-u),floor-hy+235*(1-u)**2+48,3+j*.6).fill({color:0xffe189,alpha:.9});
      }
     }
   }
   const hint=plan.obstacles.find(([pos,h])=>pos-x>50&&pos-x<230&&h>y);
   if(hint&&!air){
    const a=hint[0]-cam-(plan.features.has(hint[0])?65:0),b=floor-hint[1]-60+Math.sin(now*6)*10;
    guide.moveTo(a-22,b).lineTo(a,b-23).lineTo(a+22,b).stroke({color:0xffffff,width:10,cap:'round'});
   }
   for(const [pos,h,travel] of plan.obstacles){
    const px=pos-cam;
    if(px< -100||px>W+100)continue;
    const feature=plan.features.get(pos);
    if(feature){
     const top=floor-h;
     const color={gate:0xab4269,lift:0x317d81,tower:0x805592,wave:0x397bb2}[feature];
     // Twin suspension straps connect the tread to the padded sprite below.
     for(const side of [-1,1]){
      const strap=px+side*54;
      guide.roundRect(strap-7,top+9,14,h*.4,6).fill(color).stroke({color:0xffe6af,width:3});
      for(let j=25;j<h*.4;j+=13)guide.roundRect(strap-1,top+j,2,7,1).fill(0xffe6af);
     }
     // Quilted bellows, a stack of cushions and scalloped wave tops.
     if(feature==='lift'){
      for(let j=0;j<5;j++){
       const y=top+20+j*(h-20)/5;
       guide.moveTo(px-60,y).lineTo(px,y+(h-20)/6).lineTo(px+60,y)
        .stroke({color:0xffe6af,width:8,join:'round'});
      }
     }
     if(feature==='tower')for(let j=2;j<=4;j++){
      guide.roundRect(px-82,top+j*h/5-6,164,13,6).fill(color);
      for(let k=-70;k<=70;k+=14)guide.roundRect(px+k-4,top+j*h/5,8,2,1).fill(0xffe7c6);
     }
     const ready=feature==='gate'&&h<=185;
     guide.roundRect(px-83,top-6,166,35,16).fill(ready?0x247457:color)
      .stroke({color:0xfff0ce,width:3});
     for(let j=-3;j<=3;j++){
      const y=top+11+(feature==='wave'?5*Math.sin(j+now*4):0);
      if(ready)guide.star(px+22*j,y,5,9).fill(0xffe275);
      else guide.roundRect(px+22*j-6,y-2,12,4,2).fill(0xffefcf);
     }
    }
    if(!travel)continue;
    const cy=floor-h*.48+4*Math.sin(now*3);
    guide.circle(px,cy,19).fill({color:0x432651,alpha:.76});
    for(const d of [-1,1])guide.moveTo(px-7,cy+d*4).lineTo(px,cy+d*11).lineTo(px+7,cy+d*4).stroke({color:0xfff8d7,width:4,cap:'round'});
   }
   if(plan.boss&&x<plan.arena-180){pal.visible=target.visible=false}
   else if(plan.boss){
    pal.visible=true;
    const offset=plan.arena;
    if(x>=offset)arenaTime+=dt;
    // Rematches start faster. Gradually restore a generous hit window.
    const challenge=plan.round*clamp(1-Math.max(0,arenaTime-10)/10);
    const t=arenaTime*(1+.19*plan.round),k=bossHits;
    cool=Math.max(0,cool-dt);
    // Each friend has a different rhythm. Targets wait indefinitely and never hurt Skippy.
    const bx=850+35*Math.sin(t*1.8)+(w===0?Math.max(0,x-offset-625):0);
    let tx,ty;
    if(w===0){
     // Each bubble drifts into reach of a normal jump, even if the player runs past.
     if(!air)bubblePopped=false;
     const center=Math.max(230,Math.min(990,x-offset));
     tx=center+58*Math.sin(t*1.65+k);
     ty=294+17*k+17*Math.sin(t*2);
    }
    if(w===1){tx=bx;ty=274+Math.sin(t*4)*42}
    if(w===2){tx=[435,760,310][Math.min(2,k)];ty=245+Math.sin(t*2)*75}
    if(w===3){tx=555+220*Math.sin(t*1.25);ty=235+65*Math.cos(t*2.5)}
    if(w===4){tx=[440,650,836][Math.min(k,2)];ty=275+60*Math.sin(t*2)}
    if(w===5){
     // The strand shortens after each jump. The last ball rolls towards the cat.
     tx=[350,650,475][Math.min(2,k)]+58*Math.sin(t*1.6);
     ty=244+47*Math.sin(t*2.7);
     if(!celebration){
      const yarn=[0xfa5b85,0x6979cb,0xea9854][k];
      const px=offset+tx-cam,py=floor-ty;
      guide.moveTo(offset+bx-cam-57,floor-100).quadraticCurveTo(px+80,floor+49,px,py)
       .stroke({color:yarn,width:6,cap:'round'});
      guide.circle(px,py,43).fill(yarn);
      for(let j=-2;j<=2;j++){
       guide.moveTo(px-30,py+18+j*8).quadraticCurveTo(px,py+29+j*7,px+31,py-16+j*8)
        .stroke({color:0xffe6c6,width:3,alpha:.8});
      }
     }
    }
    ty+=challenge*(18+22*Math.sin(2.4*t+k));
    tx+=offset;
    if(w===2){
     for(let i=0;i<3;i++){
      const end=[435,760,310][i]+offset-cam;
      if(i>=k)guide.moveTo(offset+bx-cam,floor-100).quadraticCurveTo(end,floor-50,end,floor-245).stroke({color:0x9e69ce,width:12,alpha:.79});
     }
    }
    if(w===3)for(let i=0;i<3;i++){
     let u=(t*.54+i/3)%1;
     guide.arc(offset+bx-cam-92-230*u,floor-160,15+35*u,-1,1).stroke({width:6,color:0xffffff,alpha:1-u});
    }
    const pulse=cool>0?Math.sin(cool*16)*cool*.1:0;
    const h=(w===1?238:309)+Math.sin(t*(w===3?2:4))*10;
    pal.position.set(offset+bx-cam,floor+9);pal.width=(w===1?300:330)*(1+pulse);pal.height=h*(1-pulse);
    pal.rotation=.045*Math.sin(t*3);
    if(w===1)tx=offset+bx;
    target.alpha=w===5?0:1;
    target.visible=!celebration&&(w!==0||(!bubblePopped&&!cool));
    if(w===0&&target.visible){
     guide.circle(tx-cam-21,floor-ty-24,9).fill(0xffffff);
     guide.circle(tx-cam,floor-ty,60).stroke({color:0x88f8ff,width:6,alpha:.61});
    }
    target.texture=tex[w===4?'heart':'pal5'];
    target.position.set(tx-cam,floor-ty);
    target.width=target.height=84+8*Math.sin(t*6);
    if(target.visible){
     guide.circle(tx-cam,floor-ty,54).fill({color:0xffffff,alpha:.14}).stroke({color:0xfffce9,width:4});
     const reach=w===0?215-50*challenge:Math.min(620,123-19*challenge+Math.max(0,arenaTime-14)*12);
     if(w===0&&!air&&x>=offset){
      const a=tx-cam,b=floor-ty+100+8*Math.sin(t*6);
      guide.moveTo(a-17,b).lineTo(a,b-17).lineTo(a+17,b).stroke({color:0xffffff,width:8,cap:'round'});
     }
     if(tx-cam<60||tx-cam>W-60){
      const sign=tx-cam<60?-1:1,edge=sign<0?56:W-56;
      guide.moveTo(edge,floor-292).lineTo(edge+25*sign,floor-267).lineTo(edge,floor-242).stroke({width:12,color:0xfff6b3,cap:'round'});
     }
     if(x>=offset&&!cool&&air&&y>65&&Math.abs(tx-x)<reach&&Math.abs(y+115-ty)<150-22*challenge){
      bossHits++;if(bossHits>(save.hits[level]||0)){save.hits[level]=bossHits;persist()}bubblePopped=w===0;cool=w===0?.55:1.15;burst(tx,ty,24);fx(true);hud();
      if(bossHits===3){
       celebration=w===0?3.6:level===lastLevel?3.7:1.65;
       if(w===0){hugFrom=offset+bx;caption('Kramkalaset')}
       burst(x,260,65);
      }
     }
    }
   }
   if(celebration){
    if(!plan.boss)pal.texture=tex[plan.room?'prop4':plan.world?'prop'+(plan.world+4):'duck'];
    pal.visible=true;pal.position.set(x+face*115-cam,floor+5);
    if(level===lastLevel)friends.forEach((s,i)=>{
      s.visible=true;s.width=s.height=Math.min(154,W/6);
      s.position.set(W*(i+.5)/friends.length,floor-240-42*Math.abs(Math.sin(now*5+i)));
    });
    pal.width=pal.height=220+Math.sin(now*11)*11;
    target.alpha=1;target.visible=true;target.texture=tex.heart;target.width=target.height=99+12*Math.sin(now*8);
    target.position.set(x-cam+face*62,floor-250+Math.sin(now*6)*6);
    if(level===3){
     const age=3.6-celebration,approach=smooth((age-.28)/1.02);
     const hug=smooth((age-1.08)/.37),bounce=14*Math.sin(age*7)*Math.exp(-age);
     partyHearts.forEach((s,i)=>{
      const u=(age-.45-.14*(i%4))/2.4;
      s.visible=u>0&&u<1;
      if(!s.visible)return;
      const side=i<4?-1:1;
      const distance=150+(i%4)*44+Math.sin(u*5+i)*28;
      s.position.set(x-cam+face*67+side*distance,floor-65-320*u+12*Math.sin(u*9+i));
      s.rotation=side*.24*Math.sin(u*8);
      s.width=s.height=(28+i%3*9)*Math.sin(Math.PI*u)**.5;
     });
     pal.x=hugFrom+(x+face*(181-30*hug)-hugFrom)*approach-cam;
     pal.y=floor+5-42*Math.sin(Math.PI*approach)+bounce;
     pal.rotation=-face*.12*hug;
     pal.width=330-88*approach;pal.height=309-81*approach;
     target.position.set(x-cam+face*62,floor-310+8*Math.sin(now*6));
     target.width=target.height=84+32*hug+8*Math.sin(age*10);
    }
    target.y-=(save.hat>=0?62:31)*smooth(danceTime/.19);
    celebration-=dt;if(celebration<=0){celebration=0;completed()}
   }
   if(save.style){
    const hue=[0,0xff4d85,0x60dcff,0xffb912,0xc990ff,0xfff0a2,0xf77e56][save.style];
    if(Math.random()<dt*12)particles.push({x:x-face*65,y:y+72,vx:-face*23,vy:-90,t:.42,color:hue});
   }
   for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.t-=dt;
    if(p.t<=0){particles.splice(i,1);continue}
    p.x+=p.vx*dt;p.y-=p.vy*dt;p.vy+=660*dt;
    guide.star(p.x-cam,floor-p.y,5,Math.min(11,p.t*25),undefined,now*4).fill(p.color);
   }
  }
  const shadow=new PIXI.Graphics().ellipse(0,0,72,10).fill(0x513318);
  app.stage.addChild(shadow);
  const bunny=sprite('idle');
  const frames=Array.from({length:36},(_,i)=>new PIXI.Texture({source:tex.stride.source,frame:new PIXI.Rectangle(i%6*512,Math.floor(i/6)*512,512,512)}));
  // Pose 9 is the original airborne silhouette. Keep the face rigid.
  const pose=document.createElement('canvas');
  pose.width=pose.height=512;
  pose.getContext('2d').drawImage(tex.stride.source.resource,2560,1024,512,512,0,0,512,512);
  // Canvas has no mesh pipe. Retain the same poses and pivots as sprites.
  const flat=app.renderer.type===PIXI.RendererType.CANVAS;
  const plane=options=>flat?new PIXI.Sprite(options.texture):new PIXI.MeshPlane(options);
  const buffer=node=>flat?{data:[],update(){}}:node.geometry.getBuffer('aPosition');
  const flight=plane({texture:PIXI.Texture.from(pose),verticesX:49,verticesY:49});
  app.stage.addChild(flight);
  const positions=buffer(flight);
  const rest=positions.data.slice();
  flight.pivot.set(276,405);
  const clamp=n=>Math.min(1,Math.max(0,n));
  // Only the eyelid changes between cels. The same mesh carries the breath and ear motion.
  const lids=[];
  for(const amount of [0,.42,.64,1]){
   const sheet=document.createElement('canvas');
   sheet.width=sheet.height=tex.idle.width;
   const ctx=sheet.getContext('2d'), unit=sheet.width/512;
   ctx.scale(unit,unit);
   ctx.drawImage(tex.idle.source.resource,0,0,512,512);
   // Cut the rear paw out of every cel so only the articulated paw shows.
   ctx.save();ctx.globalCompositeOperation='destination-out';
   ctx.beginPath();ctx.moveTo(359,261);ctx.quadraticCurveTo(389,327,363,368);
   ctx.lineTo(420,368);ctx.lineTo(420,261);ctx.fill();ctx.restore();
   if(!amount){lids.push(PIXI.Texture.from(sheet));continue}
   ctx.save();
   ctx.beginPath();ctx.roundRect(318,102,71,72,17);ctx.clip();
   ctx.drawImage(tex.blink.source.resource,315,94,77,78);
   if(amount<1){
    const height=60*(1-amount);
    ctx.drawImage(tex.idle.source.resource,325*unit,104*unit,58*unit,60*unit,325,137-height*.5,58,height);
   }
   ctx.restore();lids.push(PIXI.Texture.from(sheet));
  }
  // A separate far paw pivots behind the belly without stretching the fur.
  const pawSheet=document.createElement('canvas');
  pawSheet.width=168;pawSheet.height=280;
  const pawCtx=pawSheet.getContext('2d');
  pawCtx.scale(2,2);pawCtx.translate(-254,-225);
  pawCtx.moveTo(289,231);
  pawCtx.bezierCurveTo(259,237,254,291,269,321);
  pawCtx.bezierCurveTo(269,360,333,373,332,328);
  pawCtx.bezierCurveTo(332,305,306,288,319,246);
  pawCtx.quadraticCurveTo(310,229,289,231);pawCtx.clip();
  pawCtx.drawImage(tex.idle.source.resource,0,0,512,512);
  const paw=new PIXI.Sprite(PIXI.Texture.from(pawSheet));
  paw.pivot.set(80,51);paw.tint=0xeee4d0;paw.visible=false;
  app.stage.addChild(paw);
  const resting=plane({texture:tex.idle,verticesX:49,verticesY:49});
  app.stage.addChild(resting);
  const verts=buffer(resting),base=verts.data.slice(),unit=tex.idle.width/512;
  resting.pivot.set(256*unit,.96*512*unit);
  let drive=0,flightAge=0,settle=0,launchPose=28,wasFlying=false,impact=0;
  let quiet=0,nextBlink=1.65,blink=-1,previousSpeed=0,lean=0,leanRate=0,oldFace=1,turn=0;
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  // Values are per second. Preferences never change the save file for the adventure.
  const presets={
   Mjuk:[1050,1240,1660,335,150,155,17],
   Studsig:[1300,1700,1920,400,175,245,18],
   Arkad:[1850,2250,2130,560,218,360,29]
  };
  const sliders=[['Acceleration',850,2050,10],['Bromskraft',1050,2500,10],['Fallgravitation',1550,2250,10],['Luftmotstånd',240,650,5],['Svävfart',130,260,5],['Fjäderstyvhet',130,420,5],['Dämpning',14,36,1]];
  let params=presets.Studsig.slice(),heldJump=false,spin=0,lookAhead=0,camX=0,lastV=0,lastYSpeed=0;
  try{
   const values=JSON.parse(localStorage.getItem('skippy.motion1'));
   if(Array.isArray(values)&&values.length===7&&values.every((v,i)=>Number.isFinite(v)&&v>=sliders[i][1]&&v<=sliders[i][2]))params=values;
  }catch{}
  function spring(){
   let x=0,v=0;
   return (dt,target,rate,damping,kick)=>{
    v+=kick;
    for(let left=dt;left>0;left-=1/120){
     const step=Math.min(left,1/120);
     v+=((target-x)*rate-damping*v)*step;
     x+=v*step;
    }
    return x;
   };
  }
  const flex=spring(),bob=spring(),flick=spring();
  let ears=0,hatLift=0,tailLift=0;
  function motion(dt,vx,vy,face,air,glide){
   const [, , , , ,k,d]=params;
   const beat=air?0:Math.sin(run*2*Math.PI/.6)*Math.abs(vx)/260;
   const impulse=clamp((vy-lastYSpeed)/800);
   const shove=Math.max(-1,Math.min(1,(vx-lastV)*face/260));
   lastV=vx;lastYSpeed=vy;
   spin+=Math.max(-dt*6,Math.min(dt*6,Number(glide)-spin));
   ears=flex(dt,beat*15+vy*.033,k,d,110*shove+140*impulse);
   hatLift=bob(dt,beat*3-vy*.005,k*1.35,d*1.08,-98*impulse);
   tailLift=flick(dt,beat*8-vy*.016,k*.78,d*.88,112*impulse-65*shove);
  }
  // Draw only the moving parts of the original stride differently.
  const runner=plane({texture:frames[0],verticesX:33,verticesY:33});
  runner.pivot.set(276.48,455);app.stage.addChild(runner);
  const stride=buffer(runner),body=stride.data.slice();
  const plant=[0,1,0,2,0,2,0,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,3,1,0,1,2,2,-1,0,1,-1];
  function gallop(frame){
   runner.texture=frames[frame];
   for(let i=0;i<body.length;i+=2){
    const x=body[i],y=body[i+1];
    const bend=smooth((284-x)/240)*smooth((257-y)/63);
    const fluff=smooth((246-x)/82)*smooth((y-224)/43)*smooth((375-y)/60);
    stride.data[i]=x+bend*ears*.18;
    // The ear tips trail the root. The tail settles a little later.
    const lag=Math.sin(run*2*Math.PI/.6-1.6*bend)*6*bend;
    stride.data[i+1]=y+bend*ears+lag+fluff*tailLift;
   }
   stride.update();
  }
  // Hat anchors match the timing of the 36 stride poses.
  const crowns=[[84,21],[83,20],[81.67,19.67],[80.33,19.33],[79,19],[79,19],[79,19],[79,18],[78.67,18],[78.33,18],[78,18],[78,17.5],[78,17],[80,20],[81.33,20.67],[82.67,21.33],[84,22],[86,23],[84,23],[83.67,23],[83.33,23],[83,23],[82,22],[82,22],[80.67,22.33],[79.33,22.67],[78,23],[78,22.5],[78,22],[78.5,22],[79,22],[80,21.67],[81,21.33],[82,21],[82.67,21],[83.33,21]];
  const hat=sprite('hat0');hat.anchor.set(.5,.82);
  function dress(air,moving,face){
   hat.visible=save.hat>=0;
   if(!hat.visible)return;
   const pos=run*60,i=Math.floor(pos)%36;
   const crown=j=>crowns[i][j]+(crowns[(i+1)%36][j]-crowns[i][j])*(pos%1);
   let node=air?flight:resting.visible?resting:moving?runner:bunny;
   const px=air?329:moving?crown(0)*4:310;
   const py=air?93:moving?crown(1)*4:61-(resting.visible?4.5*(1-Math.cos(quiet*2*Math.PI/3.15)):0);
   let dx=px-(air?276:moving?276.48:256),dy=py-(air?405:moving?455:491.52);
   if(resting.visible){dx+=headX+116*nod;dy+=headY+12*nod}
   if(!air&&!moving){dx*=unit;dy*=unit}
   const sx=node.scale.x*dx,sy=node.scale.y*dy,angle=node.rotation;
   hat.position.set(node.x+sx*Math.cos(angle)-sy*Math.sin(angle-node.skew.x),node.y+sx*Math.sin(angle)+sy*Math.cos(angle-node.skew.x));
   hat.y+=hatLift+(moving?9:air?5:0);hat.texture=tex['hat'+save.hat];
   const k=[60,116,76,88,103,103][save.hat]/hat.texture.width;
   hat.scale.set(face*k,k);hat.rotation=angle+(resting.visible?face*nod:0)+face*ears*.002+.045*face*Math.sin(now*7);
  }
  // The animation clock never gates input or advances while paused.
  let pawAngle=0,nap=0,peek=0,hello=0,headX=0,headY=0,nod=0;
  function wake(){
   quiet=pawAngle=nap=peek=hello=headX=headY=nod=0;
   blink=-1;nextBlink=1.65+Math.random()*1.5;
  }
  // Tiny "oh!" on a pick-up, then an answering swish in the ear tips.
  // Time these poses from play time only, never from input or wall time.
  let delight=0,prizeAge=1,danceTime=0;
  function playfulness(dt,idle,land){
   prizeAge+=dt;
   delight=reduce.matches?0:Math.sin(Math.PI*clamp(prizeAge/.31))**2;
   // Wait for the paws to settle before the victory curtsy and bounce.
   danceTime=celebration&&idle&&!land&&!reduce.matches?danceTime+dt:0;
  }
  function breathe(dt,active){
   quiet=active?0:quiet+dt;
   const beat=(start,end,ramp)=>smooth((quiet-start)/ramp)*smooth((end-quiet)/ramp);
   const target=active?0:smooth((quiet-11)/1.6);
   nap+= (target-nap)*(1-Math.exp(-dt*(active?36:6)));
   const release=Math.exp(-dt*36);
   peek=active?peek*release:beat(2.1,4.35,.55)+.65*beat(8,9.7,.45);
   hello=active?hello*release:beat(5.2,7.25,.43);
   if(active){blink=-1;nextBlink=1.65}

   if(quiet>=nextBlink){
    blink=0;nextBlink=quiet+2.55+Math.random()*2.9;
   }
   if(blink>=0)blink+=dt;
   const closing=active?0:smooth((quiet-11.35)/.48);
   resting.texture=lids[closing>.8?3:closing>.45?2:closing>.12?1:blink<0||blink>.185?0:blink<.037||blink>.143?1:blink<.055||blink>.109?2:3];
   const phase=quiet*2*Math.PI/3.15;
   const inhale=(1-Math.cos(phase))*.5;
   nod=.175*nap-.115*peek-.055*hello;
   headX=nap*6+5*peek;
   headY=nap*(31+5*Math.sin(quiet*2))-5*peek-4*hello;
   if(danceTime){
    const t=danceTime;
    const bow=smooth(t/.12)*smooth((.25-t)/.13);
    const snuggle=smooth((t-.52)/.2);
    nod+=.15*bow-.11*smooth((t-.14)/.1)*smooth((.48-t)/.17)+.13*snuggle;
    headX+=12*snuggle;headY+=12*bow+8*snuggle;
    const shut=smooth((t-.55)/.12)*smooth((1.14-t)/.16);
    if(shut>0)resting.texture=lids[Math.round(shut*3)];
   }
   const ripple=t=>t<0||t>.94?0:Math.sin(t*10)*Math.sin(t*Math.PI/.94)**2;
   const cycle=quiet%6.7;
   const wave=ripple(cycle-.58)+.65*ripple(cycle-4.1);
   const lag=ripple(cycle-.72)+.65*ripple(cycle-4.24);
   const victoryWave=ripple(danceTime-.04), victoryLag=ripple(danceTime-.18);
   for(let i=0;i<base.length;i+=2){
    const x=base[i]/unit,y=base[i+1]/unit;
    const weight=smooth((435-y)/210);
    const chest=Math.exp(-((y-305)**2)/5600)*smooth((x-210)/75);
    let dx=chest*(x-300)*.055*inhale,dy=-9*weight*inhale;
    const head=smooth((304-y)/86);
    dx+=head*(headX-(y-177)*nod);
    dy+=head*(headY+(x-298)*nod);
    const gaze=peek+.82*hello;
    if(x>306&&y<210&&gaze){
     const iris=Math.exp(-(((x-362)/21)**2+((y-138)/22)**2));
     dx-=iris*9*gaze;
     dy-=iris*(6*peek-3*hello)+5*gaze*smooth((115-y)/25);
    }
    if(x<245&&y<325){
     const reach=smooth((261-x)/185)*smooth((y-60)/209)*smooth((325-y)/34);
     const near=smooth((x+y-290)/50);
     const twitch=ears*.62+34*(victoryWave*(1-near)+victoryLag*near)+(wave*(1-near)+lag*near)*24*(1-nap);
     dx+=reach*(twitch+5*Math.sin(phase));
     dy+=reach*(twitch*.53+5*Math.sin(phase-.45));
    }
    dy+=(tailLift+5*Math.sin(phase-.65)+hello*9*Math.sin(quiet*14))*smooth((242-x)/53)*smooth((y-270)/48)*smooth((393-y)/44);
    verts.data[i]=base[i]+unit*dx;verts.data[i+1]=base[i+1]+unit*dy;
   }
   verts.update();
  }
  function gesture(face,dt){
   paw.visible=resting.visible;
   if(paw.visible){
    if(danceTime)pawAngle=1.06*smooth((danceTime-.12)/.28);
    else if(quiet===0)pawAngle*=Math.exp(-dt*36);
    else pawAngle=hello*(1.22+.35*Math.sin(11*(quiet-5.2)));
    const k=resting.scale.y*unit;
    // Keep the shoulder attached when the torso leans or widens.
    const shoulder=k*(235+5*Math.sin(quiet*2-.5));
    paw.scale.set(face*k*.43,k*(.46+.085*smooth((danceTime-.31)/.22)));
    paw.position.set(resting.x+resting.scale.x*unit*87-shoulder*Math.sin(resting.skew.x),resting.y-shoulder*Math.cos(resting.skew.x));
    paw.rotation=-face*(.32+pawAngle);
   }
   if(resting.visible&&quiet>0&&nap>.5){
    // Two drifting sleepy stitches, drawn in world units.
    for(let i=0;i<2;i++){
     const u=(quiet*.53+i*.5)%1,r=6+6*u;
     const x=resting.x+face*(91+22*u),y=resting.y-203-65*u;
     const alpha=nap*Math.sin(Math.PI*u);
     for(const [color,width] of [[0x57617b,6],[0xfff9db,3]])
      guide.moveTo(x-r,y-r).lineTo(x+r,y-r).lineTo(x-r,y+r).lineTo(x+r,y+r)
       .stroke({color,width,alpha,cap:'round',join:'round'});
    }
   }
  }
  function followSpeed(dt,speed,face,moving,air){
   if(face!==oldFace){turn=.16;oldFace=face}
   turn=Math.max(0,turn-dt);
   const push=dt?Math.max(-1,Math.min(1,(speed-previousSpeed)/dt*.2)):0;
   previousSpeed=speed;
   const target=air?0:.036*speed+.073*push;
   // Damped spring with short substeps keeps braking consistent on slower displays.
   for(let left=dt;left>0;left-=1/120){
    const step=Math.min(left,1/120);
    leanRate+=((target-lean)*580-34*leanRate)*step;
    lean+=leanRate*step;
   }
   const shift=.055*Math.sin(Math.PI*turn/.16);
   return {tilt:face*lean,compress:shift+(moving?.016*Math.sin(run*Math.PI*2/.6):0)};
  }
  function fly(v,extension){
   const u=clamp((825-v)/1650), arch=Math.sin(Math.PI*u);
   for(let i=0;i<rest.length;i+=2){
    let x=rest[i],y=rest[i+1],dx=0,dy=0;
    // Lift the brows and open the smile around the apex.
    const joy=arch**3;
    if(x>300&&y<235){
     dy-=joy*7*smooth((146-y)/27)*smooth((y-80)/24);
     dy+=joy*7*Math.exp(-(((x-423)/22)**2+((y-224)/14)**2));
    }
    if(x<294&&y<249){
     // Two ear tips trail the head with different amplitudes and phase.
     const reach=clamp((287-x)/235),lower=clamp((y-102-(x-150)*.09)/39);
     const phase=u*14.5-reach*1.9-lower*.88;
     const bend=reach**1.65*clamp((249-y)/32);
     dy=bend*(43*(1-2*u)+(12+9*lower)*Math.sin(phase));
     const flap=now*30-1.6*reach-1.45*lower;
     dy=dy*(1-spin)+bend*(ears*.42+spin*(-26+42*Math.sin(flap)));
     dx=bend*(7*Math.cos(phase)+5*lower+spin*13*Math.cos(flap));
    }
    if(y>284){
     const foot=clamp((y-284)/78);
     dx=foot*(276-x)*(.12+.34*(1-arch));
     dy=foot*((x<276?1:-1)*15*(1-2*u)+8*(1-arch));
    }
    if(x>363&&y>195&&y<302)dy+=clamp((x-363)/100)*clamp((y-195)/48)*23*(2*u-1);
    dy+=tailLift*smooth((281-x)/75)*smooth((y-233)/45)*smooth((339-y)/50);
    positions.data[i]=x+dx*extension;positions.data[i+1]=y+dy*extension;
   }
   positions.update();
  }
  const events=new AbortController(),on=(target,type,fn)=>target.addEventListener(type,fn,{signal:events.signal});
  let W,H,floor,baseline,lift=0,bannerDone=false;
  function size(){
   let w=root.clientWidth,h=root.clientHeight;
   const scale=Math.min(h/720,w/720),ratio=Math.min(devicePixelRatio,2,(flat?1100:2048)/Math.max(w,h));
   W=w/scale;H=h/scale;floor=baseline=H<=780?H*.746:Math.min(H*.68,H/2+197);
   app.renderer.resize(Math.round(w*ratio),Math.round(h*ratio));
   app.stage.scale.set(scale*ratio);
  }
  size();on(window,'resize',size);
  const keys=new Set(), fingers=new Map(), codes={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump'};
  let mode='play',queued=false,prevJump=false,prevStart=false,reset=false,now=0,run=0,previous=-1,raf,last=0;
  let padDir=0, padJump=false;
  const touchPad=$('#pad');
  let usingPad=false;
  const contacts=new Set();
  function useController(active){
   if(active===usingPad)return;
   usingPad=active;root.classList.toggle("gamepad",active);
   touchPad.classList.toggle('controller-active',active);
  }
  // The first tap can also move or jump. A held stick must not hide the buttons again.
  on(window,'pointerdown',e=>{
   contacts.add(e.pointerId);
   useController(false);
   if(e.pointerType==='touch')touchPad.classList.add('touch');
  });
  for(const name of ['pointerup','pointercancel'])on(window,name,e=>contacts.delete(e.pointerId));
  on(window,'blur',()=>contacts.clear());
  on(window,'gamepaddisconnected',e=>disconnectPad(e.gamepad.index));
  // Cancel the browser callout without disabling scrolling in the parent settings.
  for(const name of ['contextmenu','selectstart','dragstart']){
   root.addEventListener(name,e=>e.preventDefault(),{capture:true,signal:events.signal});
  }
  touchPad.addEventListener('touchstart',e=>{
   if(e.cancelable)e.preventDefault();
  },{passive:false,signal:events.signal});
  const message=$('#message');
  // Match the cover crop exactly, including on ultrawide phones.
  const greeting=document.createElementNS('http://www.w3.org/2000/svg','svg');
  greeting.setAttribute('viewBox','0 0 1440 810');
  greeting.setAttribute('preserveAspectRatio','xMidYMid slice');
  greeting.setAttribute('aria-hidden','true');
  greeting.id='greeting';
  message.prepend(greeting);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let passage,signature;
  function enterStory(){
   if(save.sound){
    signature??=new Audio('hello.mp3');
    signature.volume=.32;signature.currentTime=0;
    signature.play().catch(()=>{});
   }
   if(reduce.matches)return;
   const overlay=document.createElement('aside');
   overlay.setAttribute('aria-hidden','true');
   overlay.className='passage';
   const island=message.querySelector('.archipelago');
   if(island)overlay.append(island.cloneNode(true));
   message.after(overlay);
   passage=overlay;
   const animation=overlay.animate([
    {transform:'scale(1)',opacity:1},
    {transform:'scale(1.45)',opacity:.95,offset:.46},
    {transform:'scale(2.6)',opacity:0}
   ],{duration:570,easing:'cubic-bezier(.36,0,.49,1)'});
   animation.onfinish=()=>{overlay.remove();if(passage===overlay)passage=null};
  }

  function clear(){keys.clear();fingers.clear();queued=false;root.querySelectorAll('.down').forEach(b=>b.classList.remove('down'))}
  const portrait=matchMedia('(orientation: portrait)');
  function rotation(){clear();root.inert=portrait.matches;last=0;if(!portrait.matches)size()}
  on(portrait,'change',rotation);rotation();
  const pauseButton=$('#pause');
  let hold=null;
  function cancelHold(){
   if(!hold)return;
   clearTimeout(hold.timer);hold=null;pauseButton.classList.remove('holding');last=0;
  }
  const trail=[];
  function back(){
   if(!lab.hidden){showLab(false);change('parents');return}
   if(mode==='play'){change('pause');return}
   if(mode==='title')return;
   if(mode==='pause'||mode==='parents'&&!trail.length){change('play');return}
   const dest=trail.pop();
   change(dest?.mode||'title',true,dest?.index);
  }
  function change(next,returning=false,index=0){
   message.querySelector('#room')?.remove();
   if(next!=='play'){passage?.remove();signature?.pause()}
   if(next==='play'||next==='title'||next==='win'||next==='final'||next==='pause')trail.length=0;
   if((next==='pause'||next==='parents')&&mode==='play')index=0;
   if(!returning&&next!==mode&&['map','trail','closet','home','parents'].includes(next)){
    trail.push({mode,index:menuIndex});
   }
   if(next===mode&&!returning&&next!=='map')index=menuIndex;
   cancelHold();connectionPause=false;
   clear();if(next!=='play')lab.hidden=true;mode=next;if(next==='play')unlock();else soundtrack();message.hidden=next==='play';
   $('#pad').style.visibility=$('#hud').style.visibility=message.hidden?'visible':'hidden';
   if(message.hidden){$('#options').replaceChildren();document.activeElement?.blur();return}
   const area=$('#options'),primary=$('#resume'),strap=$('#strap'),title=$('h1');
   message.className=next;area.replaceChildren();primary.hidden=false;
   message.style.backgroundImage=['home','final'].includes(next)?'url("'+src('home')+'")':'';
   title.textContent='Paus';strap.textContent=plan.name;
   primary.textContent='Fortsätt ▶';primary.onclick=()=>change('play');
   function button(label,act,disabled=false){
    const b=document.createElement('button');b.innerHTML=label;b.disabled=disabled;b.onclick=act;area.append(b);return b
   }
   function play(n){select(n);change('play')}
   function map(){change('map')}
   function shortcuts(){
    button('<img alt="" src="idle.webp"><span>Skippys hem</span>',()=>change('home')).className='toHome';
    button('<img alt="" src="flag.webp"><span>Välj bana</span>',map).className='toMap';
   }
   if(next==='pause'){
    primary.hidden=true;
    const picture=(name,path,act)=>{
     const b=button('<svg aria-hidden="true" viewBox="0 0 64 64">'+path+'</svg><span>'+name+'</span>',act);
     b.setAttribute('aria-label',name);
    };
    picture('Fortsätt','<path fill="currentColor" d="M17 11Q17 5 24 9L55 28Q61 32 55 36L24 55Q17 59 17 53Z"/>',()=>change('play'));
    picture('Börja om','<path fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" d="M12 26A21 21 0 1 1 14 44M11 10V27H28"/>',()=>play(level));
    picture('Huvudmeny','<path fill="currentColor" d="M10 28L32 10L54 28V54Q54 57 51 57H39V40Q32 34 25 40V57H13Q10 57 10 54Z"/><path fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M5 31L32 8L59 31"/>',()=>change('title'));
    shortcuts();
   }else if(next==='parents'){
    title.textContent='Vuxenmeny';
    button('Banor',map);button('Hattar',()=>change('closet'));button('Skippys hem',()=>change('home'));
    button(save.sound?'Ljud på':'Ljud av',()=>{soundButton.click();change('parents')});
    button(timeScale===1?'Slowmotion av':'Slowmotion på',()=>{setSpeed();change('parents')});
    button('Rörelsefysik',()=>{change('play');showLab(true)});
    button('Huvudmeny',()=>change('title'));
   }else if(next==='title'){
    title.textContent='Skippys värld';
    strap.textContent='';
    welcome(area,save);
    primary.textContent=save.open||save.at?'Fortsätt ▶':'Spela ▶';
    primary.onclick=()=>{enterStory();play(save.at)};
    button('Skippys hem',()=>change('home')).className='toHome';
    button('Välj bana',map).className='toMap';
    if(adult)button('Hattar',()=>change('closet')).className='toHats';
   }else if(next==='map'||next==='trail'||(next==='win'&&newLink&&!adult)){
    const reveal=next==='win';
    const overview=reveal?plan.boss:next==='map';
    if(reveal&&!returning)mapWorld=plan.world;
    message.classList.add('atlas',overview?'overview':'detail');
    title.textContent=overview?'Välj värld':worlds[mapWorld][0];
    strap.textContent='';
    const show=w=>{
     mapWorld=w;
     const cloth=area.querySelector('.cloth');
     if(reduce.matches||!cloth.animate){change('trail');return}
     if(cloth.dataset.zooming)return;
     cloth.dataset.zooming='yes';
     const target=cloth.querySelector('[data-world="'+w+'"]');
     cloth.style.transformOrigin=target.style.left+' '+target.style.top;
     const zoom=cloth.animate([{scale:'1'},{scale:'1.85',opacity:.25}],{duration:245,easing:'ease-in',fill:'forwards'});
     zoom.onfinish=()=>{if(area.contains(cloth))change('trail')};
    };
    const active=atlas({area,world:overview?-1:mapWorld,from:overview&&returning?mapWorld:null,save,itinerary,worlds,design,button,
     visit:show,play,unlocking:reveal&&!returning&&!reduce.matches,chime:()=>playClip('heart-tone',.42,1.35)});
    if(!reveal&&!returning)index=1+[...area.querySelectorAll('button:enabled')].indexOf(active);
    primary.textContent=reveal?'Nästa ▶':'Tillbaka';
    primary.onclick=reveal?()=>play(save.at):back;
   }else if(next==='closet'){
    title.textContent='Hattlådan';
    strap.textContent='♥ '+sum(save.hearts)+'    ★ '+sum(save.stars);
    const names=['Rosett','Cowboyhatt','Krona','Sjömansmössa','Banan','Dinosaurie'];
    for(let i=0;i<6;i++){
     const cost=[0,5,12,24,40,65][i],locked=sum(save.hearts)<cost;
     const b=button('<img alt="'+names[i]+'" src="'+src('hat'+i)+'">'+(locked?' ♥ '+cost:''),()=>{
      save.hat=save.hat===i?-1:i;persist();change('closet')
     },locked);
     b.classList.toggle('picked',save.hat===i);
    }
    button('← Tillbaka',back);
    primary.textContent='Spela ▶';primary.onclick=()=>play(save.at);
   }else if(next==='final'&&!adult){
    title.textContent='Alla får en kram!';strap.textContent='Heja Junie! ♥';
    primary.textContent='Spela igen ▶';primary.onclick=()=>play(0);
   }else if(next==='home'||next==='final'){
    title.textContent=next==='home'?'Skippys hem':'Alla får en kram!';
    strap.textContent='♥ '+sum(save.hearts)+'   ★ '+sum(save.stars)+'   ·   '+Object.keys(save.done).length+'/'+campaign.length;
    furnish(message,button,save,persist,worlds,back,()=>change('closet'));
    primary.textContent='Till banorna';primary.onclick=map;
   }else if(next==='win'){
    title.textContent=level===3?'Kramkalaset ♥':plan.boss?'En ny vän!':'Heja Junie!';
    strap.textContent=plan.boss?worlds[plan.world][1]:plan.room?'Kattungar '+count(starMask)+' / 3   ·   ♥ '+tally+' / '+plan.items.length:'♥ '+tally+' / '+plan.items.length+'    ★ '+count(starMask)+' / 3';
    if(adult&&plan.boss)button('<img alt="Vän" src="'+src(friendArt(plan.world))+'">',()=>change('home'));
    if(adult){button('Igen ↻',()=>play(level));button('Banor',map)}
    primary.textContent=level===lastLevel?'Kramkalas ♥':'Nästa ▶';
    primary.onclick=()=>level===lastLevel?change('final'):play(save.at);

   }
   if(!storageOK)strap.textContent+=' · Sparas bara här och nu';
   sewMenu(message);
   menuButtons=[...(primary.hidden?[]:[primary]),...area.querySelectorAll('button:enabled')];menuIndex=0;
   menuIndex=Math.min(index,menuButtons.length-1);focusItem(menuButtons[menuIndex]);
   if(next==='title')window.dispatchEvent(new Event('skippy-title'));
  }
  function focusItem(item){
   item.focus({preventScroll:true});
   item.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function navigate(step){
   menuIndex=(menuIndex+step+menuButtons.length)%menuButtons.length;
   focusItem(menuButtons[menuIndex]);
  }
  function toggle(){
   if(mode==='play')change('pause');
   else (menuButtons.includes(document.activeElement)?document.activeElement:menuButtons[menuIndex]).click();
  }
  on(window,'pointerdown',unlock);on(window,'keydown',unlock);
  on(pauseButton,'pointerdown',e=>{
   if(mode!=='play'||hold||e.button!==0)return;
   pauseButton.setPointerCapture(e.pointerId);
   clear();stopSound();pauseButton.classList.add('holding');
   hold={id:e.pointerId,timer:setTimeout(()=>change('parents'),3000)};
  });
  on(pauseButton,'pointerup',e=>{
   if(hold?.id===e.pointerId)change('pause');
  });
  for(const name of ['pointercancel','lostpointercapture'])on(pauseButton,name,e=>{
   if(hold?.id===e.pointerId)change('pause');
  });
  on(pauseButton,'contextmenu',e=>e.preventDefault());
  // Native keyboard and accessibility activation has no pointer sequence.
  on(pauseButton,'click',e=>{if(mode==='play'&&e.detail===0)change('pause')});
  on($('#atlas'),'click',()=>{change('map')});
  const soundButton=$('#sound');
  function labelSound(){
   soundButton.innerHTML=patch(save.sound?'sound':'mute');
   soundButton.setAttribute('aria-pressed',String(save.sound));
  }
  labelSound();
  sewHud(root);
  on(soundButton,'click',()=>{save.sound=!save.sound;labelSound();persist();if(save.sound)unlock();else soundtrack();fx(true)});
  on(window,'blur',()=>{if(mode==='play')change('pause')});
  on(document,'visibilitychange',()=>{if(document.hidden&&mode==='play')change('pause')});
  on(window,'keydown',e=>{
   if(adult&&e.code==='KeyF'&&!e.repeat&&mode==='play'){showLab(lab.hidden);return}
   if(!lab.hidden&&e.code==='Escape'){showLab(false);return}
   if(lab.contains(e.target)&&e.target.type==='range'&&e.code.startsWith('Arrow'))return;
   if(portrait.matches)return;
   if((mode==='map'||mode==='trail')&&e.code.startsWith('Arrow')){e.preventDefault();if(!e.repeat)moveSelection({ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[e.code]);return}
   if(mode!=='play'&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.code)){e.preventDefault();if(!e.repeat)navigate(['ArrowLeft','ArrowUp'].includes(e.code)?-1:1);return}
   if(mode!=='play'&&e.code==='Escape'){back();return}
   if(!codes[e.code]&&!['Escape','KeyP','Enter'].includes(e.code))return;
   e.preventDefault();if(e.repeat)return;
   if(['Escape','KeyP','Enter'].includes(e.code)||(mode!=='play'&&codes[e.code]==='jump'))return toggle();
   keys.add(e.code); if(codes[e.code]==='jump')queued=true;
  });
  on(window,'keyup',e=>keys.delete(e.code));
  for(const button of root.querySelectorAll('[data-key]')){
   on(button,'pointerdown',e=>{
    e.preventDefault();button.setPointerCapture(e.pointerId);fingers.set(e.pointerId,button.dataset.key);
    button.classList.add('down');$('#pad').classList.add('touch');
    if(button.dataset.key==='jump')queued=true;
   });
   for(const event of ['pointerup','pointercancel','lostpointercapture'])on(button,event,e=>{
    fingers.delete(e.pointerId);if(![...fingers.values()].includes(button.dataset.key))button.classList.remove('down');
   });
  }
  const lab=document.createElement('aside');
  lab.id='motion';lab.hidden=true;
  lab.innerHTML='<header>Rörelse <button aria-label="Stäng">×</button></header><nav></nav><section></section><footer>Ändringarna sparas på den här enheten.</footer>';
  root.append(lab);
  const fields=sliders.map(([label,min,max,step],i)=>{
   const row=document.createElement('label');
   row.innerHTML=label+'<output></output><input type="range" min="'+min+'" max="'+max+'" step="'+step+'">';
   const input=row.lastChild;
   on(input,'input',()=>{params[i]=+input.value;tune(true)});
   lab.querySelector('section').append(row);
   return input;
  });
  function tune(saveIt){
   game.invokeMethod('Tune',...params.slice(0,5));
   if(saveIt)try{localStorage.setItem('skippy.motion1',JSON.stringify(params))}catch{lab.querySelector('footer').textContent='Gäller bara den här spelstunden.'}
   fields.forEach((f,i)=>{f.value=params[i];f.previousSibling.value=params[i]});
   lab.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(presets[b.textContent].every((v,i)=>v===params[i]))));
  }
  for(const name in presets){
   const b=document.createElement('button');b.textContent=name;
   on(b,'click',()=>{params=presets[name].slice();tune(true)});
   lab.querySelector('nav').append(b);
  }
  tune(false);
  function showLab(show){clear();lab.hidden=!show;document.activeElement?.blur();if(show)focusItem(lab.querySelector("button"))}
  on(lab.querySelector('header button'),'click',()=>showLab(false));
  let timerId,opened=false;
  on($('#slow'),'pointerdown',()=>{opened=false;timerId=setTimeout(()=>{opened=true;showLab(lab.hidden)},1200)});
  for(const e of ['pointerup','pointercancel','blur'])on(window,e,()=>clearTimeout(timerId));
  on($('#slow'),'contextmenu',e=>e.preventDefault());
  let timeScale=1;
  on($('#slow'),'click',()=>{
   if(opened){opened=false;return}
   setSpeed();
  });
  function setSpeed(){
   timeScale=timeScale===1?.35:1;
   $('#slow').textContent=timeScale===1?'1×':'0,35×';
   $('#slow').setAttribute('aria-pressed',String(timeScale!==1));
  }
  function moveSelection(direction){
   const items=lab.hidden?menuButtons:[...lab.querySelectorAll('button,input')];
   const current=items.includes(document.activeElement)?document.activeElement:items[0];
   const horizontal=Math.abs(direction)===1,step=Math.sign(direction);
   if(current.type==='range'&&horizontal){
    if(step>0)current.stepUp();else current.stepDown();
    current.dispatchEvent(new Event('input',{bubbles:true}));return;
   }
   const center=item=>{
    const r=item.getBoundingClientRect();
    return [r.left+r.width/2,r.top+r.height/2];
   };
   const [x,y]=center(current);
   let best=Infinity,choice;
   for(const item of items){
    const [u,v]=center(item),forward=step*(horizontal?u-x:v-y);
    const across=Math.abs(horizontal?v-y:u-x);
    if(forward<4||horizontal&&across>24&&!message.classList.contains("atlas"))continue;
    const cost=forward+across*1.6;
    if(cost<best){best=cost;choice=item}
   }
   choice??=items[(items.indexOf(current)+step+items.length)%items.length];
   if(lab.hidden)menuIndex=items.indexOf(choice);
   focusItem(choice);
  }
  let prevBack=false,repeatAt=0;
  let padIndex=null,waitForNeutral=false,connectionPause=false;
  function disconnectPad(index){
   if(index!==padIndex)return;
   const playing=usingPad||hold?.id==='pad'||padDir!==0||padJump;
   padIndex=null;waitForNeutral=true;
   prevJump=prevStart=prevBack=padJump=false;
   padDir=navHeld=repeatAt=0;
   useController(false);
   if(hold?.id==='pad')cancelHold();
   if(connectionPause)$('#strap').textContent='Kontrollen tappade kontakten';
   if(playing&&mode==='play'){
    heldJump=false;
    change('pause');
    connectionPause=true;
    $('#strap').textContent='Kontrollen tappade kontakten';
   }
  }
  function controls(){
   const held=new Set([...fingers.values(),...[...keys].map(k=>codes[k])]);
   const pads=Array.from(navigator.getGamepads?.()||[]);
   const pad=pads.find(p=>p?.connected&&(padIndex===null||p.index===padIndex));
   // Some browsers omit the disconnect event. Stop before advancing physics.
   if(!pad&&padIndex!==null){disconnectPad(padIndex);return 0}
   if(pad)padIndex=pad.index;
   const down=i=>!!pad?.buttons[i]?.pressed;
   const axis=pad?.axes[0]||0,vertical=pad?.axes[1]||0;
   padDir=down(14)||axis<-.35?-1:down(15)||axis>.35?1:0;
   const dy=down(12)||vertical<-.45?-2:down(13)||vertical>.45?2:0;
   const direction=dy&&Math.abs(vertical)>=Math.abs(axis)?dy:padDir||dy;
   padJump=down(0);
   if(waitForNeutral&&pad){
    // A held button on reconnect must not confirm or restart the level.
    const neutral=!direction&&!padJump&&!down(1)&&!down(9);
    if(connectionPause)$('#strap').textContent=neutral?'Kontrollen är tillbaka · A för att välja':'Släpp knapparna på kontrollen';
    waitForNeutral=!neutral;padDir=0;padJump=false;
    heldJump=held.has('jump');
    return Number(held.has('right'))-Number(held.has('left'));
   }
   const jump=padJump&&!prevJump,goBack=down(1)&&!prevBack,start=down(9)&&!prevStart;
   const nowMs=performance.now(),move=direction&&direction!==navHeld;
   if(!pad)useController(false);
   else if((move||jump||goBack||start)&&!contacts.size&&!fingers.size)useController(true);
   prevJump=padJump;prevStart=down(9);prevBack=down(1);navHeld=direction;
   heldJump=held.has('jump');
   if(start&&!hold){
    clear();stopSound();pauseButton.classList.add('holding');
    hold={id:'pad',since:nowMs,index:pad.index};
   }
   if(hold?.id==='pad'){
    repeatAt=Infinity;
    if(!pad||pad.index!==hold.index){
     cancelHold();if(mode==='play')change('pause');
    }else if(nowMs-hold.since>=3000){
     if(mode==='parents')cancelHold();else change('parents');
    }else if(!down(9)){
     cancelHold();
     if(mode==='play'&&lab.hidden)change('pause');
     else if(mode==='pause'||mode==='parents')change('play');
     else if(!lab.hidden)back();
    }
    return 0;
   }
   if(direction&&mode==="play"&&lab.hidden)repeatAt=Infinity;
   if(goBack){back();return 0}
   if(mode!=='play'||!lab.hidden){
    if(move||direction&&nowMs>=repeatAt){
     moveSelection(direction);repeatAt=nowMs+(move?420:140);
    }
    if(jump){
     if(lab.hidden)toggle();
     else if(lab.contains(document.activeElement))document.activeElement.click();
    }
    return 0;
   }
   heldJump=padJump||heldJump;
   if(jump)queued=true;
   return Number(held.has('right'))-Number(held.has('left'))||padDir;
  }
  function place(s,x,y,w,h){s.position.set(x,y);s.width=w;s.height=h}
  const light=flat?null:rimLight();
  const drawForest=forest(app.stage,shore,tex,sky);
  const drawSweet=sweet(app.stage,shore,tex,sky);
  const drawDream=dream(app.stage,shore,tex,sky,rug);
  function tick(ms){
   if((hold&&hold.id!=='pad')||portrait.matches){last=0;raf=requestAnimationFrame(tick);return}
   const dt=last?timeScale*Math.min(.066,(ms-last)/1000):0;last=ms;
   let dir=controls();
   if(hold){last=0;raf=requestAnimationFrame(tick);return}
   if(mode==='play'){
    levelTime+=dt;
    $('#banner').style.opacity=levelTime<captionUntil||(!bannerDone&&levelTime<2.4)?'1':'0';
    if(celebration){dir=0;queued=false}
    let [x,y,face,mask,win,vx,vy,prep,land,air,ride,timer,origin,glide,action,...heights]=game.invokeMethod('Step',dt,dir,queued,reset,heldJump&&!celebration);
    plan.obstacles.forEach((p,i)=>{p[1]=heights[i]});
    if(level===0){
     if(!chapter&&x>=1500){chapter=1;caption('Svampängen')}
     if(chapter===1&&x>=2030){chapter=2;caption('Plaskebäcken')}
    }
    // Percent checkpoints limit synchronous writes. Boss arenas reserve the last third for hits.
    const distance=plan.boss?(2*clamp(x/plan.arena)+bossHits/3)/3:clamp(x/plan.goal);
    const reached=Math.min(.99,Math.floor(distance*100)/100);
    if(reached>(save.furthest[level]||0)){save.furthest[level]=reached;persist()}
    const restarting=reset;
    if(reset){prizeAge=1;turn=danceTime=0;oldFace=face;wake();drive=flightAge=settle=impact=lean=leanRate=previousSpeed=0;wasFlying=false;lift=lookAhead=camX=0;lastV=lastYSpeed=spin=0}
    if(air||prep)bannerDone=true;
    lift+=(Math.max(0,y-205)-lift)*(1-Math.exp(-11*dt));
    floor=baseline+lift;
    const landed=wasFlying&&!air;
    if(landed)impact=clamp(-lastYSpeed/760);
    motion(dt,vx,vy,face,air,glide);
    queued=reset=false;now+=dt;
    // Filter only the camera lead. Input and collision timing stay unchanged.
    lookAhead+=(vx*.19-lookAhead)*(1-Math.exp(-8*dt));
    const ideal=x-W*(plan.boss?.45:.37)+lookAhead;
    const delta=ideal-camX;
    const pan=Math.max(0,Math.abs(delta)-24)*(1-Math.exp(-7*dt));
    // Keep turns near running speed. The mushroom and duck travel faster.
    camX+=Math.sign(delta)*(ride?pan:Math.min(pan,270*dt));
    camX=Math.max(0,x-W*.75,Math.min(x-W*.19,camX));
    const cam=camX,bx=x-cam;
    const skyWidth=Math.max(W,H*16/9), skyHeight=skyWidth*9/16;
    if(plan.room){
     const zoom=[1.15,1.28,1.18,1.32][plan.part];
     place(sky,(W-skyWidth*zoom)*(plan.part%2?1-clamp(x/plan.goal):clamp(x/plan.goal)),0,skyWidth*zoom,skyHeight*zoom);
     rug.clear().rect(0,floor,W,H).fill(0xd099c0);
    }else if(plan.world!==0){
     place(sky,(W-skyWidth)*.88,0,skyWidth,skyHeight);
    }
    if(plan.world===3)clouds.forEach((s,i)=>place(s,95+i*W*.56-cam*.05,H*.13+i%2*H*.15,209,107));
    const nearWater=plan.stream&&cam<3000&&cam+W>2050;
    for(const obj of [duck,cap,pool,rings])obj.visible=nearWater;
    if(nearWater)creek(cam,x,y,face,ride,timer,origin);
    else banks.clear().rect(0,0,W,H).fill(0xffffff);
    if(ride===2&&!oldRide)quack();
    else if(ride===1 ? timer>=.36&&!springFired : vy>400&&oldVy<=0)fx();
    springFired=ride===1&&timer>=.36;
    if(landed&&oldVy< -300&&plan.world!==0)burst(x,y+8,4);
    oldRide=ride;oldVy=vy;
    plan.obstacles.forEach(([pos,h],i)=>{
     const log=logs[i];log.visible=pos-cam>=-100&&pos-cam<=W+100;
     if(log.visible)place(log,pos-cam-92,floor-h-14,184,h+23);
    });
    place(flag,plan.goal+15-cam-46,floor-282,260,300);
    hearts.forEach(({x:hx,y:hy,s},i)=>{
     const h=hearts[i],j=i-plan.items.length,star=j>=0;
     const hit=star?Math.abs(x-hx)<105&&Math.abs(y+120-hy)<(plan.room?134:104):mask&(1<<i);
     if(h.hit===null&&hit){
       h.hit=now;if(star)starMask|=1<<j;else if(++tally>(save.hearts[level]||0)){save.hearts[level]=tally;persist()}
       prizeAge=0;
       pickup(star);burst(hx,hy);hud();
     }
     const a=h.hit===null?0:Math.min(1,(now-h.hit)*3);
     const pull=smooth(1-Math.hypot(x-hx,y+115-hy)/175)*.35;
     hx+=(x-hx)*pull;hy+=(y+115-hy)*pull;
     s.alpha=1-a;
     const w=(star?(plan.room?124:64):100)+5*Math.sin(now*5+i)+a*47;
     s.rotation=plan.room&&star?.09*Math.sin(now*4+i):0;
     place(s,hx-cam-w/2,floor-hy-w/2+Math.sin(now*3+i)*6-a*85,w,w);
     if(plan.room&&star&&a===1){
      s.alpha=1;const rank=count(starMask&((1<<j)-1));
      const size=celebration?80:62;
      const left=Math.max(3,bx-128-rank*67),center=left+cam+size/2;
      let height=0;
      for(const [pos,h] of plan.obstacles){
       const gap=Math.abs(center-pos);
       if(gap<205)height=Math.max(height,h*smooth((205-gap)/108));
      }
      place(s,left,floor-height-size-12*Math.abs(Math.sin(now*6-j)),size,size);
     }
    });
    shadow.visible=!plan.stream||x<2150||x>2650;shadow.position.set(bx,floor);shadow.alpha=.28-y*.00077;shadow.scale.x=1-y*.0016;
    const speed=Math.abs(vx)/260;
    const seated=ride===2||(ride===1&&timer>.235&&timer<.36);
    const flying=!!air&&!seated;
    const wantsRun=speed>.025&&!seated;
    const {tilt,compress}=followSpeed(dt,speed,face,wantsRun,flying);
    // Keep input immediate. Transfer weight around planted paws before changing silhouette.
    if(!flying){
     drive=clamp(drive+dt*(wantsRun?8:-9));
     if(wasFlying){settle=.095;run=22/60;drive=1}
     if(seated){drive=settle=0}
    }
    if(flying&&!wasFlying){
     launchPose=drive>.45?run*60:28;
     flightAge=settle=0;
    }
    if(flying)flightAge+=dt;
    wasFlying=flying;
    const takeoff=flying&&flightAge<.145&&ride===0;
    const landing=settle>0;
    // Estimate time to paw contact, including the top of a log.
    const surface=plan.obstacles.find(([center])=>Math.abs(center-x)<82)?.[1]||0;
    const remaining=(y-surface)/Math.max(1,-vy);
    const reach=flying&&vy<0&&remaining<.115&&ride!==2;
    const inFlight=flying&&!takeoff&&!reach;
    const stridePose=takeoff||reach||landing||(!flying&&drive>.46);
    if(takeoff){
     const u=smooth(flightAge/.145);
     run=(launchPose+(17-launchPose)*u)/60;
    }else if(reach){
     run=(17+5*smooth(1-remaining/.115))/60;
    }else if(landing){
     run=(22+6*smooth(1-settle/.095))/60;
     settle=Math.max(0,settle-dt);
    }else if(!flying&&stridePose){
     run=(run+dt*speed)%.6;
    }else if(!flying)run=28/60;
    const frame=Math.round(run*60)%36;
    const bound=stridePose&&!flying&&!landing?smooth((run*60-10)/7)*smooth((22-run*60)/5)*speed:0;
    shadow.scale.x*=1-.16*bound;shadow.alpha*=1-.24*bound;
    const idle=!flying&&!stridePose&&!seated;
    runner.visible=stridePose;resting.visible=idle;bunny.visible=seated;flight.visible=inFlight;
    playfulness(dt,idle,land);
    const windup=prep>0?smooth(1-prep/.075):0;
    const flourish=reduce.matches?0:Math.sin(Math.PI*clamp((prizeAge-.06)/.32))**2;
    ears+=16*windup-24*flourish;
    tailLift+=12*windup-17*delight;
    hatLift-=8*flourish;
    if(idle)breathe(dt,!!(dir||prep||wantsRun||celebration));
    else if(quiet||nap||hello||peek)wake();
    if(inFlight){
     const extension=(ride?1:smooth((flightAge-.145)/.12))*(vy<0?smooth((remaining-.115)/.105):1);
     fly(vy,extension);
     const rise=Math.max(-1,Math.min(1,vy/825));
     flight.position.set(bx,floor-y-26*(1-extension));
     // A longer reach at launch and a rounded, buoyant silhouette at the apex.
     const reachArc=Math.sin(Math.PI*clamp(flightAge/.53))*extension;
     flight.rotation=-face*(rise*.126+.042*reachArc+.045*delight)*extension;
     const stretch=extension*(.105*Math.abs(rise)-.04*reachArc+.057*delight);
     flight.scale.set(face*.56/(1+stretch*.65),.56*(1+stretch));
    }else{
     const ground=stridePose?runner:idle?resting:bunny;
     const t=.27-land;
     const anticipation=.145*windup;
     const rebound=land>0?(.061+.101*impact)*Math.exp(-14*t)*Math.sin(t*37):0;
     const weight=idle?.105*smooth(drive/.46):0;
     const launch=takeoff ? .1*(1-smooth(flightAge/.055))-.085*Math.sin(Math.PI*clamp((flightAge-.025)/.12)) : 0;
     const dance=clamp((danceTime-.15)/.33);
     const hop=4*dance*(1-dance);
     const curtsy=.13*smooth(danceTime/.13)*smooth((.2-danceTime)/.07)-.052*hop+
      .093*smooth((danceTime-.45)/.06)*smooth((.64-danceTime)/.13);
     const squash=curtsy-.055*delight+compress+Math.max(weight,anticipation,rebound)+Math.min(0,rebound)+launch+
      (seated?(ride===1?.19*smooth((timer-.235)/.125):.09*Math.sin(timer*8)):0);
     if(stridePose)gallop(frame);else if(seated)bunny.anchor.set(.5,.96);
     const contact=stridePose?plant[frame]:0;
     ground.skew.x=face*(.042*windup-.03*delight+.052*smooth((danceTime-.48)/.25))+tilt*(takeoff?1-smooth(flightAge/.145):1);
     const floatLift=ride===2?Math.max(0,y)*.72*(1-smooth((timer-1.24)/.58)):0;
     const nuzzle=14*smooth((danceTime-.15)/.33);
     ground.position.set(bx+face*nuzzle,floor-y+contact-8*bound+floatLift-29*hop);
     shadow.scale.x*=1-.16*hop;
     shadow.alpha*=1-.26*hop;
     const scale=stridePose?287/512:255/tex.idle.width;
     ground.scale.set(face*scale/(1-squash*.56),scale*(1-squash));
    }
    dress(inFlight,stridePose,face);
    decorate(dt,cam,x,y,face,air,ride);
    gesture(face,dt);
    if(action){
     const a=(action===1?2250:2500)-cam,b=floor-(action===1?155:98)+8*Math.sin(now*5);
     for(const [color,width] of [[0x486630,14],[0xfffdf1,8]])
      guide.moveTo(a-19,b).lineTo(a,b-19).lineTo(a+19,b).stroke({color,width,cap:'round',join:'round'});
    }
    if(inFlight&&spin>.03){
     for(let j=0;j<2;j++){
      const a=bx-face*(66+j*14),b=floor-y-165+j*24+5*Math.sin(now*30+j);
      guide.moveTo(a-face*82,b+10).quadraticCurveTo(a-face*42,b-13,a,b-5)
       .stroke({color:0xfffdf3,width:4-j,alpha:spin*(.7-j*.2),cap:'round'});
     }
     if(flat&&inFlight)flight.rotation+=face*.045*spin*Math.sin(now*30);
    }
    if(win&&!plan.boss&&!celebration&&mode==='play'){celebration=1.35;burst(x,260,55)}
    mix(dt,x,y,vx,air,ride,landed,impact,run);
    drawForest(plan,cam,W,H,floor,x,y,vx,now,dt,landed,impact,restarting,level===3&&celebration>0);
    drawSweet(plan,cam,W,H,floor,x,y,vx,now,dt,landed,impact,restarting);
    drawDream(plan,cam,W,H,floor,x,y,vx,now,dt,landed,impact,restarting);
    app.render();
   }
   raf=requestAnimationFrame(tick);
  }
  dispose=()=>{greeting.remove();passage?.remove();signature?.pause();cancelHold();stopSound();audioCtx?.close();clearTimeout(timerId);lab.remove();cancelAnimationFrame(raf);events.abort();app.destroy(false,{children:true,texture:true,textureSource:true})};
  select(level);change('title');
  loading.hidden=true;loading.style.display='none';tick(0);
 }catch(e){loading.textContent='Kunde inte starta spelet. '+e.message;console.error(e)}
}
const assets={};
