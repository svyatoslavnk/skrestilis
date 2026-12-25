'use strict';
// A separate state per facade, reset only on a new match or that side's era change.
window.bases=(()=>{
 const entries=[];
 function paint(side,e){
  let state=entries[side];
  if(!state||state.era!==e||state.owner!==me)
   state=entries[side]={...eraProps.start(),side,era:e,owner:me,lastTick:now};
  const dt=clamp(now-state.lastTick,0,.065);state.lastTick=now;
  const enabled=(phase==='plan'||phase==='fight')&&!modal&&!paused&&!aim&&selected<0&&donor<0&&offer<0&&(!press||press.scenery);
  at(-128,-256,()=>{
   const p=c.getTransform().inverse().transformPoint({x:(mx+pad)*scale,y:(my+extra)*scale});
   const clock=now+side*2;
   houseSprite(e,0,0,360);
   if(e===3&&state.bright)labCapsules(clock);
   if(e===2||e===3&&state.bright)alpha(e===2?.35:.89+.09*sin(clock*3),()=>img('Day'+e+'Lamps',0,0,360,380));
   if(e===3&&state.bright)labCapsules(clock,true);
  if(e===3&&!state.bright){
   // The window, the lamp lens and the green solution are part of the
   // original artwork. Darken only those pixels, keeping the metal mullions.
   const lab=asset('Day3House');
   if(!lab.naturalWidth)return;
   const r=lab.naturalWidth/1440;
   const unlit=(x,y,w,h,filter)=>{
    c.save();c.filter=filter;
    c.drawImage(lab,x*r,y*r,w*r,h*r,x/4,y/4,w/4,h/4);c.restore()
   };
   const glass='saturate(.34) brightness(.42)';
   for(const [x,w] of [[217,209],[432,216],[655,210]]){
    unlit(x,916,w,167,glass);
    c.save();c.fillStyle='#192e4652';c.fillRect(x/4,229,w/4,41.75);c.restore()
   }
   // The LED is baked into the tower, underneath the separate light bloom.
   c.save();c.beginPath();c.arc(284.5,139.25,1.42,0,pi*2);c.clip();
   unlit(1129,548,19,19,'saturate(0) brightness(.22)');c.restore();
   // DNA backlight.
   unlit(460,1106,197,49,'saturate(.22) brightness(.79)');
   unlit(469,1167,221,233,'brightness(.60) saturate(.6)')
  }
   c.lineJoin='round';c.lineCap='round';
   const first=zones.length;
   eraProps.paint(e,state,p,dt,enabled);
   for(let i=first;i<zones.length;i++)zones[i].id+=':'+side
  },0,256/360)
 }
 return {paint}
})();
