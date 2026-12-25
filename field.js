'use strict';
let baseDrop=0,unitDrop=6;
const floorY=747,span=u=>u?(.86*G.size(u)+20)*(u.golden?1.06:1)+8:0;
const walkMs=[100,120,155,120,110,110,110,125,107,98],idleMs=[210,220,210,210,220,220,220,215,216,204];
const clouds=[[[0,401,320,166],[0,943,371,211],[1,1091,275,113],[0,669,416,95]],[[0,160,294,222],[1,464,294,178],[0,577,352,117],[0,1032,275,183],[1,1196,326,144]],[[0,364,326,214],[0,972,333,186],[1,1127,275,138],[0,712,371,110]],[[0,360,307,163],[0,968,294,188],[1,1058,339,98],[0,616,333,143]]];
const trees=[[327,143,2],[411,77,3],[1050,89,3],[1133,163,2],[256,127,0],[418,102,1],[1011,104,0],[1180,124,1],[276,125,3],[952,73,1],[520,90,0],[1240,126,2]];
function warmDay(e){preload(['Sky','Ground','Orb','Lamps','House','Cloud0','Cloud1',...Array.from({length:4},(_,i)=>['Ridge'+i,'Grove'+i]).flat()].map(s=>'Day'+e+s))}
function cacheUnit(u){
 const list=['Idle','Unit'];if([1,3].includes(u.f))list.push('Bite');if(u.f===7)list.push('Cast');
 if(u.r===4)list.push('Venom');if(u.r===7)list.push('Jump');if(u.r===8)list.push('Spray');if(u.f!==u.r)list.push('Split');
 preload(list.map(s=>s+key(u)))
}
function positions(side){
 const teams=[me,shown],z=Math.min(1.05,...teams.map(t=>484/(16+t.line.reduce((n,u)=>n+(span(u)||31),0))));
 const arr=teams[side].line,width=arr.map(u=>span(u)*z),gap=(484-width.reduce((a,b)=>a+b,0))/(1+arr.filter(v=>!v).length);
 let left=209+Math.min(16,gap/2),x=[];
 for(let i=5;i>=0;i--){let w=width[i]||gap;x[i]=side?1440-left-w/2:left+w/2;left+=w}
 return {x,z,width}
}
let panValue=0;
// The grass is torn along rows 10–24 of the ground image.
function soilRect(){
 const y=floorY-14,h=810+extra-fieldY-y;
 return {y,h,scale:h/Math.min(192,h)}
}
function foundationY(){
 const soil=soilRect();
 return soil.y+26*soil.scale+baseDrop
}
function scene(e,play=null,closeUp=false){
 const pan=panValue,k='Day'+e,ground=floorY-1,skyTop=-extra-fieldY;
 img(k+'Sky',-pad,skyTop,1440+pad*2,810+extra*2);
 if(e===3)for(const [cx,cy,s,t] of PaperStars)alpha(.73+.26*sin(now*1.6+t),()=>{
  const x=cx*(1440+2*pad)/1440-pad-pan*2,y=cy*(ground-12-skyTop)+skyTop;
  if(s>4)img('Day0Star',x-s*2.7,y-s*2.7,s*5.4,s*5.4);else box(x-s/2,y-s/2,s,s,cream)
 });
 play?.paper();
 const d=[89.78,58.96,99.16,60.3][e]*3.35;
 const ox=(closeUp&&e===2?1215:[548,895,874,538][e])-pan*3;
 const oy=closeUp&&e===2?415:[425,163,431,118.4][e]+106;
 if(play)play.orb(k+'Orb',ox,oy,d);
 else img(k+'Orb',ox-d,oy-d,2*d,2*d);
 for(const i of (play?.cloudOrder?.(e)??clouds[e].keys())){
  const [id,x,y,w0]=clouds[e][i];
  const cloud=asset(k+'Cloud'+id);
  if(!cloud.naturalWidth)continue;
  const w=w0*1.34,h=w*cloud.naturalHeight/cloud.naturalWidth*(e%2?.84:.66);
  const cx=x+sin(.067*now+x)*(e===1?35:23)-pan*5,cy=y+73-h/2;
  alpha([.95,.95,.88,.7][e],()=>{
   if(play)play.cloud(i,cloud,cx,cy,w,h);
   else c.drawImage(cloud,cx-w/2,cy-h/2,w,h)
  })
 }
 if(e!==3)for(let i=0;i<(e===1?2:4);i++){
  let x=[813,620,527][e]+[0,27,51,75][i]+sin(now*.078)*90-pan*6,y=[250,294,230][e]+106+[0,-13,-5,9][i]+4*sin(now*.48+i),s=i%2?.98:1.34,h=5+4*sin(now*3+i*.83);
  if(play)[x,y,h]=play.bird(i,x,y,h);
  for(let sign of [1,-1]){const color=e===1?'#354e53be':'#703733bf';line(x,y,x+sign*s*5,y-s*h*.72,color,2.4*s);line(x+sign*s*5,y-s*h*.72,x+sign*s*10,y-s*h,color,1.7*s)}
 }
 function fog(deep,drift){
  if(e)return;
  for(let n=0;n<3;n++){
   const cx=172+548*n+(deep?0:139),cy=ground-1.34*((deep?103:71)+9*sin(cx));
   alpha(deep?.5:.34,()=>img('Day0Haze',cx+drift-426,cy-66,852,132))
  }
 }
 for(let j=0;j<4;j++){
  const rx=-pad-48-pan*(6+4*j),ry=ground-239*1.34,rw=1536+pad*2,rh=264*1.34;
  if(play)play.ridge(j,k+'Ridge'+j,rx,ry,rw,rh);
  else img(k+'Ridge'+j,rx,ry,rw,rh);
  if(j===0||j===2)fog(j===0,sin(.1*now+j)*54-pan*10)
 }
 play?.rain();
 // Foreground trees in daylight stand in front of the smaller shrubs.
 const order=e===1?[0,1,2,3,4,5,6,7,9,10,8,11]:[0,1,2,3,4,5,6,7];
 for(const i of order){
  const [x,w,id]=trees[i];
  const tree=asset(k+'Grove'+id);
  if(!tree.naturalWidth)continue;
  const W=w*1.34,H=W*tree.naturalHeight/tree.naturalWidth;
  const tx=x-pan*(id>=2?19:24),sway=sin(now*.83+x)*.92;
  if(play)play.plant(i,tree,tx,W,H,id,sway);
  else at(tx,ground+5,()=>c.drawImage(tree,-W/2,-H,W,H),sway)
 }
 fog(false,sin(.15*now)*75);
 if(e===3){
  img('Day0Wash',-330,553,2100,314);
  for(let n=0;n<16;n++)alpha(.85*sin(now*1.18+13.2*n),()=>img('Day0Firefly',(n%2?1083:356)+117*sin(n*2.3)+9*sin(now*.55+n*2)-pan*19-10,ground-1.34*(45+41*sin(n*4.2)+12*cos(now*.56+n))-10,20,20))
 }
 play?.garden();
 const {y:soilTop,h:soilHeight}=soilRect();
 img(k+'Ground',-pad,soilTop,1440+2*pad,soilHeight,[0,0,1440,Math.min(192,soilHeight)]);
 play?.ground();
}
function landscape(){
 const ex=exchange[0],t=ex?smooth((now-ex.start-.6)/2.1):1;
 if(t<1)scene(ex.from);
 const play=window.scenery?.frame(me.era,t);
 alpha(t,()=>scene(me.era,play))
 for(let side of [0,1]){
  const e=side?(b?bot:shown).era:me.era,ex=exchange[side],age=ex?now-ex.start:9;
  if(ending?.lethal&&ending.w!==side&&timeAfter>=ending.wait)continue;
  const kick=ending?.w===1-side?clamp((timeAfter-ending.impact)/.5):0;
  // Match the footprint in the normal sprite, swap animation and pointer mask.
  const art=contour('Day'+e+'House');
  const top=foundationY()-256*art.bottom/art.h;
  if(age>=3.64)play?.house(side,e,top);
  at(side?1440:0,top-391,()=>{
   if(age<3.64)changeHouse(age,ex);
   else at(128+8*sin(kick*pi*6)*(1-kick),647,()=>window.bases?window.bases.paint(side,e):house(e,-128,-256),sin(kick*6*pi)*(1-kick)*4)
  },0,side?-1:1,1)
 }
}
// The lab's left wall uses the same steel post, window jamb and plaster
// as its right wall. Compose once, at native resolution, to avoid seams
// at small scales and during the building animation.
let labFront,labSource;
function houseSprite(e,x,y,size){
 if(e!==3)return img('Day'+e+'House',x,y,size,size);
 const lab=asset('Day3House');if(!lab.naturalWidth)return;
 if(labSource!==lab){
  labSource=lab;
  labFront=document.createElement('canvas');
  labFront.width=lab.naturalWidth;labFront.height=lab.naturalHeight;
  const g=labFront.getContext('2d'),r=lab.naturalWidth/1440;
  g.drawImage(lab,0,0);
  g.scale(r,r);g.translate(1070,0);g.scale(-1,1);
  function wall(left,top,w,h){
   g.drawImage(lab,left*r,top*r,w*r,h*r,left,top,w,h)
  }
  wall(852,879,56,231);
  wall(755,1108,153,235)
 }
 c.drawImage(labFront,x,y,size,size)
}
function house(e,x,y){
 const clock=now+(c.getTransform().a<0?2:0);
 houseSprite(e,x,y,256);
 if(e===3)at(x,y,()=>labCapsules(clock),0,256/360);
 if(me.era>1)alpha(me.era===3?.92+.08*sin(now*3):.32,()=>img('Day'+e+'Lamps',x,y,256,270));
 if(e===3)at(x,y,()=>labCapsules(clock,true),0,256/360)
}
function changeHouse(t,ex){
 const ease=(a,b)=>smooth((t-a)/(b-a)),open=ease(.16,.66)*(1-ease(3.17,3.64)),put=t>1.82,e=put?ex.to:ex.from;
 const travel=put?1-ease(1.88,2.77):ease(1,1.76),release=put?ease(2.91,3.32):1-ease(.45,.91),b=put?Math.max(0,t-2.77):0,lean=(put?1:-1)*sin(travel*pi);
 let [rx,ry]=[[236,43],[145,34],[197,128],[259,124]][e];rx*=256/360;ry=ry*256/360+13;
 const x=rx+(158-rx)*travel*.84+lean*9,y=391+ry-travel*453-Math.max(0,sin(b*35))*8*Math.exp(-b*12);
 let edge=i=>247+sin(i*4.37)*4+cos(i*.38)*7+sin(i*1.74)*3;
 if(open>0)for(let d of [6,0]){
  c.beginPath();for(let i=0;i<=64;i++)c.lineTo(156+(i-32)*5*open,edge(i)+d);
  for(let i=64;i>=0;i--)c.lineTo(156+(i-32)*5*open,edge(i)-sin(i*pi/64)*66*open-d);
  c.fillStyle=d?cream:'#352319';c.fill()
 }
 c.save();c.beginPath();for(let i=0;i<=64;i++)c.lineTo(-4+i*5,edge(i));c.lineTo(316,680);c.lineTo(-4,680);c.clip();
 at(x,y,()=>house(e,-rx,-ry),(.09*lean+.021*sin(28*b)*Math.exp(-10*b))*180/pi);
 if(release<1&&travel<.95){const z=e>=2?.46:.39,h=e<2?612:638;
  at(x+(put?18:-22)*release,y-release*308,()=>img('EraHands',-331,e<2?-596:-611,627,h,[e%2*627,e<2?0:616,627,h]),put?11:-11,put?-z:z,z)
 }
 c.restore();burst(140,640,(t-(put?2.77:1.06))/.48,cream,22,93)
}
function idleHeight(u){return Math.max(...bounds['Idle'+key(u)].map(rect=>-rect[1]))*(u.golden?1.055:1)+4}
function sprite(u,x,y,z=1,flip=false,sheet='Idle',row=0,frame=Math.floor(now*1000/idleMs[u.f])%8,flash=false,interactive=false){
 let k=sheet+key(u),im=asset(k);if(!im.naturalWidth&&sheet!=='Idle')return sprite(u,x,y,z,flip);
 if(!im.naturalWidth)return;
 const density=im.hd?2:1,w=im.naturalWidth/4/density;
 const [ox,oy,tw,th,cw,ch]=im.hd?window.hdRects[k]:[0,0,w,.75*w,w,.75*w];
 z*=u.golden?1.055:1;
 at(x,y,()=>{
  c.shadowColor='#210d0644';c.shadowOffsetX=1.6*scale;c.shadowOffsetY=2*scale;
  if(flash)c.filter='brightness(1.65) saturate(.55)';
  c.imageSmoothingQuality='high';
  if(!interactive||!pets.paint(u,x,y,z,flip,im,density,ox,oy,tw,th,cw,ch))
   img(k,ox-cw/2,oy-ch/2-70,tw,th,[frame%4*tw*density,(row*2+(frame>>2))*th*density,tw*density,th*density]);c.shadowColor='transparent';c.filter='none';
  if(u.golden){
   const [l,top,r]=bounds[k][row*8+frame];
   for(let [px,py,phase,radius] of [[.12,.42,0,8],[.59,.05,.22,10],[.88,.61,.41,7],[.31,.86,.61,6],[.26,.17,.80,9]]){
    const t=(now*.5+.077*(u.slot||0)+(flip?.37:0)+phase)%1;if(t>=.51)continue;
    const s=1.71*radius*sin(pi*t/.51)**1.25;
    img('TripletGlint',l+(r-l-1)*px+2*sin(6*t)-s,(1-py)*top-19*t-s,2*s,2*s)
   }
  }
 },0,flip?-z:z,z)
}
function storm(x,y,z=1){
 const n=Math.floor(now*24)%72;img('StormMark',x-45*z,y-66*z,90*z,80*z,[n%9*180,Math.floor(n/9)*160,180,160])
}
// Visible bounds inside each 300x206 cell of Ancestors, excluding the halo.
const ghostRects=[[36,51,257,186],[37,26,248,186],[70,103,231,186],[19,43,276,186],[65,90,236,185],[17,53,282,186],[17,26,282,186],[54,92,245,186],[18,110,243,186],[35,97,252,183]];
const silhouetteCache=new Map();
function silhouette(u){
 const id=key(u)+(u.golden?'g':'');
 if(!silhouetteCache.has(id)){
  const frames=bounds['Idle'+key(u)],z=u.golden?1.055:1;
  const left=Math.min(...frames.map(r=>r[0]))*z,right=Math.max(...frames.map(r=>r[2]))*z;
  silhouetteCache.set(id,{width:right-left,mid:(left+right)/2,height:idleHeight(u)})
 }
 return silhouetteCache.get(id)
}
function spiritLayout(u){
 const shape=silhouette(u);
 if(shape.ghost)return shape.ghost;
 const pair=u.f!==u.r,size=clamp(27+shape.width*.125,36,48)*(pair?.75:1);
 const items=(pair?[u.r,u.f]:[u.f]).map(f=>{
  const [l,t,r,b]=ghostRects[f],scale=size/Math.sqrt((r-l)*(b-t));
  return {f,scale,cx:(l+r)*.5*scale,bottom:b*scale,w:(r-l)*scale,h:(b-t)*scale}
 });
 const width=items.reduce((sum,v)=>sum+v.w,0)+(pair?5:0),height=Math.max(...items.map(v=>v.h));
 return shape.ghost={items,width,height}
}
function photoCorners(u,x,y,z,t=1){
 const box=silhouette(u),w=box.width*z+16,h=box.height*z+15;
 for(let sx of [-1,1])for(let sy of [-1,1]){
  const offset=(1-t)*12;
  at(x+box.mid*z+sx*(w/2+offset),y-box.height*z/2+sy*(h/2+offset),()=>{
   function cutCorner(points,fill){
    c.beginPath();for(let [a,b] of points)c.lineTo(a,b);c.closePath();c.fillStyle=fill;c.fill()
   }
   c.shadowColor='#4a271c80';c.shadowOffsetY=2*scale;
   cutCorner([[0,0],[23,1],[22,9],[9,9],[8,22],[0,23]],cream);
   c.shadowColor='transparent';cutCorner([[2,2],[21,3],[20,7],[6,7],[6,20],[2,21]],'#b82d12');
  },sx*sy*2,-sx,-sy)
 }
}
// Offset from the padded idle bounds in logical HUD pixels.
const spiritFormationOffset=4;
function spirits(u,x,y,z,flip=false){
 const {items,width,height}=spiritLayout(u);
 at(x,y,()=>{
 for(let i=0;i<10;i++){
  const p=(now*.42+i*.381)%1,r=sin(pi*p)*(i%3?1.15:2);
  img('Ancestors',sin(i*31.7+1.4*p)*(width*.5+4)-r,-4-(height+8)*p-r,2*r,2*r,[62,502,76,76])
 }
 const pair=items.length>1;
 items.forEach(({f,scale:s,cx,bottom,w,h},i)=>{
  const rear=pair&&i===0,dx=(pair?(rear?-1:1)*(width-w)/2:0)+1.2*cos(now*1.7+i),dy=1.6*sin(2*now+i*2.7);
  const p=Math.round(7.5*(1+sin(now*2+i*4)*(rear?-1:1)));
  const glow=Math.min(74,w+16);
  img('Ancestors',dx-w*.36,dy-12,w*.72,17,[p*96,662+(pair?400:0),96,192]);
  img('Ancestors',dx-glow/2,dy-h*.38-glow/2,glow,glow,[5,445,190,190]);
  img('Ancestors',dx-cx,dy-bottom,300*s,206*s,[4+304*(f%5),4+212*Math.floor(f/5),300,206])
 });
 },0,flip?-z:z,z)
}
let focusAt=-1,focusedSlot=-1;
function formation(dt){
 const moving=press?.drag;
 if(selected!==focusedSlot){focusedSlot=selected;focusAt=now}
 for(let a=0;a<2;a++){
  const pos=positions(a);
  (a?shown:me).line.forEach((u,i)=>{
   if(!u)return;
   let x=pos.x[i],y=floorY,z=pos.z,w=pos.width[i],h=idleHeight(u)*z;
   const trio=!a&&fx.find(e=>e.type==='triple'&&now-e.start<.48&&e.u!==u);
   if(trio){const j=trio.neighbors.indexOf(u);if(j>=0)x=lerp(trio.oldPos.x[j],x,smooth((now-trio.start-.14)/.34))}
   if(!a&&selected===i&&!(moving&&press.unit===i))photoCorners(u,x,y,z,smooth((now-focusAt)/.2));
   const hitUnit=hot('unit'+a+i,x-w/2,y-h-15,w,h+29,()=>{if(aim&&a===1-me.gift)assign(i);else if(!a)chooseUnit(i)},{unit:i,side:a,pet:u.f===u.r?u:null});
   if(hitUnit&&!pets.held&&!moving&&!aim&&selected<0&&donor<0&&offer<0)peek={u,x,y:Math.max(289,y-h-224-(u.f===u.r?[24,16,0,4,8,2,2,0,30,18][u.f]*z:0))};
   if(!a&&moving&&press.side===0&&press.unit===i)return;
   const event=!a&&fx.find(e=>e.u===u&&['buy','triple','graft'].includes(e.type));
   const marked=a===1-me.gift&&me.target===i;
   if(marked){
    const target={x,y:y-h+(a?-2:spiritFormationOffset)};
    if(!mark)mark=target;const q=1-Math.exp(-dt*12);
    if(!aim&&!press?.gift){mark.x=lerp(mark.x,target.x,q);mark.y=lerp(mark.y,target.y,q)}
    if(!aim&&!press?.gift){
     if(!a)spirits(u,mark.x,mark.y,z);
     const area=a?{width:54,height:46}:spiritLayout(u);
     hot('marker',mark.x-(area.width/2+5)*z,mark.y-(area.height+9)*z,(area.width+10)*z,(area.height+12)*z,()=>aim=true,{gift:true})
    }
   }
   if(!event||!receiptFx(event,x,y,z)){
    sprite(u,x,y,z,!!a,"Idle",0,(Math.floor(now*1000/idleMs[u.f])+i*2)%8,false,true);
    pets.after(u,x,y,z,!!a)
   }
   if(marked&&a&&!aim&&!press?.gift)storm(mark.x,mark.y,z);
  })
 }
 if(aim||press?.gift){
  const u=me.line[me.target]||me.line.find(Boolean);
  if(!mark)mark={x:mx,y:my-layerY};
  const q=1-Math.exp(-dt*22);
  mark.x=lerp(mark.x,mx,q);mark.y=lerp(mark.y,my-layerY+(me.gift===1&&u?spiritLayout(u).height*.425:4),q);
  if(me.gift===0)storm(mark.x,mark.y,.92);else if(u)spirits(u,mark.x,mark.y,.85)
 }
 for(let e of fx){
  const t=now-e.start;
  if(e.type==='sell')burst(e.x,711,t/.45,cream,22,54);
  if(e.type==='discovery'&&t<2.1)alpha(Math.min(t*6,(2.1-t)*4),()=>{strip(0,491,410,458,50,-1);txt('Новая мутация   ·   '+G.mutation(e.u).name,720,435,19,gold)});
  if(e.type==='income'&&t<.8)for(let i=0;i<7;i++){let p=clamp((t-.05*i)/.43);if(p<1)coin(226+(1-p)*(i-3)*15,88-extra-layerY+184*(1-p)**2,23)}
 }
 fx=fx.filter(e=>now-e.start<2.2)
}


// Original chamber artwork, measured in the 1440 px house atlas. Only the
// specimens move; the lid, window frame and reflections stay in the glass.
function labCapsules(clock,frontGlass=false){
 const lab=asset('Day3House');if(!lab.naturalWidth)return;
 const r=lab.naturalWidth/1440;
 function chamber(x,right){
  c.save();c.translate(x,970);
  c.beginPath();c.rect(23,10,right?78:77,92);c.clip();
  const t=clock+(right?1:0);
  if(frontGlass){glassBubbles(true);c.restore();return}
  const fetus=new Path2D('M50 32 Q60 17 74 24 Q82 27 88 43 Q90 55 74 50 Q58 43 60 57 Q72 50 72 61 Q72 69 63 67 Q71 79 60 85 Q75 88 82 70 Q87 66 86 76 Q80 100 52 95 Q30 89 30 63 Q30 43 50 32Z');
  const shapes=right?[[71,38,17.4],[42,57,17.8],[74,81,14],[26,23,8.8]].map(([u,v,r])=>{
   const p=new Path2D();p.arc(u,v,r,0,2*pi);return p
  }):[fetus];
  // Paint out just the silhouettes with a feathered sample of the same liquid.
  const wash=c.createLinearGradient(0,10,0,102);
  ['#586526','#869537','#b0bc46'].forEach((col,i)=>wash.addColorStop(i*.5,col));
  c.save();c.fillStyle=c.strokeStyle=wash;c.lineWidth=2;
  for(const p of shapes){c.fill(p);c.stroke(p)}
  c.restore();
  function glassBubbles(front){
   for(let i=front?0:1;i<12;i+=2){
    const u=(t*(.19+i%4*.038)+i*.38197)%1;
    const px=28+(i*29+42)%66+2*sin(9*u+i),py=104-96*u;
    const radius=(1.52+i%3*1.14)*sin(pi*u)**.45;
    alpha((front?.88:.52)*sin(pi*u),()=>{
     c.beginPath();c.arc(px,py,radius,0,pi*2);c.fillStyle='#edffab66';c.fill();
     c.strokeStyle='#fcffcf';c.lineWidth=.9;c.stroke();
     c.beginPath();c.arc(px-radius*.28,py-radius*.32,radius*.34,0,pi*2);c.fillStyle='#ffffe4';c.fill()
    })
   }
  }
  glassBubbles(false);
  shapes.forEach((p,i)=>{
   const a=t*1.65+2.2*i,breath=sin(t*3);
   const dx=right?2.4*sin(a):2.7*sin(a*.74),dy=right?5*sin(t*1.7+i*.62):5.6*sin(a)-2.5;
   at(58+dx,58+dy,()=>{
    c.translate(-58,-58);c.clip(p);
    c.drawImage(lab,x*r,970*r,108*r,108*r,0,0,108,108)
   },right?0:6.7*sin(a*.9),1+.018*breath,1-.015*breath)
  });
  const light=c.createLinearGradient(0,10,0,100);
  light.addColorStop(0,'#eaff7100');light.addColorStop(1,'#eaff7b');
  alpha(.17+.11*sin(t*2.15),()=>{c.fillStyle=light;c.fillRect(23,10,78,92)});
  c.restore()
 }
 c.save();c.scale(.25,.25);chamber(324,false);chamber(688,true);c.restore()
}
