'use strict';
const Game=(()=>{
 const kinds=['Wolf','Chimpanzee','Tortoise','Bear','Scorpion','Rhino','Elephant','Frog','Skunk','Mantis'],names=['Волк','Шимпанзе','Черепаха','Медведь','Скорпион','Носорог','Слон','Лягушка','Скунс','Богомол'];
 // Recipes are directional. Both sides use the same definitions and battle code.
 const mutations=[
  [0,3,'Кровожадность',"После убийства противника восстанавливает 20% максимального запаса ОЗ."],
  [1,0,'Загонная охота',"Каждый второй бросок наносит 100% урона камня ещё и второму врагу в строю."],
  [2,4,'Ядовитая броня',"При ударе в ближнем бою отравляет нападающего. Яд наносит 20 урона за 1 с."],
  [3,5,'Землетрясение',"Каждый второй взмах лапой оглушает цель и ближайшего к ней врага на 0,75 с."],
  [4,1,'Контратака',"Уклонившись от удара вблизи, наносит нападающему 100% базового урона. Один раз на каждого врага."],
  [5,3,'Сокрушительный таран',"Таран наносит по 25 урона ещё двум противникам за основной целью."],
  [6,2,'Живая крепость',"Блокирует первый попавший в него снаряд каждого противника."],
  [7,6,'Захват',"При успешном притягивании оглушает противника на 1 с."],
  [8,0,'Последний вой',"При активации «Болевого шока» ближайший союзник позади получает +25% к урону до конца боя."],
  [0,8,'Травля',"«Добивание» срабатывает по противникам в газе при любом запасе ОЗ."],
  [7,9,'Мухоловка',"Удар по притянутому языком противнику наносит двойной урон."],
  [9,8,'Газовая завеса',"После успешного выпуска облака газа блокирует следующую прямую атаку."]
 ].map(([f,r,name,desc])=>({f,r,name,desc,key:'m'+f+r}));
 const recipes=new Map(mutations.map(m=>[10*m.f+m.r,m]));
 const mutation=u=>u?recipes.get(10*u.f+u.r)||null:null;
 const sprayMs=[170,85,70,105,155,100,75,105];
 const sprayDuration=sprayMs.reduce((a,b)=>a+b)/1000,sprayImpact=sprayMs.slice(0,4).reduce((a,b)=>a+b)/1000;
 const tuning={moveSpeed:135,counterPerEnemy:true,elephantTusks:[40,50],shock:2,shockGold:3,dodge:'safe',armor:'gold',storm:20,spirits:30,gas:25,gasGold:40,gasDuration:3,gasCooldown:6,gasRange:300,poisonTick:.5};
 const powerInfo=()=>['В начале боя выбранный противник теряет '+tuning.storm+'% максимального запаса ОЗ. У него остаётся хотя бы 1 ОЗ.','Увеличивают скорость атаки выбранного союзника на '+tuning.spirits+'% до конца боя.',"При поражении в раунде уничтожает выжившего врага с наибольшим осадным уроном до его удара по базе."];
 const tiers=[[0,1,2,3],[4,7],[5,8],[6,9]],epoch=f=>tiers.findIndex(row=>row.includes(f));
 const available=t=>tiers.slice(0,t.era+1).flat(),gifts=['Гроза','Духи предков','Вмешательство'];
 const sizes=[100,85,70,125,110,145,170,85,105,110],size=u=>(sizes[u.f]+sizes[u.r])/2;
 const eras=['Шаман','Волшебник','Алхимик','Учёный'],roman=['I','II','III','IV'];
 const cost=[35,45,55,105,125,155,190,90,135,180],rise=[95,175,250],hp=[110,70,180,250,200,300,350,130,180,200];
 const damage=[25,20,15,50,45,60,55,30,35,55],period=[1,1.25,1.5,1.5,1.25,1.75,2,1.25,1.25,1],width=[51,39,39,62,54,67,72,42,50,56],y=[54,61,40,77,68,76,94,55,68,82];
 const gap=1,base=[140,1300],limit=30;
 // Only the front species determines the value of a survivor, including hybrids and triples.
 const points=[2,2,2,3,3,4,5,3,3,4],basePower=u=>points[u.f];
 const troop=f=>({f,r:f,golden:false,paid:cost[f]});
 function team(){return {gift:0,target:-1,gold:100,hp:limit,era:0,free:0,stock:[],held:-1,rolled:false,history:[],line:[troop(0),troop(1),null,null,null,null]}}
 function stats(u){
   return {tuskDamage:u.f===6?tuning.elephantTusks[+!!u.golden]:null,hp:Math.round((.75*Math.max(hp[u.f],hp[u.r])+.25*Math.min(hp[u.f],hp[u.r]))*(u.golden?1.75:1)),damage:u.f===9&&u.golden?70:Math.round(damage[u.f]*(u.golden?1.25:1)),speed:tuning.moveSpeed,period:period[u.f],range:u.f===1?225:u.f===6?375:10,half:(width[u.r]+width[u.f])/2,height:(y[u.f]+y[u.r])/2}
 }
 function income(r){return 85+15*Math.min(r-2,5)}
 const refund=u=>Math.floor(u.paid*.7);
 const tokens=u=>u.golden?2:1;
 const graft=(u,part,k)=>5*Math.ceil((20+Math.max(0,cost[k]-cost[u[part]])/2)*(u.golden?2:1)/5);
 function tokenPrice(t,u,part,k){
   if(t.free===1&&u.golden)return {spend:1,price:Math.floor(graft(u,part,k)/2)};
   return {spend:tokens(u),price:0}
 }
 function copies(t,u,except=-1){
  if(u.golden)return [];
  return t.line.flatMap((v,i)=>v&&i!==except&&!v.golden&&v.f===u.f&&v.r===u.r?[i]:[])
 }
 function draw(t,reroll){
  // Identical per-round random stream. A held card replaces one of the slots.
  let a=(t.seed+Math.imul(t.round,7919)+(reroll?391113:0))>>>0;
  function rand(n){a=(Math.imul(1664525,a)+1013904223)>>>0;return Math.floor(n*a/4294967296)}
  const shuffle=q=>{for(let i=q.length-1;i>0;i--){let j=rand(i+1);[q[i],q[j]]=[q[j],q[i]]}return q};
  const fixed=t.held>=0?t.stock[t.held]:null;
  const species=available(t),open=4+t.era-(fixed==null?0:1);
  const pool=shuffle(species.filter(k=>k!==fixed)),options=[];
  if(t.era&&!tiers[t.era].includes(fixed)){
    const index=pool.findIndex(k=>tiers[t.era].includes(k));
    options.push(...pool.splice(index,1))
  }
  options.push(...pool.slice(0,open-options.length-1));
  options.push(species[rand(species.length)]);
  shuffle(options);
  if(fixed!=null)options.splice(t.held,0,fixed);
  if(reroll&&options.every((k,i)=>t.stock[i]===k)){
   const j=t.held===0?1:0,other=options.findIndex((v,i)=>i!==t.held&&v!==options[j]);
   if(other>=0)[options[j],options[other]]=[options[other],options[j]]
  }
  t.stock=options;t.history.push({op:reroll?'refresh':'offer',stock:options.slice(),held:t.held})
 }
 function prepare(t,n,seed){t.round=n;t.seed=seed;t.rolled=false;t.history=[];draw(t,false)}
 function shop(t,op,i=-1,j=-1,k=-1){
   const u=t.line[i],card=t.stock[j],part=op.startsWith('free')?op.slice(4):op;
   const gift=op.startsWith('free');
   let p=0,fn,merge=false,spend=0,consume=false,target=i;
   if(op==='hold'&&card!=null){fn=()=>t.held=t.held===j?-1:j}
   if(op==='roll'&&!t.rolled){p=10;fn=()=>{t.rolled=true;draw(t,true)}}
   if(op==='sell'&&u){p=-refund(u);fn=()=>t.line[i]=null}
   if(op==='era'&&t.era<3){p=rise[t.era];k=tiers[t.era+1][(t.seed+t.round+t.era)%2];fn=()=>{t.era++;t.free++;t.stock.push(k)}}
   let next=null;
   if(op==='buy'&&available(t).includes(card)){
    next=troop(card);p=cost[card];consume=true;
    target=i>=0&&i<6&&!u?i:t.line.indexOf(null)
   }else if((part==='f'||part==='r')&&u&&t.era>0){
    if(!gift)k=card;
    if(!available(t).includes(k)||u[part]===k)return false;
    if(gift)({spend,price:p}=tokenPrice(t,u,part,k));
    else {p=graft(u,part,k);consume=true}
    next={...u,[part]:k}
   }
   if(next){
    const same=copies(t,next,op==='buy'?-1:i);
    merge=same.length>=2;
    if(merge){
      // A third purchase can fuse directly with two occupied cells even at capacity.
      const indices=op==='buy'?same:[...same,i];
      target=Math.min(...indices);
      if(indices.some(id=>t.line[id]?.sealTarget))next.sealTarget=true;
      next.golden=true;next.paid+=same.reduce((sum,id)=>sum+t.line[id].paid,0);
      fn=()=>{indices.forEach(id=>t.line[id]=null);t.line[target]=next}
    }else if(target>=0)fn=()=>t.line[target]=next
   }
   if(!fn||t.gold<p||t.free<spend)return false;
   fn();t.gold-=p;t.free-=spend;
   if(consume){t.stock[j]=null;if(j===t.held)t.held=-1}
   const event={op,i,j,donor:gift||op==='era'?k:card,price:p,spend,target,merge};
   t.history.push(event);return event
 }
 function fight(teams,opts={}){
  const battle={time:0,teams,units:[],pending:[],used:[false,false],skillAt:[null,null],result:null,done:false,fx:[],shots:[],damage:[0,0],kills:[0,0],event:()=>{}};
  const b=battle;
  const anchored=v=>v?.r===6;
  function cover(u,target){
    if(!target)return 0;
    const d=Math.sign(target.x-u.x);
    let count=0;
    for(const v of b.units)if(v.hp&&!v.hop&&v.side===u.side&&v!==u&&(v.x-u.x)*d>0&&(target.x-v.x)*d>0)count++;
    return count
  }
  function canThrow(u,target,n=cover(u,target)){
    const gap=Math.abs(u.x-target.x)-u.half-target.half;
    return gap>12&&gap<=u.range+.01&&(u.f===6?n>=1&&n<=2:u.f===1&&n<=1)
  }
  b.effects=[{},{}];b.clouds=[];
  const gasPower=u=>u.gasUntil>b.time?u.gasPower:0;
  function gas(u,v,power){
    if(u.r!==8||!v||!v.hp)return;
    const until=b.time+tuning.gasDuration;
    // Keep individual expirations so a normal puff can't extend golden gas.
    if(power===tuning.gasGold)v.strongGas=until;
    v.gasUntil=until;
    v.gasPower=v.strongGas>b.time?tuning.gasGold:power; 
    effect(u,'gassed')
  }
  function delay(v,seconds,stun=false){
    const from=Math.max(b.time,v.stun||0,v.chill||0);
    const extra=Math.max(0,b.time+seconds-from);
    if(stun)v.stun=Math.max(v.stun||0,b.time+seconds);
    else v.chill=Math.max(v.chill||0,b.time+seconds);
    v.cd=Math.max(b.time,v.cd)+extra;
    if(v.wind)v.wind.impact+=extra;
    if(v.anim&&v.wind&&extra){v.anim.begin+=extra;v.anim.hold=from+extra}
    if(stun&&v.sting){v.sting.release+=extra;v.sting.begin+=extra;v.ready+=extra}
  }
  b.mutations=[{},{}];
  function trigger(u,label){
    const m=u.mut,counts=b.mutations[u.side];
    counts[m.key]=(counts[m.key]||0)+1;
    u.credit.activations++;u.glow=b.time+.55;
    b.event('mutation',u,label||m.name)
  }
  b.contributions=teams.map(t=>t.line.map(v=>v&&({f:v.f,r:v.r,golden:v.golden,unitDamage:0,baseDamage:0,attacks:0,evades:0,shots:0})));
  function effect(u,key,label,amount=1){const group=b.effects[u.side];group[key]=(group[key]||0)+amount;if(label)b.event('perk',u,label,key)}
  const pack=u=>{
    const row=live(u.side),i=row.indexOf(u);
    return Math.max(0,...row.map((v,k)=>v.r===0&&v!==u?(v.golden?.25:Math.abs(i-k)===1?.15:0):0))
  };
  let id=0;
  for(let a=0;a<2;a++)teams[a].line.forEach((v,i)=>{
    if(v){const s=stats(v);const mut=opts.mutations===false?null:mutation(v);
      if(mut)Object.assign(b.contributions[a][i],{mutation:mut.key,activations:0});
      b.pending.push({...v,...s,mut,throws:0,swipes:0,blocked:new Set(),id:id++,side:a,slot:i,order:i,at:i*gap,max:s.hp,x:base[a],cd:0,wind:null,move:false,hits:0,dodges:0,ready:0,poisons:[],credit:b.contributions[a][i],ward:false,spawn:0})}
  });
  const dir=a=>a===0?1:-1;
  const live=a=>b.units.filter(u=>u.side===a&&u.hp>0).sort((u,v)=>u.order-v.order);
  const any=a=>live(a).length||b.pending.some(u=>u.side===a);
  // A leaper can split a line. Fight those in front first and only turn back to clear a flank.
  function targets(u,row=live(1-u.side),positions){
    const d=dir(u.side),origin=positions?.get(u)??u.x;
    const dx=v=>d*((positions?.get(v)??v.x)-origin);
    const valid=row.filter(v=>v.hp>0&&!v.hop);
    const ahead=valid.filter(v=>dx(v)>=0);
    return ahead.length?ahead.sort((a,b)=>dx(a)-dx(b)):valid.sort((a,b)=>dx(b)-dx(a))
  }
  function contact(u){
   if(u.contact!=null)return;
   u.contact=b.time;
   b.event('contact',u)
  }
  function record(u){
    const end=u.end??b.time;
    Object.assign(u.credit,{seconds:+(end-u.spawn).toFixed(2),active:u.contact==null?null:+(end-u.contact).toFixed(2),hpLeft:u.hp,attacks:u.hits,evades:u.evaded||0,incoming:u.dodges,boulders:u.boulders||0,tusks:u.tusks||0})
  }
  let reactions=null;
  function react(fn){if(reactions)reactions.push(fn);else fn()}
  function beginShock(u,credit){
    const duration=u.golden?tuning.shockGold:tuning.shock;
    u.shockUntil=b.time+duration;u.shockKiller=credit;u.hp=1;u.poisons=[];
    Object.assign(u.credit,{shockSeconds:duration,shockAttacks:0,shockHits:0});
    effect(u,'shock','Шок · '+duration+' с');
    if(u.mut?.key==='m80'){
      const support=live(u.side).find(v=>v.order>u.order&&!v.shockUntil);
      if(support&&!support.howl){
        support.howl=true;trigger(u);b.event('perk',support,'Вой +25%')
      }
    }
  }
  function hit(u,p,source,credit,move){
   if(!u||u.hp<=0||u.hop||u.shockUntil)return false;
   
   const missile=['rock','venom','boulder','fragment'].includes(source);
   const direct=missile||source==='melee'||source==='claw';
   const close=source==='melee'||source==='claw';
   const attacker=close&&credit?b.units.find(x=>x.credit===credit):null;
   if(u.mut?.key==='m62'&&missile&&!u.blocked.has(credit)){
     u.blocked.add(credit);trigger(u,'Крепость');return false
   }
   if(direct&&u.mut?.key==='m98'){
     u.dodges++;
     if(u.veil){
       u.veil=false;u.evaded=(u.evaded||0)+1;
       contact(u);trigger(u,'Уклонение');effect(u,'dodge');return false
     }
   }
   if(direct&&u.r===1){
     u.dodges++;
     const ready=b.time+1e-8>=(u.evadeAt||0);
     const avoid=ready&&!u.lastAvoided;
     u.lastAvoided=avoid;
     if(avoid){
     u.evadeAt=b.time+(u.golden?2:3);
     contact(u);
     u.evaded=(u.evaded||0)+1;
     if(u.mut?.key==='m41'&&attacker?.hp>0&&!u.countered?.has(attacker.id)){
       (u.countered??=new Set()).add(attacker.id);
       react(()=>{if(attacker.hp){trigger(u);hit(attacker,u.damage,'counter',u.credit)}})
     }
     else effect(u,'dodge','Уворот');
     return false
     }
   }
   if(u.mut?.key==='m24'&&attacker)react(()=>{if(!attacker.hp)return;
     attacker.poisons.push({at:b.time+tuning.poisonTick,damage:10,left:2,credit:u.credit});trigger(u,'Яд брони')
   })
   if(u.r===2&&missile){
     const shield=u.golden?.75:.5;
     const saved=Math.round(p*shield);effect(u,'block','Щит',saved);p-=saved
   }
   if(u.golden&&direct&&source!=='claw'&&u.r===6&&(u.plates||0)<3){
     u.plates=(u.plates||0)+1;
     const saved=Math.min(Math.round(p)-1,15);
     if(saved>0){p-=saved;effect(u,'guard','Броня',saved)}
   }
   if(source!=='storm')contact(u);
   p=Math.max(1,Math.round(p));if(credit)credit.unitDamage+=Math.min(p,u.hp);u.hp=Math.max(0,u.hp-p);
   u.flash=b.time+.11;b.event('hit',u,p,source,move??(attacker?.f===9?'Sickle':attacker?.anim?.action));
   if(u.hp&&u.r===3&&!u.ward&&u.hp<=u.max/2){u.ward=true;effect(u,'rage','Ярость')}
   if(!u.hp){
     if(u.f===8)beginShock(u,credit);
     else die(u,credit)
   }
   return true
  }
  function die(u,credit){
     u.hp=0;u.end=b.time;b.kills[1-u.side]++;b.event('death',u);
     const killer=credit&&b.units.find(x=>x.credit===credit);
     if(killer?.r===9&&killer.hp>0){
       killer.hunt=killer.golden?3:2;
       effect(killer,'frenzy','Охота')
     }
     if(killer?.mut?.key==='m03'&&killer.hp>0){
       react(()=>{if(!killer.hp)return;
         const heal=Math.min(killer.max-killer.hp,Math.round(killer.max*.2));
         if(heal>0){killer.hp+=heal;trigger(killer,'+'+heal+' ОЗ')}
       })
     }
  }
  function shot(x,h,target,p,source,side,duration,credit){
    b.shots.push({x,h,target,p,source,side,credit,start:b.time,end:b.time+duration})
  }
  function applyGift(a,u){
    b.used[a]=true;b.skillAt[a]=+b.time.toFixed(2);
    if(teams[a].gift===0){
      const amount=Math.min(u.hp-1,Math.round(u.max*tuning.storm/100));
      if(amount)hit(u,amount,'storm');b.event('skill',a,[u])
    }else{u.blessed=true;b.event('bless',a,[u])}
  }
  function sting(u,target){
   contact(u);u.sting={target,begin:b.time,release:b.time+.5,length:1};
   u.ready=b.time+(u.golden?1.5:2)
  }
  function exchange(first,second){
    const d=Math.sign(first.x-second.x)||dir(first.side);
    const front=first.x+d*first.half,back=second.x-d*second.half;
    [first.order,second.order]=[second.order,first.order];
    second.x=front-d*second.half;first.x=back+d*first.half
  }
  function shove(u,target){
    if(u.r!==5||u.pushed)return;
    if(!target.hp){u.pushed=true;return}
    const [first,second]=targets(u);
    u.pushed=true;
    if(first!==target||!second)return;
    if(anchored(first)||anchored(second)){effect(anchored(first)?first:second,'anchor','Устоял');return}
    exchange(first,second);
    if(target.wind&&target.wind.action!=='Spray'){target.wind=null;target.anim=null}
    if(u.golden)delay(target,.5,true);
    effect(u,'push','Толчок')
  }
  function strike(u,w){
   let {target,action}=w;
   if(target&&(!target.hp||target.hop)&&w.action!=='Spray')return;
   const foe=1-u.side;
   if(action==='Spray'){
     const row=targets(u).slice(0,2);
     if(!row.length)return;
     if(u.mut?.key==='m98')u.veil=true;
     for(const v of row)gas(u,v,u.golden?tuning.gasGold:tuning.gas);
     b.clouds.push({u,x:u.x,at:b.time,to:row.at(-1).x});
     effect(u,'gas','Облако');return
   }
   // Elephant cover is required only when the wind-up starts. A committed boulder still flies.
   if(action==='Throw'&&u.f!==6&&!canThrow(u,target))return;
   if(action==='Tusk'&&Math.abs(u.x-target.x)>u.half+target.half+12)return;
   let dmg=(action==='Tusk'?u.tuskDamage:u.damage)*(1-w.penalty/100)*(w.rage?(u.golden?1.5:1.25):1)*(w.howl?1.25:1);
   u.hits++;if(u.f===1&&action!=='Throw')u.chimpPunchNext=action==='Bite';
   if(w.shock)u.credit.shockAttacks++;
   if(w.leap)dmg*=u.golden?1.5:1.25;
   let pulled=false;
   if(w.pull&&!u.pulled&&w.pull.hp>0){
     const [first,second]=targets(u);
     if(first===target&&second===w.pull&&!anchored(first)&&!anchored(second)){
       exchange(first,second);pulled=true;
       target=second;u.pulled=true;effect(u,'pull','Язык');
       b.event('tongue',u,target);
       if(u.mut?.key==='m76'){delay(target,1,true);trigger(u)}
       else if(u.golden)delay(target,.5);
       if(u.mut?.key==='m79'){dmg*=2;trigger(u)}
     }
   }
   if(w.flash){
     if(u.golden)dmg*=1.5;
     effect(u,'lightning','Молниеносность')
   }
   if(action==='Throw'&&u.f===6){
     shot(u.x+u.face*u.half*1.35,u.height*.88,target,dmg,'boulder',u.side,.42,u.credit);
     u.boulders=(u.boulders||0)+1;effect(u,'boulder','Валун');return
   }
   if(action==='Throw'){
     if(u.mut?.key==='m10'&&target&&++u.throws%2===0){
       const second=targets(u)[1];
       if(second){shot(u.x+u.face*u.half,u.height+28,second,dmg,'rock',u.side,.36,u.credit);trigger(u,'В тыл')}
     }
     shot(u.x+u.face*u.half,u.height,target,dmg,'rock',u.side,.25,u.credit);
     if(u.golden){shot(u.x+u.face*u.half,u.height+15,target,dmg*.75,'rock',u.side,.43,u.credit);effect(u,'double','Дуплет')}return
   }
   if(action==='Tusk'){u.tusks=(u.tusks||0)+1;effect(u,'tusk','Бивни')}
   if(u.f===1)dmg*=.5;
   if(u.f===5&&u.hits===1){
     dmg*=u.golden?1.75:1.5;effect(u,'charge','Таран');
     if(u.mut?.key==='m53'&&target){
       const behind=targets(u).slice(1,3);
       if(behind.length)trigger(u,'Прорыв');
       for(const v of behind)hit(v,25*(1-w.penalty/100),'splash',u.credit)
     }
   }
   if(u.f===4){
     if([2,5,6].includes(target.r)){dmg*=u.golden?1.75:1.5;effect(u,'pierce','Пробой')}
     if(hit(target,dmg,'claw',u.credit))shove(u,target);return
   }
   if(u.f===0){
     const finish=target.hp<target.max*(u.golden?.6:.4);
     const hunt=!finish&&u.mut?.key==='m08'&&gasPower(target)>0;
     if(finish||hunt){dmg*=u.golden?1.75:1.5;effect(u,'finish','Добивание');if(hunt)trigger(u)}
   }
   if(action==='Strike'&&u.f===3){
     const row=targets(u);
     if(u.mut?.key==='m35'&&++u.swipes%2===0){
       trigger(u);
       for(const v of row.slice(0,2)){
         if(Math.abs(v.x-target.x)>target.half+v.half+65)break;
         delay(v,.75,true)
       }
     }
     for(let i=1;i<Math.min(row.length,u.golden?3:2);i++){
       const prev=row[i-1],next=row[i];if(Math.abs(next.x-prev.x)>next.half+prev.half+22)break;
       if(hit(next,dmg*.5,'splash',u.credit))effect(u,'splash')
     }
   }
   const landed=hit(target,dmg,'melee',u.credit,pulled?'Tongue':undefined);
   if(landed&&w.shock)u.credit.shockHits++;
   if(landed&&!pulled)shove(u,target);
   if(landed&&u.f===2&&target.hp){
     target.slowUntil=b.time+2;if(u.golden)target.deepSlow=target.slowUntil;
     effect(u,'delay','Замедление')
   }
  }
  function finish(reason){
    let alive=b.units.filter(u=>u.hp>0);
    if(reason==='win'&&alive.length){
      const home=1-alive[0].side;
      if(teams[home].gift===2){
        const target=live(1-home).sort((a,b)=>basePower(b)-basePower(a))[0];
        target.hp=0;b.used[home]=true;b.skillAt[home]=+b.time.toFixed(2);
        b.tower={home,slot:target.slot,f:target.f,r:target.r,points:basePower(target)};
        b.kills[home]++;b.event('tower',target,home);alive=alive.filter(u=>u!==target);
        if(!alive.length)reason='defended'
      }
    }
    const attacker=reason==='win'?alive[0].side:-1;
    const parts=attacker<0?[]:alive.map(u=>({slot:u.slot,points:basePower(u)}));
    const total=parts.reduce((s,p)=>s+p.points,0);
    const applied=attacker<0?0:Math.min(total,teams[1-attacker].hp);
    b.result={attacker,reason,parts,total,applied};
    if(attacker>=0){
      teams[1-attacker].hp-=applied;
      b.damage[attacker]=applied;
      // Record nominal power separately from points actually credited on a lethal hit.
      let left=applied;
      for(const p of parts){
        const credit=b.contributions[attacker][p.slot];
        credit.points=p.points;credit.baseDamage=Math.min(p.points,left);left-=credit.baseDamage
      }
    }
    b.units.forEach(record);b.done=true;b.event('end')
  }
  b.step=dt=>{
    if(b.done)return;
    b.time+=dt;
    for(const v of b.units)if(v.hp&&v.shockUntil&&b.time+1e-8>=v.shockUntil)die(v,v.shockKiller);
    if(!any(0)&&!any(1))return finish('draw');
    for(const a of [0,1]){
     const u=b.pending.find(v=>v.side===a);
     if(!u||u.at>b.time)continue;
     const last=live(a).at(-1);
     if(last&&Math.abs(last.x-base[a])<last.half+u.half+4)continue;
     b.pending.splice(b.pending.indexOf(u),1);u.spawn=b.time;b.units.push(u);
     for(const side of [a,1-a])if(!b.used[side]&&teams[side].target===u.slot&&teams[side].gift===(side===a?1:0))applyGift(side,u)
    }
    for(const v of b.units)if(v.hp>0&&!v.shockUntil&&v.poisons.length){
      v.poisons=v.poisons.filter(p=>{
        if(p.at<=b.time){hit(v,p.damage,'poison',p.credit);p.at+=tuning.poisonTick;p.left--}
        return p.left>0&&v.hp>0&&!v.shockUntil
      })
    }
    const sides=[live(0),live(1)];
    if(!any(0)&&!any(1))return finish('draw');
    b.clouds=b.clouds.filter(q=>b.time-q.at<.5);
    for(const v of b.units)if(v.strongGas<=b.time&&v.gasUntil>b.time)v.gasPower=tuning.gas;
    // Decide takeoffs on both sides before acquiring targets. No return flight.
    for(const a of [0,1]){
      const d=dir(a);
      for(const u of sides[a]){
        if(u.hop){
          if(b.time+1e-8<u.hop.start+u.hop.length)continue;
          const {over}=u.hop;
          u.x=over.x+d*(over.half+u.half+4);
          for(const mate of sides[a])if(mate!==u&&d*(mate.x-over.x)>0)
            u.x=d*Math.max(u.x*d,mate.x*d+u.half+mate.half+4);
          let prev=u;
          for(const v of sides[1-a].filter(v=>v!==over&&!v.hop&&d*(v.x-over.x)>0)){
            const need=prev.half+v.half+4;
            if((v.x-prev.x)*d<need)v.x=prev.x+d*need;
            prev=v
          }
          u.hop=null;u.anim=null;u.leapBonus=true;
          u.order=Math.min(...sides[a].map(v=>v.order))-1;
          b.event('land',u);
        }
      }
    }
    const takeoffs=[];
    for(const a of [0,1])for(const u of sides[a]){
      if(u.r!==7||sides[a].some(v=>v.hop)||takeoffs.some(t=>t.u.side===a)||u.jumped||u.stun>b.time||u.wind||u.hits)continue;
      const d=dir(a),[over,next]=targets(u,sides[1-a]);
      if(!next||anchored(over)||(over.x-u.x)*d<0||(over.x-u.x)*d>u.half+over.half+Math.max(170,over.range,u.range))continue;
      takeoffs.push({u,over,d})
    }
    for(const {u,over,d} of takeoffs){
      contact(u);u.jumped=true;u.face=d;u.move=false;
      u.hop={start:b.time,length:.7,over,x:over.x+d*(over.half+u.half+4)};
      u.anim={action:'Idle',jump:true,begin:b.time,length:.7};
      effect(u,'leap','Прыжок')
    }
    for(const u of b.units)if(u.hop)u.hop.x=u.hop.over.x+dir(u.side)*(u.hop.over.half+u.half+4);
    if(sides.some(row=>row.some(v=>v.jumped)))sides.forEach(row=>row.sort((u,v)=>u.order-v.order));
    const impacts=[],before=new Map(b.units.map(v=>[v,v.x]));
    for(const a of [0,1]){
     const foe=1-a,enemies=sides[foe];let leader=null;
     for(const u of sides[a]){
      if(!u.hp||u.hop)continue;
      if(u.stun>b.time){u.move=false;leader=u;continue}
      if(u.cd>b.time-dt&&u.anim&&!u.anim.jump&&u.anim.action!=='Spray'){
        const speed=(u.slowUntil>b.time?(u.deepSlow>b.time?.6:.75):1);
        const delta=dt*(speed-1);
        u.cd-=delta;if(u.wind)u.wind.impact-=delta;
        if(b.time-dt<u.anim.begin+u.anim.length)u.anim.begin-=delta
      }
      if(u.wind&&b.time>=u.wind.impact){impacts.push([u,u.wind]);u.wind=null}
      const row=targets(u,enemies,before),target=row[0];
      const d=target?Math.sign(before.get(target)-u.x)||dir(a):dir(a); 
      if(!u.wind)u.face=d;
      const edge=target?before.get(target)-d*target.half:base[foe]-d*31;
      const dist=(edge-u.x)*d-u.half;
      const screens=target&&(u.f===1||u.f===6||u.r===4)?cover(u,target):0;
      if(u.r===4){
        if(target&&screens<=1&&dist<=225&&b.time>=u.ready)sting(u,target);
        if(u.sting&&b.time>=u.sting.release){
          const victim=u.sting.target;
          if(victim.hp>0&&!victim.hop&&cover(u,victim)<=1&&Math.abs(u.x-victim.x)<=225.01+u.half+victim.half){u.credit.shots++;shot(u.x+d*14,u.height*.65,victim,(u.golden?20:15)*(1-gasPower(u)/100),'venom',a,.25,u.credit);effect(u,'venom','Жало')}
          u.sting.release=Infinity
        }
      }
      const avail=!!target;
      const reach=u.f===6?(screens===1||screens===2?u.range:10):u.f===1&&screens>1?10:u.range;
      const near=dist<=reach+.01&&avail;
      let space=leader&&d===dir(a)?(leader.x-u.x)*d-leader.half-u.half-3:1e6;
      const flash=near&&u.f===9&&!u.opened?.has(target.id);
      if(!flash&&!u.shockUntil&&u.r===8&&target&&dist<=tuning.gasRange&&!u.wind&&b.time>=u.ready&&(!u.anim||b.time>=u.anim.begin+u.anim.length)){
        contact(u);u.anim={action:'Spray',begin:b.time,length:sprayDuration};
        u.wind={target,action:'Spray',impact:b.time+sprayImpact};
        u.ready=b.time+tuning.gasCooldown;
        u.cd=Math.max(u.cd,b.time+u.anim.length);
      }
      const spraying=u.anim?.action==='Spray'&&b.time<u.anim.begin+u.anim.length;
      if(!u.wind&&!spraying&&(flash||b.time>=u.cd)&&near&&!(u.r===7&&!anchored(target)&&!u.jumped&&!u.hits&&row.length>1&&d===dir(a)&&dist<=Math.max(170,target.range,u.range))){
        const action=canThrow(u,target,screens)?'Throw':u.f===4?'Claw':u.f===5?'Horn':u.f===6?'Tusk':(u.f===1?u.chimpPunchNext:u.f===3&&u.hits%2===0)?'Strike':'Bite';
        const buff=pack(u);
        contact(u);
        u.tempo=1+buff+(u.blessed?tuning.spirits/100:0);
        if(u.hunt>0){u.tempo+=.5;u.hunt--;u.credit.hasted=(u.credit.hasted||0)+1;effect(u,'hunt','Охота')}
        const period=u.period/u.tempo,length=period*.83;
        const second=row[1],leap=!!u.leapBonus;u.leapBonus=false;
        const pull=u.f===7&&!u.pulled&&second&&!anchored(target)&&!anchored(second)&&d===dir(a)&&(!u.jumped||leap)?second:null;
        if(buff)effect(u,'pack');
        u.anim={action,begin:b.time,length};
        if(pull)u.anim.pull={x:second.x,height:second.height};
        u.wind={target,pull,leap:u.jumped&&!u.hop,action,impact:b.time+length*(action==='Throw'?.65:action==='Strike'?.63:action==='Horn'||action==='Tusk'?.61:.54)};
        if(flash){
          // First contact uses this tick's shared impact queue and starts the normal recovery.
          (u.opened??=new Set()).add(target.id);
          u.anim.begin=b.time-length*.54;
          impacts.push([u,{...u.wind,flash:true,impact:b.time}]);u.wind=null
        }
        u.cd=b.time+period;
      }
      const casting=u.anim?.action==='Spray'&&b.time<u.anim.begin+u.anim.length;
      const dx=near||u.wind||casting||(!avail&&enemies.length)?0:Math.max(0,Math.min(dt*u.speed,dist-(avail?reach:2),space));
      u.x+=d*dx;u.move=dx>0.01;leader=u;
     }
    }
    // Both sides finish attacks due on the same tick.
    for(const [u,w] of impacts){w.howl=u.howl;w.shock=!!u.shockUntil;w.rage=u.ward;w.penalty=gasPower(u);if(w.penalty)effect(u,'weakened')}
    reactions=[];
    for(const [u,w] of impacts)strike(u,w);
    const after=reactions;reactions=null;for(const fn of after)fn();
    b.shots=b.shots.filter(s=>{
      if(s.end>b.time)return true;
      if(s.target){
        const v=s.target,row=live(v.side),next=row[row.indexOf(v)+1];
        const landed=hit(v,s.p,s.source,s.credit);
        if(landed&&v.hp>0&&!v.shockUntil&&s.source==='venom')v.poisons.push({at:b.time+tuning.poisonTick,damage:5,left:s.credit.golden?4:3,credit:s.credit});
        if(s.source==='boulder'&&!v.hop&&row.includes(v)&&next&&Math.abs(next.x-v.x)<=v.half+next.half+65){
          hit(next,s.p*(s.credit.golden?.75:.5),'fragment',s.credit)
        }
      }
      return false
    });
    // Resolve shots already in flight and lingering poison, including a possible double KO.
    if(!any(0)||!any(1)){
      if(!any(0)&&!any(1))return finish('draw');
      if(!b.pending.length&&!b.shots.some(s=>s.target.hp>0)&&!b.units.some(u=>u.hp>0&&(u.poisons.length||u.shockUntil)))return finish('win')
    }
    if(b.time+1e-8>=65)finish('timeout');
  };
  return b
 }
 function settle(b){
   const [l,r]=b.teams;
   if(!l.hp||!r.hp)return !l.hp?1:0;
   return b.damage[0]!==b.damage[1]?+(b.damage[1]>b.damage[0]):-1
 }
 return {sprayMs,tuning,powerInfo,tiers,epoch,size,gifts,mutations,mutation,names,kinds,eras,roman,cost,rise,basePower,team,stats,shop,refund,graft,tokenPrice,income,prepare,copies,tokens,troop,fight,settle,limit,gap,base,available}
})();
if(typeof module!=='undefined')module.exports=Game;
