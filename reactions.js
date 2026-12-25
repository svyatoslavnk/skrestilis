'use strict';
// Hover poses use the same local coordinates, HD sheet and baseline as sprite().
// The visible hit zone is chosen after all the HUD and marker zones are known.
const pets=(()=>{
 const durations=[3.56,2.34,2.34,2.38,2.14,2.04,2.72,2.88,1.88,1.86];
 const sounds={0:['howl',.32],3:['growl',.04],5:['rhino',.14]};
 let focus=null,entered=0,played=false,act=null,lastSound=-5;
 const valid=()=>phase==='plan'&&!b&&!modal&&!paused&&!press&&!aim&&selected<0&&donor<0&&offer<0;
 function release(){
  if(!act?.caught)return;
  mx=act.rawX;my=act.rawY;act.caught=false
 }
 function cancel(){
  const held=!!act?.caught;
  release();act=focus=null;played=false;return held
 }
 function limit(){
  const a=act;if(!a?.caught)return;
  const dx=a.rawX-a.mouthX,dy=a.rawY-a.mouthY;
  const k=Math.min(1,a.range/Math.max(.001,Math.hypot(dx,dy)));
  mx=a.mouthX+dx*k;my=a.mouthY+dy*k
 }
 function pointer(){
  if(!act?.caught)return;
  act.rawX=mx;act.rawY=my;limit()
 }
 function update(){
  if(!valid()){cancel();return}
  const a=act;
  if(a){
   const t=now-a.start;
   if(a.seen!==now||t>=durations[a.id]){release();act=null}
   else{
    const cue=sounds[a.id];
    if(cue&&!a.sounded&&t>=cue[1]){
     if(now>lastSound){Foley.play(cue[0],.975+Math.random()*.05);lastSound=now+(a.id===0?2.75:.8)}
     a.sounded=true
    }
    if(a.caught)return
   }
  }
  const u=hit()?.pet;
  if(u!==focus){focus=u;entered=now;played=false}
  if(!u||played||act||now-entered<1.05)return;
  played=true;
  act={u,id:u.f,start:now,aimX:mx,aimY:my,seen:now}
 }
 // Each rig cuts just the moving pieces out of the first neutral pose.
 const masks=[
  [[-12,-77,56,-77,56,-21,-12,-21]],
  [[5,-66,8,-73,15,-74,19,-68,20,-55,19,-45,20,-38,22,-24,28,-11,30,2,14,2,13,-13,7,-24,2.4,-39,6,-47,5,-59]],
  [[22,-26,20,-21,23,-14,21,-10,47,-12,47,-38,24,-33],
   [-42,-16,-35,-18,-30,-17,-25,-15,-19,-10,-14,-9,-14,2,-44,2],
   [9,-15,14,-18,18,-20,22,-18,25,-14,29,-11,29,2,6,2]],
  [[-4,-80,68,-80,68,-24,-4,-24]],
  [[-39,-31,-42,-23,-61,-19,-64,-80,0,-80,0,-40,-32,-37]],
  [[32,-80,29,-63,29,-48,30,-32,34,-20,80,-19,80,-82],
   [-4,-55,2,-63,12,-65,20,-58,22,-43,18,-31,13,-25,7,-14,5,-8,7,3,-13,3,-12,-6,-7,-19,-6,-29,-6,-41]],
  [[38,-53,49,-49,53,-47,53,2,29,2,31,-53]],
  [[21,-26,17,-22,15,-18,20,-17,50,-37,49,-40,42,-37,32,-34]],
  [[-21,-40,-20,-29,-21,-23,-24,-19,-28,-16,-31,-15,-67,-5,-72,-44]],
  [[16,-23,20,-19,26,-16,35,-15,37,2,57,1,55,-32,47,-33,41,-33,33,-29,28,-25]]
 ];
 function surface(){
  const el=document.createElement('canvas');el.width=840;el.height=584;
  const g=el.getContext('2d');g.setTransform(4,0,0,4,392,536);return g
 }
 function path(points){
  const p=new Path2D();p.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)p.lineTo(points[i],points[i+1]);
  p.closePath();return p
 }
 function slice(g,src,p){
  g.save();g.clip(p);g.drawImage(src,-98,-134,210,146);g.restore()
 }
 function rig(id,im,w,ox,oy,tw,th,cw,ch){
  const base=surface(),paper=surface(),pieces=[],src=base.canvas;
  base.drawImage(im,0,0,tw*w,th*w,ox-cw/2,oy-ch/2-70,tw,th);
  // Preserve the base of each joint underneath its moving piece.
  const bridges={
   1:[-2,-63,8,-74,16,-74,21,-69,20,-55,16,-52,11,-49,5,-46,0,-44,-2,-44],
   2:[-38,-25,16,-28,20,-20,16,-15,10,-11,5,-9,-13,-9,-19,-11,-30,-17,-38,-18],
   4:[-46,-31,-35,-31,-36,-21,-44,-21],
   5:[-10,-57,0,-66,20,-69,28,-67,32,-62,36,-55,38,-49,38,-40,34,-35,25,-30,10,-29,1,-26,-9,-25],
   8:[-31,-31,-21,-33,-18,-17,-25,-14,-30,-16],
   9:[19,-33,28,-38,28,-30,20,-24,14,-24]
  };
  const piece=points=>{
   const g=surface();slice(g,src,path(points));return g.canvas
  };
  paper.drawImage(src,-98,-134,210,146);
  for(const points of masks[id]){
   const p=path(points);
   pieces.push(piece(points));
   paper.save();paper.globalCompositeOperation='destination-out';paper.fill(p);paper.restore()
  }
  if(id===1){
   paper.clearRect(2,-40,15,42);
   paper.save();paper.globalCompositeOperation='destination-out';
   paper.fill(path([-3,-43,0,-44,5,-46,11,-49,16,-52,16,-39,-3,-39]));paper.restore()
  }
  if(id===5)paper.clearRect(-12,-19,5,21);
  if(id===2){
   paper.clearRect(18,-19,16,21);
   paper.save();paper.globalCompositeOperation='destination-out';
   paper.fill(path([19,-18,24,-29,33,-29,37,-12,28,-10]));paper.restore()
  }
  if(bridges[id])slice(paper,src,path(bridges[id]));
  if(id===0){
   // Leave the cheek on the head and extend the mandible under it.
   // The two layers must overlap even at maximum opening.
   const jaw=[41,-52,42,-53,47,-51.5,53,-51,55,-47,42,-46];
   pieces.push(piece([37,-53,42,-53,47,-51.5,53,-51,55,-47,42,-48,39,-49,37,-51]));
   const g=pieces[0].getContext('2d');g.globalCompositeOperation='destination-out';g.fill(path(jaw))
  }
  if(id===4){
   const tip=[-40,-75,-40,-67,-38,-61,-36,-57,-23,-43,-6,-45,-6,-76];
   pieces.push(piece(tip));
   const g=pieces[0].getContext('2d');g.globalCompositeOperation='destination-out';g.fill(path(tip))
  }
  if(id===6)pieces.push(piece([34,-64,40,-66,46,-59,55,-55,67,-53,85,-57,85,-39,63,-40,51,-45,42,-51]));
  if(id===9)pieces.push(piece([12,-24,19,-33,30,-40,29,-34,22,-21,18,-18]));
  return {body:paper.canvas,pieces,stage:surface()}
 }
 // Skin the original HD paper to shared vertices. Each triangle samples only
 // its own source rectangle. A subpixel bleed covers canvas clip antialiasing.
 function skin(g,im,x0,y0,x1,y1,n,m,point){
  const w=(x1-x0)/n,h=(y1-y0)/m;
  function tri(A,B,C,x,y,sign){
   const ux=(B[0]-A[0])/(sign*w),uy=(B[1]-A[1])/(sign*w);
   const vx=(C[0]-A[0])/(sign*h),vy=(C[1]-A[1])/(sign*h);
   if(ux*vy-uy*vx<.015)return;
   g.save();
   g.transform(ux,uy,vx,vy,A[0],A[1]);
   const e=.29;
   g.beginPath();g.moveTo(-sign*e,-sign*e);
   g.lineTo(sign*(w+e*2.7),-sign*e);g.lineTo(-sign*e,sign*(h+e*2.7));g.closePath();g.clip();
   const l=sign>0?0:-w,t=sign>0?0:-h;
   g.drawImage(im,(x+l+97)*4,(y+t+133)*4,(w+2)*4,(h+2)*4,l-1,t-1,w+2,h+2);
   g.restore()
  }
  let prev;
  for(let j=0;j<=m;j++){
   const y=y0+j*h,row=[];
   for(let i=0;i<=n;i++){
    const x=x0+i*w;
    row.push(point(x,y,j));
    if(i&&j){
     tri(prev[i-1],prev[i],row[i-1],x-w,y-h,1);
     tri(row[i],row[i-1],prev[i],x,y,-1)
    }
   }
   prev=row
  }
 }
 // The cross-sections rotate around a curved centre line. Integrate along
 // the original length so a tight bend never separates neighbouring rings.
 function bend(g,im,left,right,top,bottom,count,axis,angle,length){
  let x=axis(top),y=top,theta=angle(top),step=(bottom-top)/count;
  skin(g,im,left,top,right,bottom,2,count,(u,v,j)=>{
   if(u===left&&j){
    const l=v-step,mid=(l+v)/2,r=angle(mid),dx=axis(v)-axis(l),dy=step*length(mid);
    x+=dx*cos(r)-dy*sin(r);y+=dx*sin(r)+dy*cos(r);theta=angle(v)
   }
   const dx=u-axis(v);
   return [x+cos(theta)*dx,y+sin(theta)*dx]
  })
 }
 function turn(x,y,cx,cy,r){
  const u=x-cx,v=y-cy;
  return [cx+cos(r)*u-sin(r)*v,cy+sin(r)*u+cos(r)*v]
 }
 function pose(a,g,body,pieces,t,px,py){
  const show=im=>g.drawImage(im,-98,-134,210,146);
  const joint=(x,y,degrees,fn,dx=0,dy=0,sx=1,sy=1)=>{
   g.save();g.translate(x+dx,y+dy);g.rotate(degrees*pi/180);g.scale(sx,sy);g.translate(-x,-y);
   fn();g.restore()
  };
  const part=(i,x,y,degrees,dx=0,dy=0,sx=1,sy=1)=>joint(x,y,degrees,()=>show(pieces[i]),dx,dy,sx,sy);
  const pulse=(rise,fall,at=0,end=durations[a.id])=>smooth((t-at)/rise)*smooth((end-t)/fall);
  const bump=(center,width)=>Math.exp(-(((t-center)/width)**2));
  switch(a.id){
   case 0:{
    // Local axes follow the cervical spine from the withers to the skull.
    // Bend each cross-section as one unit. Beyond the arc the skull is rigid.
    const neck=pulse(.49,.53,0,3.54),head=pulse(.48,.53,.105,3.41);
    const hold=pulse(.88,.97,.45,3.02),jaw=pulse(.27,.44,.28,3.15);
    const nod=(-12*neck-45*head-2*hold)*pi/180;
    const length=28,offset=2.3;
    function lift(x,y){
     const u=x-12.1,v=y+40.2,s=.8*u-.6*v,across=.6*u+.8*v;
     if(s<=0||Math.abs(nod)<.00001)return [x,y];
     const angle=nod*Math.min(s/length,1),radius=length/nod,tip=Math.max(0,s-length);
     // Fur under the jaw lies flatter as the neck straightens.
     const taper=2.5*head*smooth(s/12)*smooth((27-s)/10);
     const w=across+offset-taper*smooth((across+5)/16);
     const a=sin(angle)*(radius-w)+tip*cos(angle);
     const b=w-offset+(1-cos(angle))*(radius-w)+tip*sin(angle);
     const arch=head*smooth(s/14)*smooth((length-s)/12);
     return [12.1+.8*a+.6*b-3.2*arch,-40.2-.6*a+.8*b-1.25*arch]
    }
    show(body);
    const [jx,jy]=lift(39,-52);
    joint(39,-52,nod*180/pi+14*jaw,()=>show(pieces[1]),jx-39,jy+52,1,1+.21*jaw);
    skin(g,pieces[0],-12,-77,56,-21,17,14,lift);
    break
   }
   case 1:{
    show(body);
    const h=pulse(.54,.44),f=pulse(.41,.44,.13),rub=sin(t*16)*pulse(.17,.18,.55,1.92);
    const theta=y=>((-56*h+rub*3.2)*smooth((y+73)/15)+(-109*f+rub*4)*smooth((y+52)/25))*pi/180;
    bend(g,pieces[0],1,31,-75,2,34,y=>12+Math.max(0,y+39)*.26,
     theta,y=>1-.18*h*smooth((y+46)/16));
    break
   }
   case 2:{
    // Local floor is y=0. Both the HD and fallback shells end at -8.25.
    // Keep the toes planted until the shell lands, and extend them first on exit.
    const pull=pulse(.24,.57,0,2.32);
    const fold=pulse(.27,.37,.09,1.97);
    const fall=clamp((t-.135)/.205),rise=smooth((t-1.66)/.39);
    const resting=fall*fall*(1-rise),drop=8.25*resting;
    const hidden=smooth((t-.34)/.075)*smooth((1.65-t)/.20);
    part(0,20,-20,5*pull,-17*pull,drop+pull,1-.42*pull,1-.24*pull);
    for(const [i,x,d] of [[1,-28,8],[2,15,-7]]){
     const sy=1-drop/14;
     part(i,x,0,0,d*fold,-7*hidden,1-.2*fold,sy);
    }
    const settle=.031*bump(.365,.035)-.008*bump(.435,.045);
    joint(0,-8.25,0,()=>show(body),0,drop,1+.28*settle,1-settle);
    break
   }
   case 3:{
    // A single breath. The muzzle follows the neck with a short delay and
    // holds steady during the growl, with no audio-rate vibration.
    const inhale=pulse(.31,.38,0,.70);
    const lower=pulse(.52,.72,.24,2.30),lean=pulse(.52,.81,.12,2.33);
    show(body);
    skin(g,pieces[0],-4,-80,68,-24,12,8,(x,y)=>{
     const w=smooth((x+2)/39)*smooth((-y-25)/19);
     const [u,v]=turn(x,y,25,-52,w*(5.2*lower-2.5*inhale)*pi/180);
     return [u+1.65*w*lean,v-1.25*w*inhale]
    });
    break
   }
   case 4:{
    const h=pulse(.48,.49);
    show(body);
    joint(-40,-27,h*(27+3*sin(8*t)),()=>{
     part(1,-38,-64,-h*(33+6*sin(8*t)),-1*h,1*h);
     show(pieces[0])
    },h,0,1,1+h*.14);
    break
   }
   case 5:{
    const down=pulse(.52,.56);
    const stride=s=>smooth((t-s)/.29)*smooth((s+.63-t)/.34);
    const paw=stride(.22)+stride(.91),drag=bump(.76,.11)+bump(1.45,.11);
    const sway=.8*down+1.5*paw-.6*drag;
    // Shoulder rolls with the head, knee flexes before the hoof scrapes back.
    show(body);
    part(0,31,-47,13*down+2*paw-3*bump(.15,.1),-down,sway);
    skin(g,pieces[1],-15,-66,25,3,7,18,(x,y)=>{
     const shoulder=smooth((y+64)/32),knee=Math.exp(-(((y+22)/12)**2));
     const ankle=smooth((y+24)/17),foot=smooth((y+14)/9);
     const dx=shoulder*(sway+3*paw*knee)+ankle*(4*paw-4*drag);
     const dy=shoulder*(1-ankle)*(.85*down-1.6*paw)-ankle*(6.3*paw+.24*(x+3)*paw*foot);
     return [x+dx,y+dy]
    });
    break
   }
   case 6:{
    const h=pulse(.58,.68),target=clamp(Math.atan2(44-px,Math.max(-8,py+50)),-1.85,1.85);
    const dt=clamp(now-(a.lastPose??now-.02),0,.1);a.lastPose=now;
    a.angle=lerp(a.angle??0,target,1-Math.exp(-dt*9));
    show(body);
    bend(g,pieces[0],30,56,-54,3,26,()=>44,y=>{
     const u=clamp((y+53)/48);
     return h*(a.angle*(1.28*smooth(u*.96)+.08*u)+.07*sin(5*t-4*u)*u)
    },()=>1);
    show(pieces[1]);break
   }
   case 7:{
    const h=pulse(.15,.26,0,a.miss ? .69 : 2.86);
    joint(20,-21,7*h,()=>{
     g.fillStyle='#762d20';g.beginPath();g.moveTo(19,-22);g.lineTo(41,-43);g.lineTo(41,-34);g.lineTo(22,-21);g.fill();
     show(pieces[0])
    },0,1.3*h);show(body);break
   }
   case 8:{
    const h=pulse(.36,.52);
    part(0,-24,-24,h*(66+6*sin(8*t)),1.5*h,0);show(body);break
   }
   case 9:{
    const h=pulse(.27,.44),snap=bump(.78,.08)+bump(1.13,.09);
    show(body);
    joint(28,-37,-41*h+18*snap,()=>{
     part(0,21,-21,36*h-37*snap);
     show(pieces[1])
    });break
   }
  }
 }
 function tongue(a,x,y,z,sign,t){
  const sx=x+sign*38*z,sy=y-35.2*z;
  a.mouthX=sx;a.mouthY=sy+layerY;a.range=112*z;
  if(!a.tried&&t>=.29){
   a.tried=true;
   if(t<.55&&Math.hypot(mx-a.aimX,my-a.aimY)<=20*z&&Math.hypot(mx-sx,my-a.mouthY)<=a.range){
    a.caught=true;a.rawX=mx;a.rawY=my
   }else a.miss=true
  }
  if(a.caught){
   limit();a.aimX=mx;a.aimY=my;
   if(t>=2.55)release()
  }
  const life=a.miss ? .66 : 2.8,q=smooth((t-.12)/.17)*smooth((life-t)/.25);
  if(!q)return;
  const dx=(a.aimX-sx)*q,dy=(a.aimY-a.mouthY)*q;
  frogTongue(sx,sy,sx+dx,sy+dy,z,sign,clamp(1-Math.hypot(dx,dy)/a.range));
 }
 function paint(u,x,y,z,flip,im,density,ox,oy,tw,th,cw,ch){
  const a=act;if(a?.u!==u||!valid())return false;
  a.seen=now;
  const t=now-a.start,sign=flip?-1:1;
  if(a.miss&&t>.69){act=null;return false}
  a.rig??=rig(u.f,im,density,ox,oy,tw,th,cw,ch);
  const {stage,body,pieces}=a.rig;
  stage.clearRect(-98,-134,210,146);
  pose(a,stage,body,pieces,t,(mx-x)/z*sign,(my-y-layerY)/z);
  c.drawImage(stage.canvas,-98,-134,210,146);
  return true
 }
 function after(u,x,y,z,flip){
  if(act?.u===u&&act.seen===now&&act.id===7)tongue(act,x,y,z*(u.golden?1.055:1),flip?-1:1,now-act.start)
 }
 return {update,paint,after,cancel,pointer,get held(){return !!act?.caught},get reacting(){return act?.u}}
})();

