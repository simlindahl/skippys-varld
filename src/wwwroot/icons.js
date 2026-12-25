// Fabric appliqués. Each piece gets a raised edge and a continuous running stitch.
// Group the shared thread gradients once per SVG so icons also work in detached menus.
let serial=0;
const colors={
 berry:['#ff6485','#cb1648','#921638'],leaf:['#96ca46','#46842a','#235c24'],
 fir:['#62ae76','#216245','#174536'],sky:['#63d3eb','#1884ac','#125472'],
 ink:['#6d84bc','#355899','#233974'],honey:['#fff17a','#ffad25','#ad5713'],
 cream:['#fffced','#ffe4aa','#ba7034'],grape:['#c289e2','#8146a8','#553371'],
 carrot:['#ffb644','#e96016','#a44818'],wood:['#ce8048','#a0562b','#693519']
};
const heart='M50 86C29 70 7 55 8 34C9 10 34 4 50 24C65 4 93 11 92 35C91 55 71 71 50 86Z';
const star='M50 8Q53 7 56 13L67 34L89 38Q96 39 91 45L75 61L78 84Q79 92 72 88L50 77L28 88Q21 92 22 84L25 61L9 45Q4 39 11 38L34 34L45 12Q47 8 50 8Z';
const arrow='M22 13Q23 3 35 10L87 43Q97 50 87 57L35 90Q22 97 22 84Z';
const roof='M7 43L44 11Q50 6 57 11L93 43Q102 51 90 58Q86 61 80 56L50 30L20 56Q12 64 6 55Q1 49 7 43Z';
const restart='M30 20C57 -4 96 14 95 50C95 94 36 109 12 70Q7 60 17 56Q24 53 30 61C44 82 76 74 76 49C76 31 56 18 42 32L52 41Q57 47 49 47H12Q7 47 8 41L12 8Q13 1 19 8Z';
const bar='M21 21Q21 11 32 11Q43 11 43 21V79Q43 89 32 89Q21 89 21 79Z';
const triangle='M49 10Q54 7 57 13L58 85Q58 94 51 90L26 69H12Q6 69 6 62V38Q6 31 12 31H26Z';
const art={
 play:p=>p('fir',arrow),
 right:p=>p('fir',arrow),left:p=>p('fir',arrow,'translate(100) scale(-1 1)'),
 pause:p=>p('fir',bar)+p('fir',bar,'translate(35)'),
 redo:p=>p('ink',restart),
 back:p=>p('berry','M7 45L39 13Q45 7 45 16V31H84Q94 31 94 42V58Q94 69 84 69H45V84Q45 93 39 87L7 55Q2 50 7 45Z'),
 hug:p=>p('berry',heart),heart:p=>p('berry',heart),star:p=>p('honey',star),
 sleep:p=>p('grape','M52 7Q56 7 53 14C37 46 62 68 88 60Q96 57 91 66C68 109 7 95 8 49Q8 13 52 7Z')+
  p('honey',star,'translate(54 4) scale(.43)'),
 feed:p=>p('leaf','M61 39Q38 3 55 8Q60 9 65 21Q74 -2 82 8Q85 13 77 25Q96 16 95 29Q94 35 69 44Z')+
  p('carrot','M10 90Q4 84 26 45Q43 13 64 34Q87 56 56 73Q20 96 10 90Z')+
  '<path d="M37 39l11 9M24 61l7 6M51 67l5 4" stroke="#ffda77" stroke-width="4"/>',
 hat:p=>p('grape','M24 64L28 26Q30 8 45 15Q52 19 61 15Q73 12 74 30L78 66Z')+
  p('berry','M25 42Q50 49 76 42L77 61H25Z')+p('grape','M8 50Q50 77 92 50Q99 79 66 83H34Q1 79 8 50Z')+
  p('honey',star,'translate(43 39) scale(.2)'),
 home:p=>p('cream','M15 49L50 16L85 49V82Q85 91 76 91H24Q15 91 15 82Z')+
  p('wood','M36 91V68C36 49 64 49 64 68V91Z')+p('berry',roof)+
  '<circle cx="56" cy="73" r="3" fill="#ffda65"/>',
 map:p=>p('cream','M6 22L33 13L65 23L91 12L95 78L68 89L34 79L5 90Z')+
  p('leaf','M12 30L33 21L66 32L84 24L87 68L64 80L35 69L13 79Z')+
  '<path d="M19 62C11 37 58 76 66 49" stroke="#fff4cc" stroke-width="5" stroke-dasharray="4 8" fill="none"/>'+
  p('berry','M67 52Q49 34 49 22C49 -3 86 -3 86 22Q86 35 67 52Z')+
  '<circle cx="67" cy="22" r="7" fill="#fff3cd"/>',
 jump:p=>p('cream','M17 70Q17 62 31 52Q44 35 50 36Q59 36 71 52Q95 73 76 85Q69 90 50 85Q31 91 24 85Q17 82 17 70Z')+
  [[14,42,-28],[35,22,-9],[65,22,9],[86,42,28]].map(([x,y,a])=>p('cream','M-10 0A10 14 0 1 0 10 0A10 14 0 1 0 -10 0Z','translate('+x+' '+y+') rotate('+a+')')).join('')+
  p('berry',heart,'translate(32 48) scale(.36)'),
 lock:p=>p('honey','M18 45V31C18 -4 82 -4 82 31V45H67V32C67 13 33 13 33 32V45Z')+
  p('honey','M10 47Q10 38 19 38H81Q90 38 90 47V84Q90 93 81 93H19Q10 93 10 84Z')+
  '<path fill="#744423" d="M46 66A9 9 0 1 1 54 66L58 78H42Z"/>',
 check:p=>p('fir','M9 49Q18 37 26 46L41 58L75 16Q83 8 91 18Q97 23 90 34L49 84Q42 91 33 83L9 61Q3 55 9 49Z'),
 sound:p=>p('fir',triangle)+'<path fill="none" stroke="#286246" stroke-width="9" d="M70 31Q89 50 70 69M83 18Q110 50 83 82"/>',
 mute:p=>p('fir',triangle)+'<path fill="none" stroke="#b12544" stroke-width="10" d="M70 39L92 61M92 39L70 61"/>'
};
export function patch(name){
 const id='felt'+(++serial),used=new Set();
 const weave='<pattern id="'+id+'weave" width="7" height="7" patternUnits="userSpaceOnUse">'+
  '<path d="M1 1L4 4M5 5L6 6" stroke="#fff9cd" stroke-width="1.5" opacity=".21"/>'+
  '<path d="M4 1L1 4M6 4L4 6" stroke="#47200e" stroke-width="1.2" opacity=".16"/></pattern>';
 const piece=(color,d,transform='')=>{
  used.add(color);
  const edge=colors[color][2];
  return '<g transform="'+transform+'"><path d="'+d+'" stroke="'+edge+'" stroke-width="5" fill="url(#'+id+color+')"/>'+
   '<path d="'+d+'" fill="url(#'+id+'weave)"/>'+
   '<path d="'+d+'" stroke="#fff2bd" stroke-width="2.8" stroke-dasharray="4 5.5" fill="none" opacity=".92"/></g>';
 };
 const body=art[name](piece);
 const defs=[...used].map(color=>{
  const [light,dark]=colors[color];
  return '<linearGradient id="'+id+color+'" x2="30%" y2="100%"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient>';
 }).join('');
 return '<svg aria-hidden="true" focusable="false" class="feltIcon '+name+'" viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round"><defs>'+weave+defs+'</defs>'+body+'</svg>';
}

export function sewHud(root){
 for(const control of root.querySelectorAll('#pad button[data-key], #pause')){
  const name=control.dataset.key||'pause';
  if(!art[name])continue;
  if(!control.hasAttribute('aria-label'))control.setAttribute('aria-label',({left:'Vänster',right:'Höger',jump:'Hoppa',pause:'Paus'})[name]);
  control.innerHTML=patch(name);
 }
}

const glyphs={'♥':'heart','★':'star','▶':'play','↻':'redo','←':'back'};
function embroider(node){
 for(const text of [...node.childNodes]){
  if(text.nodeType!==3||!/[♥★▶↻←]/.test(text.data))continue;
  for(const part of text.data.split(/([♥★▶↻←])/)){
   const icon=glyphs[part];
   if(!icon){text.before(part);continue}
   const chip=document.createElement('span');
   chip.className='emblem';
   if(icon==='heart'||icon==='star'){
    chip.setAttribute('role','img');
    chip.setAttribute('aria-label',icon==='heart'?'hjärtan':'stjärnor');
   }else chip.setAttribute('aria-hidden','true');
   chip.innerHTML=patch(icon);
   text.before(chip);
  }
  text.remove();
 }
}

export function sewMenu(message){
 if(message.classList.contains('title'))return;
 const primary=message.querySelector('#resume');
 if(message.classList.contains('atlas')){
  if(!message.classList.contains('win')){
   primary.innerHTML=patch('back')+'<span class="returnName">Tillbaka</span>';
  }else embroider(primary);
  message.querySelectorAll('.brass').forEach(el=>{
   el.outerHTML=patch('lock').replace('feltIcon lock','feltIcon lock brass');
  });
  for(const el of message.querySelectorAll('.best em,.coin i')){
   el.innerHTML=patch(el.matches('em')?'heart':'check');
  }
  return;
 }
 if(message.classList.contains('pause')){
  const icons=['play','redo','home','hug','map'];
  message.querySelectorAll('#options button').forEach((b,i)=>{
   const old=b.querySelector('svg,img');
   if(old&&!old.classList.contains('feltIcon')&&icons[i])old.outerHTML=patch(icons[i]);
  });
 }
 if(message.querySelector('#room')&&!primary.querySelector('.feltIcon'))primary.insertAdjacentHTML('afterbegin',patch('map'));
 for(const node of message.querySelectorAll('#resume,#strap,h1,#options button')){
  if(!node.querySelector('.feltIcon'))embroider(node);
 }
}
