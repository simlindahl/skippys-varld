// Bake each felt cutout once. Pixi draws and moves the sprites at runtime.
function felt(width,height,paint){
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 const c=canvas.getContext('2d');
 function oval(x,y,rx,ry,angle,light,dark,stitch=true){
  c.save();
  c.translate(x,y);c.rotate(angle);
  const grad=c.createRadialGradient(rx*.4,-ry*.6,1,0,0,Math.max(rx,ry)*1.13);
  grad.addColorStop(0,light);grad.addColorStop(1,dark);
  c.fillStyle=grad;c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.fill();
  if(stitch){
   c.beginPath();c.ellipse(0,0,rx-5,ry-5,0,0,Math.PI*2);
   c.strokeStyle='#fff4aeaa';c.lineWidth=2;c.setLineDash([6,5]);c.stroke();
  }
  c.restore();
 }
 paint(c,oval);
 const pixels=c.getImageData(0,0,width,height),d=pixels.data;
 let seed=43;
 for(let i=0;i<d.length;i+=4){
  seed=seed*16807%2147483647;
  const grain=seed/2147483647*31-15;
  for(let k=0;k<3;k++)d[i+k]+=grain;
 }
 c.putImageData(pixels,0,0);
 return PIXI.Texture.from(canvas);
}

export function forest(stage,shore){
 const back=new PIXI.Container(),front=new PIXI.Container();
 stage.addChildAt(back,stage.getChildIndex(shore));
 stage.addChild(front);
 const tree=felt(340,550,(c,o)=>{
  o(166,417,30,130,.05,'#dc9d62','#855039');
  o(170,193,118,186,-.07,'#e1eb75','#639347');
  o(95,270,90,116,-.25,'#c7df61','#558341');
  o(243,261,90,128,.27,'#bdd957','#487944');
  o(175,287,100,121,0,'#cce367','#4f8741');
  for(const [x,y] of [[151,117],[76,273],[235,216],[164,307]]){
   o(x,y,16,16,0,'#ffb396','#d9575c',false);
   o(x+7,y-17,6,11,.83,'#a9cc43','#55833e',false);
  }
 });
 const leaf=felt(430,230,(c,o)=>{
  for(let i=0;i<9;i++){
   const a=(i-4)*.33;
   o(215+128*Math.sin(a),224-114*Math.cos(a),45,101,a,'#9cc753','#245939');
  }
 });
 const flower=felt(96,140,(c,o)=>{
  o(48,96,4,43,0,'#aabc46','#548333',false);
  o(29,104,11,25,-.85,'#bbda56','#659338',false);
  o(66,91,10,23,.85,'#d7e767','#659338',false);
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   o(48+26*Math.sin(a),46-26*Math.cos(a),14,20,a,'#fffdec','#ffc5ae',false);
  }
  o(48,46,16,16,0,'#fff398','#ef902d',false);
 });
 const light=felt(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#fffef1');g.addColorStop(.18,'#fffba8cc');g.addColorStop(1,'#fff59100');
  c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 function pool(layer,texture,count){
  return Array.from({length:count},()=>{
   const s=new PIXI.Sprite(texture);s.anchor.set(.5,1);layer.addChild(s);return s;
  });
 }
 const trees=pool(back,tree,10),flowers=pool(back,flower,24);
 const leaves=pool(front,leaf,10),motes=pool(back,light,26);
 const shade=new PIXI.Graphics();stage.addChildAt(shade,stage.getChildIndex(shore)+1);
 const wrap=(v,p)=>((v%p)+p)%p;
 return (plan,cam,w,h,floor,x,y,vx,time)=>{
  back.visible=front.visible=shade.visible=plan.world===0&&!plan.bonus;
  if(!back.visible)return;
  trees.forEach((s,i)=>{
   const scale=[.82,.46,.66,.54,.79][i%5];
   s.position.set(wrap([22,795,1380,1790,2440][i%5]+3120*Math.floor(i/5)-cam*.48+240,6240)-240,floor+18);
   s.visible=s.x<w+200;s.scale.set(scale);s.alpha=.95;
   s.rotation=.017*Math.sin(time*1.35+i);
  });
  flowers.forEach((s,i)=>{
   const pos=wrap(i*308+45+101*Math.sin(i*17)-cam+60,7392)-60;
   s.visible=pos<w+50&&(!plan.stream||Math.abs(pos+cam-2500)>190);
   s.position.set(pos,floor-7);s.scale.set(.36+.14*Math.sin(i*7));
   const distance=pos+cam-x;
   s.rotation=.13*Math.sin(time*2+i)+.85*Math.exp(-distance*distance/6500-y*y/6400)*Math.tanh(vx/200);
  });
  leaves.forEach((s,i)=>{
   const top=i%2===0;
   s.position.set(wrap(50+Math.floor(i/2)*1130+(top?0:580)-cam*(top?1.12:1.26)+250,5650)-250,top?-92:h+68);
   s.visible=s.x<w+250;
   s.alpha=top?Math.max(.06,Math.min(1,(w*.78-s.x)/190)):1;s.scale.set(top?.72: .8);
   s.rotation=(top?Math.PI:0)+.07*Math.sin(time*.9+i);
  });
  motes.forEach((s,i)=>{
   s.position.set(wrap(i*381-cam*.72+30*Math.sin(time+i),2410),floor-65-wrap(i*71+time*15,350));
   s.scale.set(.12+.07*Math.sin(i));s.alpha=(.52+.4*Math.sin(time*2+i))*Math.sin(Math.PI*wrap(i*71+time*15,350)/350);
  });
  shade.clear();
  for(const [pos] of plan.obstacles){
   if(Math.abs(pos-cam-w/2)<w/2+110)shade.ellipse(pos-cam-5,floor+3,91,10).fill({color:0x402608,alpha:.31});
  }
 };
}
