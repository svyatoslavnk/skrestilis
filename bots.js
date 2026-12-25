'use strict';
// Counterpart of Hybrids/Scripts/round_army_graphs.py, bot(), and RoundShop.cpp BotPlanner.
const Rivals=((G)=>{
 const profiles={
  rush:{name:'Агрессор',desc:'Быстро набирает отряд. Ближний бой поддерживает стрелками.'},
  gold:{name:'Коллекционер',desc:'Собирает тройки и скрещивает золотых бойцов.'},
  fort:{name:'Страж',desc:'Ставит танков впереди и защищает стрелков панцирем.'},
  lab:{name:'Экспериментатор',desc:'Подбирает части против вашего строя из прошлого раунда.'}
 };
 const levels=[['Лёгкая'],['Средняя'],['Высокая']];
 const biases=[null,[55,15,0,85,40,90,25,40,25,80],null,[0,55,80,40,15,80,95,0,35,0],[0,0,30,30,80,30,70,65,50,45]];
 function aim(t,prior,level=1){
  if(!level||t.gift===2)return 0;
  let high=-1,best=0;
  (t.gift===1?t:prior).line.forEach((v,i)=>{
   if(!v)return;
   let n=t.gift===1?G.stats(G.troop(v.f)).damage+15*Number(v.golden):G.stats(v).hp;
   if(n>high){high=n;best=i}
  });return best
 }
 function develop(t,n,prior,profile,level,style){
  const dates=profile>=3?[3,5,8]:[3,6,9];
  if(t.era<3&&n>=dates[t.era])G.shop(t,'era');
  for(let pass=0;pass<t.stock.length;pass++){
   let best=-1,score=-1;
   t.stock.forEach((k,i)=>{
    if(k==null||G.cost[k]>t.gold)return;
    const copies=G.copies(t,G.troop(k)).length;
    if(copies<2&&(!t.line.includes(null)||t.era<3&&n>=dates[t.era]-1&&t.gold<G.rise[t.era]))return;
    const value=copies*[110,40,240,85,60][style]+G.cost[k]+(biases[style]?.[k]||0);
    if(value>score){best=i;score=value}
   });
   if(best<0||!G.shop(t,'buy',-1,best)||level===0)break
  }
  const guns=prior.line.some(u=>u&&(u.f===6||u.f===1||u.r===4));
  t.line.forEach((u,i)=>{
   if(!u||t.free<G.tokens(u)||u.f!==u.r||profile===2&&!u.golden)return;
   const f=u.f;let k=f===4?2:4;
   if(profile===1)k=f===3?0:3;
   if(profile===3)k=f===2?4:2;
   if(profile===4){let rear=[3,0,4,5,1,3,2,6,0,8][f];if(G.available(t).includes(rear))k=rear;if(guns&&f!==2)k=2}
   G.shop(t,'freer',i,-1,k)
  });
  if(level>0&&t.era===3&&!t.line.includes(null))t.stock.forEach((k,j)=>{
   if(k!=null)t.line.some((u,i)=>u&&G.cost[u.f]+35<G.cost[k]&&G.shop(t,'f',i,j,k))
  });
  const rank=u=>!u?-5000:u.f===6?-700:u.f===1?-400:G.stats(u).hp;
  t.line.sort((a,b)=>rank(b)-rank(a));t.target=aim(t,prior,level)
 }
 function plan(t,n,prior,kind,level){
  let profile=Object.keys(profiles).indexOf(kind)+1,chosen=profile,best=-999;
  if(level===2)for(let style of [profile,profile===2?3:1,profile===3?4:2]){
   const [player,test]=structuredClone([prior,t]);develop(test,n,prior,profile,level,style);
   const b=G.fight([player,test]);while(!b.done)b.step(.025);
   const score=b.damage[1]-b.damage[0];if(score>best){chosen=style;best=score}
  }
  develop(t,n,prior,profile,level,chosen)
 }
 return {profiles,levels,plan,aim}
})(Game);
