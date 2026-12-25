'use strict';
const G=Game, canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false});
const cream='#fff1cc',ink='#29231d',pine='#19453a',red='#b5341b',tan='#825f36',gold='#ffcc62',plum='#713164';
const clamp=(t,l=0,h=1)=>Math.max(l,Math.min(h,t)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=clamp(t),t*t*(3-2*t)),pi=Math.PI,sin=Math.sin,cos=Math.cos;
const images=new Map(),failed=new Set();
function asset(k){
 let im=images.get(k);
 if(!im){im=new Image();im.hd=!!window.hdRects?.[k];im.onerror=()=>{if(im.hd){im.hd=false;im.src='art/'+k+'.png';return}failed.add(k);console.error(k)};im.src=im.hd?'hd/'+k+'.webp':'art/'+k+'.png';images.set(k,im)}
 im.used=now;return im;
}
function preload(arr){for(let k of arr)asset(k)}
function img(k,x,y,w,h,src){
 const im=asset(k);if(!im.naturalWidth||w<=0||h<=0)return false;
 if(src)c.drawImage(im,...src,x,y,w,h);else c.drawImage(im,x,y,w,h);return true
}
function at(x,y,fn,a=0,sx=1,sy=sx){c.save();c.translate(x,y);if(a)c.rotate(a*pi/180);c.scale(sx,sy);fn();c.restore()}
function alpha(a,fn){if(a<=0)return;c.save();c.globalAlpha*=clamp(a);fn();c.restore()}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(x,y,r,b,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(r,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
function rule(x,y,w){for(let i=0;i<3;i++)line(x,y+i*.44,x+w,y+sin(y+i)*.6,'#50331a46',.55)}
function cut(x,y,w,h,u,v,sw,sh){img('Cutouts',x,y,w,h,[u*2,v*2,sw*2,sh*2])}
function strip(id,x,y,w,h,a=0){at(x+w/2,y+h/2,()=>cut(-w/2,-h/2,w,h,8+310*(id%4),472+80*(id>>2),292,64),a)}
function icon(i,x,y,s){img('BoardSkin',x-s/2,y-s/2,s,s,[1686+72*i,156,48,48])}
function coin(x,y,s=21){img('ShopCoin',x-s/2,y-s/2,s,s)}
function font(size,style){c.font=style===2?size+'px Impact, sans-serif':(style?'bold ':'')+size+'px '+(style===3?'Georgia,serif':'"Segoe UI",Arial,sans-serif')}
function txt(str,x,y,size=17,color=ink,max=1200,style=1,align='center'){
 font(size,style);c.fillStyle=color;c.textBaseline='middle';c.textAlign=align;
 c.fillText(style===2?String(str).toUpperCase():str,x,y,max)
}
function left(s,x,y,size,color,w,style=0){txt(s,x,y,size,color,w,style,'left')}
function wrap(s,x,y,w,size=16,color=ink,limit=3,bold=0){
 font(size,bold);let row='',n=0;
 for(let word of s.split(' ')){if(row&&c.measureText(row+' '+word).width>w&&n<limit-1){left(row,x,y+n++*size*1.27,size,color,w,bold);row=''}row+=(row?' ':'')+word}
 left(row,x,y+n*size*1.27,size,color,w,bold);return y+(n+1)*size*1.27
}
function plate(x,y,w,h){box(x+7,y+9,w,h,'#27160560');box(x+3,y+4,w,h,ink);img('Ivory',x,y,w,h)}
function dim(a=.52){
 c.save();c.setTransform(1,0,0,1,0,0);c.filter='blur(4px)';c.drawImage(canvas,0,0);c.restore();
 box(-pad,-extra,1440+pad*2,810+extra*2,'rgba(28,16,6,'+a+')');zones=[]
}
let now=0,zones=[],mx=-500,my=-500,press=null,hover='',clickAt=-2,scale=1,pad=0,extra=0;
// Store hit areas in centered canvas coordinates, even for shifted layers.
let fieldY=0,layerY=0;
function inLayer(offset,draw){
 const previous=layerY;
 c.save();layerY+=offset;c.translate(0,offset);
 try{draw()}finally{layerY=previous;c.restore()}
}
const topHUD=draw=>inLayer(-extra,draw);
const over=(x,y,w,h)=>mx>=x&&mx<=x+w&&my>=y+layerY&&my<=y+layerY+h;
function hot(id,x,y,w,h,fn,more={}){zones.push({id,x,y:y+layerY,w,h,fn,...more});return over(x,y,w,h)}
function hit(){return zones.findLast(z=>over(z.x,z.y,z.w,z.h)&&(!z.contains||z.contains(mx,my)))}
function button(id,str,x,y,w,h,fn,bg=4,size=16,style=1,a=0,disabled=false){
 let active=!disabled&&hot(id,x,y,w,h,fn);
 at(x+w/2,y+h/2+(active?(press?1:-2):0),()=>{
 if(active)c.filter='brightness(1.09)';
 strip(disabled?5:bg,-w/2,-h/2,w,h);
 txt(str,0,0,size,disabled?tan:bg===0||bg===1?cream:ink,w-16,style)
 },a)
}
const key=u=>''+u.f+u.r,title=u=>G.names[u.f]+(u.f===u.r?'':' × '+G.names[u.r]),period=u=>String(G.stats(u).period).replace('.',',')+' с';
function perks(u,small=false){return [u.f,u.r].map((k,i)=>[perkNames[i][k],(small?brief:details)[20*i+2*k+Number(!!u.golden)]])}
function portrait(u,x,y,w,h){img('CutPortraits',x,y,w,h,[u.r*200,u.f*138,200,138])}
const snd=name=>Foley.play(name);
function read(key,d){try{return JSON.parse(localStorage.getItem('hybrid.'+key))??d}catch{return d}}
function save(key,d){try{localStorage.setItem('hybrid.'+key,JSON.stringify(d))}catch{}}

