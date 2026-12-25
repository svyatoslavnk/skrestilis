'use strict';
let offer=-1,peek=null,opened=-1;
function cauldron(dt){
 fold=clamp(fold+(closed?1:-1)*dt/.42);
 const stock=me.stock.flatMap((k,j)=>k==null?[]:[j]),n=stock.length,w=808/me.stock.length-8;
 const narrow=w<169,cw=w-(narrow?6:11),h=narrow?161:168,roll=fx.find(e=>e.type==='roll');
 c.save();c.beginPath();c.rect(308,47,824,330);c.clip();
 stock.forEach((j,i)=>{
  let k=me.stock[j],u=G.troop(k),a=i-(n-1)/2,cx=720+a*(w+8),x=cx-w/2,y=114;
  const copies=G.copies(me,u).length,held=me.held===j;
  const enabled=!closed&&fold<.12&&!modal,hovered=enabled&&over(x,y,w,h),pin=hovered&&over(x+w-42,y,42,38);
  if(enabled){
   hot('offer'+j,x,y,w,h,()=>{opened=now;receipt={x:cx};selected=-1;aim=false;offer=offer===j?-1:j;snd('press')},{card:j});
   hot('hold'+j,x+w-42,y,42,38,()=>transact('hold',-1,j))
  }
  if(hovered&&!pin&&offer<0&&!press)peek={u,x:cx,y:y+h+7,j};
  const t=clamp((fold-.07*(1-2*Math.abs(a)/Math.max(1,n-1)))/.93),fan=smooth(t/.68),lift=smooth((t-.47)/.53),arc=sin(pi*fan),size=lerp(1,narrow?.78:.72,fan);
  const tilt=lerp([-2,1.7,-1,2.4,-1.8,1.1,-1][j],a*(narrow?3:5),fan)-Math.sign(a)*6*arc;
  let ty=y-(hovered?5:0)+(-9+2.4*Math.abs(a))*fan-31*arc-lift*(h*size-2);
  if(roll&&!held)ty-=185*(1-smooth((now-roll.start-.026*i)/.27));
  at(lerp(cx,720+a*(narrow?17:27),fan),ty+h*size/2,()=>{
   c.translate(-cw/2,-h/2);if(held||offer===j||copies>=2)strip(held?6:2,-3,-3,cw+6,h+6);
   const fh=narrow?cw*132/184:h*177/170,m=cw*6/184;
   if(narrow)cut(0,0,cw,h,660,636,600,116);
   if(held)c.filter='hue-rotate(159deg) saturate(.6)';else if(hovered)c.filter='brightness(1.09)';
   cut(-m,narrow?60-fh/2:0,cw+2*m,fh,10+250*(k%5),16+232*Math.floor(k/5),196,narrow?132:177);c.filter='none';
   alpha(1-smooth((fan-.69)/.31),()=>{
    if(copies)at(18,12,()=>{strip(copies>=2?2:3,-18,-11,36,23);txt(copies+'/3',0,0,14)},-4);
    strip(held||pin?6:3,cw-31,0,32,31,5);img('ShopSnow',cw-33,-2,36,36);
    if(narrow)txt(G.names[k],cw/2,117,18,ink,cw-9,2);else left(G.names[k],10,h-25,21,ink,cw-87,2);
    at(narrow?cw/2:cw-36,narrow?142:h-25,()=>{const bad=me.gold<G.cost[k];strip(bad?1:2,-34,-13,68,26);coin(-19,0,18);txt(G.cost[k],10,0,19,bad?cream:ink,37,2)},-4)
   })
  },tilt,size);
  if(enabled&&offer===j)peek={u,x:cx,y:y+h+7,j,buy:true}
 });
 c.restore();
 if(me.held>=0&&fold<.45)left('Карта заморожена',330,79,14,ink,260,1);
 const ly=79+2*sin(pi*fold)-(hot('fold',640,58,160,43,toggleShop)?2:0);
 at(720,ly,()=>{
  alpha(.28,()=>strip(0,-80,-19,160,43));strip(2,-80,-21,160,43);
  img('ShopPot',-66,-13,26,26);txt('Котёл',0,0,26,ink,84,2);
  let dy=4-8*fold;for(let i of [-1,1])line(54+i*6,dy,54,-dy,ink,2.4)
 },1-2*fold);
 if(!closed){
  const enabled=!me.rolled&&me.gold>=10;
  const h=enabled&&hot('roll',935,61,173,36,()=>transact('roll')),color=enabled?h?gold:cream:ink;
  strip(enabled?0:5,935,61,173,36,-.5);
  if(!me.rolled){
   cut(943,70,18,18,1220,20,42,42);txt('Обновить',1004,79,15,color,80);coin(1058,79,18);txt('10',1083,79,15,color)
  }else txt('Обновлено',1021,79,15,ink)
 
 }
}
function covers(){
 const plan=!b;
 for(let a=0;a<2;a++){
  const t=a?(plan?shown:bot):me,x=a?1132:24,prior=a&&plan&&round>1;
  img('Cover'+(a?(prior?'Prior':'Away'):plan?'Home':'Battle'),x,59,286,!a&&plan?198:prior?124:100);
  left(G.roman[t.era]+' - '+G.eras[t.era],x+18,88,a?17:20,cream,a?136:164,3);
  if(a)txt(profiles[boss].name,x+211,89,14,gold,116);
  else{coin(226,88,24);let cash=me.gold,inc=fx.find(e=>e.type==='income');if(inc)cash-=Math.round(inc.value*(1-smooth((now-inc.start)/.7)));txt(cash,270,88,20,cream,57,3)}
  if(prior)txt('Прошлый состав',x+142,155,14,cream,230,0);
  img('CoverHeart',x+18,113,21,19);
  let hp=t.hp;if(ending?.w===1-a)hp+=Math.round(b.result.applied*(1-smooth((timeAfter-ending.impact)/.35)));
  alpha(.23,()=>strip(3,x+46,116,155,13));let width=155*hp/30;
  if(width)strip(2,x+46+(a?155-width:0),116,width,13);
  txt(hp,x+224,122,20,cream,32,3);txt('/ 30',x+253,123,15,cream,33)
 }
 if(!plan)return;
 line(41,143,291,143,'#ffcb6877');
 if(me.era<3){
  c.save();if(me.gold<G.rise[me.era])c.filter='brightness(.79)';
  button('era','В '+G.roman[me.era+1]+' эпоху',41,153,252,37,()=>transact('era'),3,18,1,-.55);c.restore();
  if(over(41,153,252,37))peek={hint:'Стоимость  '+G.rise[me.era]+(me.gold<G.rise[me.era]?'  ·  Не хватает '+(G.rise[me.era]-me.gold):'')}
 }else txt('Последняя эпоха',167,171,17,gold);
 if(me.gift===0)storm(60,238,.53);else{c.save();c.filter='brightness(3.2)';if(me.gift===1)cut(40,212,25,25,1220,84,42,42);else icon(2,52,224,24);c.restore()}
 txt(G.gifts[me.gift],116,225,16,cream,93);if(aim)line(61,242,159,242,gold,2);
 if(hot('gift',37,199,127,49,()=>{if(me.gift!==2)aim=!aim},{gift:me.gift!==2}))peek={gift:true};
 button('fight','В бой       ',171,205,127,50,fight,1,24,2,-3,!me.line.some(Boolean));icon(3,276,230,24)
}
function leaflet(data){
 if(data.hint){strip(0,41,270,249,37);coin(65,288,23);txt(data.hint,181,288,15,cream,200);return}
 if(!data.buy)return info(data);
 const t=clamp((now-opened)/.19),z=1-.96*(1-t)**2+.052*sin(pi*t);
 at(data.x,data.y,()=>{c.translate(-data.x,-data.y);info(data);strip(2,data.x-46,data.y-9,92,18,-4)},(data.j%2?1:-1)*(.92+1.6*(1-t)),1,z)
}
function info({u,x,y,j,buy,hint,gift}){
 if(hint||gift){plate(38,262,292,gift?90:46);wrap(hint||G.powerInfo()[me.gift],51,284,265,14,pine,4);return}
 const copies=G.copies(me,u).length,full=!me.line.includes(null)&&copies<2,bad=me.gold<G.cost[u.f],message=bad?'Не хватает '+(G.cost[u.f]-me.gold)+' золотых':full?'В отряде нет места':copies>=2?'Три копии объединятся в золотого бойца':'';
 const w=368,m=G.mutation(u),h=184+(buy?(message?83:59):0)+(m?34:0),l=clamp(x-w/2,12,1428-w);
 if(buy){hot('paper',l,y,w,h,()=>{});receipt={x}}
 plate(l,y,w,h);portrait(u,l+12,y+5,69,47);left(title(u),l+95,y+18,19,ink,w-126,2);
 left((['Боец','Стрелок','Танк','Тяжёлый боец','Боец','Танк','Метатель','Боец','Боец','Боец'][u.f])+' · '+(u.golden?'Золотой':'Обычный'),l+95,y+39,13,tan,w-104);
 band(u,l+12,y+55,w-24);
 let py=y+123;perks(u,true).forEach(([name,desc])=>{font(14,1);let a=c.measureText(name).width+8;left(name,l+14,py,14,pine,a,1);wrap(desc,l+14+a,py,w-30-a,13,ink,2);py+=32});
 if(m)left(m.name+': '+m.desc,l+14,py,14,plum,w-29,1);
 if(buy){
  hot('dismiss',l+w-39,y,39,42,()=>offer=-1);txt('×',l+w-21,y+19,22);
  let merge=G.copies(me,u).length>=2,can=me.gold>=G.cost[u.f]&&(merge||me.line.includes(null));
  rule(l+14,y+h-(message?82:59),w-28);
  if(message)txt(message,x,y+h-69,14,bad||full?red:pine,w-30);
  if(!me.era)txt('В отряде  '+copies+'/3',l+94,y+h-30,16,pine);
  if(me.era)button('use','Скрестить',l+13,y+h-49,155,39,()=>{offer=-1;donor=j;aim=false;selected=-1},2,16,1,0,!me.line.some(Boolean));
  button('hire',merge?'Собрать':'Нанять',l+w-176,y+h-50,161,40,()=>transact('buy',-1,j),1,22,2,-2,!can)
 }
}
let donor=-1;
function chooseUnit(i){
 if(donor>=0){openEditor(i,donor);donor=-1;return}
 offer=-1;selected=selected===i?-1:i;snd('press')
}
function selection(){
 if(donor>=0){strip(0,540,435,360,40);txt('Выберите бойца для скрещивания',720,455,16,cream);return}
 let u=me.line[selected];if(!u)return;
 const pos=positions(0),cx=Math.max(212,pos.x[selected]),x=cx-196,spirit=me.gift===1&&me.target===selected;
 const y=Math.min(547,747-(idleHeight(u)+(spirit?spiritLayout(u).height+10:0))*pos.z-139),row=y+51;
 hot('unitMenu',x,y,392,104,()=>{});
 scrap(cx,y+52,392,101,null,61);
 at(x+129,y+21,()=>{
  strip(0,-136,-20,275,40);left(title(u),-116,0,22,u.golden?gold:cream,236,2)
 },-1.4);
 img('CoverHeart',x+277,y+14,21,19);txt(G.stats(u).hp,x+324,y+24,18,pine,48,3);
 txt('×',x+370,y+23,24,hot('closeUnit',x+350,y+3,39,41,()=>selected=-1)?red:ink);
 button('inspect','Свойства',x+11,row,102,40,()=>modal='inspect',4,16);
 button('hybrid',me.era?'Скрестить':'Скрестить · II',x+118,row,121,40,()=>openEditor(selected),2,16,1,0,!me.era);
 const sale=hot('sell',x+244,row,137,40,()=>transact('sell',selected));
 at(x+312,row+20+(sale?(press?1:-2):0),()=>{
  strip(sale?1:4,-68,-20,137,40);txt('Продать',-28,0,15,sale?cream:red,68);coin(16,0,18);txt('+'+G.refund(u),45,0,15,sale?cream:ink,39)
 },.9)
}
function openEditor(i,j=-1){
 if(!me.era||!me.line[i])return;
 editor={i,j,free:j<0&&me.free>0,part:'f'};modal='edit';selected=offer=donor=-1;snd('snip')
}
function detail(u,x,y,w,old=null){
 const s=G.stats(u),a=old?G.stats(old):s,delta=(x,y)=>x===y?y:x+' → '+y;
 strip(7,x,y,w,107);sprite(u,x+80,y+99,Math.min(1,80/s.height,128/G.size(u)),false,'Idle',0,Math.floor(now*6)%8);
 left(title(u),x+165,y+22,22,ink,w-177,2);
 left('♥  '+delta(a.hp,s.hp)+'      Урон  '+delta(a.damage,s.damage),x+165,y+47,17,pine,w-180,1);
 left('Интервал  '+period(u)+'    ·    '+(s.range>10?'Дальний':'Ближний')+' бой',x+165,y+70,15,ink);
 left('По базе  '+delta(G.basePower(old||u),G.basePower(u)),x+165,y+90,15,ink);
 perks(u).forEach(([name,desc],i)=>{
  let X=x+i*(w/2+7);
  left(i?'Задняя половина':'Передняя половина',X,y+125,15,red,w/2-16,2);
  left(name,X,y+149,21,ink,w/2-16,2);
  wrap(desc,X,y+173,w/2-14,14,ink,4)
 });
 const m=G.mutation(u);if(m){strip(4,x,y+241,w,41);wrap(m.name+': '+m.desc,x+9,y+253,w-18,14,red,2,1)}
}
function edit(){
 dim();const inspect=modal==='inspect',y=inspect?198:70,h=inspect?414:636;
 plate(380,y,680,h);strip(0,367,y+17,274,47,-2);left(inspect?'Свойства бойца':'Скрещивание',397,y+42,24,cream,233,2);
 button('back','←  Назад',399,y+h-61,119,42,cancel,4);
 if(inspect){detail(me.line[selected],403,y+80,634);return}
 hot('close',997,81,56,56,cancel);txt('×',1020,110,24);
 let e=editor,u=me.line[e.i];left(title(u),403,160,17,ink,465,1);coin(991,160,18);txt(me.gold,1022,160,16);
 const freeLabel=(u.golden&&me.free===1?'Скидка 50%':'Бесплатно')+'  ·  '+me.free+' из '+me.era;
 for(let i=0;i<2;i++)button('method'+i,i?freeLabel:'Карта из котла',403+i*320,186,314,37,()=>{e.free=!!i;e.j=-1;snd('press')},+e.free===i?0:4,15,1,i?-1:0,i===1&&!me.free);
 let list=e.free?G.available(me):me.stock,ids=list.flatMap((k,j)=>k==null?[]:[j]);
 if(!ids.includes(e.j))e.j=ids.find(j=>list[j]!==u[e.part])??ids[0];
 let k=list[e.j];if(k===u[e.part]&&k!==u[e.part==='f'?'r':'f'])e.part=e.part==='f'?'r':'f';
 ids.forEach((j,i)=>{
  const w=640/ids.length,x=403+i*w,k=list[j];strip(j===e.j?2:4,x,233,w-6,64);
  portrait(G.troop(k),x+w/2-34,231,62,43);txt(G.names[k],x+w/2-3,284,13,ink,w-10);
  hot('donor'+j,x,233,w-6,64,()=>{e.j=j;snd('press')})
 });
 if(k==null){txt('В котле не осталось карт',720,359,21);return}
 for(let i=0;i<2;i++){let p=i?'r':'f';button('half'+i,i?'Задняя половина':'Передняя половина',403+320*i,304,314,36,()=>{e.part=p;snd('snip')},e.part===p?0:4,15,1,0,u[p]===k)}
 let v={...u,[e.part]:k};if(G.copies(me,v,e.i).length>=2)v.golden=true;
 detail(v,403,351,634,u);
 const {price,spend}=e.free?G.tokenPrice(me,u,e.part,k):{price:G.graft(u,e.part,k),spend:0};
 const same=v.f===u.f&&v.r===u.r,ok=price<=me.gold&&spend<=me.free;
 if(same)txt('Эта часть уже установлена',627,671,15,tan,247);
 else if(spend)txt(spend===2?'−2 попытки':'−1 попытка',691,671,16,tan,140);
 const label=!ok?'Не хватает   '+(price-me.gold):price?'Скрестить   '+price:'Применить бесплатно';
 button('apply',label,776,651,261,40,()=>transact((e.free?'free':'')+e.part,e.i,e.free?-1:e.j,k),1,19,2,-2,!ok||same)
}

