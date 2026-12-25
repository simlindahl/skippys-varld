import {host} from './host.js';
import {cottage} from './cottage.js';
import * as THREE from './three.module.js';

// Rounded felt pieces share one material. Bake a whole moving part into a single draw.
function felt(material,sculpt){
 const position=[],color=[],uv=[],index=[];
 const shape=new THREE.SphereGeometry(1,14,10);
 const {position:p,uv:st}=shape.attributes;
 function piece(tint,x,y,z,w,h,d,angle=0,fold=0){
  const c=new THREE.Color(tint),co=Math.cos(angle),si=Math.sin(angle);
  const base=position.length/3;
  for(let i=0;i<p.count;i++){
   const a=p.getX(i)*w,b=p.getY(i)*h;
   position.push(x+a*co-b*si,y+b*co+a*si,z+p.getZ(i)*d+fold*Math.abs(p.getX(i)));
   color.push(c.r,c.g,c.b);
   uv.push(st.getX(i)*Math.max(1,w/18),st.getY(i)*Math.max(1,h/28));
  }
  for(const i of shape.index.array)index.push(base+i);
 }
 sculpt(piece);
 shape.dispose();
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(index);
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.computeVertexNormals();
 return new THREE.Mesh(geometry,material);
}

export function cloth(){
 const tile=document.createElement('canvas');
 tile.width=tile.height=96;
 const ctx=tile.getContext('2d');
 ctx.fillStyle='#efece6';ctx.fillRect(0,0,96,96);
 for(let i=0;i<3200;i++){
  const x=i*41.23%96,y=i*i*11.37%96;
  ctx.strokeStyle=i%2?'#ffffffb0':'#62360d52';
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2*Math.cos(i),y+3);ctx.stroke();
 }
 const texture=new THREE.CanvasTexture(tile);
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
 return texture;
}

function wing(piece){
 // Hem stitches and concentric patches follow the domed surface of each wing.
 for(const [x,y,w,h,angle,tint] of [[37,16,24,39,-.68,0xf24f70],[31,-19,20,25,-2.04,0xea567d]]){
  piece(tint,x,y,0,w,h,9,angle);
  piece(0xffaf65,x,y,4,w*.67,h*.68,7,angle);
  piece(0xfff0a2,x,y,6,w*.34,h*.39,7,angle);
  for(let i=0;i<19;i++){
   const t=i*2*Math.PI/19,a=w*.83*Math.cos(t),b=h*.83*Math.sin(t);
   piece(0xfff3cf,x+a*Math.cos(angle)-b*Math.sin(angle),y+a*Math.sin(angle)+b*Math.cos(angle),5,1.1,2.4,1,t+angle);
  }
 }
}

function bug(piece){
 piece(0x65301d,0,-12,6,11,24,10);
 piece(0xffbe53,0,-15,7,11,6,10);
 piece(0x884a2b,0,10,9,17,17,15);
 for(const side of [-1,1]){
  for(let i=0;i<7;i++)piece(0x532c24,side*(7+i*i*.26),26+i*2,8,1.3,2.6,1.2,-side*i*.14);
  piece(0xffb94c,side*19,39,9,4,4,4);
  piece(0x27191a,side*7,12,22,4,5.5,3);
  piece(0xffffff,side*7-1,14,25,1.6,1.6,1);
  piece(0xff9a87,side*11,6,20,3.8,2,2);
 }
}

function bouquet(piece){
 for(const [x,y,r,a] of [[0,0,120,-.9],[40,0,108,-1.2],[15,64,100,-.4],[119,0,60,-1.4]]){
  piece(0x52762a,x,y,0,39,r,15,a,18);
  piece(0xd0d968,x,y,16,2,r*.91,1,a);
 }
 for(const [x,y,r,z,tint] of [[11,98,33,45,0xffc460],[160,27,33,55,0xff8a94],[72,63,54,78,0xfffaeb]]){
  for(let i=0;i<8;i++){
   const t=i*Math.PI/4;
   piece(tint,x-r*.59*Math.sin(t),y+r*.59*Math.cos(t),z,r*.25,r*.46,r*.22,t);
  }
  piece(0xffaa24,x,y,z+7,r*.37,r*.37,r*.29);
  for(const side of [-1,1])piece(0x9c5e28,x+r*.11*side,y,z+7+r*.28,r*.05,r*.09,2);
 }
}

export function makeTitle(canvas,drawToken){
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,1,2400);
 const distance=405/Math.tan(Math.PI/10);
 camera.position.z=distance;
 const key=new THREE.DirectionalLight(0xfff1cc,2.05);
 key.position.set(-4,7,6);
 scene.add(key,new THREE.HemisphereLight(0xfffdf5,0xffc6b5,1.8));
 const house=cottage(scene),skippy=host(scene);
 const material=new THREE.MeshLambertMaterial({vertexColors:true,map:cloth()});
 const body=felt(material,bug),left=felt(material,wing),right=left.clone();
 const flowers=felt(material,bouquet),daisies=flowers.clone();
 left.scale.x=-1;daisies.scale.set(-.86,.86,.86);
 left.position.z=right.position.z=-7;
 body.add(left,right);
 scene.add(body,flowers,daisies);
 let width=1440,last=0,px=0,py=0;
 function resize(w,h){
  if(!(w>0&&h>0))return;
  width=810*w/h;
  camera.aspect=w/h;camera.updateProjectionMatrix();
  const scale=Math.min(1.5,1280/Math.max(w,h));
  renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
 }
 function draw(t,x=0,y=0){
  const dt=Math.max(0,Math.min(.08,t-last));
  last=t;
  px+=(x-px)*(1-Math.exp(-4*dt));py+=(y-py)*(1-Math.exp(-4*dt));
  const {load,lean}=skippy.update(t,px,py,width);
  house.update(t,px,py,load,lean,width);
  const sway=Math.sin(t*1.35);
  for(const [side,obj] of [[-1,flowers],[1,daisies]]){
   obj.position.set(side*(width*.5-12)*.694-px*13,-281+side*5*sway-py*5,380);
   obj.scale.setScalar(.51);if(side>0)obj.scale.set(-.46,.46,.46);
   obj.rotation.z=.038*sway+px*.065;
   obj.rotation.y=.12*px+.08*Math.sin(t+side);
  }
  // Alternate a drifting figure eight with a hover beside the book cover.
  const hover=Math.max(0,Math.sin(.57*t))**4;
  const u=t*1.14,travel=1-hover;
  body.position.set(width*(.062+.022*Math.sin(u)*travel+.012*px),
    -12+travel*142*Math.sin(u*1.4)+10*Math.sin(3*u)-48*py,275+25*Math.sin(u));
  body.scale.setScalar(.68);
  body.rotation.set(.16*Math.sin(u*1.4),.26*Math.cos(u)+.25*px,.25*Math.cos(u)-.1*px);
  const flap=.48+.36*Math.sin(t*15+.3*Math.sin(t))*(1-.65*hover);
  left.rotation.y=flap;right.rotation.y=-flap;
  left.rotation.z=.09*Math.cos(t*15);right.rotation.z=-left.rotation.z;
  renderer.render(scene,camera);
  drawToken?.(renderer);
 }
 function dispose(){
  house.dispose();skippy.dispose();
  for(const mesh of [left,flowers,body])mesh.geometry.dispose();
  material.map.dispose();material.dispose();renderer.dispose();
 }
 return {resize,draw,dispose};
}
