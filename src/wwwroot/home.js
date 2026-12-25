// The room is rebuilt from the existing save. No timers, streaks or currency.
const carrot='<path fill="#59822e" d="M37 24Q22 1 36 4L42 15Q52 -1 56 7L48 18Q69 17 58 26L41 31Z"/><path fill="#ed7528" d="M40 19Q20 11 8 55Q7 62 15 58Q65 37 40 19"/><path stroke="#ffcb64" stroke-width="4" stroke-linecap="round" d="M23 27l8 6M16 40l5 4"/>';
const heart='<path fill="#e24f74" d="M32 57C-18 25 15 -7 32 16C49 -7 82 25 32 57"/><path fill="none" stroke="#ffd0ce" stroke-width="4" stroke-linecap="round" d="M14 24q1 -7 7 -7"/>';
const moon='<path fill="#754990" d="M32 6A27 27 0 1 0 58 39Q22 44 32 6"/><path fill="#e8952e" d="M48 6l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"/>';
const pal=w=>w===5?'kitten':'pal'+w;
const prize=(key,size)=>'<img alt="" class="'+key+'" style="width:'+size+'%" src="'+key+'.webp">';

export function furnish(message,button,save,persist,worlds,back,closet) {
 const room=document.createElement('aside');
 room.id='room';
 room.setAttribute('aria-hidden','true');
 message.querySelector('#greeting').after(room);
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
 <svg class="careScene" viewBox="0 0 1440 810" preserveAspectRatio="xMidYMid slice">
  <g class="treat"><g transform="translate(1060 357) scale(1.2)">${carrot}</g></g>
  <g class="cuddle">${[0,1,2,3,4].map(i=>'<g transform="translate('+(925+73*i)+' '+(253-28*Math.sin(i))+') scale(.7)">'+heart+'</g>').join('')}</g>
  <g class="dreaming"><path fill="#fff3ac" d="M936 82a67 67 0 1 0 68 90q-91 8-68-90"/>
   <text x="1195" y="278" font-size="54" font-family="Georgia" fill="#fff5ce" transform="rotate(-8 1195 278)">z Z</text>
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
 area.append(note);
 function care(id,label,icon,reply){
  const b=button('<svg aria-hidden="true" viewBox="0 0 64 64">'+icon+'</svg><span>'+label+'</span>',()=>{
   const wake=id==='sleep'&&room.className==='sleep';
   room.className='';
   void room.offsetWidth;
   room.className=wake?'':id;
   note.textContent=wake?'God morgon, Skippy!':reply;
   area.querySelector('.sleep').setAttribute('aria-pressed',room.className==='sleep');
  });
  b.className='care '+id;
  if(id==='sleep')b.setAttribute('aria-pressed',false);
 }
 care('feed','Mata',carrot,'Mums! Tack för moroten!');
 care('hug','Krama',heart,'En stor kram tillbaka!');
 care('sleep','Natta',moon,'Sov gott, Skippy!');
 button('Hattar',closet);
 button('← Tillbaka',back);
}
