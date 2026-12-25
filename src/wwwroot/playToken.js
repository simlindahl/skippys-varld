import * as T from './three.module.js';
import {cloth} from './title3d.js';

// The HTML button owns both focus and input. This is its embroidered face.
export function playToken(){
 const weave=cloth();
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,400);
 camera.position.z=200;
 const badge=new T.Group();
 scene.add(badge,new T.HemisphereLight(0xfff9ed,0xffd0c0,2.1));
 const sunlight=new T.DirectionalLight(0xfffbdf,2.25);
 sunlight.position.set(-4,7,5);scene.add(sunlight);
 let ratio=0,pressed=0,angle=0,height=0;
 function pill(r){
  const half=(ratio-1)/2;
  const path=new T.Shape();
  path.moveTo(-half,r);
  path.lineTo(half,r);
  path.absarc(half,0,r,Math.PI/2,-Math.PI/2,true);
  path.lineTo(-half,-r);
  path.absarc(-half,0,r,-Math.PI/2,Math.PI/2,true);
  return path;
 }
 function cushion(path,color,z,bevel,depth){
  const geometry=new T.ExtrudeGeometry(path,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:16});
  const material=new T.MeshPhongMaterial({color,map:weave,specular:0x372721,shininess:24});
  const mesh=new T.Mesh(geometry,material);
  mesh.position.z=z;badge.add(mesh);
 }
 function clear(){
  for(const mesh of badge.children){mesh.geometry.dispose();mesh.material.dispose()}
  badge.clear();
 }
 function sew(){
  clear();
  cushion(pill(.441),0x98253b,-.115,.05,.06);
  badge.children[0].position.y=-.052;
  cushion(pill(.455),0xffe6ae,-.054,.045,.03);
  cushion(pill(.395),0xf8456a,.012,.065,.028);
  const thread=pill(.386),length=thread.getLength();
  const patches=[];
  const count=Math.round(length/.098);
  for(let i=0;i<count;i++){
   const stitches=new T.Shape();patches.push(stitches);
   const a=thread.getPointAt(i/count),b=thread.getPointAt((i+.58)/count);
   const v=new T.Vector2(b.y-a.y,a.x-b.x).normalize().multiplyScalar(.008);
   stitches.moveTo(a.x+v.x,a.y+v.y);
   stitches.lineTo(b.x+v.x,b.y+v.y);
   stitches.lineTo(b.x-v.x,b.y-v.y);
   stitches.lineTo(a.x-v.x,a.y-v.y);
   stitches.closePath();
  }
  const seam=new T.Mesh(new T.ShapeGeometry(patches),new T.MeshBasicMaterial({color:0xffe1b5,side:T.DoubleSide}));
  seam.position.z=.109;badge.add(seam);
  const play=new T.Shape();
  play.moveTo(-.11,-.16);play.lineTo(-.11,.16);
  play.quadraticCurveTo(-.11,.23,-.04,.19);play.lineTo(.22,.04);
  play.quadraticCurveTo(.28,0,.22,-.04);play.lineTo(-.04,-.19);
  play.quadraticCurveTo(-.11,-.23,-.11,-.16);
  cushion(play,0xfff4dc,.11,.015,.03);
 }
 return {
  fit(w,h,rect){
   Object.assign(camera,{left:0,right:w,top:h,bottom:0});camera.updateProjectionMatrix();
   badge.position.set(rect.x+rect.width/2,h-rect.y-rect.height/2,0);
   if(Math.abs(ratio-rect.width/rect.height)>.001){ratio=rect.width/rect.height;sew()}
   height=rect.height;
  },
  update(time,hover,down,dx){
   pressed+=(Number(down)-pressed)*.42;
   angle+=((hover?dx*.16:Math.sin(time*1.6)*.035)-angle)*.2;
   badge.rotation.set(.06+.075*Math.sin(time*2.7)-pressed*.14,angle,0);
   const scale=1+.012*Math.sin(time*2.7)-pressed*.085;
   badge.scale.setScalar(height*scale);
  },
  render(renderer){
   const auto=renderer.autoClear;renderer.autoClear=false;
   renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=auto;
  },
  dispose(){clear();weave.dispose()}
 };
}
