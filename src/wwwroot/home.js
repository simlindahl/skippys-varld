import {companion} from './companion.js';
import {patch} from './icons.js';
// The room is rebuilt from the existing save. No timers, streaks or currency.
// Nested SVG viewports need explicit dimensions inside the illustration.
const applique=name=>patch(name).replace('<svg ','<svg width="100" height="100" ');
const pal=w=>w===5?'kitten':'pal'+w;
const prize=(key,size)=>'<img alt="" class="'+key+'" style="width:'+size+'%" src="'+key+'.webp">';

export function furnish(message,button,save,persist,worlds,back,closet) {
 const room=document.createElement('aside');
 room.id='room';
 room.setAttribute('aria-hidden','true');
 const nap=message.querySelector('#greeting');
 nap.after(room);
 message.style.backgroundImage='url("nest.webp")';
 // Keep the sleeping face and care effects in the same coordinates as the upholstery.
 nap.setAttribute('viewBox','0 0 836 470.5');
 nap.innerHTML=`
 <defs>
  <pattern id="napFur" width="1" height="1" viewBox="635 114 28 31" preserveAspectRatio="none">
   <image href="nest.webp" width="836" height="470.5"/>
  </pattern>
 </defs>
 <g class="lids" transform="rotate(13 652 148)">
  <ellipse cx="618" cy="142" rx="17.5" ry="19" fill="url(#napFur)"/>
  <ellipse cx="683" cy="142" rx="20" ry="20" fill="url(#napFur)"/>
  <g fill="#24154799"><ellipse cx="618" cy="142" rx="17.5" ry="19"/><ellipse cx="683" cy="142" rx="20" ry="20" fill="#241547a6"/></g>
  <path d="M607 143q11 13 22 0 M670 143q12 13 25 0" fill="none" stroke="#48311b" stroke-width="3.7" stroke-linecap="round"/>
 </g>`;
 const done=Object.values(save.done).filter(Boolean).length;
 const pals=worlds.map((_,w)=>w).filter(w=>save.done[4*w+3]);
 const chosen=save.style ? save.style-1 : pals.at(-1);
 const cats=Math.min(3,save.kittens||0);
 // A flower per completed world chapter, a play ball and a low upholstered bench.
 room.innerHTML=`
 <section class="keepsakes">
  ${done?'<span class="garden">'+Array.from({length:Math.min(worlds.length,Math.ceil(done/4))},(_,i)=>
   '<i style="--n:'+i+';--mid:'+((Math.ceil(done/4)-1)/2)+';--petal:'+['#ff8793','#ffe8d9','#ecadff','#ffba75','#9fe8fb'][i]+'"></i>').join('')+'</span>':''}
  ${done>=2?'<span class="ball"></span>':''}
  ${done>=3?'<span class="bench"></span>':''}
  ${chosen!=null?prize(pal(chosen),24):''}
  ${save.hat>=0?prize('hat'+save.hat,12):''}
  ${Array.from({length:cats},(_,i)=>'<img alt="" src="kitten.webp" style="width:12%;right:'+(2+10*i)+'%">').join('')}
 </section>
 <svg class="careScene" viewBox="0 0 836 470.5" preserveAspectRatio="xMidYMid slice">
  <g class="treat"><g transform="translate(640 170) rotate(165) translate(-10 -45) scale(.54)">${applique('feed')}</g></g>
  <g class="cuddle">${[0,1,2,3,4].map(i=>'<g transform="translate('+(515+52*i)+' '+(94-41*Math.sin(i*.8))+') scale(.41)">'+applique('hug')+'</g>').join('')}</g>
  <g class="dreaming">
   <g transform="translate(427 30) scale(.8)">${applique('sleep')}</g>
   <text x="716" y="115" font-size="24" font-family="Georgia" fill="#fff5ce" transform="rotate(-8 716 115)">z Z</text>
  </g>
 </svg>`;
 const note=document.createElement('p');
 note.setAttribute('role','status');
 const info=pals.length?'Välj en vän för ett glittrande spår.':'Hjälp vännerna så flyttar de in här.';
 note.textContent=info;
 for(let w=0;w<worlds.length;w++){
  const b=button('<img alt="'+worlds[w][1]+'" src="'+pal(w)+'.webp">',()=>{
   save.style=save.style===w+1?0:w+1;
   persist();
   room.querySelector('.keepsakes img[class]:not([class^=hat])').src=pal(save.style?save.style-1:pals.at(-1))+'.webp';
   message.querySelectorAll('.friend').forEach((el,i)=>{
    el.classList.toggle('picked',i+1===save.style);
    el.setAttribute('aria-pressed',i+1===save.style);
   });
   note.textContent=save.style?worlds[w][1]+' följer med!':info;
  },!pals.includes(w));
  b.className=save.style===w+1?'friend picked':'friend';
  b.setAttribute('aria-pressed',save.style===w+1);
 }
 const area=message.querySelector('#options');
 const respond=companion(room,'home',save);
 area.append(note);
 function care(id,label,reply){
  const b=button(patch(id)+'<span>'+label+'</span>',()=>{
   const wake=id==='sleep'&&room.className==='sleep';
   room.className='';
   void room.offsetWidth;
   room.className=wake?'':id;
   respond(wake?'wake':id);
   note.textContent=wake?'God morgon, Skippy!':reply;
   area.querySelector('.sleep').setAttribute('aria-pressed',room.className==='sleep');
  });
  b.className='care '+id;
  if(id==='sleep')b.setAttribute('aria-pressed',false);
 }
 care('feed','Mata','Mums! Tack för moroten!');
 care('hug','Krama','En stor kram tillbaka!');
 care('sleep','Natta','Sov gott, Skippy!');
 button(patch('hat')+'Hattar',closet);
 button(patch('back')+'Tillbaka',back);
}
