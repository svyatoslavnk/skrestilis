'use strict';
let reportSide=0,released=-2;
function scrap(x,y,w,h,tone,id=0){
 at(x,y,()=>{
 c.beginPath();
 for(let side=0;side<4;side++){
  const n=Math.ceil((side%2?h:w)/5);
  for(let i=0;i<n;i++){
   let d=(i/n-.5),r=sin(i*54+side+id)*1.6+cos(i*4.3+id)*1.3;
   c.lineTo([d*w,w/2+r,-d*w,-w/2+r][side],[-h/2+r,d*h,h/2+r,-d*h][side])
  }
 }
 c.closePath();c.shadowColor='#21060260';c.shadowOffsetY=3*scale;c.fillStyle=tone||cream;c.fill();c.shadowColor='transparent';
 c.clip();alpha(tone?.12:1,()=>img('Ivory',-w/2-4,-h/2-4,w+8,h+8))
 })
}
// Two fixed graphite strokes, seeded by row height to avoid flicker.
function pencilRule(x,y,w){
 let seed=Math.round(y*97),rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let pass=0;pass<2;pass++){
  let a=x,last=y;
  while(a<x+w){
   const b=Math.min(x+w,a+13+rand()*41),level=y+(rand()-.5)*1.5;
   line(a,last,b,level,'rgba(70,47,27,'+(.15+rand()*.21)+')',Math.max(1/scale,1.12));
   a=b;last=level
  }
 }
}
function result(){
 let tone=winner===0?'#00432c':winner===1?'#942514':'#583052',stage=final&&statsPage<0;
 const name=['Победа','Поражение'][winner]||'Ничья',s=stage?name:final?'Статистика':winner===0?'Раунд ваш':winner===1?'Раунд соперника':'Ничья';
 if(final){
  // Anchor the grass edge at y=641 on every aspect ratio, independently of the sky.
  const field=asset('Field'+(winner===1?3:winner===0?0:1));
  if(field.naturalWidth){
   const sw=field.naturalWidth,sh=field.naturalHeight,cut=sh*641/810;
   c.drawImage(field,0,0,sw,cut,-pad,-extra,1440+pad*2,641+extra);
   c.drawImage(field,0,cut,sw,sh-cut,-pad,641,1440+pad*2,169+extra);
  }
  if(winner===1)box(-pad,-extra,1440+2*pad,810+extra*2,'#02081744')
 }else{inLayer(fieldY,landscape);dim(.36)}
 const age=now-resultAt,step=stage?Math.min(126,1200/s.length):Math.min(75,1170/s.length);
 if(!stage)scrap(720,422,1230,570,null,45);
 [...s].forEach((ch,i)=>{
  if(ch===' ')return;
  const on=i%3!==1;
  at(720+step*(i-(s.length-1)/2),(stage?197:76)+sin(i*3.1+2)*7-125*(1-smooth((age-i*.014)/.32)),()=>{
   scrap(0,0,step+7,stage?139:80,on?tone:null,i);
   txt(ch,0,2,stage?104:54,on?cream:tone,step-7,2)
  },sin(i*13.9-1)*6-3)
 });
 function action(id,s,x,y,w,h,fn,primary){
  let active=hot(id,x-w/2,y-h/2,w,h,fn);at(x,y-(active?4:0),()=>{scrap(0,0,w,h,primary?tone:null);txt(s,0,0,Math.round(h*.46),primary?cream:tone,w-20,2)},primary?-1:1)
 }
 if(stage){
  if(winner!==1)for(let i=0;i<42;i++)at((i*379)%1440,(age*85+i*244)%920-80,()=>box(-4,-7,8,14,[cream,red,gold][i%3]),age*56+i*17);
  const row=me.line.filter(Boolean).reverse().map(u=>{
   const frames=bounds['Idle'+key(u)],size=u.golden?1.055:1;
   const l=Math.min(...frames.map(r=>r[0])),r=Math.max(...frames.map(r=>r[2]));
   return {u,width:(r-l)*size,cx:(l+r)*size/2,height:-Math.min(...frames.map(r=>r[1]))*size}
  });
  const total=row.reduce((n,a)=>n+a.width,0),z=Math.min(2.5,246/Math.max(1,...row.map(a=>a.height)),(1260-26*row.length)/Math.max(1,total));
  const gap=Math.min(78,(1260-z*total)/Math.max(1,row.length-1));let x=720-(z*total+gap*(row.length-1))/2;
  for(const {u,width,cx} of row){
   sprite(u,x+(width/2-cx*(winner===1?-1:1))*z,653,z,winner===1);x+=width*z+gap
  }
  action('stats','Статистика',492,730,363,85,()=>statsPage=0,false);
  action('again','Новый матч',925,730,425,88,next,true);return
 }
 if(final)left(name,154,176,34,tone,262,2);
 txt('Раунд '+round+' из 12',720,176,28,ink,490,3);
 for(let i=0;i<2;i++){
  const x=440+i*560,on=reportSide===i;
  scrap(x,247,540,58,on?(i?red:pine):'#cfae7e',i);
  txt(i?profiles[boss].name:'Ваш отряд',x,247,25,on?cream:ink,480,3);
  hot('team'+i,x-270,218,540,58,()=>{reportSide=i;snd('press')})
 }
 left('Боец',289,316,22,red,300,1);
 const fields=['attacks','unitDamage','baseDamage'],xs=[756,983,1212],rows=b.contributions[reportSide].filter(Boolean);
 xs.forEach((x,i)=>txt(['Атаки','По войскам','По базе'][i],x,316,22,red));
 pencilRule(159,337,1122);
 const h=Math.min(88,277/rows.length);
 rows.forEach((u,j)=>{
  let y=337+h*(j+.5);sprite(u,217,y+h*.37,Math.min(.83,h*.7/Clearance[+key(u)],103/span(u)),!!reportSide);
  left((u.golden?'★  ':'')+title(u),289,y,20,pine,368,1);
  xs.forEach((x,i)=>{txt(u[fields[i]],x,y-4,21,pine);let v=u[fields[i]]/Math.max(1,...rows.map(v=>v[fields[i]]));box(x-54,y+11,108,3,'#84654066');box(x-54,y+11,108*v,3,reportSide?red:pine)});
  pencilRule(159,y+h/2,1122)
 });
 left('Всего',289,651,28,tone,300,3);
 xs.forEach((x,i)=>txt(rows.reduce((n,u)=>n+u[fields[i]],0),x,651,26,tone,190,3));
 if(!final)action('next','Следующий раунд',720,751,440,69,next,true);
 else{action('back','К финалу',544,753,258,64,()=>statsPage=-1,false);action('again','Новый матч',860,753,294,66,next,true)}
}
function draw(dt){
 zones=[];peek=null;
 c.setTransform(scale,0,0,scale,pad*scale,extra*scale);c.imageSmoothingQuality='medium';
 box(-pad,-extra,1440+pad*2,810+extra*2,'#d7ab72');
 if(phase==='closed'){canvas.style.cursor='auto';txt('Скрестились!',720,340,65,ink,800,2);button('restart','Вернуться в игру',564,433,312,62,()=>fresh(),1,26,2);return}
 if(phase==='result'){result();return}
 inLayer(fieldY,landscape);
 inLayer(fieldY+unitDrop,()=>{
  if(!b)formation(dt);
  else battlefield()
 });
 window.scenery?.shade();
 const fieldPeek=peek;
 topHUD(()=>{
  if(!b)cauldron(dt);else if(phase==='fight')controls();
  covers();
  // Tile the base cover at its native grain scale, keeping the stitched hem.
  const span=1440+2*pad,n=Math.round(span/260);
  box(-pad,0,span,47,'#0c412f');
  for(let i=0;i<n;i++){
   const x=Math.round(i*span/n),w=Math.round((i+1)*span/n)-x;
   at(x-pad+(i%2?w:0),0,()=>img('CoverHome',0,0,w,47,[24,296,520,94]),0,i%2?-1:1,1);
  }
  img('ShopBook',33,11,25,25);left('Правила',63,24,17,cream,125,1);hot('rules',22,0,151,46,openBook);
  txt('Раунд   '+round+'    /   12',726,24,22,cream,252,2);
  for(let y of [16,23,30])box(1386,y,21,2.4,cream);hot('menu',1356,0,84,48,()=>modal='settings');
 });
 if(!b&&phase==='plan'){
  if(aim&&me.gift===1){plate(404,368,632,51);txt('Выбери союзника для духов   ·   Esc для отмены',720,394,22,pine,601)}
  else if(donor>=0)selection();else inLayer(fieldY+unitDrop,selection)
 }
 if(peek&&!modal&&!press?.drag){
  inLayer(peek===fieldPeek?fieldY+unitDrop:-extra,()=>leaflet(peek))
 }
 if(press?.drag){
  if(press.side===0){
   const u=me.line[press.unit],z=positions(0).z;
   if(me.gift===1&&press.unit===me.target){
    mark={x:mx,y:my-fieldY-unitDrop+32-idleHeight(u)*z+spiritFormationOffset};
    spirits(u,mark.x,mark.y+fieldY+unitDrop,z)
   }
   sprite(u,mx,my+32,z)
  }
  if(press.card!=null)portrait(G.troop(me.stock[press.card]),mx-70,my-48,140,96)
 }
 if(phase==='setup'){setupMenu()}
 if(modal==='book')almanac();else if(modal==='settings')settings();else if(modal)edit()
}
function resize(){
 let z=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(innerWidth*z);canvas.height=Math.round(innerHeight*z);
 scale=Math.min(canvas.width/1440,canvas.height/810);pad=(canvas.width/scale-1440)/2;extra=(canvas.height/scale-810)/2;
 fieldY=extra*(2*floorY/810-1)
}
function pointer(e){
 mx=e.clientX*canvas.width/innerWidth/scale-pad;my=e.clientY*canvas.height/innerHeight/scale-extra
}
function assign(i){me.target=i;aim=false;snd('spirit')}
canvas.onpointerdown=e=>{
 const freed=pets.cancel();pointer(e);if(freed||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);clickAt=now;Foley.mix(...mix);
 press={...hit(),sx:mx,sy:my};press.slide?.();press.scenery?.down()
};
canvas.onpointermove=e=>{
 pointer(e);pets.pointer();if(!press)return;
 press.slide?.();press.scenery?.move?.();
 if(!press.drag&&Math.hypot(mx-press.sx,my-press.sy)>6&&(press.gift||press.unit!=null||press.card!=null)){
  press.drag=true;if(!press.gift)snd('lift')
 }
};
canvas.onpointercancel=()=>{pets.cancel();press=null};
canvas.onpointerleave=()=>{pets.cancel();if(!press)mx=my=-500};
canvas.oncontextmenu=e=>{e.preventDefault();cancel()};
canvas.onpointerup=e=>{
 if(!press||e.button!==0)return;pointer(e);const a=press;press=null;released=now;const z=hit();
 if(a.scenery){a.scenery.up?.();return}
 if(a.drag){
  if(a.gift||aim){if(z?.side===1-me.gift)assign(z.unit);else if(z?.id==='roll'){aim=false;z.fn()}else aim=true;return}
  if(a.side===0&&z?.side===0){
   const i=a.unit,j=z.unit,t=me.line[me.target];[me.line[i],me.line[j]]=[me.line[j],me.line[i]];
   if(me.gift===1)me.target=me.line.indexOf(t);selected=-1;snd('place')
  }
  if(a.card!=null&&my-fieldY-unitDrop>445){
   if(z?.side===0){
    if(me.era)openEditor(z.unit,a.card);else snd('denied')
   }else if(mx<711&&mx>206&&my-fieldY-unitDrop>585){receipt={x:a.sx};selected=-1;offer=a.card;opened=now;snd('place')}
  }
  return
 }
 if(a.id!==z?.id)return;if(z?.id==='roll')aim=false;
 if(a.card==null&&a.id!=='paper'&&a.id!=='use')offer=-1;
 if(a.fn)a.fn();else if(!modal){selected=donor=-1;aim=false}
};
document.addEventListener('keydown',e=>{
 if(e.repeat)return;Foley.mix(...mix);
 if(pets.cancel()&&e.key==='Escape')return;
 if(e.key==='Escape'){
  if(offer>=0||donor>=0){offer=donor=-1;return}
  if(phase!=='result'||statsPage>=0)cancel();return
 }
 if(modal==='book'){if(e.key==='ArrowRight')flip(1);if(e.key==='ArrowLeft')flip(-1);return}
 if(modal)return;
 if(e.code==='Space'){e.preventDefault();if(phase==='plan'&&!aim&&offer<0&&!press)fight();else if(phase==='fight')paused=!paused}
});
window.addEventListener('resize',()=>{pets.cancel();resize()});
window.addEventListener('blur',()=>{pets.cancel();mx=my=-500;press=null;if(phase==='fight')paused=true});
let last=0,gc=0,lastHover=0;
function loop(ms){
 now=ms/1000;let dt=Math.min(.1,now-last);last=now;
 panValue=lerp(panValue,mx<0||mx>1440||modal||phase==='setup'?0:mx/720-1,1-Math.exp(-dt*5));
 tick(dt);draw(dt);pets.update();
 const under=hit(),id=under?.id;
 if(id!==hover&&id&&!under.scenery&&now-lastHover>.16&&!press){snd('hover');lastHover=now}hover=id;
 if(mx>-80&&phase!=='closed'){canvas.style.cursor='none';
  const t=now-clickAt,r=now-released,n=t<.033?2:t<.063?3:t<.09?4:press?5:r<.032?6:r<.074?7:r<.115?8:id?1:0;
  // Every 140x140 paw frame has its fingertip at (70,70), including press frames.
  const pawSize=70;
  img('PawTap'+n,mx-pawSize/2,my-pawSize/2,pawSize,pawSize)
 }
 if(now-gc>6){gc=now;for(let [k,v] of images)if(now-v.used>(v.hd?8:24)&&v.naturalWidth>=512)images.delete(k)}
 requestAnimationFrame(loop)
}
resize();fresh(true);
preload(['Almanac0','PawTap0','Almanac1','Almanac2','MatchBook','Cutouts','Ivory','CutPortraits',...Array.from({length:8},(_,i)=>'PawTap'+(i+1))]);
warmDay(0);
const firstPage=asset('Almanac0');
function launch(){
 document.getElementById('boot')?.remove();
 requestAnimationFrame(loop)
}
firstPage.decode().then(launch,launch)

