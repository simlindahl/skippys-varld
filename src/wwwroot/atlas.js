import {stitch,wildlife,wave} from './thread.js';
import {shores} from './islands.js';

// Coordinates are in the same 1600 × 900 sewing pattern as the thread.
const islands=[[280,300],[790,260],[1320,280],[1320,710],[810,700],[280,710]];
const stops=[[270,670],[420,280],[1040,670],[1370,245]];
const pos=([x,y])=>'left:'+x/16+'%;top:'+y/9+'%';
const lock='<svg aria-hidden="true" viewBox="0 0 48 52" class="brass"><path d="M11 24V16a13 13 0 0126 0v8" fill="none" stroke="#ffca43" stroke-width="7"/><rect x="2" y="21" width="44" height="29" rx="8" fill="#ffc245" stroke="#9e570e" stroke-width="2"/><path fill="#683614" d="M21 36a5 5 0 116 0l2 8H19Z"/></svg>';


// Keep each patch's intrinsic ratio while the distances across the ocean change.
function cutouts(sheet,world){
 const overview=world===-1;
 const art=overview?'quilt':'trail'+world;
 shores[world+1].forEach((line,i)=>{
  const patch=document.createElement('span');
  const cloth=document.createElement('span');
  patch.className='islet';
  const xs=line.filter((_,k)=>k%2===0),ys=line.filter((_,k)=>k%2===1);
  const x=Math.min(...xs),y=Math.min(...ys);
  const width=Math.max(...xs)-x,height=Math.max(...ys)-y;
  const [u,v]=overview?islands[[0,1,2,5,4,3][i]]:[800,450];
  const edge=xs.map((a,k)=>((a-x)*100/width).toFixed(2)+'% '+((ys[k]-y)*100/height).toFixed(2)+'%');
  patch.style.cssText=pos([u,v])+';width:calc('+width/8+' * var(--u));aspect-ratio:'+width+'/'+height+
    ';margin-left:calc('+(x-u/2)/8+' * var(--u));margin-top:calc('+(y-v/2)/8+' * var(--u))';
  cloth.style.cssText='clip-path:polygon('+edge.join(',')+');background-image:url("'+art+'.webp");'+
    'background-size:calc(100 * var(--u)) calc(56.25 * var(--u));background-position:calc('+-x/8+' * var(--u)) calc('+-y/8+' * var(--u))';
  patch.append(cloth);sheet.append(patch);
 });
}

export function atlas({area,world,from,save,itinerary,worlds,design,button,visit,play,unlocking,chime}){
 const overview=world===-1;
 const centers=overview?islands:stops;
 const ids=overview?itinerary.map(w=>w*4):stops.map((_,i)=>world*4+i);
 const sheet=document.createElement('section');
 sheet.className='cloth';
 const focus=islands[itinerary.indexOf(overview?(from??Math.floor(save.at/4)):world)];
 sheet.style.setProperty('--origin',focus[0]/16+'% '+focus[1]/9+'%');
 cutouts(sheet,world);
 area.append(sheet);
 const points=[overview?[110,385]:[135,680]];
 let active,latest;
 ids.forEach((id,i)=>{
  const w=Math.floor(id/4),name=overview?worlds[w][0]:design(id).name;
  const closed=id>(id>=20?save.catOpen:save.open);
  const current=overview?w===Math.floor(save.at/4):id===save.at;
  const done=!!save.done[id];
  const progress=done?100:Math.floor(100*(save.furthest[id]||0));
  const score=save.hearts[id]||0;
  let html;
  if(overview)html='<span class="ribbon">'+name+(closed?lock:'')+'</span>';
  else {
   const best=i===3?(save.hits[id]||0):score;
   html='<span class="coin" style="--pct:'+progress+'%"><b>'+(i+1)+'</b>'+
    (closed?lock:done?'<i>✓</i>':'')+'</span>';
   if(!closed&&(done||progress||best))html+='<span class="best"><em>♥</em> '+best+(i===3?'/3':'')+'</span>';
  }
  const b=button(html,()=>overview?visit(w):play(id),closed);
  sheet.append(b);b.style.cssText=pos(centers[i]);
  b.dataset[overview?'world':'level']=overview?w:id;
  b.setAttribute('aria-label',name);
  b.title=name;
  if(closed)return;
  points.push(centers[i]);latest=b;
  if(!overview)b.setAttribute('aria-description',progress+' % · '+(i===3?(save.hits[id]||0)+' av 3 träffar':score+' hjärtan'));
  if(current){active=b;b.setAttribute('aria-current','step')}
 });
 if(active){
  const host=document.createElement('span');
  host.className='guideBunny';
  const i=ids.indexOf(overview?Math.floor(save.at/4)*4:save.at);
  const [x,y]=centers[i];
  host.style.cssText=pos(overview?[x+90,y-30]:[x+(i===3?-175:185),y-15]);
  sheet.append(host);wave(host);
 }
 wildlife(sheet,world);
 if(unlocking)latest.classList.add('receiving');
 stitch(sheet,points,unlocking,()=>{
  if(!sheet.isConnected||!sheet.closest('#message:not([hidden])'))return;
  latest.classList.remove('receiving');latest.classList.add('stitched');chime();
 });
 return active||sheet.querySelector('button:enabled');
}
