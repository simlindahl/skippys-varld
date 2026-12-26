import {design,originalRoute} from '../src/wwwroot/scene.js';
import {writeFileSync} from 'node:fs';
const cases={};
for(const variant of ['original','even','trail']){
 cases[variant]=Array.from({length:72},(_,i)=>{
  const n=i%24, round=Math.floor(i/24);
  const old=originalRoute(n,round>0);
  if(variant==='original')return old;
  const p=design(n,round);
  if(variant==='even'){
   const start=old.obstacles.at(-1)[0], size=p.obstacles.length-old.obstacles.length;
   for(let j=1;j<=size;j++)p.obstacles[old.obstacles.length+j-1]=[start+(p.goal-old.goal)*j/size,100];
  }
  return p;
 });
}
writeFileSync(process.argv[2],JSON.stringify(cases));
