import {companion} from './companion.js';
import {swimmer} from './thread.js';

// The corners follow the screen, the logo and controls follow its shorter side.
export function welcome(area,save){
 const decor=document.createElement('section');
 decor.className='archipelago';
 decor.setAttribute('aria-hidden','true');
 decor.innerHTML=`
  <i class="coast grove"></i><i class="coast candy"></i>
  <i class="coast castle"></i><i class="coast kitten"></i>
  <i class="green"></i>
  <svg class="yarn" viewBox="0 0 1600 900" preserveAspectRatio="none">
   <defs><path id="loop" d="M92 648 C280 615 214 426 489 539 S884 437 1110 535 S1496 435 1494 379 C1492 305 1412 332 1405 373 C1355 294 1280 370 1356 419 Q1392 446 1431 460"/></defs><use href="#loop" fill="none" stroke="#ad1345" stroke-width="24" stroke-linecap="round"/>
   <use href="#loop" stroke="#fa3563" stroke-width="18" stroke-linecap="round" fill="none"/>
   <use href="#loop" stroke="#ff96ad" stroke-width="5" stroke-dasharray="3 8" fill="none" transform="translate(0 -5)"/>
  </svg>
  <svg class="sailing duckling" viewBox="-90 -90 180 125">${swimmer(0,0,1,true)}</svg>
  <svg class="sailing boat" viewBox="-90 -90 180 125">${swimmer(0,0,1,false)}</svg>
  <i class="brand"></i>`;
 area.append(decor);
 companion(decor.querySelector('.brand'),'title',save);
}
