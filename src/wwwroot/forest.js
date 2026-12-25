// Atlas rectangles use source pixels. Compose the small story props once per scene.
export function forest(stage,shore,tex,sky){
 const frame=(atlas,x,y,w,h)=>new PIXI.Texture({
  source:tex['f-'+atlas].source,frame:new PIXI.Rectangle(x,y,w,h)
 });
 const apple=frame('props',25,20,590,600), oak=frame('props',647,10,599,620);
 const daisy=frame('props',714,685,419,475);
 tex.feltLog=frame('props',18,741,594,377);
 const branch=frame('leaves',0,0,882,410),hedge=frame('leaves',896,0,878,393);
 // Soften only the nearest leaves once, keeping the path and controls sharp.
 const soft=document.createElement('canvas');
 soft.width=467;soft.height=227;
 const ctx=soft.getContext('2d'),rect=hedge.frame;
 ctx.filter='blur(5px)';
 ctx.drawImage(hedge.source.resource,rect.x,rect.y,rect.width,rect.height,14,14,439,197);
 const nearby=PIXI.Texture.from(soft);
 const cloud=frame('leaves',110,442,700,400),fan=frame('leaves',957,448,735,390);
 const back=new PIXI.Container(), front=new PIXI.Container(),path=new PIXI.Container();
 stage.addChildAt(back,stage.getChildIndex(shore));
 shore.addChild(path); // Keep the stream cutout identical to the other worlds.
 stage.addChild(front);
 const shade=new PIXI.Graphics();
 stage.addChildAt(shade,stage.getChildIndex(shore)+1);
 function pool(layer,texture,count){
  return Array.from({length:count},()=>{
   const s=new PIXI.Sprite(texture);
   s.anchor.set(.5,1);layer.addChild(s);return s;
  });
 }
 // Reflect alternate strips so both edges match even at fractional camera offsets.
 function strip(layer,texture,width){
  const poolSize=4, tiles=pool(layer,texture,poolSize);
  const scale=width/texture.width;
  return (offset,bottom,view)=>{
   tiles.forEach((s,i)=>{
    const index=Math.floor(offset/width)+i;
    const left=index*width-offset;
    s.visible=left<view;
    s.scale.set((index%2?-1:1)*(width+1)/texture.width,scale);
    s.position.set(left+width/2,bottom);
   });
  };
 }
 const extension=pool(back,frame("sky",0,0,660,992),1)[0];
 const clouds=pool(back,cloud,4);
 const hills=strip(back,frame('terrain',3,95,1530,199),1720);
 // Cottage windows and a stitched doorway distinguish the village from the springboard.
 const home=document.createElement('canvas');
 home.width=280;home.height=210;
 const door=home.getContext('2d');
 door.drawImage(tex.mushroom.source.resource,0,0,280,210);
 door.fillStyle='#784128';door.beginPath();door.roundRect(120,156,40,52,19);door.fill();
 door.fillStyle='#ffcf79';door.beginPath();door.arc(150,181,4,0,2*Math.PI);door.fill();
 for(const x of [105,175]){
  door.beginPath();door.arc(x,81,18,0,2*Math.PI);
  door.fillStyle='#fff4a8';door.fill();
  door.lineWidth=5;door.strokeStyle='#873f25';door.stroke();
  door.moveTo(x,63);door.lineTo(x,99);door.moveTo(x-18,81);door.lineTo(x+18,81);
  door.lineWidth=3;door.stroke();
 }
 const village=pool(back,PIXI.Texture.from(home),5);
 const lowClouds=pool(back,cloud,6);
 const shrubs=strip(back,frame('terrain',3,392,1530,236),1200);
 const trees=pool(back,apple,10);
 const reeds=pool(back,fan,2);
 const meadow=pool(back,daisy,20);
 const flowers=pool(back,daisy,24);
 // Sample felt from the apple tree once, then embroider the wings.
 const wings=document.createElement('canvas');
 wings.width=160;wings.height=128;
 const pen=wings.getContext('2d');
 pen.translate(80,64);
 pen.lineCap='round';
 for(const side of [-1,1]){
  pen.save();pen.scale(side,1);
  pen.beginPath();pen.moveTo(2,7);
  pen.bezierCurveTo(35,-74,94,-64,63,-7);
  pen.quadraticCurveTo(58,3,42,7);
  pen.bezierCurveTo(83,42,27,79,2,18);
  pen.closePath();
  pen.save();pen.clip();
  pen.fillStyle='#9d76e0';pen.fillRect(0,-64,80,128);
  pen.globalAlpha=.46;pen.globalCompositeOperation='luminosity';
  pen.drawImage(apple.source.resource,270,104,75,106,0,-64,80,128);
  pen.restore();pen.lineWidth=5;pen.strokeStyle='#623d80';pen.stroke();
  pen.save();pen.clip();pen.setLineDash([6,10]);pen.lineWidth=11;
  pen.strokeStyle='#ffe2f2';pen.stroke();pen.restore();
  pen.fillStyle='#ffedad';pen.beginPath();pen.arc(44,-19,10,0,Math.PI*2);pen.fill();
  pen.beginPath();pen.moveTo(0,-6);pen.quadraticCurveTo(0,-30,13,-37);
  pen.strokeStyle='#513248';pen.lineWidth=5;pen.stroke();pen.restore();
 }
 pen.beginPath();pen.moveTo(0,-10);pen.lineTo(0,30);
 pen.strokeStyle='#513248';pen.lineWidth=15;pen.stroke();
 const butterfly=pool(back,PIXI.Texture.from(wings),1)[0];
 butterfly.anchor.set(.5);
 const drift=pool(back,butterfly.texture,9);
 drift.forEach(s=>s.anchor.set(.5));
 // Sew a scalloped pennant strand. Its ends meet at the same height when repeated.
 const ribbon=document.createElement('canvas');
 ribbon.width=960;ribbon.height=240;
 const thread=ribbon.getContext('2d');
 thread.scale(2,2);
 thread.strokeStyle='#70442c';thread.lineWidth=4;
 thread.beginPath();thread.moveTo(0,4);thread.quadraticCurveTo(240,110,480,4);thread.stroke();
 for(let i=0;i<8;i++){
  const u=(i+.5)/8;
  thread.save();thread.translate(480*u,4+212*u*(1-u));thread.rotate(Math.atan((1-2*u)*212/480));
  thread.beginPath();thread.moveTo(-25,0);thread.lineTo(25,0);thread.lineTo(0,57);thread.closePath();
  thread.fillStyle=['#e95587','#ffba49','#56c4b8','#ac74dd'][i%4];
  thread.fill();thread.save();thread.clip();thread.globalAlpha=.55;
  thread.globalCompositeOperation='luminosity';
  thread.drawImage(apple.source.resource,270,104,75,106,-25,0,50,57);
  thread.restore();thread.strokeStyle='#fff2ca';thread.setLineDash([3,3]);thread.lineWidth=2;thread.stroke();
  thread.restore();
 }
 const flags=pool(back,PIXI.Texture.from(ribbon),7);
 let partyAge=0;
 const grass=pool(back,frame('props',196,742,265,105),40);
 const wave={age:2,x:0,power:0};
 let flight=3,origin=0,side=1;
 const lawn=strip(path,frame('terrain',3,716,1530,252),1530);
 const crowns=pool(front,branch,6),clumps=pool(front,nearby,6),fans=pool(front,fan,4);
 const motes=pool(back,PIXI.Texture.WHITE,32);
 const wrap=(v,p)=>((v%p)+p)%p;
 return (plan,cam,w,h,floor,x,y,vx,time,dt,landed,impact,reset,party=false)=>{
  back.visible=front.visible=shade.visible=path.visible=plan.world===0&&!plan.bonus;
  if(!back.visible)return;
  // Extend only the plain left part of the fabric on ultrawide screens.
  const scale=Math.max(h*.91/992,w/2240);
  sky.scale.set(scale);sky.position.set(w-1586*scale,0);
  extension.anchor.set(0,0);extension.position.set(sky.x+1,0);
  extension.scale.set(-scale,scale);extension.visible=sky.x>0;
 
  const valley=plan.part===1,high=plan.part===2,arena=plan.part===3;
  // The small houses emerge along the distant ridge, never on the running surface.
  village.forEach((s,i)=>{
   const px=[1030,1110,1192,1445,1510][i]-cam*.59;
   s.visible=plan.part===0&&px>-100&&px<w+100;
   if(!s.visible)return;
   s.position.set(px,floor-92+[5,0,8,2,12][i]);
   s.scale.set([.31,.49,.35,.41,.29][i]);
   s.tint=i%2?0xffd5a5:0xffe6c6;
   s.alpha=.88;
  });
  lowClouds.forEach((s,i)=>{
   s.visible=high;
   if(!high)return;
   s.scale.set(.45+.12*Math.sin(i*12));
   s.position.set(wrap(i*539-cam*.27+195,3234)-195,floor-112+29*Math.sin(i*5+time*.42));
  });
  reeds.forEach((s,i)=>{
   s.visible=plan.stream&&Math.abs(cam+w/2-2500)<w/2+420;
   s.position.set((i?2702:2298)-cam,floor-13);
   s.scale.set(.265);s.rotation=.048*Math.sin(time*2.7+i*3);
  });
  meadow.forEach((s,i)=>{
   s.visible=valley;
   if(!valley)return;
   const pos=wrap(Math.floor(i/4)*630+[0,48,100,158][i%4]-cam*.69+90,3150)-90;
   s.position.set(pos,floor-16);
   s.rotation=.16*Math.sin(time*1.7+i)+.1*(i%4-2);
   s.scale.set([.24,.34,.19,.28][i%4]);
   s.tint=[0xff99db,0xffefb7,0xd4aaff,0xffc7ba][i%4];
  });
  drift.forEach((s,i)=>{
   s.visible=valley;
   if(!valley)return;
   const phase=time*1.4+i*5;
   s.position.set(wrap(i*421-cam*.69+120+64*Math.sin(phase),3789)-60,
    floor-205-106*Math.sin(2*i+time*.72)+20*Math.sin(phase*3));
   s.rotation=.48*Math.cos(phase);
   s.scale.set(.24*(.28+.72*Math.abs(Math.cos(time*10+i))),.24);
  });
  partyAge=party&&!reset?partyAge+dt:0;
  const drop=Math.exp(-6*partyAge)*Math.cos(10*partyAge);
  flags.forEach((s,i)=>{
   s.visible=arena;
   if(!arena)return;
   s.position.set(240+480*i-wrap(cam*.28,480),104+54*(1-drop)+5*Math.sin(time*2));
   s.scale.set(.501,.5);
  });
  clouds.forEach((s,i)=>{
   s.scale.set(high?.19:.26);
   s.position.set(wrap(w*.17+i*w*.55-cam*.05+120,w*2.2)-120,h*(i%2?.255:.24)+4*Math.sin(time*.6+i));
  });
  hills(cam*.16,floor+(high?123:20),w);
  shrubs(cam*.34,floor+(high?75:24),w);
  lawn(cam,floor+197,w);
  trees.forEach((s,i)=>{
   const j=i%5;
   s.texture=j%2&&!high?apple:oak;
   s.position.set(wrap([36,807,1830,2170,2690][j]+3120*Math.floor(i/5)-cam*.48+240,6240)-240,floor-12);
   s.visible=s.x<w+220;
   if(high)s.y+=72;
   const size=high?[.88,.62,.78,.53,.78][j]:[.62,.36,.61,.37,.48][j]*(valley?.67:arena?.78:1);
   const sunX=sky.x+1320*scale;
   s.scale.set(size*(.77+.23*Math.min(1,Math.abs(s.x-sunX)/340)));
   s.rotation=.014*Math.sin(time*1.35+i);
  });
  if(reset){wave.age=2;flight=3}
  wave.age+=dt;
  flight+=dt;
  if(landed){
   wave.age=0;wave.x=x;wave.power=.32+.68*impact;
  }
  // The landing pulse reaches each stem at a different instant, then settles.
  const ripple=world=>{
   const d=world-wave.x, t=wave.age-Math.abs(d)/1100;
   if(t<0||t>1||Math.abs(d)>330)return 0;
   return wave.power*Math.tanh(d/45)*(1-Math.abs(d)/330)*Math.sin(t*21)*Math.exp(-5*t);
  };
  grass.forEach((s,i)=>{
   const pos=wrap(i*87+21*Math.sin(i*37)-cam+50,3480)-50;
   const world=pos+cam;
   s.visible=pos<w+40&&(!plan.stream||Math.abs(world-2500)>190);
   if(!s.visible)return;
   const bend=Math.exp(-((world-x)**2)/4400-y*y/3100)*Math.tanh(vx/150);
   s.position.set(pos,floor-19);
   s.rotation=.09*Math.sin(time*2.6+i)+.98*bend+1.35*ripple(world);
   s.scale.set(.133+.026*Math.sin(i*11),.245+.047*Math.sin(i*5));
  });
  let nearest=300;
  flowers.forEach((s,i)=>{
   const pos=wrap(i*308+45+101*Math.sin(i*17)-cam+60,7392)-60;
   s.visible=pos<w+50&&(!plan.stream||Math.abs(pos+cam-2500)>190);
   s.position.set(pos,floor-18);s.scale.set(.123+.021*Math.sin(i*7));
   const distance=pos+cam-x;
   s.rotation=.12*Math.sin(time*2+i)+.76*Math.exp(-distance*distance/6500-y*y/6400)*Math.tanh(vx/200);
   s.rotation+=1.24*ripple(pos+cam);
   if(landed&&flight>=2.6&&s.visible&&Math.abs(distance)<nearest){
    nearest=Math.abs(distance);origin=pos+cam;
    side=Math.sign(distance)||1;
   }
  });
  if(nearest<300)flight=0;
  butterfly.visible=flight<1.95;
  if(butterfly.visible){
   const t=Math.max(0,flight-.09);
   const rise=1-Math.exp(-1.9*t),flutter=Math.sin(14*t);
   const travel=rise*222+t*64+12*Math.sin(7*t);
   butterfly.position.set(origin-cam+side*travel,
    floor-56-222*rise+11*flutter+6*Math.sin(flight*23));
   butterfly.rotation=side*(.4+.22*Math.cos(t*7));
   butterfly.scale.set(.32*(.27+.73*Math.abs(Math.cos(t*15))),.32);
   butterfly.alpha=Math.min(1,flight*14,(1.95-flight)*2.4);
  }
  crowns.forEach((s,i)=>{
   s.scale.set(high?.81:.59);s.position.set(wrap(245+i*810-cam*1.12+280,4860)-280,(high?195:arena?64:105)+11*Math.sin(i));
   s.rotation=.035*Math.sin(time*.95+i);
   // Keep the high route readable when the canopy and stars scroll at different speeds.
   for(const [sx,sy] of plan.stars){
    if(sy<440||Math.abs(sx-cam-w/2)>w/2+320)continue;
    const clearance=Math.max(0,Math.min(1,(540-Math.abs(s.x-(sx-cam)))/235));
    s.y-=clearance*Math.max(0,s.y-(floor-sy-42));
   }
   s.y-=68*Math.max(0,1-Math.abs(s.x-(sky.x+1320*scale))/360);
  });
  clumps.forEach((s,i)=>{
   s.position.set(wrap(214+i*905-cam*1.26+270,5430)-270,h+111);
   s.scale.set(1.05);s.rotation=.037*Math.sin(time+i);
  });
  fans.forEach((s,i)=>{
   s.position.set(wrap(712+i*1420-cam*1.17+160,5680)-160,h+18);
   s.scale.set(.33);s.rotation=.03*Math.sin(time+i);
  });
  motes.forEach((s,i)=>{
   const rise=wrap(i*71+time*15,350);
   s.position.set(wrap(i*381-cam*.72+30*Math.sin(time+i),2410),floor-65-rise);
   s.tint=0xffef99;s.rotation=.78;s.scale.set(2+i%4);
   s.alpha=(.52+.4*Math.sin(time*2+i))*Math.sin(Math.PI*rise/350);
  });
  shade.clear();
  for(const [pos] of plan.obstacles){
   if(Math.abs(pos-cam-w/2)<w/2+110){
    shade.ellipse(pos-cam-5,floor+3,96,11).fill({color:0x402608,alpha:.18});
    shade.ellipse(pos-cam-4,floor+2,83,7).fill({color:0x402608,alpha:.24});
   }
  }
 };
}

// Sample the silhouette towards the light. The transparent edges stay transparent.
export function rimLight(){
 const vertex=`
 in vec2 aPosition;
 out vec2 vTextureCoord;
 uniform highp vec4 uInputSize;
 uniform vec4 uOutputFrame;
 uniform vec4 uOutputTexture;
 void main(){
   vec2 p=aPosition*uOutputFrame.zw+uOutputFrame.xy;
   p.x=p.x*(2.0/uOutputTexture.x)-1.0;
   p.y=p.y*(2.0*uOutputTexture.z/uOutputTexture.y)-uOutputTexture.z;
   gl_Position=vec4(p,0.,1.);
   vTextureCoord=aPosition*uOutputFrame.zw*uInputSize.zw;
 }`;
 const fragment=`
 in vec2 vTextureCoord;
 out vec4 finalColor;
 uniform sampler2D uTexture;
 uniform highp vec4 uInputSize;
 void main(){
   vec2 uv=vTextureCoord, d=uInputSize.zw;
   vec4 c=texture(uTexture,uv);
   float edge=1.-(.4*texture(uTexture,uv+d*vec2(2.,-3.)).a+
                  .4*texture(uTexture,uv+d*vec2(5.,-8.)).a+
                  .2*texture(uTexture,uv+d*vec2(-4.,-8.)).a);
   c.rgb=min(vec3(c.a),c.rgb+vec3(.69,.46,.18)*edge*c.a);
   finalColor=c;
 }`;
 return new PIXI.Filter({glProgram:PIXI.GlProgram.from({vertex,fragment}),padding:10});
}
