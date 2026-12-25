// One set of reusable sprites. Bake detail lazily, only when visiting the world.
export function sweet(stage,shore,tex,sky){
 const back=new PIXI.Container(), path=new PIXI.Container(),front=new PIXI.Container();
 stage.addChildAt(back,stage.getChildIndex(shore));
 shore.addChild(path); stage.addChild(front);
 function pool(parent,n){
  return Array.from({length:n},()=>{
   const s=new PIXI.Sprite(PIXI.Texture.WHITE);
   s.anchor.set(.5,1);parent.addChild(s);return s;
  });
 }
 const strips=pool(path,6), gems=pool(back,25), air=pool(back,21), near=pool(front,9);
 const cache=[],wave={t:2,x:0,power:0};
 let active=0;
 return (plan,cam,W,H,floor,x,y,vx,time,dt,landed,impact,reset)=>{
  const w=plan.world;
  back.visible=path.visible=front.visible=!plan.bonus&&(w===1||w===2);
  if(!back.visible){active=0;return}
  if(active!==w||reset){
   active=w;wave.t=2;
   const art=cache[w]??=bake(w===2);
   for(const s of strips)s.texture=art.floor;
   for(const s of gems)s.texture=art.gem;
   for(const s of air)s.texture=art.float;
   for(const s of near)s.texture=art.near;
  }
  const sea=w===2,p=plan.part,phase=cam/plan.goal;
  // Pan the backcloth gradually from one edge to the other.
  const scale=Math.max(W*1.14/sky.texture.width,H/sky.texture.height);
  sky.scale.set(scale);
  sky.position.set((W-sky.width)*Math.min(1,phase+.055*p),0);
  strips.forEach((s,i)=>{
   const k=i+Math.floor(cam/640);
   s.position.set(k*640+320-cam,floor+287);s.width=641;
   s.visible=s.x<W+322;
  });
  if(landed){wave.t=0;wave.x=x;wave.power=impact}
  wave.t+=dt;
  const wrap=(v,m)=>v-m*Math.floor(v/m);
  gems.forEach((s,i)=>{
   const pos=wrap(i*142+57*Math.sin(i*12)+p*81-cam,3550)-84;
   s.visible=pos<W+80&&!(plan.stream&&Math.abs(pos+cam-2500)<178);
   if(!s.visible)return;
   const distance=pos+cam-wave.x;
   const t=wave.t-Math.abs(distance)/640;
   const wobble=t>0?wave.power*Math.exp(-t*6-Math.abs(distance)/230)*Math.sin(t*21):0;
   const r=.41+.15*Math.cos(i+p*4);
   s.position.set(pos,floor+4-27*wobble);
   s.scale.set(r*(1-.23*wobble),r*(1+.25*wobble));
   s.rotation=.16*Math.sin(i*28)+.18*wobble;
   s.tint=(sea?[0xfffafa,0xf2eaff,0xd3fffc]:[0xff9fc2,0xffcf74,0xcac1ff,0xa9ffe3])[(i+p)%(sea?3:4)];
  });
  air.forEach((s,i)=>{
   const speed=sea? .25:.18;
   const px=wrap(i*233.7-cam*speed+p*122+Math.sin(time+i)*13+(sea?0:time*8),3500)-90;
   s.visible=px<W+80;
   if(!s.visible)return;
   const q=sea?wrap(i*.618+time*(.05+.01*(i%3)),1):.69+.17*Math.cos(i*13.4);
   s.position.set(px,floor*(1-q)+Math.sin(time*.6+i)*7);
   s.alpha=(plan.boss?.48:.78)*(sea?Math.sin(Math.PI*q):.85);
   s.scale.set(sea?.12+.25*(.5+.5*Math.cos(i*1.2+p)):.29+.24*Math.abs(Math.sin(i*3.4)));
   s.tint=sea?0xffffff:[0xffe6f4,0xfff5e1,0xecd8ff,0xffe4ea][p];
  });
  near.forEach((s,i)=>{
   const px=wrap(i*390-cam*1.22+p*92,3510)-130;
   s.visible=px<W+150;
   s.position.set(px,H+58+16*Math.sin(i));
   s.scale.set(.69+.13*Math.cos(i+p));s.rotation=.08*Math.sin(time+i);
  });
 };
}

function bake(sea){
 const tau=2*Math.PI;
 function texture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';
  const ramp=(a,colors)=>{colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a};
  const circle=(x,y,r,color)=>{
   g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
  };
  paint(g,ramp,circle);
  return PIXI.Texture.from(c);
 }
 const floor=texture(640,320,(g,ramp,dot)=>{
  g.fillStyle=ramp(g.createLinearGradient(0,40,0,290),sea?
   ['#32668c','#339eb6','#387db1','#533f83']:['#9b472a','#e19453','#b86136','#7d3e2d']);
  g.fillRect(0,37,640,283);
  g.save();g.beginPath();g.rect(0,37,640,283);g.clip();
  for(let i=-400;i<1040;i+=40){
   g.beginPath();
   if(sea){
    for(let n=0;n<640;n+=160){
     g.moveTo(n,i);g.bezierCurveTo(n+80,i-31,n+80,i+31,n+160,i);
    }
   }else{
    g.moveTo(i,0);g.lineTo(i+320,320);g.moveTo(i,0);g.lineTo(i-320,320);
   }
   g.strokeStyle=sea?'#bbffff3b':'#6d250e4a';g.lineWidth=7;g.stroke();
   g.save();g.translate(0,4);g.strokeStyle='#fff2b951';g.lineWidth=3;g.stroke();g.restore();
  }
  g.restore();
  g.fillStyle=ramp(g.createLinearGradient(0,18,0,92),sea?
   ['#fffff8','#aaebee','#b0c1ff','#567ec7']:['#fff9e5','#ffd3e0','#ff83b5','#bf316a']);
  g.beginPath();g.moveTo(0,22);g.lineTo(640,22);g.lineTo(640,50);
  for(let i=640;i>0;i-=80)g.bezierCurveTo(i-19,50,i-35,105-(i%3)*12,i-80,50);
  g.closePath();g.save();g.shadowColor='#49234880';g.shadowBlur=6;g.shadowOffsetY=6;g.fill();g.restore();
  g.lineWidth=4;g.strokeStyle='#fff6d8';g.stroke();
  for(let i=0;i<640;i+=10){
   const y=30+12*(.5+.5*Math.cos(i*13));
   if(sea){dot(i+4,y,2,'#fffae7ad');continue}
   g.save();g.translate(i+5,y);g.rotate(i);g.fillStyle=['#ff7394','#f8c64b','#58cfc7','#b586cb'][i/10%4];g.fillRect(-3,-1,7,3);g.restore();
  }
 });
 const gem=texture(112,104,(g,ramp,dot)=>{
  if(sea){
   dot(56,53,48,ramp(g.createRadialGradient(37,34,2,56,52,49),['#ffffff','#fff3de','#c0e0fc','#bd9ada','#fff3ff']));
  }else{
   g.fillStyle=ramp(g.createLinearGradient(0,12,0,100),['#fffef9','#fff1e0','#f4be9e','#bc7c62']);
   g.beginPath();g.roundRect(6,9,100,91,[48,48,16,16]);g.fill();
  }
  g.strokeStyle='#ffffffde';g.lineWidth=8;g.beginPath();g.arc(56,55,33,3.55,4.35);g.stroke();
 });
 const float=texture(200,148,(g,ramp,dot)=>{
  if(sea){
   dot(100,74,70,ramp(g.createRadialGradient(100,74,5,100,74,71),['#a7ffff00','#90fff509','#b5ffff23','#f8a0eb88','#e0ffff']));
   g.strokeStyle='#fff';g.lineWidth=10;g.beginPath();g.arc(100,74,56,3.6,4.35);g.stroke();dot(153,93,7,'white');
  }else{
   g.shadowBlur=7;g.shadowColor='#ffedfb';
   for(const [x,y,r] of [[48,92,37],[98,68,54],[150,92,38],[97,99,36]])
    dot(x,y,r,ramp(g.createRadialGradient(x-8,y-18,2,x,y,r),['#fffdfd','#ffeafa','#e4b7df']));
  }
 });
 const near=texture(304,184,(g,ramp,dot)=>{
  g.filter='blur(3px)';
  for(const i of [1,3,2]){
   g.save();g.translate(i*66+19,114);g.rotate((i-2)*.7);
   g.fillStyle=ramp(g.createLinearGradient(-40,0,40,0),sea?['#42508a','#75cab7','#156e87']:['#b44379','#ff9ac6','#d86180']);
   g.beginPath();g.roundRect(-39,-78,78,180,36);g.fill();
   g.strokeStyle='#fffbcc9d';g.lineWidth=8;
   g.beginPath();g.moveTo(-20,-21);g.lineTo(-20,-45);g.stroke();g.restore();
  }
 });
 return {floor,gem,float,near};
}
