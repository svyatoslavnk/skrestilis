'use strict';
function almanac(){
 dim(.58);const page='Almanac'+chapter,intro=phase==='intro';
 img(page,86,40,1268,738);
 if(intro)img(page,1279,73,39,36,[1704,49.5,58.5,54]);
 else hot('close',1272,65,58,57,cancel);
 [526,661,840].forEach((x,i)=>hot('tab'+i,x,57,[135,179,246][i],65,()=>flip(i-chapter)));
 const known=G.mutations.filter(m=>found.has(key(m))).length;
 txt(known+'/12',1049,chapter===2?91:82,15,cream,40);
 if(chapter===2){
  for(let n=0;n<100;n++){
   const f=Math.floor(n/10),r=n%10,x=260+r*43.05,y=258+f*35.4,u={f,r},secret=G.mutation(u),seen=found.has(key(u));
   const h=hot('pair'+n,x,y,40,32,()=>{pair=n;shiny=false;snd('turn')});
   box(x-1,y-1,42,34,h?red:n===pair?ink:'#76532a50');
   box(x,y,40,32,secret?(seen?plum:'#f4d0e0'):f===r?'#dfccb2':seen?'#bdddc3':'#fff4d4');
   txt(secret?(seen?'◆':'?'):seen?'✓':'•',x+20,y+16,secret?20:f===r?18:11,secret?(seen?cream:plum):pine)
  }
  const u={f:Math.floor(pair/10),r:pair%10,golden:shiny},m=G.mutation(u),era=Math.max(G.epoch(u.f),G.epoch(u.r),u.f===u.r?0:1);
  txt((me.era>=era?'Эпоха  ':'Доступно с эпохи  ')+G.roman[era]+'   '+G.eras[era],1021,232,18,me.era>=era?pine:red,480,0);
  sprite({...u,golden:false},1021,350,Math.min(1.55,98/Clearance[pair]),false,'Idle',0,Math.floor(now*6)%8);
  txt(title(u),1021,371,25,pine,524);
  for(let i=0;i<2;i++){
   let x=821+i*207,on=+shiny===i;img(on?'Gold':'Forest',x,392,193,35);txt(i?'Золотой':'Обычный',x+96,409,20,on?ink:cream);
   hot('gold'+i,x,392,193,35,()=>{shiny=!!i;snd('turn')})
  }
  band(u,759,439,525);
  perks(u,true).forEach(([name,desc],i)=>{txt(name,829,509+i*27,17,red,147,0);txt(desc,1098,509+i*27,17,pine,373,0)});
  box(754,555,535,76,'#ffefe9bb');box(754,555,4,76,plum);
  if(m&&found.has(key(u))){txt(m.name,1021,573,21,plum);wrap(m.desc,771,599,502,15,pine,2)}
  else txt(m?'Скрестите эту пару, чтобы открыть мутацию':u.f===u.r?'Исходный вид':'У этой пары нет секретной мутации',1021,593,18,plum,500);
  txt('Мутации   '+known+' / 12',877,673,21,plum);txt('Проверено   '+found.size+' / 90',1163,673,21,pine)
 }
 for(let d of [-1,1]){
  if(d<0&&!chapter||d>0&&chapter===2&&!intro)continue;
  const end=d>0&&chapter===2,w=end?194:94,x=d<0?26:end?1220:1320;
  strip(0,x,691,w,54);button('page'+d,end?'Продолжить          ':'',x,686,w,54,()=>flip(d),1,21,2);
  at(end?1381:x+47,713,()=>icon(3,0,0,end?22:30),d<0?180:0)
 }
}
function setupMenu(){
 dim(.5);img('MatchBook',158,65,1125,681);
 button('preferences','Настройки',1307,13,111,36,()=>modal='settings',1,14);
 hot('random',552,98,141,42,()=>{boss=(boss+1+Math.floor(Math.random()*3))%4;snd('turn')});
 for(let i=0;i<4;i++){
  const y=209+83*i,h=hot('opponent'+i,206,y,476,83,()=>{boss=i;snd('turn')});
  if(boss===i){box(206,y,476,82,'#e688193a');box(206,y,4,82,red);line(640,y+42,648,y+49,red,5);line(648,y+49,665,y+30,red,5)}
  else if(h)box(206,y,476,82,'#c6862f22')
 }
 img('MatchPlate'+boss,737,140,522,222);const g=enemyGifts[boss];
 left(profiles[boss].name,760,376,25,pine,311,3);icon(g,1240-[63,126,150][g],376,18);
 txt(G.gifts[g],1235,376,15,tan,143,1,'right');
 wrap(profiles[boss].desc,760,415,469,16,pine);
 Rivals.levels.forEach(([s],i)=>button('diff'+i,s,206+161*i,595,155,39,()=>{level=i;snd('press')},level===i?0:4,15));
 wrap(['Покупает не больше одного бойца за раунд.','Выбирает покупки и цель дара в зависимости от своей тактики.','Сравнивает три плана боя против вашего прошлого строя.'][level],206,652,476,14,pine,2);
 G.gifts.forEach((s,i)=>{const x=[760,875,1053][i];button('power'+i,'     '+s,x,512,[108,171,180][i],42,()=>{gift=i;snd('press')},gift===i?2:4,15);icon(i,x+19,533,19)});
 wrap(G.powerInfo()[gift],760,574,470,15,pine,3);
 button('begin','Начать матч      ',877,652,250,54,begin,1,24,2,-1);icon(3,1094,679,26)
}
function settings(){
 dim(.34);topHUD(settingsPanel)
}
function settingsPanel(){
 plate(1005,57,414,414);
 left('Настройки',1031,91,24,pine,175,3);button('mute',Foley.enabled?'Выключить звук':'Включить звук',1212,73,183,37,()=>Foley.toggle(),1,15);
 mix.forEach((v,i)=>{
  let y=148+i*54;
  left(i?'Эффекты':'Музыка',1028,y,18,pine,96,1);box(1132,y-4,188,8,'#51311d44');box(1132,y-4,188*v,8,pine);
  box(1124+188*v,y-13,16,26,pine);box(1126+188*v,y-11,12,22,cream);txt(Math.round(v*100)+'%',1360,y,16,red);
  const set=()=>{mix[i]=clamp((mx-1132)/188);Foley.mix(...mix);save('levels',mix)};
  hot('volume'+i,1123,y-17,207,34,set,{slide:set})
 });
 left('Режим экрана',1029,251,17,pine,320,1);
 ['В окне','Полный экран'].forEach((label,i)=>button('screen'+i,label,1029+i*185,273,180,37,async()=>{
  try{if(i&&!document.fullscreenElement)await document.documentElement.requestFullscreen();if(!i&&document.fullscreenElement)await document.exitFullscreen()}catch{snd('denied')}
 },!!document.fullscreenElement===!!i?0:4));
 button('new','Новая игра',1028,337,366,44,()=>fresh(),2,17);
 button('quit','Выйти из игры',1028,393,366,46,()=>{if(document.fullscreenElement)document.exitFullscreen();Foley.silence();Foley.music(-1);phase='closed';modal=''},1,19,2);
 hot('backdrop',-pad,0,1002+pad,810+2*extra,cancel);hot('gear',1305,0,135,55,cancel)
}
function band(u,x,y,w){
 strip(0,x,y,w,52,-.4);let s=G.stats(u);
 [u.hp??s.hp,s.damage,period(u),G.basePower(u)].forEach((v,i)=>{
  let X=x+w*(i+.5)/4;txt(v,X,y+17,18,cream,w/4-6,3);txt(['Здоровье','Урон','Интервал','По базе'][i],X,y+37,13,cream,w/4-6,0)
 })
}

