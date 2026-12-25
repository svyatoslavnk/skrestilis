// The new props use one transparent sheet, in source pixels. The alpha scanlines
// are precomputed because the preview also runs directly from disk.
window.workshopSprites=({rig,zone})=>{
 const atlas=new Image();atlas.src='ritual/workshop-atlas.webp';
 const hints=[
  'Хижина шамана   ·   Примерить ритуальные маски можно в превью «За порогом».',
  'Вход в башню   ·   Нажми на тёмный проём. Ещё один щелчок покажет другого гибрида.',
  'Перегонный аппарат   ·   Нажми на купол или змеевик слева и проследи за жидкостью.'
 ];
 const cut=(l,t,w,h,x=l,y=t,u=w,v=h)=>c.drawImage(atlas,l,t,w,h,x,y,u,v);
 function disc(x,y,r,fn){
  c.save();c.beginPath();c.arc(x,y,r,0,2*pi);c.clip();fn();c.restore()
 }
 const room=new Image();room.src='ritual/tower-interior.webp';
 // The shape follows the inside of the stone arch, including the pennant.
 const doorway=new Path2D('M130 476 L131 454 124 429 128 392 132 320 128 313 141 240 147 236 165 205 186 171 Q220 151 245 146 L264 165 282 146 Q323 155 342 171 L372 217 379 219 389 269 388 285 395 389 389 397 384 475 Z');
 const probe=document.createElement('canvas').getContext('2d');
 function vision(pair,t){
  const k='Unit'+pair,im=asset(k);
  if(!im.naturalWidth)return;
  // Keep the walk grounded and the same size throughout the full eight frames.
  const rects=bounds[k].slice(0,8),l=Math.min(...rects.map(b=>b[0])),r=Math.max(...rects.map(b=>b[2]));
  const top=Math.min(...rects.map(b=>b[1])),bottom=Math.max(...rects.map(b=>b[3]));
  const z=Math.min(390/(r-l),304/(bottom-top)),i=Math.floor(t*7)%8;
  const [x,y,w,h,W,H]=im.hd?hdRects[k]:[0,0,256,192,256,192],a=im.hd?2:1;
  c.drawImage(im,i%4*w*a,(i>>2)*h*a,w*a,h*a,1312+(x-W/2-(l+r)/2)*z,351+(y-H/2-70-(top+bottom)/2)*z,w*z,h*z)
 }
 function ball(s,p,dt){
  const reveal=()=>{
   let id;
   do {
    const f=Math.floor(Math.random()*10),r=(f+1+Math.floor(Math.random()*9))%10;
    id=''+f+r
   }while(id===s.pair);
   s.pair=id;s.stamp=now;asset('Unit'+id);Foley.play('spirit',1.14)
  };
  const t=now-s.stamp;
  s.light=lerp(s.light||0,t<6?1:0,1-Math.exp(-dt*(t<6?7:4)));
  at(84,240,()=>{
   zone('door',120,140,280,338,reveal,null,(x,y)=>probe.isPointInPath(doorway,x,y));
   c.clip(doorway);
   if(!s.pair||s.light<.003||!room.naturalWidth){
    c.fillStyle='#0f0906b8';c.fillRect(115,136,290,345);return
   }
   c.fillStyle='#0f0906';c.fillRect(115,136,290,345);
   alpha(s.light,()=>{
    c.drawImage(room,109,138,296,344);
    // Warm flicker stays inside the doorway. The shelf is behind the plinth.
    const shade=c.createRadialGradient(303,207,6,265,299,192);
    shade.addColorStop(0,'rgba(255,215,132,'+(.11+.04*sin(now*12))+')');
    shade.addColorStop(.52,'#35142a16');shade.addColorStop(1,'#180b11c9');
    c.fillStyle=shade;c.fillRect(115,136,290,345);
    c.save();c.shadowColor='#210d0abe';c.shadowBlur=6;c.shadowOffsetY=3;
    rig(259,457,.295,1308,813,()=>cut(1016,87,570,745));c.restore();
    rig(259,457,.295,1308,813,()=>{
     disc(1312,347,221,()=>{
      alpha(.42,()=>{c.globalCompositeOperation='screen';cut(1016,87,570,745)});
      alpha(smooth((t-.18)/.48)*smooth((6.3-t)/.55),()=>vision(s.pair,t));
      for(let j=0;j<5;j++){
       const a=j*2*pi/5+now*.61,r=188+9*sin(j*3+now*2),z=10+24*(.5+.5*sin(j*3+4*now))**4;
       img('TripletGlint',1312+r*cos(a)-z,347+r*sin(a)-z,2*z,2*z)
      }
     })
    })
   })
  },0,120/520)
 }
 // Reference crop in the original 1440 px sprite: (72,702), 160 x 174 px.
 // Split the coil at each turn so copper on the near side occludes the back.
 const curves=[
  [171,107,176,139,417,116,417,166],
  [417,166,415,200,169,196,169,249],
  [169,249,173,211,408,244,415,276],
  [415,276,415,305,168,306,168,357],
  [168,357,168,298,415,323,415,361],
  [415,361,413,398,168,394,168,444],
  [168,444,167,395,414,418,414,452],
  [414,452,413,487,174,484,174,534],
  [174,534,179,507,392,509,416,552]
 ];
 // Arc length keeps a constant flow through tight bends and across long turns.
 let length=0;
 const tracks=curves.map(([x,y,a,b,d,e,u,v],i)=>{
  const path=new Path2D();path.moveTo(x,y);
  const start=length;
  for(let n=1;n<=64;n++){
   const t=n/64,m=1-t;
   const xx=m*m*m*curves[i][0]+3*m*m*t*a+3*m*t*t*d+t*t*t*u;
   const yy=m*m*m*curves[i][1]+3*m*m*t*b+3*m*t*t*e+t*t*t*v;
   length+=Math.hypot(xx-x,yy-y);x=xx;y=yy;path.lineTo(x,y)
  }
  return {path,start,end:length,front:i%2===1}
 });
 const distillationDuration=.06+2.5*(1+1600/length);
 let coilTexture,coilSource;
 function still(s,p,dt){
  const k='Day2House',house=asset(k);
  if(!house.naturalWidth)return;
  const start=()=>{
   if(now-s.stamp<distillationDuration)return;
   s.stamp=now;Foley.play('hand_acid',1.22)
  };
  const mask=contour(k);
  function inside(x,y){
   const line=mask.rows[Math.floor(y*mask.h/360)],col=x*mask.w/360;
   if(line)for(let i=0;i<line.length;i+=2)if(col>=line[i]&&col<line[i+1])return true;
   return false
  }
  zone('still',4,139,166,181,start,null,(x,y)=>inside(x,y)&&(
    y>179&&y<248&&((x-91)/84)**2+((y-242)/65)**2<1||
    x>=20&&x<=55&&y>=165&&y<=223||y<=183&&x>=33&&x<=106||
    x<39&&y>209||x>42&&x<91&&y>285&&y<317));
  const age=now-s.stamp;
  if(age>=distillationDuration)return;
  if(coilSource!==house){
   coilSource=house;
   const q=house.naturalWidth/1440;
   coilTexture=c.createPattern(house,'no-repeat');
   coilTexture.setTransform(new DOMMatrix().scale(3.625/q).translate(-72*q,-702*q))
  }
  const head=(age-.06)*length/2.5;
  // A column of liquid, a short air gap, then two smaller portions.
  const streams=[[head,682],[head-851,394],[head-1410,154]];
  at(18,175.5,()=>{
   c.beginPath();c.rect(137,106,312,434);c.clip();c.lineCap='round';
   for(const front of [false,true])for(const track of tracks){
    if(front!==track.front)continue;
    if(front){
     // Restore the original front-facing copper before passing liquid through it.
     c.save();c.lineWidth=44;c.setLineDash([]);
     c.strokeStyle=coilTexture;c.stroke(track.path);c.restore()
    }
    for(const [lead,size] of streams){
     if(lead<track.start||lead-size>track.end)continue;
     c.save();c.setLineDash([size,5000]);c.lineDashOffset=track.start+size-lead;
     c.strokeStyle=front?'#15584fcd':'#3b6b618a';c.lineWidth=front?30:19;c.stroke(track.path);
     c.translate(0,-4);c.strokeStyle=front?'#5ab294c6':'#90c5af73';c.lineWidth=front?17:10;c.stroke(track.path);
     c.translate(0,-3);c.strokeStyle=front?'#c3dcc6aa':'#efdfb650';c.lineWidth=5;c.stroke(track.path);
     c.restore()
    }
   }
  },0,1/14.5)
 }
 return {hints,paint(e,s,p,dt,enabled){if(e===0)return;if(e===2||atlas.naturalWidth)(e===1?ball:still)(s,p,dt)}}
};

