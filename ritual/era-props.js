'use strict';
// Rig coordinates refer to the unscaled PNG. Only sampled pixels are painted.
window.eraProps=(()=>{
 const sheet=new Image();
 sheet.src='ritual/era-props.webp';
 const hints=[
  'Ловец снов   ·   Проведи курсором под левым крылом тотема или качни подвеску щелчком.',
  'Шляпа фокусника   ·   Нажми на шляпу. Проведи курсором мимо кролика.',
  'Аптекарские весы   ·   Перетащи гирьку на другую чашу или нажми на неё.',
  'Выключатель управляет светом, капсулами и антенной. Нажми на антенну для поиска сигнала.'
 ];
 const start=()=>({bright:true,angle:0,speed:0,stamp:-50,strings:[0,0,0],v:[0,0,0],
   weights:[0,0,1],pick:null,flight:null,lastX:null,lean:0});
 function abort(s){if(s.pick)s.weights[s.pick.i]=s.pick.side;s.pick=null}
 const pos=(inv,x=mx,y=my)=>inv.transformPoint({x:(x+pad)*scale,y:(y+extra)*scale});
 const rad=pi/180;
 function pivot(x,y,a,fn){at(x,y,()=>{c.translate(-x,-y);fn()},a)}
 function patch(x,y,w,h){c.drawImage(sheet,x,y,w,h,x,y,w,h)}
 function clip(points,fn){
  c.save();c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.clip();fn();c.restore()
 }
 function spring(x,v,target,k,d,dt){
  // Semi-implicit substeps keep the damping stable on slow displays.
  for(let n=0;n<3;n++){v+=((target-x)*k-v*d)*dt/3;x+=v*dt/3}
  return [x,v]
 }
 let active;
 function opaque(x,y,rows=window.propRows){
  const row=rows[Math.floor(y/3)];
  if(row)for(let i=0;i<row.length;i+=2)if(x>=row[i]&&x<row[i+1])return true;
  return false
 }
 function zone(id,x,y,w,h,down,up,test){
  if(!active)return;
  const m=c.getTransform(),inv=m.inverse(),a=m.transformPoint({x:x+w/2,y:y+h/2});
  const W=(Math.abs(m.a*w)+Math.abs(m.c*h))/scale,H=(Math.abs(m.b*w)+Math.abs(m.d*h))/scale;
  zones.push({id:'scene:prop-'+id,x:a.x/scale-pad-W/2,y:a.y/scale-extra-H/2,w:W,h:H,
   contains:(u,v)=>{
    const p=pos(inv,u,v);
    if(p.x<x||p.y<y||p.x>x+w||p.y>y+h)return false;
    if(test)return test(p.x,p.y);
    return opaque(p.x,p.y)
   },scenery:{down:()=>down(pos(inv)),up:()=>up?.(pos(inv))}})
 }
 function rig(x,y,z,px,py,fn){at(x,y,()=>{c.translate(-px,-py);fn()},0,z)}
 function catcher(s,p,dt){
  const reach=mx<0||!active?0:clamp(1-Math.hypot(p.x-147,p.y-166)/130);
  const shove=s.lastX==null?0:clamp(p.x-s.lastX,-15,15)*reach;
  s.lastX=mx<0?null:p.x;
  s.speed=clamp(s.speed-2.7*shove,-160,160);
  [s.angle,s.speed]=spring(s.angle,s.speed,-clamp((p.x-147)*.52,-32,32)*reach,40,4.1,dt);
  const kick=()=>{s.speed+=s.angle>0?-133:133;Foley.play('hand_pluck',1.14)};
  rig(147,96,.19,322,24,()=>{
   pivot(322,24,s.angle,()=>{
    patch(168,14,301,329);
    patch(276,343,86,24);
    zone('ring',184,14,268,349,kick,null,(x,y)=>y<105?Math.abs(x-322)<23:Math.hypot(x-319,y-228)<132);
    const tails=[[233,339,164,108,570],[319,363,272,99,637],[408,339,371,100,555]];
    tails.forEach(([x,y,l,w,b],i)=>{
     const goal=clamp(-s.angle*.87-s.speed*.12,-26,26);
     [s.strings[i],s.v[i]]=spring(s.strings[i],s.v[i],goal,56+i*8,5.6,dt);
     pivot(x,y,s.strings[i],()=>{
      patch(l,y,w,b-y);zone('feather'+i,l,y,w,b-y,kick)
     })
    })
   })
  })
 }
 function wizard(s,p,dt){
  const pop=()=>{s.stamp=now;Foley.play('hand_pluck',1.18)};
  const t=now-s.stamp,up=smooth(t/.44)*smooth((4.05-t)/.52);
  const bob=t<.44?0:12*sin((t-.44)*16)*Math.exp(-5*(t-.44));
  s.lean=lerp(s.lean,active&&mx>=0?clamp((p.x-313)*.065,-8,8):0,1-Math.exp(-7*dt));
  rig(312,354,.289,941,607,()=>{
   pivot(941,607,-6*sin(t*24)*Math.exp(-4*t),()=>{
    patch(767,354,349,266);
    zone('hat',767,354,349,266,pop);
    if(!up)return;
    // The rabbit emerges behind the front lip. Its paws settle on top of it.
    clip([[746,-45],[1138,-45],[1138,280],[1051,396],[1031,413],[992,423],[894,423],[852,415],[829,398],[746,280]],()=>{
     const y=715-295*up-bob,hatInv=c.getTransform().inverse();
     rig(941,y,1,941,336,()=>{
      const twitch=sin(22*t)*Math.exp(-4*Math.abs(t-1.42));
      pivot(941,292,s.lean,()=>{
       for(const d of [-1,1])pivot(941+d*48,163,d*(twitch*9-s.lean*.35),()=>{
        patch(d===-1?827:941,20,114,142)
       });
       patch(827,161,227,181);
       const rabbitToHat=hatInv.multiply(c.getTransform());
       zone('rabbit',827,20,227,322,()=>{if(up>.95){s.stamp=now-3.54;Foley.play('hand_pluck',.91)}},null,(x,y)=>{
        const local=rabbitToHat.transformPoint({x,y});
        return local.y<421&&opaque(x,y)
       })
      })
     })
    })
   })
  })
 }


 function scales(s,p,dt){
  if(s.pick&&!press)abort(s);
  const target=s.weights.reduce((a,n)=>a+(n<0?0:n?1:-1),0)*4.65;
  [s.angle,s.speed]=spring(s.angle,s.speed,target,91,6.6,dt);
  rig(317,354,.272,306,1209,()=>{
   const base=c.getTransform().inverse();
   const grab=(i,side)=>{
    if(s.flight||s.pick||i==null)return;
    const a=pos(base);s.pick={i,side,a};s.weights[i]=-1;Foley.play('lift')
   };
   const release=()=>{
    if(!s.pick)return;
    const {i,side,a}=s.pick,q=pos(base);s.pick=null;
    const tap=Math.hypot(q.x-a.x,q.y-a.y)<24;
    const to=tap?1-side:q.x<306?0:1;
    const point=tap?{x:a.x,y:a.y+12}:{x:q.x,y:q.y+33};
    s.flight={i,to,point,at:now,arc:tap?125:35,time:tap?.36:.19}
   };
   // Fixed post and base, rotating beam. Pivot pins move with the beam.
   patch(260,832,92,239);patch(148,1071,318,147);patch(271,678,66,79);
   patch(286,749,41,98);
   pivot(306,786,s.angle,()=>{
    patch(77,753,454,68);
    zone('beam',77,753,454,68,()=>{s.speed+=s.angle>0?-85:85;Foley.play('hand_tweezers')})
   });
   const pans=[141,469].map((x,n)=>{
    const a=rad*s.angle,dx=x-306,dy=20;
    return {x:306+dx*cos(a)-dy*sin(a),y:786+dy*cos(a)+dx*sin(a),n}
   });
   function weight(x,y,i,side){
    rig(x,y,.596,534,1208,()=>{
     patch(482,1075,107,140);
     if(side!=null)zone('weight'+i,482,1075,107,140,()=>grab(i,side),release)
    })
   }
   for(const pan of pans){
    const {x,y,n}=pan,origin=n?469:141,l=n?356:28;
    const items=[0,1,2].filter(i=>s.weights[i]===n);
    rig(x,y,1,origin,806,()=>{
     patch(l,820,232,248);patch(origin-16,791,32,31);
     zone('pan'+n,l,820,232,248,()=>{
      if(items.length)grab(items[items.length-1],n);
      else{s.speed+=(n?1:-1)*60;Foley.play('hand_tweezers')}
     },release,(u,v)=>v>=931&&v<1056&&Math.abs(u-origin)<108||v<931&&Math.abs(Math.abs(u-origin)-(v-810)*.46)<14);
     items.forEach((i,j)=>weight(origin+(j-(items.length-1)*.5)*57,999,i,n));
     patch(l,993,232,70)
    })
   }
   if(s.pick){
    const pt=pos(base);weight(pt.x,pt.y+33,s.pick.i,null)
   }
   if(s.flight){
    const {i,to,point,at:time,arc,time:duration}=s.flight;
    const v=clamp((now-time)/duration),pan=pans[to],k=s.weights.filter(n=>n===to).length;
    const slot=[0,1,2].filter(j=>j<i&&s.weights[j]===to).length;
    weight(lerp(point.x,pan.x+(slot-k*.5)*57,smooth(v)),lerp(point.y,pan.y+193,v)-arc*sin(pi*v),i,null);
    if(v>=1){s.weights[i]=to;s.flight=null;s.speed+=(to?1:-1)*35;Foley.play('coinLand')}
   }
  })
 }
 // All samples use the existing 1440px laboratory sprite, including the
 // sheet metal, bolt heads, steel rods and red painted strip on the grip.
 function powerSwitch(s){
  const atlas=asset('PaperDetails');
  if(!atlas.naturalWidth)return;
  const toggle=()=>{
   s.bright=!s.bright;s.speed=0;s.stamp=-50;
   s.from=s.arm??(s.bright?1:-1);s.toggled=now;
   Foley.play('hand_tweezers',s.bright?1.06:.86)
  };
  const time=smooth((now-(s.toggled??-1))/.21);
  s.arm=lerp(s.from??-1,s.bright?-1:1,time);
  at(68,297,()=>{
   zone('power',-17,-21,34,42,toggle,null,()=>true);
   c.save();c.shadowColor='#39201580';c.shadowBlur=1.6*scale;c.shadowOffsetY=scale;
   c.drawImage(atlas,155,89,352,484,-12.1,-16.6,24.2,33.2);c.restore();
   // Pitch the rocker through its centre. Keep the plate and screws fixed.
   const tilt=s.arm,depth=Math.abs(tilt),h=19.5+depth*1.35;
   at(0,-tilt*1.25,()=>{
    c.save();c.shadowColor='#180d09bb';c.shadowBlur=scale;c.shadowOffsetY=scale;
    c.drawImage(atlas,838,129,202,401,-6.15,-h/2,12.3,h);c.restore()
   },0,1,tilt>0?-1:1)
  })
 }
 function antenna(s,p,dt){
  powerSwitch(s);
  const t=now-s.stamp,scan=t<4.2?sin(t*2*pi/4.2)*sin(pi*t/4.2)*68:0;
  // Track from the actual hinge, not from the left ventilation stack.
  const footX=256,footY=123.5,size=.23,hingeY=footY-(1210-994)*size;
  const aim=mx<0||!active?-15:Math.atan2(Math.min(-45,p.y-hingeY),p.x-footX)/rad+43;
  const target=clamp(aim+scan,-94,23);
  const desired=clamp((target-s.angle)*3.2,-52,52);
  s.speed=s.bright?lerp(s.speed,desired,1-Math.exp(-dt*7)):0;
  s.angle=clamp(s.angle+s.speed*dt,-94,23);
  rig(footX,footY,size,865,1210,()=>{
   const search=()=>{if(!s.bright)return;s.stamp=now;Foley.play('spirit',1.22)};
   // The mounting shoe and bearing stay bolted to the roof.
   clip([[740,1042],[841,983],[890,983],[899,997],[904,1053],[918,1096],[965,1096],[1005,1140],[1005,1226],[740,1226]],()=>{
    patch(740,934,265,299)
   });
   zone('mount',740,1010,265,206,search,null,(x,y)=>(y>=1096||x<916)&&opaque(x,y));
   pivot(865,994,s.angle,()=>{
    clip([[768,649],[1169,649],[1169,1064],[960,1064],[914,1010],[884,1007],[838,971],[770,900]],()=>{
     patch(768,649,401,418)
    });
    zone('dish',780,655,386,401,search,null,(x,y)=>{
     if(x<894&&y>995)return false;
     return opaque(x,y)
    })
   });
   c.save();c.beginPath();c.arc(865,994,37,0,2*pi);c.clip();patch(826,955,78,78);c.restore();
   zone('hub',829,958,72,72,search)
  })
 }
 const current=new URLSearchParams(location.search).get('set')!=='1'&&window.workshopSprites?.({rig,zone,opaque});
 function paint(e,s,p,dt,enabled){
  if(!sheet.naturalWidth)return;
  active=enabled;
  if(current)window.doorTour?.draw(e,s,p,dt,zone);
  if(current&&e!==3)return current.paint(e,s,p,dt,enabled);
  [catcher,wizard,scales,antenna][e](s,p,dt)
 }
 return {start,abort,paint,hints:current?[...current.hints,hints[3]]:hints,
  center:current?[207,149,134,184]:[202,174,197,184],height:[current?354:331,350,253,357],lowerMargin:current?40:0}
})();
