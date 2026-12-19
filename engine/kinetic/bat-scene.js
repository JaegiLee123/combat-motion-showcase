// A fenced practice court above the city. One art pixel is 1/2 a rig unit.
const {sin,cos,round,floor,PI}=Math;
export function surface(w=480,h=270){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;return ctx
}
export function poly(c,color,...points){
 c.fillStyle=color;c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();c.fill()
}
export function line(c,color,w,a,b){
 c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
export function ring(c,col,x,y,w,h){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
}
let plate;
function backdrop(){
 const c=surface(840,270);
 let state=128;const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const box=(k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(floor(x),floor(y),floor(w),floor(h))};
 const sky=c.createLinearGradient(0,0,0,155);
 for(const [t,col]of [[0,'#383661'],[.25,'#795180'],[.52,'#d87677'],[.78,'#ffab74'],[1,'#fadd9d']])sky.addColorStop(t,col);
 box(sky,0,0,840,270);
 for(let i=0;i<44;i++){
  const x=rnd()*840,y=rnd()*124,r=20+120*rnd();
  for(let k=0;k<6;k++)box(k===5?'#ffc29244':'#53376634',x+rnd()*18+k*6,y+k*2,r*(1-k*.12),2)
 }
 const sx=493,sy=84;
 const bloom=c.createRadialGradient(sx,sy,14,sx,sy,86);
 bloom.addColorStop(0,'#ffce895c');bloom.addColorStop(1,'#ff947900');box(bloom,sx-90,0,180,185);
 for(let i=-26;i<27;i++){
  const r=round(Math.sqrt(26*26-i*i));box(i>10?'#ffd795':'#ffe6aa',sx-r,sy+i,r*2,1)
 }
 for(let k=0;k<9;k++)box('#f99879',sx-85+rnd()*60,86+k*4,60+rnd()*70,1+rnd()*2);
 for(let i=0;i<3;i++){
  let x=0;
  while(x<840){
   const w=9+floor(rnd()*24),y=round(95+i*26+rnd()*40);
   const front=['#ae6476','#754f70','#42395b'][i],side=['#c97278','#88607a','#564461'][i];
   box(front,x,y,w,210-y);box(side,x+w*.72,y,w*.28+1,210-y);
   box(front,x+2,y-3,w*.55,4);
   if(rnd()<.3){box(front,x+5,y-15,1,15);box('#ffd990',x+5,y-15,1,1)}
   for(let v=y+5;v<200;v+=5)for(let j=3;j<w-2;j+=4)if(rnd()>.73)box(rnd()<.32?'#ffcb8d95':'#241f4745',x+j,v,2,2);
   x+=w-1
  }
 }
 const tower=(x,y)=>{
  box('#292944',x-2,y,5,199-y);box('#875974',x+2,y,1,199-y);
  for(let j=-1;j<2;j++)for(let i=-2;i<3;i++){
   const px=x+8*i,py=y+6*j;box('#24263e',px-4,py-3,8,6);box('#b88286',px-3,py-2,6,4);box('#ffedbd',px-2,py-2,4,3)
  }
  const g=c.createRadialGradient(x,y,3,x,y,38);g.addColorStop(0,'#ffdc8544');g.addColorStop(1,'#edd99f00');box(g,x-38,y-38,76,76)
 };
 tower(223,46);tower(604,68);tower(737,25);tower(86,40);
 for(let i=0;i<5;i++){
  const x=447+16*i,y=53-i*4+sin(i*2.7)*10;
  line(c,'#412d4a',1,[x-3,y-1],[x,y+1]);line(c,'#412d4a',1,[x,y+1],[x+2,y-2])
 }
 const mesh=surface(840,101);
 for(let i=-130;i<860;i+=13)for(const k of [-1,1])line(mesh,'#24223e66',.9,[i,0],[i+k*86,101]);
 c.drawImage(mesh.canvas,0,99);
 for(const y of [96,170,190]){
  box('#211e36',0,y,840,4);box('#a86774',0,y,840,1);box('#55516c',0,y+1,840,1)
 }
 for(let x=28;x<840;x+=115){
  box('#22223a',x,89,7,116);box('#433755',x+1,89,3,112);box('#d28277',x+5,90,1,111);
  box('#211f39',x-1,88,9,3);box('#edac7e',x,88,7,1)
 }
 box('#181b31',0,193,840,19);box('#575472',0,194,840,3);box('#a06774',0,194,840,1);
 for(let x=0;x<840;x+=38)box('#35334e',x,198,1,14);
 const g=c.createLinearGradient(0,210,0,270);g.addColorStop(0,'#74637a');g.addColorStop(.45,'#504965');g.addColorStop(1,'#252842');
 box(g,0,209,840,61);
 box('#af8090',0,211,840,2);box('#292942',0,218,840,1);
 for(let i=-5;i<=6;i++)line(c,'#26233f99',1,[420+i*95,209],[420+i*143,270]);
 for(let i=0;i<1850;i++)box(rnd()>.5?'#171d392e':'#f7b18320',840*rnd(),210+60*rnd(),1+6*rnd(),1);
 box('#ce9484',0,223,840,2);box('#cc8976',0,248,840,3);
 for(let j=0;j<840;j+=14)box('#d0927e',j,239,6,j%70===0?4:1);
 poly(c,'#d5a08b',[183,224],[190,224],[142,249],[127,249]);
 poly(c,'#d5a08b',[655,224],[662,224],[718,249],[703,249]);
 c.strokeStyle='#b47e80';c.lineWidth=2;c.beginPath();c.ellipse(420,236,89,11,0,0,PI*2);c.stroke();
 return c.canvas
}
export function court(c,cam){
 if(!plate)plate=backdrop();
 c.drawImage(plate,-180-round(cam*1.26),0);
 const glint=c.createLinearGradient(0,0,480,0);
 for(const [t,k] of [[0,'#110d2f66'],[.23,'#1b153300'],[.76,'#10093000'],[1,'#10093055']])glint.addColorStop(t,k);
 c.fillStyle=glint;c.fillRect(0,0,480,270)
}
export function post(c,x){
 c.fillStyle='#171829';c.fillRect(x-6,-105,6,106);
 c.fillStyle='#9e6c6a';c.fillRect(x-2,-105,2,104);
 for(let i=0;i<8;i++)poly(c,'#eab564',[x-6,-4-i*12],[x,-8-i*12],[x,-13-i*12],[x-6,-9-i*12])
}
