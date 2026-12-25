import * as T from './three.module.js';

// All distances are in the book's design space (810 vertical units at z = 0).
// Weld static pieces per material and pivot, so the cost doesn't grow with every stitch.
export function cottage(scene){
 const room=new T.Group();
 scene.add(room);
 const textures=[],materials=[],batches=new Map(),pi=Math.PI;
 function group(parent,x=0,y=0,z=0){
  const node=new T.Group();
  parent.add(node);node.position.set(x,y,z);return node;
 }
 function texture(w,h,paint,repeat=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');paint(g,w,h);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
  textures.push(tex);return tex;
 }
 function material(map,basic=false,alpha=false){
  const Type=basic?T.MeshBasicMaterial:T.MeshLambertMaterial;
  const m=new Type({map,vertexColors:true,transparent:alpha,depthWrite:!alpha});
  materials.push(m);return m;
 }
 const cloth=material(texture(128,128,g=>{
  g.fillStyle='#fffbf6';g.fillRect(0,0,128,128);
  for(let i=0;i<4500;i++){
   const x=(i*8.373)%128,y=(i*i*3.71)%128;
   g.strokeStyle=i%2?'#ffffffbb':'#73401925';
   g.beginPath();g.moveTo(x,y);g.lineTo(x+2*Math.cos(i),y+3);g.stroke();
  }
 },true));
 const wood=material(texture(512,128,g=>{
  g.fillStyle='#ffead8';g.fillRect(0,0,512,128);
  for(let i=0;i<156;i++){
   g.strokeStyle=i%3?'#812f121e':'#ffeeb46b';
   g.lineWidth=i%8?.8:5;
   g.beginPath();
   for(let x=0;x<=512;x+=4)g.lineTo(x,i-14+4*Math.sin(i*.22+x*pi/128)+1.2*Math.sin(i+x*pi/64));
   g.stroke();
  }
 },true));
 const glow=material(texture(128,128,g=>{
  const f=g.createRadialGradient(64,64,1,64,64,64);
  f.addColorStop(0,'#ffffffff');f.addColorStop(.4,'#ffffff8a');f.addColorStop(1,'#ffffff00');
  g.fillStyle=f;g.fillRect(0,0,128,128);
 }),true,true);
 const bright=material(null,true);
 function add(parent,m,shape,c,x,y,z,rz=0,rx=0){
  if(!batches.has(parent))batches.set(parent,new Map());
  const byMat=batches.get(parent);
  if(!byMat.has(m))byMat.set(m,{p:[],uv:[],rgb:[],idx:[]});
  const a=byMat.get(m),base=a.p.length/3,colour=new T.Color(c);
  shape.rotateZ(rz);shape.rotateX(rx);
  const {position:p,uv}=shape.attributes;
  for(let i=0;i<p.count;i++){
   const px=p.getX(i),py=p.getY(i),pz=p.getZ(i);
   a.p.push(x+px,y+py,z+pz);
   const dye=(m===cloth||m===wood)?1+Math.max(-.36,Math.min(.33,py*.002-px*.00021)):1;
   a.rgb.push(colour.r*dye,colour.g*dye,colour.b*dye);
   if(m===wood||m===cloth){
    const scale=m===wood?460:118;
    a.uv.push((px+pz*.35+x)/scale,(py+pz+y)/(m===wood?130:scale));
   }else a.uv.push(uv.getX(i),uv.getY(i));
  }
  if(shape.index)for(const i of shape.index.array)a.idx.push(base+i);
  else for(let i=0;i<p.count;i++)a.idx.push(base+i);
  shape.dispose();
 }
 function puff(node,c,x,y,z,w,h,d,r=0,m=cloth){
  const n=Math.max(w,h)>50?22:Math.max(w,h)<12?8:12;
  add(node,m,new T.SphereGeometry(1,n,n*.5).scale(w,h,d),c,x,y,z,r);
 }
 function plank(node,c,x,y,z,w,h,d,a=0,m=wood){
  add(node,m,new T.BoxGeometry(w,h,d),c,x,y,z,a);
 }
 function cord(node,c,list,r,m=cloth){
  const curve=new T.CatmullRomCurve3(list.map(v=>new T.Vector3(...v)));
  add(node,m,new T.TubeGeometry(curve,Math.max(8,list.length*2),r,7,false),c,0,0,0);
 }
 function shade(node,c,x,y,z,w,h,flat=false){
  add(node,glow,new T.PlaneGeometry(w,h),c,x,y,z,0,flat?-pi/2:0);
 }
 function trim(node,c,x,y,z,w,h,d,r,a=0){
  // Rounded box. Project its corner vertices onto the radius.
  const g=new T.BoxGeometry(w,h,d,12,10,10),p=g.attributes.position;
  const v=new T.Vector3(),inner=new T.Vector3(w/2-r,h/2-r,d/2-r),neg=inner.clone().negate();
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);
   const center=v.clone().clamp(neg,inner);
   v.sub(center).setLength(r).add(center);
   p.setXYZ(i,v.x,v.y,v.z);
  }
  add(node,cloth,g,c,x,y,z,a);
 }
 const rose=0xd65957,cream=0xffe6ac,umber=0x9a522c;
 const wall=group(room,0,0,-410),outside=group(room,0,0,-810);
 const sofa=group(room),seat=group(sofa),shelf=group(room,0,228,-315);
 // An actual opening in the plaster, with the hills at several depths behind it.
 const plaster=new T.Shape();
 plaster.moveTo(-2250,-430);plaster.lineTo(2250,-430);plaster.lineTo(2250,700);plaster.lineTo(-2250,700);plaster.closePath();
 const arch=new T.Path();
 arch.moveTo(-685,-192);arch.lineTo(-685,113);arch.absarc(-342,113,343,pi,0,true);arch.lineTo(1,-192);arch.closePath();
 plaster.holes.push(arch);
 add(wall,cloth,new T.ShapeGeometry(plaster,32),0xeab580,0,0,0);
 const air=material(texture(32,512,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#66c9ef');grad.addColorStop(.57,'#fff6b8');grad.addColorStop(1,'#ffe194');
  g.fillStyle=grad;g.fillRect(0,0,w,h);
 }),true);
 add(outside,air,new T.PlaneGeometry(2300,1600),0xffffff,-420,0,-150);
 puff(outside,0xffef99,-520,353,-90,111,111,35,0,bright);
 shade(outside,0xfffcca,-520,353,-40,506,506);
 for(let i=0;i<12;i++){
  const b=i%4;
  puff(outside,0xffffef,-870+330*Math.floor(i/4)+b*60,220+90*Math.sin(i-b)+27*Math.sin(b*1.6),-50,78,43+14*(b%2),38,0,bright);
 }
 for(let i=0;i<6;i++)puff(outside,[0xbddc7c,0xa9d262,0x82bd4f][i%3],-970+i*192,-290+80*Math.sin(i*2),i*32,460,315,62);
 for(const x of [-760,-174]){
  plank(outside,umber,x,-142,231,32,331,38);
  for(let i=0;i<5;i++)puff(outside,i%2?0xa9cd43:0x84b73b,x+64*Math.cos(i*1.23),52+79*Math.sin(i*1.23),225+12*i,100,103,63);
  for(let i=0;i<7;i++)puff(outside,0xff7350,x+85*Math.sin(i*8),67+87*Math.cos(i*9),323,10,11,7);
 }
 {
  const path=[[-685,-200,12]];
  for(let k=0;k<=36;k++)path.push([-342-343*Math.cos(k*pi/36),113+343*Math.sin(k*pi/36),12]);
  path.push([1,-200,12]);
  cord(wall,0x924823,path,33,wood);
  cord(wall,0xf5ab51,path.map(([x,y])=>[x,y,45]),5,wood);
  // Fine brass upholstery tacks.
  for(let k=0;k<=26;k++)puff(wall,cream,-342-354*Math.cos(k*pi/26),113+354*Math.sin(k*pi/26),44,5,5,4);
 }
 plank(wall,umber,-342,-195,45,803,34,136);
 plank(wall,0xe29b52,-342,-178,45,820,11,150);
 for(let i=0;i<9;i++)plank(room,[0xd18c52,0xbd7a49,0xe19a5e][i%3],0,-344,-393+i*125,4300,18,123);
 plank(wall,umber,0,-292,20,4400,85,40);
 plank(wall,0xf5ae63,0,-243,28,4400,14,50);
 for(const x of [-845,108,950])plank(wall,0xbb7442,x,125,18,58,900,60);
 // Braided, oval rug with a few rows of running stitches.
 for(const [y,c,w,d] of [[-334,0x8e4626,860,460],[-330,0xf8c780,850,451],[-326,0xd95152,817,420],[-323,0xdd7064,715,348],[-319,0xeb8970,532,239],[-315,0xd86053,510,226]]){
  puff(room,c,-80,y,65,w,5,d);
 }
 for(let i=0;i<29;i++){
  const a=i/29*pi*2,x=-80+619*Math.cos(a),z=65+299*Math.sin(a);
  for(let j=0;j<5;j++)puff(room,0xf19470,x+17*Math.cos(j*pi*.4),-317,z+17*Math.sin(j*pi*.4),10,1,11);
  puff(room,0xf9ba75,x,-316,z,10,2,11);
 }
 for(let i=0;i<84;i++){
  const t=i*pi/42;
  puff(room,cream,-80+750*Math.cos(t),-318,65+365*Math.sin(t),14,2,5);
 }
 // Walnut feet and a berry-coloured, button-tufted seat.
 shade(sofa,0x713123,0,-313,76,1030,629,true);
 for(const d of [-1,1])shade(sofa,0x5c2b1f,d*235,-312,201,246,170,true);
 for(const d of [-1,1]){
  plank(sofa,0x7d3625,d*239,-289,189,49,85,49,d*.12);
  trim(sofa,0xe16561,d*259,-116,40,114,221,411,53);
  puff(sofa,0xf58372,d*258,-29,41,70,65,215);
  trim(sofa,d===1?0xf6b448:0xf9a444,d*181,-93,2,163,168,103,45,d*-.25);
  puff(sofa,0xd56c29,d*181,-93,55,11,11,8);
 }
 trim(sofa,0xb03d48,0,-236,42,555,107,422,51);
 trim(sofa,0xd95658,0,-46,-129,580,359,123,60);
 trim(sofa,0xea7168,0,-31,-101,552,310,114,56);
 for(let k=-2;k<=2;k++)for(let j=0;j<2;j++){
  puff(sofa,0xb64045,k*99,67-j*100,-44,14,15,7);
  puff(sofa,0xffae6c,k*99,67-j*100,-37,9,10,5);
 }
 trim(seat,0xff9680,0,-204,110,493,91,383,44);
 cord(seat,0xffcc8e,[[-243,-203,223],[-229,-203,289],[-183,-203,302],[183,-203,302],[229,-203,289],[243,-203,223]],4);
 shade(seat,0x9b4838,0,-157,115,464,336,true);
 for(const side of [-1,1])shade(seat,0x672334,side*92,-154,155,183,178,true);
 // Shelf with a tiny toadstool house, books and a trailing plant.
 shade(shelf,0x743220,0,-54,-89,1200,205);
 for(const d of [-1,1])plank(shelf,umber,d*301,-40,-47,35,90,90);
 plank(shelf,umber,0,0,0,776,37,181);
 plank(shelf,0xf4af59,0,18,0,790,12,188);
 for(let i=0;i<6;i++){
  const h=87+42*Math.sin(i*1.36);
  const x=i*33-75;
  plank(shelf,[0xc85443,0x6da883,0xeca747][i%3],x,24+h/2,15,30,h,82,0,cloth);
  for(const b of [34,42,h+12])plank(shelf,cream,x,b,59,27,3,5);
 }
 puff(shelf,cream,-213,79,22,49,60,44);
 puff(shelf,rose,-213,132,22,76,44,68);
 for(let i=-1;i<=1;i++)puff(shelf,0xffefbb,-213+40*i,149-i*i*21,82-i*i*5,10,9,9);
 puff(shelf,umber,-213,54,60,17,28,11);
 puff(shelf,0xffc658,-213,87,64,10,11,8);
 puff(shelf,0xffdd94,247,70,19,68,61,64);
 cord(shelf,0x62842b,[[236,113,109],[246,77,109],[270,8,109],[258,-68,109],[269,-109,109]],5);
 for(let i=0;i<16;i++){
  const x=i<10?246+66*Math.sin(i*8):257+19*(i%2?1:-1),y=i<10?141+32*Math.sin(i*1.2):103-(i-10)*39;
  puff(shelf,[0x54812c,0x90b639,0x749923][i%3],x,y,115,22,37,13,Math.sin(i*3.7));
 }
 // Festoon garland, suspended from the ceiling beams.
 const festoon=group(room,0,0,-215),lights=[];
 const arc=x=>443+60*Math.sin(x*.006+1.4);
 cord(festoon,0xb5723b,Array.from({length:43},(_,i)=>[(i-21)*60,arc((i-21)*60),0]),4);
 for(let i=-9;i<=9;i++){
  const x=i*125,y=arc(x);
  const c=[0xe74659,0xffc85a,0x71b5ac,0xe96863][(i+12)%4];
  for(const side of [-1,1])puff(festoon,c,x+side*11,y-27,3,19,33,12,-side*.62);
  puff(festoon,cream,x,y-19,15,4,4,3);
 }
 for(const [x,y,size] of [[-847,197,1],[62,192,.87],[-22,318,.64]]){
  const lamp=group(room,x,545,-60);
  const h=545-y;
  lamp.scale.set(size,1,size);
  cord(lamp,umber,[[0,0,0],[0,-h,0]],3,wood);
  for(const d of [-1,0,1])puff(lamp,0x86ab31,d*15,-h+23,0,13,35,11,-d*.63);
  puff(lamp,0xff9226,0,-h-46,0,42,63,38,0,bright);
  for(let j=0;j<4;j++)puff(lamp,0xffda58,0,-h-j*23-13,0,44-j*2,5,39,0,bright);
  shade(lamp,0xffda73,0,-h-46,43,117,127);
  lights.push(lamp);
 }
 for(const [parent,map] of batches)for(const [m,a] of map){
  const g=new T.BufferGeometry();
  g.setIndex(a.idx);
  for(const [key,val,size] of [['position',a.p,3],['uv',a.uv,2],['color',a.rgb,3]])g.setAttribute(key,new T.Float32BufferAttribute(val,size));
  g.computeVertexNormals();
  parent.add(new T.Mesh(g,m));
 }
 batches.clear();
 return {
  update(t,x,y,load=0,lean=0,width=1440){
   sofa.position.x=width*.26;
   shelf.position.x=width*.332;
   outside.position.x=-x*28;
   outside.position.y=-y*13;
   seat.position.y=-28*load;
   seat.rotation.z=-lean*.032;
   seat.scale.y=1-.12*load;
   seat.scale.x=1+.022*load;
   festoon.position.y=4*Math.sin(t*1.24);
   lights.forEach((s,i)=>s.rotation.z=.046*Math.sin(t*(1.55+i*.23)+i*2)+x*.026);
  },
  dispose(){
   scene.remove(room);
   room.traverse(node=>node.geometry?.dispose());
   materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
  }
 };
}
