// Interior study. All coordinates in a room use the same 600-unit tabletop.
window.doorTour=(()=>{
 const sheet=name=>{const im=new Image();im.fetchPriority='low';im.src='ritual/door-'+name+'.webp';return im};
 const rooms=sheet('rooms'),props=sheet('props'),creatures=sheet('critters'),growthSheet=sheet('growth'),second=sheet('second'),hide=sheet('hide');
 const probe=document.createElement('canvas').getContext('2d');
 const focus=document.querySelector('#focusDoor'),tip=document.querySelector('output');
 const q=new URLSearchParams(location.search);
 let zoom=q.get('zoom')==='1',amount=Number(zoom);
 function setZoom(){focus.textContent=zoom?'К зданию':'К двери';focus.setAttribute('aria-pressed',String(zoom))}
 if(focus){setZoom();focus.onclick=()=>{zoom=!zoom;setZoom();focus.blur()}}
 function view(e,dt,Z,center){
  amount=clamp(amount+(zoom?1:-1)*dt*2.7);
  const f=smooth(amount);
  return {z:lerp(Z,Math.min([6.7,6.4,7.3,8.35][e],(foundationY()-108+extra*.65)/[76,79,69,59][e]),f),center:lerp(center,[150,144,144,144.5][e],f)}
 }
 const doors=[
  [506,1096,192,304,new Path2D('M514 1399L510 1341 513 1287 509 1215 523 1138 534 1143 Q533 1187 549 1208L565 1154 585 1158 Q601 1184 599 1234Q630 1206 626 1160L626 1156 644 1151 656 1205Q677 1187 673 1143L683 1139 694 1201 690 1269 684 1322 680 1399Z M529 1116L570 1106 635 1104 679 1111 Q613 1177 529 1116Z')],
  null,
  [456,1120,240,278,new Path2D('M467 1397L460 1326 460 1242 Q471 1149 547 1129 L576 1146 605 1129 Q675 1144 689 1246 L691 1328 683 1397Z')],
  [468,1168,222,230,new Path2D('M469 1169H688V1398H469Z')]
 ];
 function oval(x,y,rx,ry,col,edge,w=2){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,pi*2);c.fillStyle=col;c.fill();
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function clip(path,fn){c.save();c.clip(path);fn();c.restore()}
 function cut(im,rect,x=rect[0],y=rect[1],w=rect[2],h=rect[3]){
  if(im.naturalWidth)c.drawImage(im,...rect,x,y,w,h)
 }

 function glass(x,y,w,h,variant=0){
  const g=c.createLinearGradient(x,y,x+w,y);
  g.addColorStop(0,'#11262b65');g.addColorStop(.14,'#efffff31');g.addColorStop(.38,'#f3ffff00');
  g.addColorStop(.72,'#eafff51a');g.addColorStop(1,'#12273466');
  c.fillStyle=g;c.fillRect(x,y,w,h);
  oval(x+w*.085,y+h*.32,7,h*.19,'#fffada85');
  oval(x+w*.907,y+h*.72,5,h*.14,variant?'#fffea080':'#fffad7aa')
 }
 function bubbles(x,y,w,h,t,count,seed=0){
  for(let i=0;i<count;i++){
   const k=i*37+seed,f=(t*(.22+.24*(1+sin(k*3)))+i*.621)%1;
   const X=x+w*(.5+.45*cos(k*8.83))+6*sin(k+f*10),Y=y+h*(1-f);
   const r=(3.5+3*sin(k))*Math.min(1,f*12,(1-f)*9);
   oval(X,Y,r,r,'#fafac91c','#fffed79c',1.45);oval(X-r*.34,Y-r*.48,r*.31,r*.21,'#ffffecc9')
  }
 }
 const menu=document.getElementById('masks'),buttons=menu?[...menu.children]:[];
 let design=clamp(Number(q.get('mask'))|0,0,2),preview=null;
 const masks=[
  {image:menu?sheet('woodowl'):null,colour:'#17ffc9',core:'#edfffd',eye:[363,612],scale:.348,top:318,
   socket:'M231 469Q397 527 514 624Q439 731 333 682Q217 621 231 469Z'},
  {image:sheet('woodstag'),colour:'#77aaff',core:'#f4fcff',eye:[400,657],scale:.351,top:307,
   socket:'M282 544Q407 586 533 674Q470 772 360 718Q300 687 282 544Z'},
  {image:sheet('woodfire'),colour:'#ff3b0d',core:'#fff4a8',eye:[429,507],scale:.36,top:318,
   socket:'M298 398L558 514L516 598 356 549Z'}
 ].map(m=>({...m,socket:new Path2D(m.socket)}));
 function mark(){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===design)))}
 mark();
 buttons.forEach((b,i)=>{b.onclick=()=>{
  design=i;mark();b.blur();
  if(preview){preview.stage=0;preview.last=now;preview.wake=-100}
 }});
 if(menu)menu.onpointerenter=()=>{mx=my=-500};
 function eye(m,sign,r,t){
  const [x,y]=m.eye,phase=r.stage%4,surge=Math.exp(-2.8*t),flutter=sin(now*4.6)+.42*sin(now*11.7);
  const power=smooth(t/.19)*(1-smooth((t-3.15)/.85))*(.84+.08*flutter+.16*surge);
  // Light wells up in the recesses. The brow masks the core, not the reflected light.
  const length=[99,86,96][design],a=[23,19,16][design];
  const squint=[1,.64,1.3,.81][phase],look=sign*[0,-13,15,0][phase];
  at(sign===-1?1254:0,0,()=>{
   alpha(power,()=>{
    c.globalCompositeOperation='screen';
    glow(x,y,225,m.colour+'61');
    clip(m.socket,()=>{
     glow(x,y,139,m.colour+'ea');
     at(x+look,y+4,()=>{
      const k=a*squint*(.96+surge+.07*flutter);
      const g=c.createLinearGradient(-length,0,length,0);
      g.addColorStop(0,m.colour+'00');g.addColorStop(.28,m.colour);
      g.addColorStop(.52,m.core);g.addColorStop(.75,m.colour);g.addColorStop(1,m.colour+'00');
      for(const mul of [2.4,1.2,.64])oval(0,0,length,k*mul,g);
      if(design===1)oval(0,0,9,26+7*sin(now*4),m.core);
      else oval(0,0,length*.68,k*.48,m.core)
     },[23,10,19][design]+[0,-6,3,-2][phase]);
    });
    glow(x,y,89,m.colour+'93');
    // Small drifting motes, locked to the moving face.
    for(let i=0;i<5;i++){
     const k=(now*(.55+i*.04)+i*.73+sign*.17+1)%1;
     const u=x+cos(i*8)*length*.97+sin(k*6+i)*16,v=y-139*k;
     alpha(sin(pi*k)**2*.81,()=>{glow(u,v,17,m.colour);oval(u,v,3,5,m.core)})
    }
   })
  },0,sign,1)
 }
 function mask(r,t,zone){
  const doorMatrix=c.getTransform().scale(600/192).translate(-506,-1096);
  const m=masks[design];if(!m.image.naturalWidth)return;
  // Carved in one piece. Rotate about the point where the cord meets the wood.
  const swing=sin(t*8.6)*Math.exp(-t*2.7)*4.4+sin(now*1.6)*.55;
  glow(300,535,356,'#ffb33a5c');
  at(300,m.top,()=>{
   c.translate(-627,0);
   c.drawImage(m.image,0,0,1254,1254);
   if(t<4){eye(m,1,r,t);eye(m,-1,r,t)}
   if(zone&&r.light>.22){
    // Use the animated local transform and the alpha contours, even on file://.
    const rows=window.ritualBounds[design];
    const toDoor=doorMatrix.inverse().multiply(c.getTransform());
    zone('mask',0,0,1254,1254,()=>{
     if(now-r.wake<.15)return;
     r.stage=(r.stage+1)%4;r.last=r.wake=now;
     Foley.play('hand_pluck',.81+.08*r.stage)
    },null,(x,y)=>{
     const pt=toDoor.transformPoint({x,y});
     if(!probe.isPointInPath(doors[0][4],pt.x,pt.y))return false;
     const row=rows[Math.floor(y/4)]||[];
     for(let i=0;i<row.length;i+=2)if(x>=row[i]&&x<row[i+1])return true;
     return false
    })
   }
  },swing,m.scale)
 }

 const liquid=new Path2D('M855 244 Q886 224 885 195 L885 122H979V195 Q980 226 1006 241 C1165 328 1093 541 931 543 C771 544 697 333 855 244Z');
 const dyes=['#b17523','#12aa94','#8c44bc','#ee5331','#edca26'];
 function flask(r,t){
  const n=r.stage,f=smooth((t-.18)/.21),heat=sin(t*19)*Math.exp(-t*3),boom=n===4?smooth((t-.27)/.1):0;
  const level=lerp(484-Math.max(0,n-1)*65,484-n*65,f)+boom*90;
  glow(300,411,244,dyes[n]+'6b');
  oval(306,572,169,19,'#421e11a6');
  at(300,580,()=>{
   c.translate(-930,-566);
   cut(props,[728,45,410,535]);
   clip(liquid,()=>{
    const wave=5+23*heat;
    function dye(index){
     const surface=new Path2D();
     surface.moveTo(725,level);
     for(let i=725;i<1140;i+=4)surface.lineTo(i,level+wave*sin((i-900)/45+now*4)+3*sin(i/23-now*5));
     surface.lineTo(1140,560);surface.lineTo(725,560);surface.closePath();
     c.fillStyle=dyes[index];c.fill(surface);c.strokeStyle='#ffefb59c';c.lineWidth=7;c.stroke(surface);
     clip(surface,()=>{
      const tex=asset('Ivory');
      if(tex.naturalWidth)alpha(.52,()=>{c.globalCompositeOperation='multiply';c.drawImage(tex,752,105,367,446)});
      glow(929,level+18,172,'#fff78b85');
      bubbles(785,level,300,550-level,now,23);
      bubbles(870,level-104,120,560-level,t*2,9);
     })
    }
    alpha(.95,()=>dye(Math.max(0,n-1)));alpha(.96*f,()=>dye(n));
    const shade=c.createRadialGradient(913,357,90,930,373,178);
    shade.addColorStop(0,'#210c0900');shade.addColorStop(1,'#400f1b70');
    c.fillStyle=shade;c.fillRect(740,120,390,430);
    for(const [x,y,w,h] of [[807,305,11,45],[1047,440,9,38]])at(x,y,()=>oval(0,0,w,h,'#fff6bd90'),31)
   });
   if(n>0&&t<.29){
    const y=17+Math.min(1,t/.29)**1.85*(level-17);
    oval(930,y,13,19,dyes[n],'#ffebac',2);oval(925,y-7,3,6,'#fffbe6')
   }
   if(n===4){
    alpha(smooth((t-.18)/.14)*(1-smooth((t-.32)/.27)),()=>glow(930,342,538,'#fff9b2'));
    alpha(smooth((t-.32)/.24),()=>oval(929,84,66,12,'#402e289c'))
   }
  },heat*5,.78)
 }
 function soot(t){
  const f=t-.31;if(f<0||f>1.86)return;
  alpha(1-smooth(f/.38),()=>glow(300,340,540,'#fff5bbed'));
  for(let i=0;i<5;i++){
   const k=f-i*.068;if(k<=0)continue;
   const rush=1-Math.exp(-k*5),side=i%2?1:-1,z=(.04+rush*(1.04-.105*i)+k*.18);
   alpha((1-smooth((k-.32)/1.14))*.91,()=>{
    at(300+side*(140+i*46)*rush+81*k,300-k*210+40*sin(i*8)*rush,()=>{
     cut(creatures,[706,13,474,400],-227,-219)
    },side*(10-18*k),side*z,z)
   })
  }
  for(let i=0;i<21;i++){
   const k=f-i*.004;if(k<0)continue;
   alpha(1-smooth(k/.98),()=>at(300+sin(i*3.9)*608*k,328-(410+i*21)*k+700*k*k,()=>{
    c.fillStyle=i%4?'#493327':'#ffb22f';c.fillRect(-6,-9,12,16)
   },k*400+i*41))
  }
 }
 // Fixed scorch texture in facade coordinates. Only the opacity changes with time.
 const arch=new Path2D('M394 1280 L406 1004 H742 L759 1280 H690 L689 1246 Q675 1144 605 1129 L576 1146 547 1129 Q471 1149 460 1242 L459 1280 Z');
 let deposit;
 function charcoal(){
  const m=document.createElement('canvas');m.width=728;m.height=552;
  const g=m.getContext('2d');g.scale(2,2);g.translate(-394,-1004);
  let seed=12769;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  function dab(x,y,r,fade){
   const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,'#1c1314');f.addColorStop(1,'#24191800');
   g.globalAlpha=fade;g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let i=0;i<130;i++){
   const a=(rand()-.5)*2.87;
   const x=576+123*sin(a),y=1241-114*cos(a);
   const v=Math.max(.08,cos(a));
   dab(x,y,22+26*rand(),.29*v);
   dab(x+rand()*12-6,y-30*rand(),13+17*rand(),.18*v)
  }
  for(let i=0;i<3600;i++){
   const a=(rand()-.5)*2.98,v=cos(a),k=rand()**2;
   const x=576+(115+40*k)*sin(a),y=1241-(110+k*(44+18*sin(a*15)))*v;
   const size=.24+1.79*rand()**3;
   g.globalAlpha=(1-k*.63)*v*(.18+rand()*.65);
   g.fillStyle=rand()<.93?'#140e11':'#735646';
   g.beginPath();g.ellipse(x,y,size,size*(.6+rand()),a,0,2*pi);g.fill()
  }
  return m
 }
 function stain(age){
  if(age<.39||age>=7)return;
  const opacity=smooth((age-.39)/.33)*(1-smooth((age-3.1)/3.9));
  clip(arch,()=>alpha(.87*opacity,()=>{
   c.globalCompositeOperation='multiply';c.drawImage(deposit??=charcoal(),394,1004,364,276);
  }))
 }

 const growth=[[57,5,508,600],[668,112,519,423],[8,676,583,517],[626,605,627,625]];
 function incubator(r,t){
  const release=r.stage===4,step=release?3:r.stage;
  const flash=release?smooth(t/.3)*(1-smooth((t-.3)/.6)):sin(pi*clamp(t/.47));
  const hue=r.batch?'#f4cf66':'#e2ff6e';
  glow(300,307,279,hue+'6b');oval(307,524,184,19,'#10180d99');
  at(300,526,()=>{
   c.translate(-934,-1195);
   cut(props,[705,626,454,599]);
   const glassPath=new Path2D();glassPath.roundRect(765,795,337,279,24);
   clip(glassPath,()=>{
    const tint=c.createLinearGradient(0,796,0,1073);
    tint.addColorStop(0,'#34542991');tint.addColorStop(.45,'#e1ff7700');tint.addColorStop(1,'#253c149b');
    c.fillStyle=tint;c.fillRect(760,790,350,303);
    bubbles(780,800,310,259,now,17);
    const book=r.batch?second:growthSheet,frames=r.batch?otherGrowth:growth;
    function frame(n,f){
     const b=frames[n],z=[142,188,222,266][n]/Math.max(b[2],b[3]);
     alpha(f,()=>at(934+6*sin(1.7*now),937+9*sin(2.24*now),()=>{
      cut(book,b,-b[2]/2,-b[3]/2);
     },sin(now*1.32)*5+(n===0?10:0),z*(1+.024*sin(now*3))))
    }
    if(release){
     // The sample leaves upwards through the cap before the next egg drops in.
     at(0,-306*smooth((t-.1)/.61),()=>frame(step,1-smooth((t-.16)/.44)))
    }else{
     const f=smooth(t/.32);
     if(step>0)frame(step-1,1-f);
     at(0,step?0:-220*(1-smooth(t/.58)),()=>frame(step,step?f:1))
    }
    glass(765,795,337,279,true);bubbles(775,808,316,262,now*1.3,9,24);
    if(t<.78){
     const y=808+258*smooth(t/.78);
     alpha(sin(pi*t/.78),()=>{
      const band=c.createLinearGradient(0,y-54,0,y+14);
      band.addColorStop(0,'#faff9900');band.addColorStop(.78,'#faff9970');band.addColorStop(1,'#faff9900');
      c.fillStyle=band;c.fillRect(763,y-54,344,68);
      c.fillStyle='#feffd5c1';c.fillRect(763,y,344,3)
     })
    }
    alpha(flash*.76,()=>glow(930,946,260,hue))
   });
   glow(release?906:966,1140,48,release?'#ff8b57df':'#daff1dd6')
  },0,.813)
 }

 const otherGrowth=[[51,5,529,617],[699,134,454,416],[5,704,566,497],[575,663,679,552]];
 const instructions=[
  'Нажми на вход в хижину, чтобы заглянуть внутрь.',
  'Нажми ещё раз, чтобы изменить свечение глаз.',
  'Нажми на вход под гербом алхимика.',
  'Нажимай на колбу, чтобы по капле добавлять реагенты.',
  'Нажми на саму маску, чтобы зажечь глаза.',
  'Нажми на вход под знаком ДНК.',
  'Нажимай на капсулу, чтобы вырастить гибрида.',
  'Включи питание красным выключателем слева от входа.',
  'Слишком много реагента! Подожди, пока осядет копоть.',
  'Образец готов. Нажми ещё раз, чтобы заменить его.'
 ];
 function hint(i){if(tip&&tip.textContent!==instructions[i])tip.textContent=instructions[i]}
 function draw(e,s,p,dt,zone){
  if(menu)menu.hidden=e!==0;
  if(s.side!=null)design=s.side===0?2:1;
  if(e===1)return;
  const [x,y,w,h,opening]=doors[e],k=w/600;
  const r=s.interior??={last:-100,stamp:-100,light:0,wake:-100,stage:0,batch:0};
  if(e===0)preview=r;
  const powered=e!==3||s.bright;
  const inside=probe.isPointInPath(opening,p.x*4,p.y*4);
  if(!powered){r.last=-100;r.light=0;hint(7);return}
  if(r.stage===4&&now-r.stamp>(e===3?.9:2.08)){
   r.stage=0;r.stamp=now;if(e===3)r.batch=1-r.batch
  }
  const lit=now-r.last<7;
  if(inside&&lit)r.last=now;
  r.light=lerp(r.light,lit?1:0,1-Math.exp(-dt*(lit?10:4)));
  if(e===0&&!lit)r.wake=-100;
  hint(e===0?!lit?0:now-r.wake<4?1:4:e===3?!lit?5:r.stage===3?9:6:!lit?2:r.stage===4?8:3);
  function trigger(){
   if(r.stage===4||now-r.stamp<.14)return;
   r.last=now;
   if(e!==0){
    r.stamp=now;
    if(lit)r.stage++;
    if(e===2&&r.stage===4)r.blast=now;
    Foley.play(e===3?'hand_tweezers':r.stage===4?'hand_acid':'spirit',.89+r.stage*.08)
   }
  }
  const t=now-r.stamp;
  at(0,0,()=>{
   zone('interior',x,y,w,h,trigger,null,(u,v)=>probe.isPointInPath(opening,u,v));
   if(r.light<.003)return;
   clip(opening,()=>at(x,y,()=>{
    alpha(r.light,()=>{
     const H=h/k;
     if(e===0){
      cut(hide,[0,0,1024,1536],0,0,600,H);
      mask(r,now-r.wake,lit?zone:null)
     }else{
      cut(rooms,[e===2?726:1451,0,722,723],0,0,600,H);
      if(e===3)incubator(r,t);else flask(r,t)
     }
     // The frame casts a shadow into the room, preserving the original jambs.
     const dark=c.createRadialGradient(300,H*.55,138,300,H*.55,e===0?454:388);
     dark.addColorStop(0,'#2c140500');dark.addColorStop(.63,'#24120c52');dark.addColorStop(1,'#130d0ae5');
     c.fillStyle=dark;c.fillRect(0,0,600,H)
    })
   },0,k));
   if(e===2&&r.blast!=null){
    stain(now-r.blast);
    if(r.stage===4)at(x,y,()=>soot(t),0,k)
   }
  },0,.25)
 }
 return {draw,view}
})();

