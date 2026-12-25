// Fabric tiles and mobile ornaments are drawn once, on first visit to a world.
export function dream(stage,shore,tex,sky,roomRug){
 const back=new PIXI.Container(), quilt=new PIXI.Container(), close=new PIXI.Container();
 stage.addChildAt(back,stage.getChildIndex(shore));
 shore.addChild(quilt);
 stage.addChild(close);
 function art(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';
  draw(g);return PIXI.Texture.from(c);
 }
 function sprites(layer,n){
  return Array.from({length:n},()=>{
   const s=new PIXI.Sprite(PIXI.Texture.WHITE);layer.addChild(s);s.anchor.set(.5);return s;
  });
 }
 function dot(g,x,y,r,color){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill();
 }
 function star(g,x,y,r){
  g.beginPath();
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,d=i%2?r*.29:r;
   g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);
  }
  g.closePath();g.fillStyle='#ffedaf';g.fill();
 }
 function fabric(n){
  const night=n===4,pillow=n===3;
  const palette=pillow?['#fff9e9','#ffdaed','#c297d7','#8761ac']:
   night?['#ffefcc','#a68ad5','#443477','#19113e']:['#fff4d8','#ffb8b2','#ce6795','#944467'];
  return art(720,320,g=>{
   const base=g.createLinearGradient(0,0,0,230);
   palette.forEach((v,i)=>base.addColorStop([0,.09,.38,1][i],v));
   g.fillStyle=base;g.fillRect(0,0,720,320);
   for(let j=0;j<4;j++){
    const x=j*180;
    g.save();g.translate(x,0);
    if(pillow){
     const shade=g.createLinearGradient(0,0,180,0);
     ['#814c9440','#ffffff30','#fff5eb4a','#ffffff30','#814c9440'].forEach((v,i)=>shade.addColorStop(i/4,v));
     g.fillStyle=shade;g.fillRect(0,0,180,320);
     const d=g.createRadialGradient(90,110,2,90,110,42);
     d.addColorStop(0,'#692d8477');d.addColorStop(1,'#70269100');
     g.fillStyle=d;g.fillRect(47,68,86,86);
     dot(g,90,110,11,'#974d84');dot(g,90,108,10,'#ffc59f');dot(g,87,105,4,'#fff6d8');
    }else if(night){
     g.strokeStyle='#c5b7f9';g.lineWidth=2;
     for(let k=0;k<2;k++){
      g.beginPath();g.moveTo(0,23+k*10);g.quadraticCurveTo(90,116+k*10,180,23+k*10);g.stroke();
     }
     star(g,90,90,15);star(g,0,48,7);star(g,180,48,7);
     star(g,41,108,4);star(g,144,126,6);
    }else{
     g.fillStyle=j%2?'#7563b65e':'#ffb98633';g.fillRect(0,0,180,320);
     g.save();g.translate(90,96);g.rotate(j%2?.28:-.28);
     dot(g,0,6,16,'#ffe9c9ae');
     for(let i=-1;i<=1;i++)dot(g,i*15,-14+Math.abs(i)*6,6,'#ffe9c9ae');g.restore();
    }
    g.strokeStyle=night?'#ffd77c':'#fff7dd';g.lineWidth=3;
    g.beginPath();g.moveTo(0,14);g.lineTo(180,14);g.stroke();
    if(!night){g.beginPath();g.moveTo(0,25);g.lineTo(180,25);g.setLineDash([6,9]);g.stroke();}
    g.restore();
   }
   // Woven nap, deterministic across visits and screen sizes.
   let seed=91;
   const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let i=0;i<12300;i++){
    const x=rand()*720,y=rand()*250;
    g.fillStyle=i%2?'#fff8df15':'#41205011';g.fillRect(x,y,1+rand()*3,1+rand()*2);
   }
  });
 }
 function ornament(n){
  return art(110,145,g=>{
   if(n===3){
    g.translate(55,74);g.rotate(.45);g.strokeStyle='#ddafe5';g.lineWidth=4;
    g.beginPath();g.moveTo(0,64);g.quadraticCurveTo(-68,-16,7,-66);g.quadraticCurveTo(57,9,0,50);g.fillStyle='#fff7ee';g.fill();g.stroke();
    g.beginPath();g.moveTo(0,68);g.quadraticCurveTo(-12,10,6,-52);g.stroke();
    g.lineWidth=2.5;
    for(let i=-28;i<42;i+=15){g.beginPath();g.moveTo(-20,i-12);g.lineTo(-2,i);g.lineTo(18,i-20);g.stroke();}
   }else if(n===4){
    const glow=g.createRadialGradient(55,73,4,55,73,55);
    glow.addColorStop(0,'#fff9bb');glow.addColorStop(1,'#ffd96100');dot(g,55,73,55,glow);
    star(g,55,73,39);dot(g,55,73,7,'white');
   }else{
    dot(g,55,76,45,'#993e6a');dot(g,55,73,43,'#e66c90');
    g.save();g.translate(55,73);g.beginPath();g.arc(0,0,42,0,7);g.clip();
    for(let k=0;k<3;k++){
     g.rotate(2.1);
     for(let j=0;j<6;j++){
      g.beginPath();g.arc(0,75,47+7*j,Math.PI,Math.PI*2);
      g.strokeStyle='#b84868';g.lineWidth=7;g.stroke();g.strokeStyle='#ffb4ad';g.lineWidth=4;g.stroke();
     }
    }
    g.restore();
   }
  });
 }
 const carpet=new PIXI.Container();
 if(roomRug)stage.addChildAt(carpet,stage.getChildIndex(roomRug)+1);
 else stage.addChild(carpet);
 const strips=sprites(quilt,6),rug=sprites(carpet,6),haze=sprites(back,9);
 const cords=sprites(back,9);
 const mobiles=sprites(back,9),glints=sprites(back,26),puffs=sprites(close,9);
 const light=ornament(4),pieces=[];
 let age=2,px=0,power=0;
 const wrap=(v,p)=>((v%p)+p)%p;
 return (plan,cam,W,H,floor,x,y,vx,time,dt,landed,impact,reset)=>{
  const n=plan.world;
  carpet.visible=n===5;
  close.visible=back.visible=quilt.visible=n>=3;
  if(n<3)return;
  const night=n===4,pillow=n===3,room=n===5,part=plan.part;
  const set=pieces[n]??={floor:fabric(n),item:night?light:ornament(n)};
  if(reset)age=2;
  if(landed&&impact>.2){age=0;px=x;power=impact}
  age+=dt;
  for(let i=0;i<strips.length;i++){
   const left=i*720-wrap(cam,720);
   rug[i].visible=room&&left<W;strips[i].visible=!room&&left<W;
   const s=room?rug[i]:strips[i];
   s.tint=room?[0xfff7f8,0xc0eaff,0xffdb9c,0xf5c1ff][part]:0xffffff;
   s.texture=set.floor;s.position.set(left+360,floor+149);
   s.width=721;s.height=320;
  }
  haze.forEach((s,i)=>{
   s.visible=pillow;
   if(!pillow)return;
   s.texture=tex.cloud;
   s.scale.set((355+70*Math.cos(i))/s.texture.width);
   s.position.set(wrap(i*327-cam*.52,2943)-145,floor-22+9*Math.sin(time*.7+i));s.alpha=.81;
  });
  mobiles.forEach((s,i)=>{
   const bx=wrap(i*363+90-cam*.38,3267)-62;
   const cord=cords[i];
   cord.visible=room&&bx<W+70;
   s.visible=bx<W+70;
   if(!s.visible)return;
   const sheep=pillow&&part===0&&i%3===1;
   s.texture=sheep?tex.prop7:room&&i%3===1?[tex.prop3,set.item,tex.hat0,tex.heart][part]:set.item;
   s.tint=room?[0xffffff,0xbedaff,0xffdabd,0xffacd0][part]:0xffffff;
   const speed=pillow?1.2:.62,phase=i*35+time*speed;
   const size=sheep?77:room?58+(i%3)*7:night?39:39+8*(i%3);
   s.scale.set(size/s.texture.width);
   s.position.set(bx+12*Math.sin(phase),room?65+part*11+25*Math.sin(i*13.8)+4*Math.cos(phase):105+67*Math.sin(i*7+part)+19*Math.sin(phase));
   if(room){
    cord.position.set((s.x+bx)/2,s.y/2);
    cord.width=3;cord.height=s.y+4;cord.tint=[0xffe6ca,0xdedaff,0xffdbdb,0xffce70][part];
    cord.rotation=-Math.atan2(s.x-bx,s.y);
   }
   s.rotation=room?.28*Math.sin(phase):.18*Math.cos(phase);
   s.alpha=night?.66+.3*Math.sin(phase):.87;
  });
  glints.forEach((s,i)=>{
   const bx=wrap(i*117+125-cam*.7,3042)-30;
   s.visible=bx<W+20;
   s.texture=light;
   s.scale.set((night?.22:.14)+.08*Math.sin(i*94+time*1.9));
   s.position.set(bx,room?floor-25-57*Math.sin(i)**2:floor-47-390*Math.sin(i*65+part)**2+15*Math.cos(time*.6+i));
   s.alpha=.68+.26*Math.cos(i*93+time*1.2);
  });
  // Stars pass behind the castle. A different arc crosses each chapter.
  if(night){
   const u=wrap(time*.15+part*.19,1);
   for(let i=0;i<7;i++){
    const s=glints[i];
    const t=u-i*.006;
    s.visible=t>0&&t<.65;
    s.position.set(W*(.15+t),64+42*part+350*t*(t-.38));
    s.scale.set((.43-i*.046)*Math.sin(Math.PI*t/.65));
    s.alpha=(1-i*.11)*.85;
   }
  }
  puffs.forEach((s,i)=>{
   const t=age/(.54+i*.025);
   s.visible=t<1;
   if(!s.visible)return;
   const dir=i%2?1:-1;
   s.texture=room?light:set.item;
   s.position.set(px-cam+dir*(35+(85+i*10)*t),floor-7-(45+65*power)*(1-i*.044)*Math.sin(Math.PI*t));
   s.scale.set((pillow?.18:.33)*(1-.6*t));s.rotation=dir*t*2;s.alpha=1-t*t;
  });
 };
}
