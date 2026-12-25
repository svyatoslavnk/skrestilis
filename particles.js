'use strict';
// Silhouette samples and timing come from the same DustNN tables as DefenderFX.
const noise=i=>{const x=sin(942.25*i+3.1)*8593.57;return x-Math.floor(x)};
const stamps=new Map();
function particle(tile,x,y,r,s,col,a=1,angle=0){
 if(r<.1||s<.1||a<=0)return;
 const key=tile+col;
 if(!stamps.has(key)){
  let im=asset('DefenderParticles');if(!im.naturalWidth)return;
  let p=document.createElement('canvas');p.width=p.height=64;const g=p.getContext('2d');
  g.drawImage(im,tile*64,0,64,64,0,0,64,64);
  if(col){g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,64,64)}stamps.set(key,p)
 }
 c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(angle);c.drawImage(stamps.get(key),-r,-s,2*r,2*s);c.restore()
}
function interventionFx(k,d,t,under){
 const q=(t-(k===3?1.7:1.6))/[.78,1.04,1.26,.44][k];
 if(under){
  if(k===2&&t>1.8)for(let i=0;i<21;i++){
   let f=smooth((t-1.8)/.96),a=.73*(1-smooth((t-2.84)/.7)),x=(noise(i+1)-.5)*d[0]*f,h=(noise(i+4)+t*1.75)%1;
   particle(2,x,noise(i+9)*5,d[0]*(.06+.19*noise(i+61))*f,2+noise(i+36)*6,i%2?'#8fbe22':'#bade37',a);
   if(i%2===0)particle(2,x,-h*26,3*(1-h),3*(1-h),'#e4ff91',a)
  }
  return
 }
 if(q<0||q>1.6)return;
 if(k===0)for(let i=0;i<58;i++){
  const h=q*(1+.34*noise(i)),sign=i%2?1:-1,z=noise(i+45),x=sign*((.17+z*.32)*d[0]+h*(55+z*104)),y=-5-h*(1-h)*(38+noise(i+21)*289),r=i<19?16+h*27:1.3+4*z;
  if(i<19)particle(1,x,y*.43,r,r,'#ffe0ac',.7*(1-h));else particle(0,x,y,r,r,['#ffe3bd','#bd7e46','#785736','#f3c98b'][i%4],1-h,sign*h*10)
 }
 if(k===1||k===2){
  for(let i=0;i<d.length/4-1;i+=Math.max(1,Math.floor((d.length/4-1)/260))){
   const j=i*4+4,r=noise(i+27),h=(q-d[j+k+1])*(1.55+r*1.1);if(h<0||h>=1)continue;
   const x=d[j]+(noise(i+8)-.5)*h*54,y=d[j+1]-h*(59+69*r),a=1-h;
   if(k===2){if(i%3===0)particle(3,x,y,1.4+3*r,1.4+3*r,null,a);else if(i%5===1)particle(1,x,y,11+14*h,11+14*h,'#c9ff83',.36*a)}
   else if(h<.18){particle(1,x,y,5+9*r,5+9*r,'#fb5009',.58*a);particle(2,x,y,1.3,1.4+4*r,'#ffec82',a)}
   else particle(0,x+17*h,y,1+r*2.7,1+r*2.7,i%3?'#443538':'#8c7865',a,h*9)
  }
  if(k===2&&t<=2.54)for(let i=0;i<17;i++){
   let h=(t*(2.5+.7*noise(i+16))+noise(i))%1;
   particle(2,d[2]+(noise(81+i)-.5)*h*55,(d[3]+4)*(1-smooth((t-1.6)/1.03))-(53+noise(i+21)*94)*h*(1-h),2,3,'#cef047',1-h)
  }
 }
 if(k===3)for(let i=0;i<9;i++){
  let h=q*1.25-noise(i)*.25;if(h<=0||h>=1)continue;
  particle(4,(noise(51+i)-.5)*d[0]*.68+h*(noise(i+5)-.5)*18,-h*(1-h)*(54+noise(i+9)*92),2+noise(i)*3,2,'#ffefd0',.9*(1-h),h*6+i)
 }
}
function venomDrop(x,y,a,r,tail){
 if(r<.65)return;
 at(x,y,()=>{
  const edge=[1,.96,1.02,.99,1,.95,1.04,1,1,.99,.97,1.02,1,.98,1.02,.96];
  function layer(w,h,t,color,x=0,y=0){
   c.beginPath();for(let i=0;i<16;i++){
    let a=pi*i/8;c.lineTo(x+r*edge[i]*(w*cos(a)-t*Math.max(0,-cos(a))**3),y+r*edge[i]*h*sin(a))
   }c.closePath();c.fillStyle=color;c.fill()
  }
  layer(1.08,1.08,tail,'#303d1785',.7,1.5);layer(1,1,tail,'#ffffe1');layer(.84,.84,tail*.92,'#1f5e32');layer(.71,.64,tail*.7,'#a6e636',0,-r*.06);
  if(r>6){layer(.55,.34,.18,'#57ad2e',0,r*.22);layer(.26,.135,.14,'#ffffcc',r*.2,-r*.38)}
 },a*180/pi)
}
function venomShot(s,t,x,y){
 const v=s.target,dx=v.x-s.x,dy=s.h-v.height*.5-43*pi*cos(t*pi);
 for(let i of [2,1]){
  const delay=64*(i===1?.55:.76)/Math.max(1,Math.hypot(dx,dy)),p=t-delay;
  if(p>0){let l=s.x+dx*p,h=747-lerp(s.h,v.height*.5,p)-43*sin(pi*p);venomDrop(l,h,Math.atan2(y-h,x-l),64*(i===1?.068:.042)*smooth(p/.08),.42)}
 }
 venomDrop(x,y,Math.atan2(dy,dx),64*.162*(.76+.24*smooth(t/.16)),1.26)
}
function splash(x,y,t){
 if(t<0||t>=1)return;
 for(let i=0;i<5;i++){
  const a=-2.98+.68*i,d=(i%2?34:27)*(2*t-t*t)+4;alpha(1-t*t,()=>venomDrop(x+d*cos(a),y+d*sin(a)+20*t*t,a,(i%2?5:3.8)*(1-t*t),.48))
 }
}
function damageLabel(t){
 const side=1-ending.w,k=1-(1-clamp(t/.96))**2,p=sin(pi*clamp(t/.24)),z=.68+.32*smooth(t/.1)+.17*p,sign=side?1:-1;
 let x=G.base[side]-sign*(37+20*k),y=512-95*k,w=b.result.applied>9?1.24:1;
 alpha(1-smooth((t-.70)/.28),()=>at(x,y,()=>{
  for(let n of [1,0]){
   c.beginPath();for(let i=0;i<24;i++){let a=i*pi/12,r=(1+.05*n)*(i%2?.68:1+.09*sin(7*a));c.lineTo(w*58*r*cos(a),2*n+49*r*sin(a))}
   c.closePath();c.fillStyle=n?ink:'#ffce62';c.fill()
  }
  txt('-'+b.result.applied,0,0,42,ink,w*80,2)
 },sign*(-7+4*p),z))
}
