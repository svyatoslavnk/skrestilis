'use strict';
let me,bot,shown,round,seed,phase,modal,chapter,history,b,final,winner,resultAt,
 boss=3,level=1,gift=0,fold=0,closed=false,selected=-1,aim=false,mark=null,editor,fx=[],exchange=[],receipt,
 speed=1,paused=false,debt=0,timeAfter=0,ending,statsPage=-1;
const profiles=Object.values(Rivals.profiles),styles=Object.keys(Rivals.profiles),enemyGifts=[1,1,2,0];
let found=new Set(read('pairs',[])),pair=Number([...found].find(k=>G.mutation({f:+k[0],r:+k[1]}))||3),shiny=false;
let mix=read('levels',[.3,1]);
function fresh(intro=false){
 reportSide=0;offer=donor=-1;Foley.silence();me=G.team();bot=G.team();round=1;seed=crypto.getRandomValues(new Uint32Array(1))[0];
 phase=intro?'intro':'setup';modal=intro?'book':'';chapter=0;history=[];fx=[];b=ending=mark=receipt=null;
 speed=1;paused=final=aim=closed=false;fold=0;selected=-1;exchange=[];shown=structuredClone(bot);G.prepare(me,1,seed);Foley.music(0)
}
function begin(){
 me.gift=gift;bot.gift=enemyGifts[boss];prepare();snd('confirm')
}
function pack(t){
 const target=t.line[t.target];t.line=t.line.filter(Boolean);while(t.line.length<6)t.line.push(null);
 t.target=target?t.line.indexOf(target):-1
}
function prepare(){
 phase='plan';modal='';reportSide=0;selected=offer=donor=-1;closed=paused=aim=false;fold=0;debt=0;b=ending=null;timeAfter=0;fx=[];
 shown=structuredClone(bot);G.prepare(me,round,seed);G.prepare(bot,round,seed);
 Rivals.plan(bot,round,me,styles[boss],level);pack(bot);
 if(![shown,me][gift]?.line[me.target]||gift===2)me.target=gift===2?-1:0;
 for(const u of [...me.line,...shown.line].filter(Boolean))cacheUnit(u);
 warmDay(me.era);warmDay(bot.era);preload(['EraHands','DefenderParticles','Ancestors','StormMark','Storm'])
}
function discover(u){
 if(!u||u.f===u.r||found.has(key(u)))return;
 found.add(key(u));save('pairs',[...found]);
 if(G.mutation(u)){snd('mutationFound');fx.push({type:'discovery',u,start:now})}
}
function transact(op,i=-1,j=-1,k=-1){
 const before=me.line.slice(),row=positions(0),was=me.era,marked=me.line[me.target],oldHold=me.held;
 const e=G.shop(me,op,i,j,k);if(!e){snd('denied');return}
 if(op==='hold'){snd(j===oldHold?'thaw':'freeze');return}
 modal='';selected=-1;
 if(op==='era'){closed=false;warmDay(me.era);exchange[0]={start:now,from:was,to:me.era};Foley.music(me.era);snd('eraChange');return}
 if(op==='roll'){snd('roll');fx.push({type:'roll',start:now});return}
 const u=me.line[e.target];
 if(gift===1&&u&&marked&&(marked===before[i]||!me.line.includes(marked)))me.target=e.target;
 pack(me);
 if(gift===1&&me.target<0)me.target=me.line.findIndex(Boolean);
 if(op==='sell'){snd('sell');fx.push({type:'sell',u:before[i],x:row.x[i],start:now});return}
 cacheUnit(u);discover(u);snd(op==='buy'?'buy':'graft');
 const sources=before.flatMap((v,n)=>v&&!me.line.includes(v)?[{x:row.x[n],y:747,u:v}]:[]);
 if(op==='buy')sources.push({x:receipt?.x||720,y:259-extra-fieldY,u:G.troop(e.donor)});
 fx.push({type:e.merge?'triple':op==='buy'?'buy':'graft',u,sources,start:now,oldPos:row,neighbors:before,bought:op==='buy'})
}
function combatEvent(kind,u,v,s,action){
 if(kind==='tower'){b.towerTarget=u;Foley.voice(kind,u);return}
 Foley.combat(kind,s,action);Foley.voice(kind,u);
 if(kind==='skill'){snd('thunder');fx.push({type:'storm',u:v[0],start:b.time})}
 if(['death','hit','perk','mutation','tongue','land'].includes(kind))fx.push({type:kind,u,v,s,start:b.time})
}
function fight(){
 if(phase!=='plan'||modal)return;
 if(!me.line.some(Boolean)){snd('denied');return}
 modal='';selected=-1;aim=false;fx=[];phase='fight';paused=false;
 if(gift===0&&!bot.line[me.target])me.target=0;
 offer=donor=-1;
 if(shown.era!==bot.era)exchange[1]={start:now,from:shown.era,to:bot.era};
 for(let u of [...me.line,...bot.line].filter(Boolean))cacheUnit(u);
 for(let e of [me.era,bot.era])asset('Hand'+e);
 b=G.fight([me,bot]);b.event=combatEvent;Foley.resetImpacts();snd('battleStart')
}
function scored(){
 phase='ending';timeAfter=0;debt=0;paused=false;
 const w=G.settle(b);final=!me.hp||!bot.hp||round>=12;
 winner=final?(bot.hp===me.hp?-1:+(me.hp<bot.hp)):w;
 if(final)asset('Field'+(w===1?3:w===0?0:1));ending=planEnding(w);history.push({round,w,hp:[me.hp,bot.hp],era:[me.era,bot.era],damage:b.damage,rows:b.contributions});
}
function tick(dt){
 if(modal||paused)return;
 if(phase==='fight'){
  debt+=dt*speed;
  while(debt>=.025&&!b.done){b.step(.025);debt-=.025}
  if(b.done)scored()
 }else if(phase==='ending'){
  timeAfter+=dt;finishCues();
  if(timeAfter>ending.length){
   phase='result';resultAt=now;statsPage=-1;
   if(winner>=0)snd((final?'match':'round')+(winner?'Loss':'Win'))
  }
 }
}
function next(){
 if(final){fresh();return}
 const n=G.income(round+1),bonus=n+(winner===0?15:0);
 me.gold+=bonus;bot.gold+=n+(winner===1?15:0);round++;prepare();fx.push({type:'income',value:bonus,start:now});snd('coinLand')
}
function toggleShop(){closed=!closed;selected=-1;snd('panelSlide')}
function openBook(){modal='book';chapter=0;selected=-1;snd('book')}
function flip(d){
 if(chapter+d===3&&phase==='intro'){modal='';phase='setup'}else chapter=clamp(chapter+d,0,2);
 snd('turn')
}
function cancel(){
 if(modal==='book'&&phase==='intro'){if(chapter)flip(-1);return}
 if(modal){modal='';snd('turn')}else if(aim||selected>=0){aim=false;selected=-1}
 else if(phase==='result'&&statsPage>=0)statsPage=-1;
 else modal='settings'
}

