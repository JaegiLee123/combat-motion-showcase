// Blue hour under the railway. The three planes scroll at different
// speeds, but the seams of the platform move exactly with planted feet.
import {surface,poly,line,ring} from './bat-scene.js?v=20261219_224021_gemini';
const {floor,round,sin,cos}=Math;
let seed=317;
function rand(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
function box(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(floor(x),floor(y),floor(w),floor(h))}
function glow(c,x,y,r,col){
 const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col+'67');a.addColorStop(1,col+'00');
 box(c,a,x-r,y-r,r*2,r*2)
}
function skyline(){
 const c=surface(820,270);
 const sky=c.createLinearGradient(0,0,0,175);
 for(const [t,col]of [[0,'#0f1738'],[.48,'#273769'],[.8,'#8f6a96'],[1,'#ff9679']])sky.addColorStop(t,col);
 box(c,sky,0,0,820,270);
 for(let i=0;i<230;i++)box(c,'#dbecff6e',rand()*820,rand()*92,1,1);
 const x=500,y=64;glow(c,x,y,62,'#aeedff');
 for(let i=-16;i<=16;i++){
  const w=round(Math.sqrt(256-i*i));box(c,'#ceeff7',x-w,y+i,w*2,1)
 }
 for(let i=0;i<42;i++){
  const x=rand()*820,y=30+rand()*104;
  for(let k=0;k<3;k++)box(c,'#8386cb30',x-k*5,y+k*2,12+rand()*55,1+k)
 }
 for(let i=0;i<3;i++){
  let x=0;
  while(x<820){
   const w=13+floor(rand()*27),y=round(77+i*21+rand()*52);
   box(c,['#414777','#273561','#162443'][i],x,y,w,205-y);
   box(c,['#525389','#3c4676','#223255'][i],x+w*.71,y,w*.28,205-y);
   box(c,'#26375e',x+2,y-4,w*.56,4);
   if(rand()<.31){box(c,'#273765',x+7,y-14,2,10);box(c,'#ff9d7e',x+7,y-15,2,2)}
   for(let a=3;a<w-3;a+=5)for(let b=y+6;b<191;b+=6)if(rand()<.44)
    box(c,rand()<.16?'#ffcc97':'#83bbed88',x+a,b,2+rand()*2,2);
   x+=w-1
  }
 }
 return c.canvas
}
function viaduct(){
 const c=surface(1080,270);
 for(let j=0;j<5;j++)line(c,'#11172f',1.5,[0,44+5*j],[1080,116+5*j]);
 for(let x=0;x<1080;x+=18)box(c,'#172139',x,168,2,32);
 for(const y of [166,169,178,199])box(c,y===166?'#7896b4':'#111b31',0,y,1080,3);
 box(c,'#0c1428',0,201,1080,10);
 for(let i=0;i<9;i++){
  const x=i*172-64;
  box(c,'#11162d',x,0,30,205);box(c,'#354269',x+2,0,4,205);
  box(c,'#222e4c',x+8,0,16,205);box(c,'#796580',x+28,0,2,205);
  poly(c,'#151931',[x-53,11],[x+83,11],[x+30,62],[x,62]);
  for(const v of [-1,1])line(c,'#324067',3,[x+14+v*11,58],[x+14+v*58,13]);
  box(c,'#0c172b',x-4,135,38,67);box(c,'#283351',x-2,137,34,60);
  for(let a=0;a<5;a++)poly(c,'#b26b50',[x-2,143+10*a],[x+6,137+10*a],[x+20,137+10*a],[x+12,143+10*a]);
  for(let a=0;a<3;a++)box(c,'#66819b',x+24,144+a*8,3,3)
 }
 box(c,'#0d162a',0,0,1080,21);box(c,'#2e3961',0,17,1080,3);
 for(let x=22;x<1080;x+=172){
  box(c,'#405475',x-3,21,54,6);box(c,'#91ecee',x,26,48,4);box(c,'#e9ffff',x+2,27,44,2);
  glow(c,x+20,28,53,'#60ddf5');
  poly(c,'#93eff711',[x,30],[x+48,30],[x+116,203],[x-61,203])
 }
 return c.canvas
}
function deck(){
 const c=surface(1480,270),g=c.createLinearGradient(0,206,0,270);
 g.addColorStop(0,'#394968');g.addColorStop(.45,'#35425c');g.addColorStop(1,'#101932');
 box(c,g,0,205,1480,65);
 for(let x=0;x<1480;x+=91){
  line(c,'#141c35',1,[x+21,205],[x-17,270]);
  for(let j=0;j<21;j++)box(c,'#95ebff19',x+rand()*20,206+rand()*56,rand()*13+1,1);
  box(c,'#ac704e',x+4,247,62,3);box(c,'#f5b675',x+5,247,61,1)
 }
 for(let i=0;i<1300;i++)box(c,rand()<.6?'#9ddaf427':'#101c3644',rand()*1480,206+rand()*62,rand()*7+1,1);
 for(const y of [212,221,244,263])box(c,'#0b122e9e',0,y,1480,1);
 box(c,'#71c6df99',0,205,1480,1);
 return c.canvas
}
const sky=skyline(),bridge=viaduct(),road=deck();
export function night(c,cam){
 c.drawImage(sky,-170-round(cam*.39),0);
 c.drawImage(bridge,-292-round(cam*1.26),0);
 c.drawImage(road,-500-round(cam*2),0);
 const v=c.createLinearGradient(0,0,480,0);
 for(const [t,col] of [[0,'#060c23a1'],[.23,'#050b2000'],[.77,'#050b2000'],[1,'#060c238a']])v.addColorStop(t,col);
 box(c,v,0,0,480,270)
}
