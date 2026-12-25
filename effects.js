'use strict';
// One cut-paper tongue for the cursor, a combat pull and the base takedown.
// The endpoint belongs to the target, including when it crosses behind the frog.
function frogTongue(sx,sy,ex,ey,z,face,slack=0){
 const dx=ex-sx,dy=ey-sy,len=Math.hypot(dx,dy);
 if(len<.6)return;
 const size=z*smooth(len/(10*z)),nx=dx/len,ny=dy/len;
 // When the cursor is behind the mouth, curl the root over the lip before
 // turning back toward it, keeping the tongue off the eyes.
 const back=smooth(.3-face*nx),lift=smooth((-ny-.06)*4);
 const bow=Math.min(len*.24,z*(3.3+slack*9));
 const sag=Math.abs(nx)*bow*(1-lift)+back*Math.min(len*.29,17*z)*(1-2*lift);
 const lead=face*Math.min(len*.44,z*(9+slack*6+back*12));
 const curve=clamp(.65-face*nx);
 const count=clamp(Math.ceil(len/(2.2*z)),16,88);
 const rim=[],base=[],gleam=[],edge=[];
 for(let j=0;j<=count;j++){
  const t=j/count,h=4*t*(1-t),u=4-8*t;
  const x=sx+dx*t+(lead-dx)*curve*h*.25,y=sy+dy*t+sag*h;
  const vx=dx+(lead-dx)*curve*u*.25,vy=dy+sag*u,mag=Math.hypot(vx,vy)||1;
  const w=size*(1.39+1.35*(1-t)**3+.16*sin(pi*t)+.07*sin(8*pi*t))*(.15+.85*smooth(len*t/(5*z)));
  const cross=d=>[x-vy/mag*d,y+vx/mag*d];
  rim.push(cross(-w));base.push(cross(w));
  gleam.push(cross(-w*.54));edge.push(cross(w*.52))
 }
 const shape=new Path2D(),mid=new Path2D();
 const add=(p,pts)=>{for(const pt of pts)p.lineTo(...pt)};
 add(shape,rim);add(shape,base.reverse());shape.closePath();
 add(mid,rim);add(mid,edge.reverse());mid.closePath();
 const tip=new Path2D(),ang=Math.atan2(dy-4*sag,dx+(dx-lead)*curve);
 tip.ellipse(ex,ey,4.55*size,3.38*size,ang,0,2*pi);
 const stamp=(p,col,stroke,width)=>{
  if(stroke){c.lineWidth=width*size;c.strokeStyle=stroke;c.stroke(p)}
  c.fillStyle=col;c.fill(p)
 };
 c.save();c.lineJoin='round';c.lineCap='round';
 c.shadowColor='#3c150c60';c.shadowOffsetY=scale*.8*size;
 stamp(shape,'#923d32','#f3c796',.84);
 c.shadowColor='transparent';
 stamp(mid,'#cd6054');
 const shine=new Path2D();add(shine,gleam.slice(1,-2));
 c.strokeStyle='#ffae8a';c.lineWidth=.69*size;c.stroke(shine);
 stamp(tip,'#b54840','#f3c796',.58);
 const glaze=new Path2D();glaze.ellipse(ex,ey-.82*size,3.66*size,2.14*size,ang,0,2*pi);
 stamp(glaze,'#db6858');
 const glint=new Path2D();glint.ellipse(ex-.5*size,ey-1.6*size,1.66*size,.52*size,ang*.3,0,2*pi);
 stamp(glint,'#ffb394');
 const paper=asset('Ivory');
 if(paper.naturalWidth){
  // Use the game's own paper grain across the entire silhouette.
  const mask=new Path2D(shape);mask.addPath(tip);
  c.clip(mask);c.globalCompositeOperation='multiply';c.globalAlpha*=.52;
  c.drawImage(paper,sx-380*z,sy-280*z,760*z,560*z)
 }
 c.restore()
}
function burst(x,y,t,col,n=14,r=46){
 if(t<=0||t>=1)return;
 alpha(1-t*t,()=>{for(let i=0;i<n;i++){
  const a=i*2.4,s=r*(.25+.75*(sin(i*42)+1)/2)*t;
  at(x+s*cos(a),y+s*sin(a)+r*.5*t*(t-1),()=>box(-2,-2,i%4+3,3,col),i*23+t*350)
 }})
}
function receiptFx(e,x,y,z){
 let t=now-e.start;
 if(e.type==='buy'&&t<.42){let p=t/.42;sprite(e.u,x,y-22*sin(pi*p),z*(1-.35*(1-p)**2+.13*sin(pi*p)));return true}
 if(e.type==='graft'&&t<.82&&e.u.f!==e.u.r){
  let p=clamp(t/.42),gap=(1-smooth(p))*15;
  for(let i=0;i<2;i++)at(x+(i?gap:-gap),y-gap*.5,()=>img('Split'+key(e.u),-128,-166,256,192,[i*256,0,256,192]),gap*(i?.28:-.28),z*(e.u.golden?1.055:1));
  burst(x,y-38,(t-.39)/.42,cream,17,53);return true
 }
 if(e.type==='triple'&&t<1.04){
  if(t<.60){
   e.sources.forEach((s,i)=>{
    const bought=i===2&&e.bought,start=bought?0:i===0?.085:.025,q=clamp((t-start)/(.60-start)),k=q*q*(2-q),arc=sin(pi*q);
    const dx=lerp(s.x,x,bought?k:smooth((q-.08)/.92))+(i===1?-18:bought?32:22)*arc;
    const dy=bought?lerp(s.y,y,.5*(q+k)):y-arc*([72,108,142][i]+Math.min(46,Math.abs(s.x-x)*.11));
    const initial=bought?Math.min(z,85/(2*G.stats(e.u).half)):e.oldPos.z;
    sprite({...e.u,golden:false},dx,dy,lerp(initial,z,bought?smooth(q/.44):k)*(1-.28*smooth((q-.43)/.57)),false,'Idle',0,Math.floor(t*10)%8)
   });return true
  }
  if(!e.joined){e.joined=true;snd('triple')}
  const age=t-.60,pop=sin(pi*clamp(age/.28));
  sprite(e.u,x,y-9*pop,z*(.69+.31*smooth(age/.13)+.115*pop));
  let r=65*sin(pi*clamp(age/.36));img('TripletGlint',x-r,y-39-r,2*r,2*r);
  burst(x,y-37,age/.44,gold,32,89);return true
 }
 return false
}
const phase01=(t,a,b)=>clamp((t-a)/(b-a));
function poseIndex(p,contact,n){return clamp(Math.floor(p<contact?p/contact*n:n+(p-contact)/(1-contact)*(8-n)),0,7)}
function pose(u,t){
 let a=u.anim,age=t-a?.begin,p=clamp(age/a?.length),x=u.x,y=floorY,sheet=u.move?'Unit':'Idle',row=0,
 frame=(Math.floor((t-u.spawn)*1000/(u.move?walkMs:idleMs)[u.f])+u.slot*2)%8;
 if(u.hop){
  p=clamp((t-u.hop.start)/.7);const q=clamp((p-.24)/.56);x=lerp(x,u.hop.x,q);y-=392*q*(1-q);
  sheet='Jump';frame=poseIndex(p,.54,4)
 }else if(a&&p<1&&a.action==='Spray'){
  sheet='Spray';frame=0;let ms=age*1000;while(frame<7&&ms>=G.sprayMs[frame])ms-=G.sprayMs[frame++]
 }else if(a&&p<1){
  const act=a.action,throwing=act==='Throw',paw=act==='Strike';
  sheet=a.pull?'Cast':act==='Bite'&&(u.f===1||u.f===3)?'Bite':'Unit';
  row=sheet==='Unit'?(throwing?2:1):0;frame=poseIndex(p,throwing?.65:paw?.63:act==='Horn'||act==='Tusk'?.61:.54,paw||throwing&&u.f===1?5:4)
 }else if(u.sting&&t>=u.sting.begin&&t<u.sting.begin+.8){sheet='Venom';frame=poseIndex((t-u.sting.begin)/.8,.625,4)}
 return {sheet,frame,row,x,y,p,age}
}
function unit(u){
 let t=b.time,{sheet,frame,row,x,y,p,age}=pose(u,t),flip=u.face?u.face<0:!!u.side,z=u.golden?1.055:1;
 sprite(u,x,y,1,flip,sheet,row,frame,t<u.flash);
 if(sheet==='Cast'){
  const [dx,dy]=TongueAnchor[u.r][frame],target=u.anim.pull,reach=clamp(Math.min((p-.18)/.30,(.89-p)/.26)),sx=x+u.face*dx*z,sy=y+dy*z;
  const ex=lerp(sx,target.x,reach),ey=lerp(sy,747-.62*target.height,reach);
  frogTongue(sx,sy,ex,ey,z,u.face,.25+.6*(1-reach));
 }
 if(sheet==='Spray'&&age>=.43){
  const [dx,dy]=SprayAnchor[u.f],k=age<.585?0:age<.685?1:age<.76?2:3;
  at(x+u.face*dx*z,y+dy*z,()=>img('Cloud',-27,-70,260,140,[k*128,128,128,128]),0,flip?-1:1,1)
 }
 let top=y-Math.max(idleHeight(u),-bounds[sheet+key(u)][row*8+frame][1]*z+3)-10;
 const status=u.shockUntil?'Шок':u.stun>t?'Оглушение':u.gasUntil>t?'Газ':'';
 if(u.blessed&&!b.done)spirits(u,x,top-(status?28:4),.78,flip);
 if(status&&!b.done){strip(0,x-45,top-23,90,20);txt(status,x,top-14,12,cream)}
 if(!b.done){
  const fraction=u.shockUntil?clamp((u.shockUntil-t)/(u.golden?3:2)):u.hp/u.max;
  box(x-25,top,50,8,'#fcf1d9');box(x-24,top+1,48,6,'#57442e');box(x-24,top+1,48*fraction,6,u.shockUntil?'#ff9b20':u.side?'#eb6346':'#6cd681')
 }
 if(!modal&&over(x-u.half,top,2*u.half,y-top))peek={u,x,y:Math.max(164,top-219)}
}
function shot(s){
 const t=clamp((b.time-s.start)/(s.end-s.start)),v=s.target,x=lerp(s.x,v.x,t),y=747-lerp(s.h,v.height*.5,t)-43*sin(t*pi);
 if(s.source==='venom'){venomShot(s,t,x,y)
 }else{const r=s.source==='boulder'?14:8;at(x,y,()=>img('Stone',-r,-r,r*2,r*2),360*t)}
}
function combatFx(){
 const t=b.time+timeAfter;
 for(let e of fx){
  const {type,u,v,s}=e,x=u.x,y=747-u.height*.6,a=t-e.start;
  if(type==='storm'&&a<.45)alpha(Math.min(1,(.45-a)*6),()=>img('Storm',x-128,0,256,y*672/564,[Math.floor(a*23)%4*256,0,256,672]));
  if(type==='death'){alpha(1-a*4,()=>sprite(u,x,747+a*68,1-a*.45,!!u.side));burst(x,y,a/.44,cream,21,65)}
  if(type==='hit'){
   if(s==='venom')splash(x,y,a/.31);else burst(x,y,a/.24,cream,8,33);
   alpha(1-a/.63,()=>txt('−'+v,x,747-Clearance[+key(u)]-27-48*a,16,s==='poison'?'#466b1d':red,78,3))
  }
  if(type==='mutation'||type==='perk')alpha(1-a/.87,()=>{strip(0,x-59,y-92-54*a,118,22);txt(v,x,y-81-54*a,13,gold,106)});
  if(type==='land')burst(x,738,a/.36,cream,11,45)
 }
 fx=fx.filter(e=>t-e.start<.94)
}
const victimKeys=['Press','Burn','Acid','Lift'];
function planEnding(w){
 const tower=b.towerTarget,home=b.tower?.home,era=b.teams[home]?.era,wait=tower?48/14:0,lethal=w>=0&&!b.teams[1-w].hp;
 const cues=[],add=(t,id)=>cues.push({t,id});
 if(tower){
  asset(victimKeys[era]+key(tower));add(.12,'openRift');add([1.51,1.51,1.44,1.53][era],['hand_club','hand_thunder','hand_acid','hand_tweezers'][era]);
  if(era===0)add(1.63,'hand_crumple');if(era===3)add(1.96,'hand_pluck')
 }
 let end={w,wait,tower,home,era,lethal,cues,impact:wait+.16,length:wait+(w<0?.46:1.13)};
 if(!lethal){if(w>=0)add(wait+.16,'base');return end}
 const slot=b.result.parts.filter(s=>b.contributions[w][s.slot].baseDamage>0).at(-1).slot,u=b.units.find(v=>v.side===w&&v.slot===slot);
 const effect=u.f===8&&u.r!==8?10:u.f,stage=b.teams[1-w].era,k='Finale'+effect+'_'+stage;
 const idx=(effect*4+stage)*64*17,anchor=[1295,1334,1345,1321][stage];
 const approach=clamp(Math.abs((w?330:1110)-u.x)/350,.46,1.56),start=wait+approach;
 asset(k);const impact=start+[1.08,1.29,1.04,1.1,1.11,1.11,1.39,.43,.87,.82,1.04][effect],tear=start+[1.21,1.35,1.52,1.19,1.19,1.23,1.48,1.46,1.38,1.41,1.25][effect];
 add(impact,['bite','stoneEarth','jaws','swipe','pincer','ram','rubble','tongue','gas1','sickle','bite'][effect]);if(effect===9)add(start+1.34,'snip');
 add(tear,effect===7?'hand_pluck':effect===8?'panelSlide':'openRift');add(effect===7?start+2.25:tear+.47,effect===7?'press':'hand_crumple');
 if([5,2,1,3].includes(effect))add(tear+.39,'rubble');
 return {...end,idx,anchor,k,stage,approach,start,u,impact,effect,length:start+3.2}
}
function finishCues(){for(let q of ending.cues)if(!q.played&&timeAfter>=q.t){q.played=true;snd(q.id)}}
function defender(e,t){
 const {tower:u,home,era:k}=e,frame=Math.min(47,Math.floor(t*14)),n=Math.max(0,frame-21),z=u.golden?1.055:1;
 const w=k===3?320:256,h=k===3?480:192,pivot=k===3?218:128;
 at(clamp(u.x,home?158:294,home?1146:1282),747,()=>{
  const d=dust[+key(u)];interventionFx(k,d,t,true);
  if(k!==3||n<18)img(victimKeys[k]+key(u),-pivot,20-h,w,h,[n%6*w,Math.floor(n/6)*h,w,h]);
  interventionFx(k,d,t,false);
  img('Hand'+k,k===0?-176:d[2]-292,-484+(k?72+d[3]:0),448,504,[frame%8*448,Math.floor(frame/8)*504,448,504])
 },0,home?-z:z,z)
}
function finale(e,t){
 const scale=256/306,frame=clamp(Math.floor(t*20),0,63),i=e.idx+frame*17,p=poses.subarray(i,i+17);
 // The finale atlas has a small bottom bleed. Move only the building layers.
 const bleed=e.effect===7?1.5:[1.5,2.5,1.5,4][e.stage??(e.idx/(64*17))%4];
 const offset=(foundationY()-floorY-unitDrop-bleed)/scale;
 const layer=j=>img(e.k,p[j]-419,p[j+1]-344+offset,p[j+2],p[j+3],[p[j+4],p[j+5],Math.ceil(p[j+2]*scale),Math.ceil(p[j+3]*scale)]);
 at(e.w?1440-e.anchor:e.anchor,747+(e.effect===7?44*scale*smooth((frame/20-1.31)/.83):0),()=>{
  layer(5);
  let u={...e.u,golden:false};
  if(t<0){
   const f=clamp(1+t/e.approach),x=((e.w?1440-e.u.x:e.u.x)-e.anchor)/scale;
   sprite(u,lerp(x,p[0]-419,f),lerp(0,p[1]-344,f),lerp((e.u.golden?1.055:1)/scale,p[2],f),false,'Unit',0,Math.floor((t+e.approach)*1000/walkMs[u.f])%8)
  }else sprite(u,p[0]-419,p[1]-344,p[2],false,({[-3]:'Spray',[-2]:'Cast',[-1]:'Idle'})[p[3]]||'Unit',Math.max(0,p[3]),p[4]);
  if(e.effect!==7)layer(11);
  else if(p[13]>0&&t>=0){
   // Layer 11 in the old atlas is only the red line. Keep its animated roof
   // endpoint and track the mouth of the actual donor, also on the walk back.
   const [dx,dy]=TongueAnchor[u.r][p[4]];
   const sx=p[0]-419+dx*p[2],sy=p[1]-344+dy*p[2];
   const q=clamp((p[13]-14)/25);
   const ex=lerp(sx,p[11]+p[13]-419-8,q),ey=lerp(sy,p[12]-344+offset+8,q);
   frogTongue(sx,sy,ex,ey,p[2],1,.12)
  }
 },0,e.w?-scale:scale,scale)
}
function battlefield(){
 const fin=ending?.lethal&&timeAfter>=ending.wait;
 for(let u of b.units)if(u.hp){
  if(!ending)unit(u);else if(!fin||u!==ending.u)sprite(u,u.x,747,1,!!u.side)
 }
 if(!ending)b.shots.forEach(shot);
 combatFx();
 if(ending){
  if(timeAfter<ending.wait)defender(ending,timeAfter);
  if(fin)finale(ending,timeAfter-ending.start);
  const a=timeAfter-ending.impact;
  if(ending.w>=0&&!ending.lethal&&a>=0&&a<.98)damageLabel(a)
 }
}
function controls(){
 plate(418,65,604,66);
 const leftCount=a=>[...b.pending,...b.units].filter(u=>u.hp&&u.side===a).length;
 txt('На поле  '+leftCount(0)+'  против  '+leftCount(1),534,90,18,pine,213);
 txt('Пробел — '+(paused?'продолжить':'пауза'),534,112,14,red,206,0);
 button('pause',paused?'Продолжить':'Пауза',665,79,128,39,()=>paused=!paused,2,15);
 [1,2,4].forEach((v,i)=>button('speed'+v,v+'×',805+i*70,79,63,39,()=>speed=v,speed===v?1:2))
}

