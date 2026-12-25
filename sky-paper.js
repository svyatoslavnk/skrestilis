'use strict';
// Visual gestures on the bottommost hit layer. All points live in field space.
window.skyPaper=(()=>{
 const MIN_TEAR=52;
 let active,marks=[],recent=[],busyUntil=0,serial=0,dents=[];
 function reset(){still=null;active=null;dents=[];marks=[];recent=[];busyUntil=0}
 function down(offset,ground=false){
  active={x:mx,y:my-offset,offset,seed:++serial*41,start:now,len:0,ground,path:[{x:mx,y:my-offset,s:0}]};
  active.dent=impression(mx,my-offset,ground)
 }
 // s is cumulative arc length, including turns and backtracking.
 function move(final=false){
  const m=active;if(!m)return;
  const p=m.path.at(-1),x=clamp(mx,-pad,1440+pad),y=clamp(my-m.offset,-extra-m.offset,640);
  const d=Math.hypot(x-p.x,y-p.y);
  // Require actual displacement, not the accumulated length of pointer jitter.
  if(!m.torn&&Math.hypot(x-m.x,y-m.y)>=MIN_TEAR){
   m.torn=true;
   // Always include the sample crossing the threshold.
   m.len+=d;m.path.push({x,y,s:m.len});return
  }
  if(d<(m.len?(final?.01:2):7))return;
  m.len+=d;m.path.push({x,y,s:m.len});m.edges=null
 }
 function up(){
  if(!active?.ground)move(true);
  const m=active;active=null;if(!m)return;
  m.at=now;
  if(m.torn){
   recent=recent.filter(t=>now-t<8);recent.push(now);
   m.warn=recent.length>=3;
   if(m.warn){recent=[];m.exit=exitFor(m)}
   m.signal=now+.2;
   m.fix=Math.max(now+(m.warn?2.45:2.1),Math.min(now+4.5,busyUntil));
   m.duration=.31+m.len/480;
   busyUntil=m.fix+m.duration+.44;m.end=busyUntil+3.1;
  }else return releaseDent(m.dent);
  marks.push(m);if(marks.length>10)marks.shift()
 }
 // Each press owns one footprint. While the pointer is held, temporarily
 // replace nearby impressions; a drag can still turn into a tear.
 const stamps=[];
 function recess(g,weight){
  // The compressed sheet casts a short shadow just inside the upper edge.
  g.save();g.globalAlpha=weight;
  g.translate(127,124);g.scale(1.05,.86);g.rotate(-.16);
  const lip=g.createRadialGradient(0,-8,6,0,0,82);
  lip.addColorStop(0,'rgba(0,0,0,.24)');lip.addColorStop(.54,'rgba(0,0,0,.26)');
  lip.addColorStop(.74,'rgba(0,0,0,.09)');lip.addColorStop(1,'transparent');
  g.fillStyle=lip;g.fillRect(-90,-90,180,180);
  g.restore()
 }
 function stamp(index){
  if(stamps[index])return stamps[index];
  if(index<0||index>=4)return;
  const atlas=asset('PaperDents');if(!atlas.naturalWidth)return;
  const tile=document.createElement('canvas'),n=256;
  tile.width=tile.height=n;
  const g=tile.getContext('2d'),w=atlas.naturalWidth/2,h=atlas.naturalHeight/2;
  g.imageSmoothingQuality='high';
  // Neutral grey has no effect in hard-light mode. Keep the sky grain
  // and its local colour, adding only shading from the folded paper.
  g.filter='brightness(.94444) contrast('+[3.5,2.55,3.8,2.2][index]+') invert(1)';
  g.drawImage(atlas,index%2*w,(index>>1)*h,w,h,0,0,n,n);
  g.filter='none';
  // A soft contact shadow stays inside the crease as the paper recovers.
  recess(g,1.26);
  g.globalCompositeOperation='destination-in';
  const mask=g.createRadialGradient(128,128,60,128,128,122);
  mask.addColorStop(0,'black');mask.addColorStop(.44,'#000c');mask.addColorStop(1,'transparent');
  g.fillStyle=mask;g.fillRect(0,0,n,n);
  return stamps[index]=tile
 }
 function pressure(d){
  const age=now-d.start;
  const push=lerp(d.from,d.peak,smooth(age/.115));
  if(d.release==null)return push;
  const t=clamp((now-d.release)/1.85);
  return push*(1-smooth(t**.72))
 }
 function impression(x,y,ground){
  let nearest,dist=Infinity;
  for(const d of dents){
   if(d.ground!==ground||d.end<=now)continue;
   const r=Math.hypot((d.x-x)/84,(d.y-y)/72);
   if(r<1&&r<dist){dist=r;nearest=d}
  }
  const from=nearest?pressure(nearest):0;
  // Suppress tiny pointer drift on repeated presses, keeping the folds fixed.
  if(dist<.16){x=nearest.x;y=nearest.y}
  const index=nearest?.index??((serial-1)%4);
  return {x,y,ground,index,angle:nearest?.angle??(14*sin(serial*4.18)),
   from,peak:nearest?1:.86,start:now,release:null,end:Infinity}
 }
 function touches(a,b){
  return a.ground===b.ground&&Math.hypot((a.x-b.x)/84,(a.y-b.y)/72)<1
 }
 function releaseDent(d){
  d.release=Math.max(now,d.start+.12);d.end=d.release+1.85;
  dents=dents.filter(old=>old.end>now&&!touches(old,d));
  dents.push(d)
 }
 function drawDent(d,edgeY){
  const strength=pressure(d),tile=stamp(d.index);
  if(!tile||strength<=0)return;
  c.save();
  if(edgeY){
   c.beginPath();c.moveTo(d.x-55,d.y+55);
   for(let x=d.x-55;x<=d.x+55;x+=2)c.lineTo(x,edgeY(x));
   c.lineTo(d.x+55,d.y+55);c.clip()
  }
  at(d.x,d.y,()=>{
   c.globalCompositeOperation='hard-light';
   alpha(.75*strength,()=>c.drawImage(tile,-43,-35,86,70))
  },d.angle,.9+.1*strength,.83+.17*strength);
  c.restore()
 }
 function paintDents(ground,edgeY){
  const live=active&&!active.torn&&active.ground===ground?active.dent:null;
  for(const d of dents)if(d.ground===ground&&(!live||!touches(d,live)))drawDent(d,edgeY);
  if(live)drawDent(live,edgeY)
 }
 function along(m,s){
  const p=m.path;let i=0,j=p.length-1;
  while(j-i>1){const mid=(i+j)>>1;if(p[mid].s<s)i=mid;else j=mid}
  const a=p[i],b=p[j],t=clamp((s-a.s)/(b.s-a.s));
  return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)}
 }
 function direction(m,s,span){
  const a=along(m,s-span),b=along(m,s+span);
  return Math.atan2(b.y-a.y,b.x-a.x)
 }
 // Sample the paper in stroke space. Stable fibres stay on the same spot
 // when the slit opens around the hand or is closed by the tape.
 const tearScale=m=>clamp(Math.sqrt(m.len/125),.43,1.35);
 function edge(m){
  const out=[],pitch=.72,n=Math.ceil(m.len/pitch);
  let seed=m.seed;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  function grain(step){
   let a=rand(),b=rand(),end=step;
   return s=>{
    if(s>=end){a=b;b=rand();end+=step}
    return 2*lerp(a,b,(s-end+step)/step)-1
   }
  }
  const drift=grain(21),crease=grain(5.3),angle=grain(2.4),gap=grain(16);
  function face(){
   const peel=grain(14),chips=grain(4.3),fur=grain(1.7);
   return s=>{
    const f=fur(s),flake=chips(s),lift=peel(s);
    const inner=.48*flake+.31*f+.42*(rand()-.5);
    const width=clamp(2.1+1.23*lift+.74*flake+.54*f+.88*(rand()-.5),.64,4.35);
    const fuzz=rand();
    return {inner,width,lip:width*(.36+.64*rand()),fuzz:fuzz>.87?.52+rand()*1.34:0,lean:rand()*2.2-1.1}
   }
  }
  const front=face(),back=face();
  for(let i=0;i<=n;i++){
   const s=Math.min(m.len,i*pitch),p=along(m,s),r=direction(m,s,5);
   const k=smooth(Math.min(s,m.len-s)/Math.min(43,m.len*.5))**.35;
   const noise=2.65*drift(s)+1.08*crease(s)+.58*angle(s)+.5*(rand()-.5);
   out.push({x:p.x,y:p.y,s,dx:-sin(r)*k,dy:cos(r)*k,noise,gap:gap(s)*.97,front:front(s),back:back(s)})
  }
  return out
 }
 function outlineFor(cut){
  const {m,pull,open}=cut,pts=m.edges??=edge(m),scale=tearScale(m);
  const outline=[];
  for(const p of pts){
   if(p.s<pull-8)continue;
   const v=pull?smooth((p.s-pull+7)/8):1;
   const spread=open?open*6*m.exit.z*smooth(1-Math.abs(p.s-m.exit.s)/(42*m.exit.z)):0;
   const jitter=p.noise*Math.min(1,scale),gap=p.gap*scale+spread;
   outline.push({s:p.s,x:p.x,y:p.y,dx:p.dx*v,dy:p.dy*v,scale,
    left:jitter-gap-p.front.inner,right:jitter+gap+p.back.inner,front:p.front,back:p.back})
  }
  if(open)cut.lip=nearEdge(outline,m.exit);
  return outline
 }
 // Join each depth across all currently open branches before filling.
 // The inner boundary also clips the wrist against the exact torn edge.
 function contours(cuts){
  const rim=new Path2D(),pulp=new Path2D(),hole=new Path2D(),core=new Path2D(),fibres=new Path2D();
  for(const cut of cuts){
   if(cut.pull===cut.m.len)continue;
   const pts=outlineFor(cut);
   function point(p,sign,first){
    const f=sign===1?p.back:p.front;
    const d=sign===1?p.right+3.6*p.scale:p.left-3.6*p.scale;
    const x=p.x+p.dx*d,y=p.y+p.dy*d;
    const vx=p.dx*sign,vy=p.dy*sign;
    const thick=.55+.45*p.scale;
    function trace(path,offset){
     const u=x+vx*offset,v=y+vy*offset;
     if(first)path.moveTo(u,v);else path.lineTo(u,v)
    }
    trace(rim,f.width*thick);
    trace(pulp,f.lip*thick);
    trace(hole,0);
    trace(core,-Math.min(1.2*p.scale,.75+.35*vy+.19*f.inner));
    if(f.fuzz){
     const root=f.width*.38,barb=f.fuzz*.24;
     fibres.moveTo(x+vx*root+vy*barb,y+vy*root-vx*barb);
     fibres.lineTo(x-vx*f.fuzz-vy*f.lean,y-vy*f.fuzz+vx*f.lean);
     fibres.lineTo(x+vx*root-vy*barb,y+vy*root+vx*barb);
     fibres.closePath()
    }
   }
   for(let i=0;i<pts.length;i++)point(pts[i],-1,i===0);
   for(let i=pts.length-1;i>=0;i--)point(pts[i],1,false);
   for(const path of [rim,pulp,hole,core])path.closePath()
  }
  return {rim,pulp,hole,core,fibres}
 }
 let paperFill,still;
 function split(cuts){
  if(!cuts.some(cut=>cut.pull<cut.m.len))return;
  const fixed=cuts.every(({m,pull,open})=>m.at&&!open&&!pull);
  if(!fixed||!still||cuts.length!==still.marks.length||cuts.some(({m},i)=>m!==still.marks[i])){
   still={marks:fixed?cuts.map(({m})=>m):[],paths:contours(cuts)}
  }
  const {rim,pulp,hole,core,fibres}=still.paths;
  const paper=asset('Ivory');
  if(!paperFill&&paper.naturalWidth)paperFill=c.createPattern(paper,'repeat');
  const transform=c.getTransform(),z=Math.hypot(transform.a,transform.b);
  c.save();
  c.shadowColor='#28140791';c.shadowBlur=2.65*z;c.shadowOffsetX=.35*z;c.shadowOffsetY=1.6*z;
  c.fillStyle=paperFill||'#e3d6c1';c.fill(rim);
  c.shadowColor='transparent';
  c.fillStyle='#efece398';c.fill(rim);
  c.fillStyle='#fffff6cf';c.fill(pulp);
  c.fillStyle='#6b594b';c.fill(hole);
  c.fillStyle='#231d1b';c.fill(core);
  c.clip(hole);c.fillStyle='#fffae9cc';c.fill(fibres);
  c.restore()
 }
 // Find room for the wrist, palm and fingertip arc, once on release.
 // Sample in viewport space so panels, clouds and the close-up house count.
 function exitFor(m){
  const yMin=64-extra-m.offset;
  const obstacles=zones.slice(zones.findIndex(z=>z.id==='scene:paper')+1);
  function cost(x,y){
   if(x<6-pad||x>1434+pad||y<yMin||y>640)return 9;
   y+=m.offset;
   for(const z of obstacles){
    if(x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h&&(!z.contains||z.contains(x,y)))return 3
   }
   return 0
  }
  let best={score:Infinity};
  const n=2*clamp(Math.ceil(m.len/36),3,18);
  for(let i=0;i<=n;i++){
   const s=m.len*(.04+.92*i/n),p=along(m,s);
   const span=Math.min(27,s,m.len-s);
   const l=along(m,s-span),right=along(m,s+span);
   const distance=Math.hypot(right.x-l.x,right.y-l.y);
   const bend=1-distance/(2*span);
   const base=cost(p.x,p.y)*5+Math.abs(i/n-.5)*3+15*bend;
   if(base>=best.score)continue;
   // The wrist can only exit through one of the two faces of this seam.
   const tangent=direction(m,s,Math.min(span,16));
   for(const side of [1,-1]){
    const dx=side*cos(tangent),dy=side*sin(tangent);
    const angle=Math.atan2(dy,dx)*180/pi;
    const size=clamp(distance/43,.38,1);
    // Include the curved reach and the two extremes of the fingertip,
    // as well as the straight trajectory while the hand is entering.
    const bend=dy*Math.min(1,1+dx);
    const probes=[[-16,0],[16,0],[-26,-47],[28,-47],[12,-103]];
    for(const beat of [-.7,.7]){
     const palm=(-40*bend+8*beat)*pi/180,finger=palm+(-12*bend+18*beat)*pi/180;
     const x=52*sin(palm)+10*cos(palm),y=-10-52*cos(palm)+10*sin(palm);
     probes.push([x-22,y],[x+22,y],[x+44*sin(finger),y-44*cos(finger)])
    }
    for(const z of [size,size*.82,size*.68]){
     let score=base+(1-dx)*.95+(1-z)*8;
     if(score>=best.score)continue;
     for(const [x,y] of probes){
      score+=cost(p.x+z*(x*dx-y*dy),p.y+z*(x*dy+y*dx));
      if(score>=best.score)break
     }
     if(score<best.score)best={...p,s,score,angle,z,side,dx,dy,bend}
    }
   }
  }
  return best
 }
 // Trace the near edge of the player's stroke in wrist coordinates.
 // Ignore the rest of the slit if it folds back over itself.
 function nearEdge(pts,exit){
  const {x,y,s,dx,dy,side,z}=exit;
  const lip=[];
  for(let i=0;i<pts.length;i++){
   const p=pts[side>0?i:pts.length-1-i];
   if(Math.abs(p.s-s)>40*z+3)continue;
   const d=side>0?p.right+3.6*p.scale:p.left-3.6*p.scale;
   const u=p.x+p.dx*d-x,v=p.y+p.dy*d-y;
   const along=u*dx+v*dy,depth=v*dx-u*dy;
   if(lip.length&&along<=lip.at(-1)[0])continue;
   lip.push([along,depth])
  }
  return lip
 }
 // Pose the original cutout from cuff to fingertip. Integrating along
 // each joint keeps the palm rigid and the underside of the wrist rooted.
 const rigCanvas=document.createElement('canvas'),rig=rigCanvas.getContext('2d');
 rigCanvas.width=rigCanvas.height=600;
 function poseHand(wrist,knuckle,tip){
  const sheet=asset('SkyHands');if(!sheet.naturalWidth)return;
  rig.setTransform(1,0,0,1,0,0);rig.clearRect(0,0,600,600);
  rig.translate(300,520);rig.scale(.5,.5);
  rig.imageSmoothingQuality='medium';
  let row=852,angle=0;
  // Short, overlapping spans on the curved parts prevent hairline gaps.
  // Change pivot to the index finger above the curled fingers.
  function span(end,to=angle,steps=1,pivot=168){
   const h=(row-end)/steps,d=(to-angle)/steps;
   for(let j=0;j<steps;j++){
    const a=angle+d*.5;
    rig.rotate(a);
    const seam=steps>1?Math.abs(d)*(pivot===168?132:51)*.65+1.6:1;
    const top=Math.max(0,row-h-seam),bottom=Math.min(852,row+seam);
    rig.drawImage(sheet,123,76+top,382,bottom-top,-pivot,top-row,382,bottom-top);
    rig.translate(0,-h);rig.rotate(-a);
    row-=h;angle+=d
   }
  }
  span(747);
  span(575,wrist,24);
  span(278);
  rig.translate(72*cos(angle),72*sin(angle));
  span(184,wrist+knuckle,14,240);
  span(135,angle,1,240);
  span(92,angle+tip,7,240);
  span(0,angle,1,240);
  return rigCanvas
 }
 function scold(m,t,lip){
  const reach=smooth((t-.085)/.42)*(1-smooth((t-1.6)/.39));
  if(!reach)return;
  const {x,y,angle,z,bend}=m.exit;
  const turn=smooth((t-.27)/.34)*(1-smooth((t-1.48)/.26));
  const pulse=u=>sin(2*pi*u)*sin(pi*u);
  const beat=t=>pulse(clamp((t-.51)/.53))+.86*pulse(clamp((t-.98)/.55));
  const wrist=beat(t),finger=beat(t-.048),rad=pi/180;
  const posed=poseHand((-32*bend*turn+6*wrist)*rad,(-9*bend*turn+16*finger)*rad,(-3*turn+4*beat(t-.08))*rad);
  if(!posed)return;
  const settle=2.2*sin(22*Math.max(0,t-.49))*Math.exp(-6*Math.max(0,t-.49));
  at(x,y,()=>{
   c.beginPath();c.moveTo(-180,-180);c.lineTo(-180,-12);
   for(const [u,w] of lip)c.lineTo(u,w);
   c.lineTo(180,-12);c.lineTo(180,-180);c.closePath();c.clip();
   // Only the forearm translates through the paper. Motion at the finger
   // trails the wrist so the admonishing gesture has two distinct beats.
   at(0,0,()=>{
    c.shadowColor='#220e0660';c.shadowBlur=3*scale;c.shadowOffsetY=2*scale;
    const unit=121/426;
    c.drawImage(posed,-300*unit,136-117*reach-settle-520*unit,600*unit,600*unit)
   },-8*bend*turn+2*wrist,z,z)
  },angle)
 }
 // Sample at equal distances, independent of the pointer event rate.
 // Local averaging rounds the axis of the tape, not the underlying tear.
 const deltaAngle=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
 function layOutTape(m){
  const h=clamp(23*tearScale(m)+m.len*.014,12,39),margin=h*.46;
  const count=Math.ceil(m.len/1.35),step=m.len/count;
  const nodes=[],folds=[];
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(let i=0;i<=count;i++){
   const s=i*step,p=along(m,s),r=Math.min(h*.59,s,m.len-s);
   let x=p.x,y=p.y;
   for(let j=1;j<=6;j++){
    const a=along(m,s-j*r/6),b=along(m,s+j*r/6),w=(7-j)/7;
    x+=(a.x+b.x)*w;y+=(a.y+b.y)*w
   }
   x/=7;y/=7;
   left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
   nodes.push({x,y,s})
  }
  const span=Math.max(1,Math.round(h*.7/step));
  for(let i=0;i<=count;i++){
   const p=nodes[i],a=nodes[Math.max(0,i-2)],b=nodes[Math.min(count,i+2)];
   p.r=Math.atan2(b.y-a.y,b.x-a.x);
   const l=nodes[Math.max(0,i-span)],r=nodes[Math.min(count,i+span)];
   const incoming=Math.atan2(p.y-l.y,p.x-l.x),outgoing=Math.atan2(r.y-p.y,r.x-p.x);
   p.bend=deltaAngle(incoming,outgoing);
   p.axis=incoming+p.bend/2;
   p.weight=Math.abs(p.bend)*smooth(Math.min(i,count-i)/(.72*span))
  }
  // One compression zone per turn. Shallow arcs stay flat. At tight bends
  // wrinkles fan out from the inside edge towards the stretched edge.
  for(let i=1;i<count;i++){
   const p=nodes[i];
   if(p.weight<.34||p.weight<nodes[i-1].weight||p.weight<=nodes[i+1].weight)continue;
   p.pressAt=p.s+h*Math.min(1.46,.45+.25*p.weight**2);
   const last=folds.at(-1);
   if(last&&p.s-last.s<h*.94&&last.bend*p.bend>0){
    if(last.weight>=p.weight)continue;
    folds.pop()
   }
   folds.push(p)
  }
  const x=Math.floor(left-h),y=Math.floor(top-h);
  const w=Math.ceil(right+h-x),height=Math.ceil(bottom+h-y);
  const density=Math.min(2.5,Math.sqrt(2350000/(w*height)));
  const sheet=document.createElement('canvas');
  sheet.width=Math.ceil(w*density);sheet.height=Math.ceil(height*density);
  const g=sheet.getContext('2d');
  g.imageSmoothingQuality='medium';
  return {h,margin,nodes,folds,sheet,g,x,y,density,next:0,crease:0}
 }
 // A ridge has a narrow lit face and a longer shaded return. Draw only
 // over tape already on the sky, including at a self-intersection.
 function wrinkle(t,p){
  const {g,density:d,h}=t,side=Math.sign(p.bend);
  const strength=smooth((p.weight-.30)/.96);
  const tight=smooth((p.weight-1.42)/1.05);
  const depth=clamp(.47/cos(Math.min(2.55,p.weight)*.5)-.08,.44,1.04);
  g.save();g.setTransform(d,0,0,d,-d*t.x,-d*t.y);
  g.translate(p.x,p.y);g.rotate(p.axis);g.scale(h,h*side);
  g.globalCompositeOperation='source-atop';
  function ridge(root,lean,tip,width,power){
   g.save();g.translate(root,depth+.07);g.rotate(lean*(1-.66*tight));
   const len=depth+.07-tip;
   const light=g.createLinearGradient(-width,0,width,0);
   light.addColorStop(0,'#70411700');
   light.addColorStop(.29,'#70411740');
   light.addColorStop(.5,'#673c15ac');
   light.addColorStop(.54,'#fffbe8f5');
   light.addColorStop(.73,'#fff3d476');
   light.addColorStop(1,'#fff9e600');
   g.globalAlpha=power*(1-.23*tight);g.fillStyle=light;
   g.beginPath();g.moveTo(0,.06);
   g.lineTo(-width,-len*(.06+.33*tight));g.lineTo(-width*.73,-len*.49);
   g.lineTo(0,-len);g.lineTo(width*.64,-len*.47);g.lineTo(width,-len*(.06+.33*tight));
   g.closePath();g.fill();g.restore()
  }
  ridge(.025,.16,-.03-.30*strength,.165+.07*strength,.9*strength);
  if(strength>.3)ridge(-.025,-.32,.08-.23*strength,.14,(strength-.3)*.95);
  if(strength>.75)ridge(.115,.47,.03,.13,(strength-.75)*1.7);
  g.restore()
 }
 // Sweep adjacent cross-sections of the roll onto one cached surface.
 // Extra samples on the outside of a corner close the fan between normals.
 function sweep(t,a,b,atlas,len){
  const {g,h,density:d,margin}=t;
  const dr=deltaAngle(a.r,b.r),travel=Math.hypot(b.x-a.x,b.y-a.y);
  const span=travel+Math.abs(dr)*h*.5;
  const n=Math.max(1,Math.ceil(span/1.75)),width=span/n+1.15/d;
  const rate=175/h;
  for(let j=0;j<n;j++){
   const k=(j+.5)/n,r=a.r+dr*k,s=lerp(a.s,b.s,k);
   const x=lerp(a.x,b.x,k)-t.x,y=lerp(a.y,b.y,k)-t.y;
   const start=(s+margin)*rate,end=(len+margin-s)*rate;
   const u=start<68?40+start:end<68?1212-end:1144-Math.abs((start-68)%2072-1036);
   const sw=Math.min(width*rate,35),cs=cos(r)*d,sn=sin(r)*d;
   g.setTransform(cs,sn,-sn,cs,x*d,y*d);
   g.drawImage(atlas,u-sw/2,1038,sw,175,-width/2,-h/2,width,h)
  }
 }
 function tape(m,pull){
  const atlas=asset('SkyHands');if(!atlas.naturalWidth)return;
  const t=m.roll??=layOutTape(m);
  const {nodes,folds,margin,sheet,x,y,density:d}=t;
  const n=nodes.length,last=nodes[n-1];
  function cap(p,dir){
   return {s:p.s+dir*margin,x:p.x+dir*margin*cos(p.r),y:p.y+dir*margin*sin(p.r),r:p.r}
  }
  if(!t.next){sweep(t,cap(nodes[0],-1),nodes[0],atlas,m.len);t.next=1}
  while(t.next<n&&nodes[t.next].s<=pull+.001){
   sweep(t,nodes[t.next-1],nodes[t.next],atlas,m.len);t.next++;
   while(t.crease<folds.length&&folds[t.crease].pressAt<nodes[t.next-1].s)wrinkle(t,folds[t.crease++])
  }
  if(t.next===n&&pull>=m.len){
   const progress=smooth((now-m.fix-.19-m.duration)/.11);
   const end=cap(last,progress);
   if(progress>0)sweep(t,t.tail||last,end,atlas,m.len);
   t.tail=end;
   if(progress===1){
    t.next++;
    while(t.crease<folds.length)wrinkle(t,folds[t.crease++])
   }
  }
  c.save();
  c.shadowColor='#43230980';c.shadowOffsetY=1.4*scale;c.shadowBlur=2*scale;
  c.globalAlpha*=.94;c.drawImage(sheet,x,y,sheet.width/d,sheet.height/d);
  c.restore()
 }
 function hand(m,t,pull){
  const reach=smooth(t/.23)*(1-smooth((t-.19-m.duration)/.32));
  if(reach<=0)return;
  const length=clamp(m.len*.68,63,108),tip=along(m,pull),r=direction(m,pull,25);
  at(tip.x,tip.y,()=>{
   at(-length*reach,5,()=>{
    c.beginPath();c.rect(-length,-length,length*2,length);c.clip();
    c.shadowColor='#20171270';c.shadowBlur=4;c.shadowOffsetY=2;
    img('SkyHands',-length*.21,-length*reach,length*.44,length,[762,79,383,850])
   },90-9*(1-reach))
  },r*180/pi)
 }
 function network(strokes){
  const cuts=strokes.map(m=>{
   const f=now-m.fix,t=now-m.signal;
   const warn=m.warn&&t>0&&t<2.1;
   const palm=sin(pi*clamp((t-.21)/.34))+sin(pi*clamp((t-1.57)/.32));
   const open=warn?smooth(t/.27)*smooth((2.1-t)/.21)*(.82+.6*palm):0;
   const pull=f>.19?m.len*smooth((f-.19)/m.duration):0;
   return {m,f,t,open,pull}
  });
  // Tape seals every branch under the applied length. Keep hands on top.
  split(cuts);
  for(const {m,pull} of cuts)if(pull)alpha(smooth((m.end-now)/.86),()=>tape(m,pull));
  for(const {m,f,t,lip,pull} of cuts){
   if(lip)scold(m,t,lip);
   if(f>=0&&f<m.duration+.51)hand(m,f,pull)
  }
 }
 function ground(enabled,top,height,edgeY){
  const offset=layerY;
  if(enabled)hot('scene:soil',-pad,top,1440+pad*2,height,null,{
   contains:(x,y)=>y-offset>=edgeY(x),
   scenery:{down:()=>down(offset,true),up}
  });
  paintDents(true,edgeY)
 }
 function paint(enabled){
  if(enabled){
   const offset=layerY;
   hot('scene:paper',-pad,-extra-offset,1440+pad*2,640+extra+offset,null,{
    scenery:{down:()=>down(offset),up,move}
   })
  }
  if(active&&(!enabled||!press?.scenery))active=null;
  if(enabled&&!stamps.length)asset('PaperDents');
  if(dents.length)dents=dents.filter(d=>d.end>now);
  paintDents(false);
  marks=marks.filter(m=>m.end>now);
  if(!marks.length&&!active?.torn)return;
  asset('SkyHands');
  const strokes=marks.slice();
  if(active?.torn)strokes.push(active);
  if(strokes.length)network(strokes)
 }
 return {reset,paint,ground,stamp,drawDent}
})();


