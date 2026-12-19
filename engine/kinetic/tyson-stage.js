// Preview only. No stage, camera or sound is baked into the RGBA export.
export function arena(canvas){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const box=(x,y,width,height,fill)=>{c.fillStyle=fill;c.fillRect(x,y,width,height)};
 const wash=(x,y,r,a,b)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);
   box(0,0,w,h,g);
 };
 let seed=513;
 const dice=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sky=c.createLinearGradient(0,0,0,185);
 ['#10101c','#272131','#392632','#131420'].forEach((v,j)=>sky.addColorStop(j/3,v));box(0,0,w,h,sky);
 wash(214,82,197,'#86473775','#291f3000');
 for(const side of [0,1]){
   c.save();if(side){c.translate(w,0);c.scale(-1,1)}
   for(let i=0;i<3;i++){
     const x=60+i*44,y=27-i*10;
     c.fillStyle='#ffce9206';c.beginPath();c.moveTo(x-6,y);c.lineTo(x+4,y);
     c.lineTo(313-i*12,193);c.lineTo(68+i*9,193);c.fill();
     box(x-8,y-1,19,6,'#0f1019');
     box(x-5,y+4,12,1,'#ff884a');
     for(let j=0;j<3;j++)box(x-5+4*j,y+2,3,2,'#ffe49f');
     wash(x,y+4,30,'#ff976644','#ff604000');
   }
   c.restore();
 }
 for(let j=0;j<2;j++){
  for(let i=0;i<114;i++){
    const x=i*4,y=Math.round(102+35*j+dice()*18+Math.sin(i*.43)*1.7);
    const col=j?'#151421':'#241e2d';
    box(x,y,5,40,col);box(x-3,y+6,12,10,col);
    if(dice()<.38)box(x,y-1,3,1,j?'#363042':'#684039');
    if(dice()<.14){box(x,y+3,1,1,'#d79d7e');wash(x,y+3,5,'#e9986d39','#f0693b00')}
  }
 }
 for(const [i,y] of [103,127,151,175].entries()){
   box(0,y,w,4,'#12111f');box(0,y,w,2,['#733238','#514556','#443f54','#2f3850'][i]);
   box(0,y,w,1,['#ac4c46','#716073','#5c5968','#4d4a5e'][i]);
 }
 for(const x of [28,392]){
   box(x,95,13,98,'#11121e');box(x+2,96,8,93,'#372330');box(x+3,96,3,93,'#6c2f39');
   for(let i=0;i<4;i++){
     const y=99+i*24;box(x-3,y,19,12,'#1a1721');box(x-2,y,16,9,'#492432');box(x,y,13,1,'#984034');
   }
 }
 const floor=c.createLinearGradient(0,190,0,h);
 ['#322e3e','#453849','#241f31'].forEach((v,j)=>floor.addColorStop(j/2,v));
 box(0,190,w,58,floor);box(0,189,w,1,'#77606b');
 for(let j=0;j<300;j++)box(Math.floor(dice()*w),190+Math.floor(dice()*58),1+Math.floor(dice()*7),1,dice()>.5?'#ffcea410':'#08071e1c');
 for(let i=0;i<9;i++)box(0,189+Math.round(i*i*.9),w,1,'#130e2015');
 wash(194,215,148,'#f5975e26','#f5975e00');
 const v=c.createLinearGradient(0,0,w,0);
 v.addColorStop(0,'#09091aba');v.addColorStop(.38,'#0c0a1800');v.addColorStop(.58,'#0c0a1800');v.addColorStop(1,'#09091ab3');box(0,0,w,h,v);
}
export function foley(){
 let ctx,noise,master,on=false;
 function toggle(){
   if(!ctx){
     ctx=new AudioContext();master=ctx.createGain();master.gain.value=.58;master.connect(ctx.destination);
     noise=ctx.createBuffer(1,ctx.sampleRate*.34,ctx.sampleRate);
     const a=noise.getChannelData(0);let m=117;
     for(let j=0;j<a.length;j++)a[j]=((m=Math.imul(m,16807)>>>0)/2147483648)-1;
   }
   on=!on;
   if(on)ctx.resume();else ctx.suspend();
   return on;
 }
 function sound(hz,low,amp,dur,attack,drum=false){
   const t=ctx.currentTime,g=ctx.createGain();
   const src=drum?ctx.createOscillator():ctx.createBufferSource();
   if(!drum)src.buffer=noise;
   const filt=drum?src:ctx.createBiquadFilter();
   if(!drum){filt.type='bandpass';filt.Q.value=.86;src.connect(filt)}
   filt.frequency.setValueAtTime(hz,t);filt.frequency.exponentialRampToValueAtTime(low,t+dur*.87);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
   filt.connect(g);g.connect(master);src.start(t);src.stop(t+dur+.002);
 }
 function tick(s,f){
   if(!on)return;
   const e=s.events.find(b=>b.frame===f);
   if(s.events.some(b=>b.frame===f+5))sound(570,2260,.21,.14,.046);
   if((e&&!s.miss)||s.impulses?.includes(f)){
     const a=e?e.power*.22:.51;
     sound(155,44,.63*a,.20,.004,true);sound(960,186,.86*a,.16,.002);sound(5200,890,.31*a,.08,.001);
   }else if(s.steps.some(k=>k[2]===f&&k[4]>2.4))sound(860,160,.13,.11,.003);
 }
 return {toggle,tick};
}
