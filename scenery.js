'use strict';
// Visual state stays outside the combat model and its seeded random sequence.
window.scenery=(()=>{
 let era=-1,team,lastFrame=0,dt=0,enabled=false,sky=[],plants=[],shower,shine,flock;
 const age=t=>now-(t??-100),wave=t=>sin(t*pi),random=(a,b)=>a+(b-a)*Math.random();
 let slides=[],wings=[],sun,shadow;
 function paperLayer(){skyPaper.paint(enabled)}
 function shade(){
  if(!shadow)return;
  const t=age(shadow.start),amount=smooth(t/.62)*smooth((4.25-t)/1.15);
  if(t>4.25){shadow=null;return}
  alpha(amount,()=>{
   const g=c.createLinearGradient(0,-extra,0,810+extra);
   g.addColorStop(0,'#1a204c52');g.addColorStop(.58,'#12204778');g.addColorStop(1,'#1019378f');
   c.fillStyle=g;c.fillRect(-pad,-extra,1440+pad*2,810+extra*2)
  })
 }
 function earthY(x){
  const mask=contour('Day'+era+'Ground');
  const u=clamp((x+pad)/(1440+pad*2),0,.999999);
  const soil=soilRect();
  return soil.y+mask.edge[Math.floor(u*mask.w)]*soil.scale
 }
 function frame(e,fade){
  if(e!==era||me!==team){
   skyPaper.reset();sun=shadow=null;
   team=me;era=e;sky=[];plants=[];shower=shine=flock=null;slides=[];wings=[]
  }
  wings=wings.filter(f=>age(f.start)<3.2);
  dt=clamp(now-lastFrame,0,.08);lastFrame=now;
  enabled=fade>.97&&!modal&&!aim&&!paused&&selected<0&&donor<0&&offer<0&&
   (phase==='plan'||phase==='fight')&&(!press||!!press.scenery);
  return api
 }
 // These regions are registered before the armies, shop and menus. The last hit wins.
 function target(key,x,y,rx,ry,down,up,contains){
  if(!enabled)return;
  const centerY=y+fieldY;
  hot('scene:'+key,x-rx,y-ry,rx*2,ry*2,null,{
   scenery:{down,up},contains:contains||((px,py)=>((px-x)/rx)**2+((py-centerY)/ry)**2<=1)
  })
 }
 // Invert the exact draw transform, including pivot, mirroring and sway.
 function outline(mask,x,y,w,h,angle=0,pivot=.5){
  const a=angle*pi/180,cs=cos(a),sn=sin(a),cy=y+fieldY;
  return (px,py)=>{
   const dx=px-x,dy=py-cy;
   const u=(.5+(dx*cs+dy*sn)/w)*mask.w;
   const row=mask.rows[Math.floor((pivot+(dy*cs-dx*sn)/h)*mask.h)];
   if(row)for(let i=0;i<row.length;i+=2)if(u>=row[i]&&u<row[i+1])return true;
   return false
  }
 }
 function house(side,e,top){
  if(modal||!['plan','fight'].includes(phase))return;
  const x=side?1312:128,clickable=!side&&phase==='plan';
  hot(clickable?'house':'',x-128,top,256,256,clickable?toggleShop:null,
   {contains:outline(contour('Day'+e+'House'),x,top+128,side?-256:256,256)})
 }
 function polygon(points,color){
  c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fill()
 }
 function spark(x,y,r,turn,tint){
  at(x,y,()=>{
   polygon([[0,-r],[.23*r,-.22*r],[r*.75,0],[.2*r,r*.18],[0,r],[-r*.21,r*.2],[-r*.75,0],[-r*.2,-r*.2]],tint)
  },turn)
 }
 function orb(key,x,y,d){
  const night=era===3,r=d*.30,t=age(shine),u=clamp(t/1.65),pulse=wave(u);

  sun=night?null:{x,y,r};
  const turn=night?sin(t*12)*20*(1-u)**2:360*(1-(1-u)**2);
  const z=1+.12*pulse+.035*sin(t*16)*(1-u);
  target('orb',x,y,d*.58,d*.58,()=>{if(age(shine)>.35)shine=now},null,outline(contour(key),x,y,2*d*z,2*d*z,turn));
  at(x,y,()=>img(key,-d,-d,2*d,2*d),turn,z);
  if(t>2.65)return;
  for(let i=0;i<16;i++){
   const k=(t-i*.027)/(night?2.16:1.04);if(k<=0||k>=1)continue;
   const a=i*2.4,q=r*(.84+k*(1.12+.27*cos(i))),size=(7+i%4*2)*wave(k);
   const sx=x+cos(a)*q,sy=y+sin(a)*q+(night?260*k*k:0);
   if(night){
    alpha(wave(k),()=>img('Day0Star',sx-size*2.4,sy-size*2.4,size*4.8,size*4.8));
    spark(sx,sy,size*.67,80*k,cream)
   }else spark(sx,sy,size,k*60,i%3?'#fffbd9':'#ffb32a')
  }
 }
 function release(o){
  o.bob=now;
  if(!o.moved)return;
  const overSun=sun&&Math.hypot((o.x-sun.x)/(sun.r*.8+o.w*.24),(o.y-sun.y)/(sun.r*.8+o.h*.26))<1;
  if(overSun){
   shadow={start:now};o.hold=now+3.1;o.tx=sun.x;o.ty=sun.y;
  }
  const near=sky.find(p=>p&&p!==o&&Math.hypot((p.x-o.x)/((o.w+p.w)*.32),(p.y-o.y)/((o.h+p.h)*.45))<1);
  if(!near)return;
  const x=(o.x+near.x)/2,y=(o.y+near.y)/2;
  for(const [p,sign] of [[o,-1],[near,1]]){
   if(overSun&&p===o)continue;
   p.hold=now+2.61;p.tx=x+sign*p.w*.19;p.ty=y+sign*7;p.bob=now
  }
  shower={at:now,x,y,pair:[o,near],front:Math.max(sky.indexOf(o),sky.indexOf(near)),drops:droplets((o.w+near.w)*.26,(o.h+near.h)*.195),
   buds:Array.from({length:11},(_,i)=>[x-126+i*25+random(-5,5),random(32,74),random(0,.65),random(-14,14),i%4])}
 }
 // Keep the paper grain and cut edges when the two clouds fill with rain.
 const wetPaper=new WeakMap();
 function wetCloud(image,front){
  const tiles=wetPaper.get(image)??[];
  if(!tiles[+front]){
   const tile=document.createElement('canvas'),g=tile.getContext('2d');
   tile.width=image.naturalWidth;tile.height=image.naturalHeight;
   g.fillStyle=front?'#889bc2':'#697daa';g.fillRect(0,0,tile.width,tile.height);
   g.globalCompositeOperation='multiply';g.drawImage(image,0,0);
   g.globalCompositeOperation='destination-in';g.drawImage(image,0,0);
   tiles[+front]=tile;wetPaper.set(image,tiles)
  }
  return tiles[+front]
 }
 function cloud(i,image,x,y,w,h){
  const o=sky[i]??={x,y,w,h};o.w=w;o.h=h;
  function drag(){
   o.moved||=Math.hypot(mx-o.sx,my-o.sy)>6;
   o.x=clamp(mx+o.grabX,-pad+w*.34,1440+pad-w*.34);
   o.y=clamp(my-o.offset+o.grabY,74-extra-o.offset,Math.max(442,(sun?.y??0)+45))
  }
  if(press?.id==='scene:cloud'+i&&enabled)drag();
  else{
   const parked=o.hold>now,k=1-Math.exp(-dt*(parked?8:1.18));
   o.x=lerp(o.x,parked?o.tx:x,k);o.y=lerp(o.y,parked?o.ty:y,k)
  }
  const t=age(o.bob),bounce=Math.exp(-5*t)*sin(t*16);
  const mask=contour('Day'+era+'Cloud'+clouds[era][i][0]);
  const offset=fieldY;
  target('cloud'+i,o.x,o.y,w*.56,h*.6,()=>{
   o.offset=offset;o.sx=mx;o.sy=my;o.moved=false;
   o.grabX=o.x-mx;o.grabY=o.y-my+offset;o.hold=0;o.bob=now
  },()=>{drag();release(o)},outline(mask,o.x,o.y,w*(1+.065*bounce),h*(1-.13*bounce),bounce*5));
  const tWet=age(shower?.at),wet=shower?.pair?.includes(o)?smooth(tWet/.39)*smooth((2.8-tWet)/.65):0;
  at(o.x,o.y,()=>{
   c.drawImage(image,-w/2,-h/2,w,h);
   if(wet>0)alpha(wet,()=>c.drawImage(wetCloud(image,i===shower.front),-w/2,-h/2,w,h))
  },bounce*5,1+.065*bounce,1-.13*bounce);
 }
 function bird(i,x,y,h){
  target('birds',x,y,29,25,()=>{if(age(flock)>.55)flock=now});
  const t=clamp((age(flock)-i*.043)/3.35);
  if(t>0&&t<1){
   const f=wave(Math.pow(t,.68));
   x+=f*((i%2?174:-147)+i*21);y-=f*(107+29*i)+12*f*sin(12*t+i);
   h=lerp(h,3+9*sin(53*t+i),Math.min(1,f*4))
  }
  return [x,y,h]
 }
 const dropSprites=[[655,750,174,346],[845,750,171,346],[1028,750,171,346]];
 // A shower has independent drops in loose gusts. Sample only on release.
 function droplets(radius,base){
  const drops=[],wind=random(-34,34);
  for(let i=0;i<18;i++){
   const pocket=random(-.81,.81),start=.18+(i+Math.random())*.103;
   for(let j=0;j<6;j++){
    const u=clamp(pocket+random(-.31,.31),-1,1);
    drops.push({dx:u*radius,dy:base*(1-.38*Math.abs(u))+random(-3,4),
     duration:random(.66,1.08),delay:start+random(0,.19),id:Math.floor(random(0,3)),
     size:random(9,20),drift:wind+random(-19,19),phase:random(0,2*pi),sway:random(2,8)})
   }
  }
  return drops
 }
 function rain(){
  if(!shower)return;
  const {at:start,x,y,drops}=shower,t=age(start);if(t>3.55)return;
  for(const {dx,dy,duration,delay,id,size,drift,phase,sway} of drops){
   const u=(t-delay)/duration;if(u<0||u>1.17)continue;
   const f=Math.min(1,u),gust=sin(5*(delay+duration*f))*.58+sin(phase+f*4)*.42;
   const cx=x+dx+f*(drift+sway*gust*2),cy=y+dy+(floorY-y-dy-7)*(.34*f+.66*f*f);
   const src=dropSprites[id];
   if(u<1){
    const len=size*(.81+.19*u)*smooth(u/.09);
    at(cx,cy,()=>img('PaperDetails',-len*.25,-len,len*.5,len,src),-drift*.19-6*gust)
   }else{
    const v=(u-1)/.17,h=size*.49*(1-v);
    for(const dir of [-1,1])at(cx+dir*(2+10*v),floorY-7-(5+size*.43)*wave(v),()=>{
     img('PaperDetails',-h*.28,-h*.5,h*.56,h,src)
    },dir*(28+102*v))
   }
  }
 }
 // The four printed ridges share the same outline. Each fold runs from a saddle
 // to the next summit, so the two faces still meet as the summit dips.
 const peaks=[[0,194,340],[340,521,594],[594,680,874],[874,1008,1164],
  [1164,1373,1437],[1437,1649,1788],[1788,1910,2097],[2097,2303,2304]];
 function slip(i){
  if(age(slides[i])<.45)return;
  slides[i]=now
 }
 function dip(t,i){
  if(t>2.1)return 0;
  const pull=smooth(t/.17),drop=smooth((t-.17)/.29),up=smooth((t-1.29)/.58);
  // Low peaks need to lift out from behind the treeline before releasing snow.
  const amp=[.54,1,.53,.78,.56,1,.93,.8][i],lift=[28,0,0,14,0,0,0,0][i];
  return amp*(-9*pull+38*drop-29*up+(t>.46?6*sin((t-.46)*18)*Math.exp(-4*(t-.46)):0))-lift*(pull-up)
 }
 const paper=document.createElement('canvas'),faceCtx=paper.getContext('2d');
 function mountain(tile,x,y,w,h,mask){
  const dx=w/mask.w,dy=h/mask.h;
  if(!slides.some(t=>age(t)<2.1)){c.drawImage(tile,x,y,w,h);return}
  // Working in texture coordinates keeps the tear and its hit area aligned under parallax.
  if(paper.width!==mask.w||paper.height!==mask.h){paper.width=mask.w;paper.height=mask.h}
  faceCtx.clearRect(0,0,mask.w,mask.h);
  function face(l,r,a,b){
    if(r<=l)return;
    const shear=(b-a)/(r-l);
    faceCtx.save();faceCtx.transform(1,shear,0,1,0,a-l*shear);
    faceCtx.drawImage(tile,l,0,r-l,mask.h,l,0,r-l,mask.h);faceCtx.restore()
  }
  for(const [i,[l,top,r]] of peaks.entries()){
   const d=dip(age(slides[i]),i);
   face(l,top,0,d);face(top,r,d,0)
  }
  c.drawImage(paper,x,y,w,h);
  at(x,y,()=>{
   for(const [i,[l,top,r]] of peaks.entries()){
    const t=age(slides[i]);
    if(t>=1.78)continue;
    const edge=contour('Day'+era+'Ridge1').edge;
    const left=Math.max(l,top-83),right=Math.min(r-1,top+83);
    const side=edge[left]>edge[right]?-1:1;
    const room=Math.min(edge[top],edge[side<0?left:right])-mask.edge[top];
    avalanche(tile,top,mask.edge[top]+dip(t,i),Math.max(60,Math.min(top-l,r-top)),t,side,room)
   }
  },0,dx,dy)
 }
 function avalanche(tile,px,py,span,t,side,room){
  const u=clamp((t-.16)/1.58);if(!u)return;
  const open=smooth(u/.25),fall=smooth((u-.04)/.96);
  const texture=asset('Ivory'),edge=contour('Day'+era+'Ridge0').edge;
  const startY=edge[px],short=clamp((92-room)/60);
  const drift=side*fall*lerp(42,112,short),base=py+fall*clamp(room*1.22,47,158);
  const size=clamp(span/85,.52,1)*(1-.24*short);
  // A cutout of the actual printed summit travels with the leading fold.
  // Three creases unroll behind it. Their serrated lower edges stay fixed on the paper.
  function flap(index){
   const f=clamp((u-.064*index)/.87);
   if(!f||f===1)return;
   const lift=smooth(f/.32),fold=smooth((1-f)/.22),z=lift*fold;
   const cx=px+drift+side*index*5,cy=base+31*lift-index*16*z*(1-.38*short);
   const half=(24+(66-index*11)*lift)*size*fold*smooth(f/.17);
   const high=(30-index)*z*size;
   at(cx,cy,()=>{
    c.beginPath();c.moveTo(-half,0);
    c.lineTo(-half*.72,-high*.54);c.lineTo(-half*.35,-high*(.65+.24*cos(index*2)));
    c.lineTo(half*(index-1)*.2,-high);c.lineTo(half*.29,-high*.8);c.lineTo(half*.68,-high*(.52+.22*sin(index*3.6)));c.lineTo(half,0);
    for(let n=23;n>=1;n--){
     const a=n/24,bend=sin(pi*a);
     c.lineTo(half*(2*a-1),bend*(high*.28+(sin(171*n+index*9)*3+sin(n*8)*2)*z))
    }
    c.closePath();
    c.save();c.shadowColor='#21223769';c.shadowOffsetY=3*scale;c.shadowBlur=1;
    c.fillStyle='#efe2c7';c.fill();c.restore();
    c.save();c.clip();
    if(texture.naturalWidth)c.drawImage(texture,-half,-high,2*half,high*1.65);
    c.fillStyle=['#fff5df9e','#f2fbffbf','#ffb273cc','#81a5c5ee'][era];c.fill();
    polygon([[-half,-high],[-half*.16,-high],[-half*.45,high*.5],[-half,high*.5]],'#fff9e99e');
    polygon([[half*.02,-high],[half*.25,high*.55],[half,0],[half,-high]],'#2939582c');
    polygon([[-half,-high],[-half*.3,-high*.34],[half*.18,-high*.11],[half,0],[half,-high]],'#3144601c');
    c.restore()
   },side*(13-5*index)*z)
  }
  for(let n=0;n<3;n++)flap(n);
  const z=(1+.27*open)*smooth((.48-u)/.23);
  if(!z)return;
  at(px+drift,base,()=>{
   c.beginPath();c.moveTo(-28,17);c.lineTo(-1,-1);c.lineTo(24,16);c.lineTo(11,14);c.lineTo(3,24);c.lineTo(-12,15);c.closePath();c.clip();
   c.drawImage(tile,px-32,startY,64,26,-32,0,64,26)
  },side*18*wave(u),z)
 }
 // Eight ink-cut silhouettes per palette, cached as a compact sprite sheet.
 const sheets=[];
 function birdSheet(){
  if(sheets[era])return sheets[era];
  const sheet=document.createElement('canvas');sheet.width=384;sheet.height=48;
  const pen=sheet.getContext('2d');
  function shape(fill,points){
   pen.fillStyle=fill;pen.beginPath();
   for(const [x,y] of points)pen.lineTo(x,y);
   pen.closePath();pen.fill()
  }
  const tone=['#6c3832','#243b42','#532127','#e5dcbe'][era];
  for(let i=0;i<8;i++){
   pen.setTransform(1,0,0,1,24+i*48,24);
   const v=[-18,-14,-6,7,17,11,0,-12][i],s=i>4?5:0;
   shape(era===3?'#b4aca5':'#584d47',[[0,0],[4,v*.65],[1+s,v*.95],[-6,v*.63],[-5,1]]);
   shape(tone,[[-18,4],[-12,-1],[-18,-4],[-5,-2],[5,-3],[9,-7],[13,-6],[15,-4],[20,-3],[14,-2],[9,2],[0,4],[-8,2]]);
   shape(tone,[[4,1],[-1,v*.72],[-13+s,v],[-9+s,v*.79],[-14+s,v*.77],[-11,v*.5],[-5,2]])
  }
  sheets[era]=sheet;return sheet
 }
 const pineTips=new Map();
 function nearestPine(mask,col){
  if(!pineTips.has(mask)){
   const tips=[];
   for(let i=10;i<mask.w-10;i++){
    const a=mask.edge;
    if(a[i]<a[i-1]&&a[i]<=a[i+1]&&Math.min(a[i-7],a[i+7])-a[i]>=4)tips.push(i)
   }
   pineTips.set(mask,tips)
  }
  const tips=pineTips.get(mask);
  return tips.reduce((best,n)=>Math.abs(n-col)<Math.abs(best-col)?n:best,tips[0]??col)
 }
 function fly(j,col){
  const mask=contour('Day'+era+'Ridge'+j),tree=nearestPine(mask,col);
  if(wings.some(o=>o.j===j&&o.tree===tree&&age(o.start)<.46))return;
  wings.push({j,tree,start:now,dir:tree<mask.w/2?1:-1});
  if(wings.length>6)wings.shift()
 }
 function migration(j,x,y,w,h,mask){
  for(const o of wings){
   if(o.j!==j)continue;
   const sheet=birdSheet();
   for(let i=0;i<6;i++){
    const t=age(o.start)-.092*i,u=t/(2.42+.18*sin(i));if(u<=0||u>=1)continue;
    const px=x+(o.tree+sin(i*18)*15)*w/mask.w+o.dir*(u*u*157+u*(118+52*cos(i*27)));
    const py=y+(mask.edge[o.tree]+7)*h/mask.h-(144+42*sin(16*i))*(1-(1-u)**1.85)-36*u+6*sin(12*u+i);
    const frame=Math.floor(14*t+i*3)%8,sz=(18+5*sin(i*25))*smooth(u*10)*(1-.45*u);
    alpha(smooth((1-u)*4),()=>at(px,py,()=>c.drawImage(sheet,48*frame,0,48,48,-sz/2,-sz/2,sz,sz),
     o.dir*(-44*(1-u)**3+7*sin(12*u+i)),o.dir,1))
   }
  }
 }
 function ridge(j,key,x,y,w,h){
  const tile=asset(key),mask=contour(key);
  if(!tile.naturalWidth)return;
  if(j===0)mountain(tile,x,y,w,h,mask);
  else c.drawImage(tile,x,y,w,h);
  const column=px=>Math.floor(clamp((px-x)/w,0,.999999)*mask.w);
  const summit=col=>peaks.findIndex(([l,,r])=>col>=l&&col<r);
  function contains(px,py){
   const col=column(px);let height=mask.edge[col];
   if(!j){
    const i=summit(col),[l,p,r]=peaks[i];
    height+=dip(age(slides[i]),i)*(col<p?(col-l)/(p-l):(r-col)/(r-p))
   }
   return py-fieldY>=y+height*h/mask.h
  }
  target('ridge'+j,x+w/2,y+h/2,w/2,h/2,()=>{
   const col=column(mx);
   if(!j)slip(summit(col));
   else fly(Math.min(j,2),col)
  },null,contains);
  if(j===1||j===2)migration(j,x,y,w,h,mask)
 }
 function ground(){
  // Terrain behind the turf must never react to clicks through the foreground.
  skyPaper.ground(enabled,floorY-14,soilRect().h,earthY)
 }
 function leaf(x,y,turn,size,color){
  at(x,y,()=>{
   polygon([[-11,0],[-5,-5],[2,-5],[11,0],[4,4],[-3,5]],color);
   polygon([[-11,0],[11,0],[4,4],[-3,5]],'#38231439')
  },turn,size)
 }
 function plant(i,image,x,w,h,id,sway){
  const o=plants[i]??={},shrub=id<2,mask=contour('Day'+era+'Grove'+id);
  // Size the visible span, then bury the foot of the cutout under the local grass edge.
  const scaleY=shrub?1:mask.h/(mask.bottom-mask.top),pivot=mask.bottom/mask.h;
  const width=w*scaleY,height=h*scaleY,foot=width*(shrub?.32:.09);
  const y=Math.max(earthY(x-foot),earthY(x),earthY(x+foot))+4;
  o.h=height*(mask.bottom-mask.top)/mask.h;
  const t=age(o.at),jiggle=sin(16*t)*Math.exp(-3.4*t);
  const angle=sway+jiggle*(shrub?16:9),z=1-.08*jiggle;
  target('plant'+i,x,y-h*.5,width*.72,h*.76,()=>{
   if(age(o.at)<.36)return;
   o.at=now;
   const branch=clamp((mx-x)/width,-.31,.31);
   o.leaves=Array.from({length:shrub?4:11},()=>[
    clamp(branch+random(-.14,.14),-.36,.36),random(.54,.8),
    random(-50,50)+branch*82,random(0,.29),random(.52,.98)
   ])
  },null,outline(mask,x,y,width,height*z,angle,pivot));
  at(x,y,()=>{
   c.drawImage(image,-width/2,-height*pivot,width,height);
   if(shrub&&t<3.2){
    const blink=smooth((t-.18)*8)*smooth((3.2-t)*5)*(1-wave(clamp((t-1.42)*6)));
    const dx=clamp((mx-x)/80,-1,1)*2.3;
    at(0,-h*.5,()=>{
     for(let dir of [-1,1]){
      const ex=dir*8;
      c.beginPath();c.ellipse(ex,0,7.3,9,dir*.14,0,2*pi);c.fillStyle=ink;c.fill();
      c.beginPath();c.ellipse(ex,0,6.1,7.8,dir*.14,0,2*pi);c.fillStyle=cream;c.fill();
      c.beginPath();c.arc(ex+dx,-1,3.8,0,pi*2);c.fillStyle=ink;c.fill();box(ex+dx-1,-3,2,2,cream)
     }
    },0,1,blink)
   }
  },angle,1,z);
  // Leaves stay in this cutout's depth layer, behind all nearer plants.
  if(t<2.2)o.leaves?.forEach(([dx,dy,vx,delay,s],j)=>{
   const u=(t-delay)/1.9;if(u<0||u>1)return;
   const px=x+dx*width+vx*u+11*sin(11*u+j),py=y-o.h*dy*(1-u*u)-58*sin(pi*u);
   leaf(px,py,u*260+j*35,s*(.74+.26*cos(17*u))*smooth((1-u)*5),colors[era][j%3])
  })
 }
 const colors=[['#c99440','#969046','#d6ae5d'],['#7c9a3e','#d1be47','#568a45'],['#dd5d29','#ef942a','#b34225'],['#487565','#8ca46c','#68a992']];
 function garden(){
  if(!shower)return;
  const t=age(shower.at);
  if(t>8){shower=null;return}
  for(const [x,h,delay,a,index] of shower.buds){
   const u=clamp((t-1.05-delay)/.7),v=smooth((7.2+delay-t)/.8);
   if(!u||!v)continue;
   const z=v*(smooth(u)+.14*wave(u));
   at(x,floorY,()=>{
    line(0,0,0,-h,'#36623a',3);
    leaf(-8,-h*.45,30,.97,'#699138');leaf(8,-h*.65,-29,.9,'#94a53b');
    at(0,-h,()=>{
     for(let j=0;j<6;j++)at(0,0,()=>polygon([[-3,0],[-5,-10],[-2,-14],[4,-13],[5,-7],[2,0]],['#fff5ce','#e45035','#ffbf30','#fff0e2'][index]),j*60);
     polygon([[-5,0],[-3,-5],[3,-5],[6,0],[2,5],[-3,4]],index===2?'#81351b':'#eb9717')
    },sin(now+x)*7,smooth((u-.35)/.6))
   },a+4*sin(3*now+x),z)
  }
 }
 const api={frame,cloudOrder(e){
  const ids=clouds[e].keys();
  if(!shower?.pair||age(shower.at)>=2.8)return ids;
  const wet=i=>Number(shower.pair.includes(sky[i]));
  return [...ids].sort((a,b)=>wet(a)-wet(b))
 },paper:paperLayer,shade,orb,cloud,bird,rain,ridge,plant,garden,ground,house};
 return api
})();
