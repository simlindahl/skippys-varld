import * as THREE from './three.module.js';

// Rigid plush pieces are batched by joint. There is no sprite or camera-facing card.
const green=0xa4d757, lime=0xb5e365, pink=0xff99ae, blush=0xffb3bc;
const cocoa=0x512528, rose=0xe83e64, cream=0xfff8df, tau=2*Math.PI;
function fleece(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d');g.fillStyle='#f7faec';g.fillRect(0,0,128,128);
 for(let i=0;i<7400;i++){
  const x=i*43.213%128,y=i*i*15.889%128;
  g.strokeStyle=i%2?'#ffffffbd':'#69473340';
  g.beginPath();g.moveTo(x,y);g.lineTo(x+2*Math.cos(i),y+3);g.stroke();
 }
 const texture=new THREE.CanvasTexture(c);
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
 return texture;
}

export function host(scene){
 const cloth=new THREE.MeshLambertMaterial({vertexColors:true,map:fleece()});
 const glass=new THREE.MeshBasicMaterial({vertexColors:true});
 const shapes=[new THREE.SphereGeometry(1,24,16),new THREE.SphereGeometry(1,12,8),new THREE.SphereGeometry(1,7,5),new THREE.SphereGeometry(1,40,28)];
 const parts=[];
 function joint(parent,name,x=0,y=0,z=0){
  const bone=new THREE.Bone();
  bone.name=name;bone.position.set(x,y,z);parent.add(bone);return bone;
 }
 function batch(parent,build,material=cloth){
  const xyz=[],rgb=[],uv=[],indices=[];
  function oval(tint,x,y,z,w,h,d,angle=0,taper=0){
   const shape=shapes[tint===0xff557e || w+h>230 ? 3 : w+h>67 ? 0 : w+h>19 ? 1 : 2];
   const p=shape.attributes.position,st=shape.attributes.uv;
   const c=new THREE.Color(tint),co=Math.cos(angle),si=Math.sin(angle),first=xyz.length/3;
   for(let i=0;i<p.count;i++){
    const ny=p.getY(i),nx=p.getX(i),a=w*nx*(1+taper*ny),b=h*ny;
    // Lift both lobes from a single closed surface so the centre never splits.
    const lift=tint===0xff557e?h*(.44*Math.sqrt(Math.abs(nx))-.57*ny**8*Math.max(0,ny)):0;
    xyz.push(x+a*co-b*si,y+b*co+a*si+lift,z+d*p.getZ(i));
    const shade=material===cloth ? .91+.09*ny : 1;
    rgb.push(c.r*shade,c.g*shade,c.b*shade);
    uv.push(st.getX(i)*Math.max(1,w/23),st.getY(i)*Math.max(1,h/42));
   }
   for(const i of shape.index.array)indices.push(first+i);
  }
  // Stroke along a parametric curve, in the same 3D space as the muzzle.
  function line(color,r,n,point){
   for(let i=0;i<=n;i++)oval(color,...point(i/n),r,r,r);
  }
  build(oval,line);
  const geo=new THREE.BufferGeometry();
  geo.setIndex(indices);geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,material);parent.add(mesh);parts.push(geo);return mesh;
 }
 function love(o,x,y,z,r,color){
  for(const s of [-1,1])o(color,x+s*r*.32,y,z,r*.62,r*.92,r*.46,-s*.59,.15);
 }
 const hips=joint(scene,'Hips'),spine=joint(hips,'Spine',0,75),neck=joint(spine,'Neck',0,121);
 const head=joint(neck,'Head',0,85);
 batch(hips,o=>{
  o(pink,98,58,-55,45,43,43);
  for(const s of [-1,1])o(green,s*74,55,26,65,57,79,-s*.35);
 });
 batch(spine,o=>{
  o(green,0,38,0,100,111,85,0,-.17);
  o(blush,0,18,42,76,78,49);
 });
 const heart=joint(spine,'Heart',0,48,107);
 batch(heart,o=>o(0xff557e,0,-9,0,76,65,41,0,.4));
 batch(head,(o,line)=>{
  o(lime,0,2,0,142,123,114,0,-.06);
  for(const s of [-1,1]){
   o(0xffa28d,s*90,-31,80,21,11,8,s*.25);
   o(0x653715,s*63,58,86,19,5.5,8,-s*.29);
   line(cocoa,3,18,u=>[s*(38+38*u),5+7*(2*u-1)**2,113*Math.sqrt(1-((38+38*u)/142)**2)+2]);
  }
  o(blush,0,-39,98,69,41,23);
  for(const s of [-1,1]){
   line(cocoa,2.4,21,u=>[s*35*u,-42-14*Math.sin(Math.PI*u),121-4*u]);
   o(cocoa,s*35,-42,117,3.8,3.8,3);
  }
  line(cocoa,2.4,6,u=>[0,-33-u*10,121]);
  o(0xe66176,0,-26,123,16,11,9,0,.32);
  o(0xffcaba,-4,-22,131,5,2,1,.22);
  for(const i of [-1,0,1])o(lime,5+i*14,115,7,13,22+(1-i)*3,14,-.47-i*.38,.24);
 });
 const sides=[];
 for(const s of [-1,1]){
  const side=s<0?'Left':'Right';
  const foot=joint(hips,side+'Foot',s*91,61,97);
  foot.rotation.set(-.19,s*.15,-s*.23);
  batch(foot,o=>{
   o(green,0,0,0,55,65,55);
   o(blush,0,1,29,44,52,30);
   love(o,0,-13,56,20,rose);
   for(const i of [-1,0,1])o(0xee7389,i*19,i?18:27,i?52:54,7,10,5,-i*.38);
  });
  const eye=joint(head,side+'Eye',s*57,8,104);
  eye.rotation.y=s*.34;
  batch(eye,o=>{
   o(cream,0,0,0,31,37,16);
   o(0x401c17,0,5,-1,33,37,10);
  });
  const iris=joint(eye,side+'Iris',-s*3,0,10);
  batch(iris,o=>{
   o(0x264421,0,0,0,26,32,12);
   o(0x629931,0,-9,3,21,22,10);
   o(0x20151a,0,2,8,21,26,10);
   o(0xffffff,-6,13,16,7,8,3);
   o(0xffefcf,7,-10,16,3.2,3.2,2);
  },glass);
  const ear=joint(head,side+'Ear',s*109,67,-7);
  // The ear is a single continuous shell weighted to two joints. Skin only its
  // local positions and normals, without stretching or separating the inlay.
  const tip=joint(ear,side+'Tip',0,-93);
  const surface=batch(ear,o=>{
   o(green,0,-80,0,46,130,33,0,-.22);
   o(pink,0,-83,15,33,109,20,0,-.22);
  }).geometry;
  const {position,normal}=surface.attributes;
  const rest=position.array.slice(),direction=normal.array.slice();
  function bendEar(){
   tip.updateMatrix();
   const m=tip.matrix.elements;
   for(let j=0;j<rest.length;j+=3){
    const x=rest[j],y=rest[j+1]-tip.position.y,z=rest[j+2];
    const u=smooth((55-y)/100);
    const a=direction[j],b=direction[j+1],c=direction[j+2];
    position.setXYZ(j/3,x+u*(x*m[0]+y*m[4]+z*m[8]-x),rest[j+1]+u*(x*m[1]+y*m[5]+z*m[9]-y),z+u*(x*m[2]+y*m[6]+z*m[10]-z));
    normal.setXYZ(j/3,a+u*(a*m[0]+b*m[4]+c*m[8]-a),b+u*(a*m[1]+b*m[5]+c*m[9]-b),c+u*(a*m[2]+b*m[6]+c*m[10]-c));
   }
   normal.needsUpdate=position.needsUpdate=true;
  }
  const arm=joint(spine,side+'Shoulder',s*75,93,43);
  const elbow=joint(arm,side+'Elbow',s*13,-31,47);
  batch(arm,o=>o(green,s*9,-19,23,37,44,42,-s*.16));
  batch(elbow,o=>o(green,-s*13,-9,29,34,32,48));
  const paw=joint(elbow,side+'Paw',-s*34,-12,56);
  batch(paw,o=>{
   o(green,0,0,0,40,33,31);
   for(let i=-1;i<=1;i++)o(lime,-s*17,i*13,12,20,14,18);
   if(s<0){
    o(blush,-6,0,-27,15,16,6);
    for(let i=-1;i<=1;i++)o(pink,i?12:19,i*14,-24,6,6,5);
   }
  });
  sides.push({s,foot,eye,iris,ear,tip,arm,elbow,paw,bendEar});
 }
 shapes.forEach(g=>g.dispose());
 const undo=hips.quaternion.clone();
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 const beat=(t,a,b,r)=>smooth((t-a)/r)*smooth((b-t)/r);
 function update(t,x=0,y=0,width=1440){
  const cycle=t%9,breath=Math.sin(2*t),wave=beat(cycle,.57,2.55,.47);
  const gather=beat(cycle,.23,.85,.27);
  const cuddle=beat(cycle,4,5.6,.59);
  const lean=.15*Math.sin(t*1.45)+.45*wave+.2*x;
  const load=.46+.14*breath+.24*cuddle+.14*Math.sin(5*t)*wave;
  const blink=Math.max(beat(cycle,2.05,2.23,.075),beat(cycle,7.23,7.41,.08),beat(cycle,4.27,5.35,.1));
  hips.position.set(width*.26,-160-9*load,90);
  hips.rotation.y=-Math.atan2(width*.26,1156)-.055;
  spine.rotation.z=-lean*.078;spine.scale.y=1+.022*breath-.05*cuddle-.034*gather;
  neck.rotation.set(.07+.07*y+.17*cuddle,-.06+.16*x,.048*Math.sin(t*1.73)+.16*wave-.13*cuddle-.082*gather);
  heart.scale.setScalar(1+.021*breath+.067*cuddle+.033*gather);
  for(const {s,foot,eye,iris,ear,tip,arm,elbow,paw,bendEar} of sides){
   eye.scale.y=1-.999*blink;eye.visible=blink<.78;
   iris.position.x=-s*3+3*x;iris.position.y=-1-3*y;
   ear.rotation.set(-.09+.055*Math.sin(t*2+s),s*.25,s*(.42+.062*Math.sin(t*1.73+s))+.16*wave);
   tip.rotation.set(-.15+.09*Math.sin(t*1.73+s-.6),s*.07,-s*.34+.11*Math.sin(t*2+s-.8)-.25*wave);
   bendEar();
   const lift=s<0?wave:0;
   arm.rotation.set(-.07*breath-.91*lift,.07*s*breath-1.21*lift,.1*s*cuddle-.58*lift);
   elbow.rotation.set(-1.04*lift,.09*lift,.51*Math.sin(t*11)*lift);
   paw.rotation.set(0,Math.PI*lift,.2*s+lift*(1.72+.41*Math.sin(t*11-.38)));
   if(lift){
    // Show the pads to the camera as the forearm swings out.
    paw.quaternion.premultiply(undo.copy(arm.quaternion).invert());
    paw.quaternion.premultiply(undo.copy(elbow.quaternion).invert());
   }
   foot.rotation.x=-.19+.03*Math.sin(t*2+s*1.6)+.1*wave*Math.sin(t*8+s);
  }
  return {load,lean};
 }
 function dispose(){scene.remove(hips);parts.forEach(g=>g.dispose());cloth.map.dispose();cloth.dispose();glass.dispose()}
 return {update,dispose};
}
