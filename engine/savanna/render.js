import {all} from './score.js?v=20261219_224021_gemini';
import {feline,clip,read,key,step,pulse,lerp,mix,dist,pt,PI,TAU,abs,sin,cos} from './move.js?v=20261219_224021_gemini';
import {drawCat,fill,oval,line} from './coat.js?v=20261219_224021_gemini';
import {loadFaces} from './portrait.js?v=20261219_224021_gemini';
import {loadKim} from './kim.js?v=20261219_224021_gemini';
import {paper,terrain,bluff,rng,palettes} from './land.js?v=20261219_224021_gemini';
import {rushWarp} from '../rush-impact.js?v=20261219_224021_gemini';
const solid=t=>['block','paw','check','sweep'].includes(t);
export const defaults=()=>({trail:true,warp:true,impact:true});
function clock(s,f,on){
 if(on)for(let [a,t,w] of s.hits){
  let u=f-a,h=w>3?3:1;
  if(solid(t)&&u>0&&u<14)return a+Math.round(clip((u-h)/(14-h))*14);
 }
 return f;
}
export function camera(s,f,c,h){
 let m,z,b=162;
 if(h){
  [m,z]=read(s.view,f,2);
  z*=1.22;
  if(key(s)==='vault')b+=19*pulse(f,53,111,157,210);
  let mass=[h.head[0]-16,h.head[0]+16,h.x-21,h.x+21,c.cx-36,c.cx+36,c.world(c.head)[0]+c.dir*18];
  let l=Math.min(...mass),r=Math.max(...mass);
  z=Math.min(z,356/(r-l),(b-10)/Math.max(-h.head[1]+19,-c.world(c.head)[1]+17));
  m=clip(m,r-179/z,l+179/z);
 }else{
  m=c.cx-10*c.D+1.41*c.pace;
  z=1.97+.19*sin(f/s.n*PI)-.37*c.run;
  if(key(s)==='bound'){z-=.63*pulse(f,25,64,120,167);b+=17*pulse(f,28,70,113,156)}
  if(key(s)==='roll')b-=19*c.curl;
  if(key(s)==='pivot')m+=6*c.turn;
  z=Math.min(z,(b-11)/(-c.head[1]+18));
 }
 return [m,z,b]
}
function kinetic(g,p,f,t,w){
 let rand=rng(388+t.length),guard=t==='block'||t==='paw',col=guard?'#71eaff':'#ff943e',age=f/15;
 if(f<0||age>=1)return;
 g.save();g.translate(...p);g.globalCompositeOperation='lighter';
 const r=22+w*2+age*21;
 let a=g.createRadialGradient(0,0,0,0,0,r);a.addColorStop(0,'#fffef9');a.addColorStop(.28,col+'b1');a.addColorStop(1,col+'00');
 g.globalAlpha=(1-age)**3;oval(g,a,[0,0],r);
 g.globalAlpha=(1-age)**1.5;
 for(let j=0;j<3;j++){
  g.lineWidth=j===0?1.35:.65;g.strokeStyle=j===1?'#fffad5':col;
  g.beginPath();g.ellipse(0,0,(13+w*1.4+age*30)*(.29+j*.074),10+w*2+age*35,-.39+j*.27,0,TAU);g.stroke()
 }
 for(let j=0;j<25;j++){
  const u=TAU*(j+rand())/25,m=rand(),r=(.15+.85*m)*(13+w*6)*(1+age*1.58),h=r*(.11+.74*age);
  g.rotate(u);
  const dy=(1+rand()*1.5)*(1-age);
  fill(g,j%3?col:'#ffffcb',[[h,0],[r*.5,-dy],[r,0],[r*.4,dy]]);
  if(m>.48)g.fillStyle='#ffffea',g.fillRect(r+3,0,2.1,1.6);
  g.rotate(-u);
 }
 g.restore()
}
function spray(g,x,y,t,water,w,sign,seed){
 if(t<0||t>47)return;
 const rand=rng(seed+12),a=t/47;
 g.save();g.translate(x,y);
 if(water){
  g.lineWidth=.93;g.strokeStyle='#ccfffe';g.globalAlpha=1-a;
  g.beginPath();g.ellipse(0,0,14+83*a,1+12*a,0,0,TAU);g.stroke();
 }
 for(let i=0;i<13+w*4;i++){
  const side=rand()<.5?-1:1,j=rand(),u=rand(),v=rand(),l=.37+.63*rand();
  if(a>=l)continue;
  let z=a/l,b=(1.7+v*4.4)*(water?.64:1);
  let px=sign*a*27+side*(2+u*(9+13*w)*z),py=-4*z*(1-z)*(water?13+w*8:4+w*2)*j;
  g.globalAlpha=(water?.94:.57)*(1-z)**.82;
  if(water||i%3===1){
   let dx=(.24+u)*side*1.7,dy=(z-.47)*(water?11:6)*j;
   line(g,i%2?'#e0fffe':water?'#76e0ec':'#5e3731',b*.48,[[px,py],[px-dx,py-dy]]);
  }else oval(g,i%4?'#f6c987':'#e5a666',[px,py],b*(.6+z*2),b*(.78+z));
 }
 g.restore()
}
function streaks(g,p,f,power,ink=false){
 if(power<=.03)return;
 g.save();g.globalAlpha=clip(power)*.8;
 let rand=rng(604+Math.floor(f/3));
 for(let i=0;i<52;i++){
  let t=TAU*(i+rand())/52,r=60+96*rand(),dx=cos(t),dy=sin(t),b=1+rand()*5;
  fill(g,ink?'#15101e':i%3?'#fff4d379':'#46153068',[pt(p,r*dx,r*dy),pt(p,326*dx-b*dy,326*dy+b*dx),pt(p,326*dx+b*dy,326*dy-b*dx)])
 }
 g.restore()
}
function shadow(g,c,h,k){
 let air=clip((c.y-(k==='vault'&&c.f<100?45:0))/80);
 let x=c.cx,y=k==='vault'&&c.f<104?-45:0;
 oval(g,'#1a122746',[x,y+1],(43-15*c.turn)*c.scale,5-air*2);
 if(h)oval(g,'#100d284f',[h.x,1],31,5);
 if(c.y<1||y===-45)for(let l of c.legs){let p=c.world(l[3]);if(p[1]>y-4)oval(g,'#180f247f',[p[0],y],5,1.6)}
}
export async function init(){
 const [K]=await Promise.all([loadKim(),loadFaces()]),buf=paper(160,160),act=paper(768,432);
 const pose=(s,f)=>({c:feline(s,f),h:s.h?K.make(s,f):null});
 function frame(canvas,i,F,fx=defaults()){
  const s=all[i],k=key(s),f=clock(s,F,fx.impact),{c,h}=pose(s,f),g=canvas.getContext('2d');
  const [m,z,b]=camera(s,F,c,h);
  let dx=0,dy=0,flash=false,shake=0,event;
  for(let [a,t,w] of s.hits){
   let u=F-a;
   if(solid(t)&&u>=0&&u<15){
    const hit=pose(s,a);
    let p=t==='sweep'?pt(hit.h.hip,7,8):hit.c.world(hit.c.legs[3][3]);
    event={u,t,w,p};shake=fx.impact?(1-u/15)**2:0;
    flash=fx.impact&&w>=4&&u===0&&t!=='block';
    dx=cos(u*2.51)*shake*w*.68;dy=sin(u*3.88)*shake*w*.46;
   }
  }
  let zoom=z*(1+.072*shake),X=192-m*zoom+dx,Y=b+dy,screen=p=>[X+p[0]*zoom,Y+p[1]*zoom];
  g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
  const over=terrain(g,s.sky,F,m,z,b);
  g.save();g.translate(X,Y);g.scale(zoom,zoom);
  if(k==='vault')bluff(g);
  shadow(g,c,h,k);
  if(s.sky===4){
   let p=c.world(c.head);
   for(const [x,speed] of [[p[0]+c.dir*7,19],[h?.x||c.cx,51],[c.cx-19*c.D,42]]){
    let l=(F%speed)/speed;g.strokeStyle='#d8ffff';g.lineWidth=.64;g.globalAlpha=(1-l)*.89;g.beginPath();g.ellipse(x,1,9+17*l,1+3*l,0,0,TAU);g.stroke()
   }
   g.globalAlpha=1
  }
  if(k==='turn'&&f<204){
   oval(g,'#33172a33',[c.cx,3],41,3)
  }
  if(fx.trail&&abs(c.pace)>2.71&&c.turn<.16){
   for(let t of [6,3]){
    if(f<t)continue;let prev=feline(s,f-t);
    if(prev.dir!==c.dir||prev.pace*c.pace<=0||abs(c.cx-prev.cx)<5)continue;
    g.globalAlpha=t===3?.162:.073;drawCat(g,prev);
   }
   g.globalAlpha=1;
  }
  if(fx.trail&&k==='ford'&&f>185&&f<204){
   g.globalAlpha=.2;K.paint(g,K.make(s,f-4));g.globalAlpha=1
  }
  g.restore();
  const rush=step(abs(c.pace),3.6,7.1);
  if(fx.trail)streaks(g,screen(c.world(c.shoulder)),F,rush*.74);
  act.setTransform(1,0,0,1,0,0);act.clearRect(0,0,768,432);
  act.setTransform(2*zoom,0,0,2*zoom,2*X,2*Y);
  if(h&&(k==='brace'||k==='turn'&&F>280)){
   drawCat(act,c,'back');K.paint(act,h);drawCat(act,c,'near');
  }else{if(h)K.paint(act,h);drawCat(act,c)}
  if(s.sky===4){
   g.save();g.translate(0,Y*1.57);g.scale(1,-.57);
   for(let row=0;row<Y;row+=2){
    g.globalAlpha=.28*clip(1-(Y-row)/98);
    g.drawImage(act.canvas,0,row*2,768,4,1.3*sin(row*3+F*.15),row,384,2)
   }
   g.restore()
  }
  if(flash){
   act.save();act.setTransform(1,0,0,1,0,0);act.globalCompositeOperation='source-in';act.fillStyle='#150f20';act.fillRect(0,0,768,432);act.restore();
   g.fillStyle='#fff8df';g.fillRect(0,0,384,216);streaks(g,screen(event.p),F,1,true)
  }
  g.drawImage(act.canvas,0,0,384,216);
  if(!flash){
   g.save();g.translate(X,Y);g.scale(zoom,zoom);
   if(fx.impact){
    for(let [a,t,w] of s.hits){
     if(!w||solid(t)||F<a||F-a>47)continue;
     const q=pose(s,a);
     spray(g,t==='splash'?q.h.x:t==='land'?q.c.cx+q.c.dir*18:q.c.cx,0,F-a,t==='water'||t==='splash',w,t==='brake'?q.c.dir:0,a)
    }
    if(s.sky!==4)for(let at=F-F%9;at>Math.max(0,F-34);at-=9){
     let q=feline(s,at);
     if(q.run>.67&&q.y<1) spray(g,q.cx-q.dir*13,0,(F-at)*1.46,false,1,-q.dir,at)
    }
   }
   if(fx.trail&&c.reach>.47&&['bat','turn','brace'].includes(k)){
    const j=k==='bat'&&f<80?2:3;
    let pts=[];for(let t=7;t>=0;t--){let q=feline(s,f-t);pts.push(q.world(q.legs[j][3]))}
    if(dist(pts[0],pts[7])>11&&dist(pts[2],pts[7])<dist(pts[0],pts[7])){
     fill(g,'#ffeda060',[...pts,...pts.slice().reverse().map((p,j)=>pt(p,0,4*sin(PI*j/7)))]);
     line(g,'#fff8d7bd',.74,pts)
    }
   }
   g.restore();over();
   if(event){
    const {u,t,w,p}=event,aim=screen(p);
    if(fx.warp)rushWarp(g,buf,{rush:{t:u,dir:-1,weight:w*.24,reply:'yield',aim}});
    if(fx.impact){kinetic(g,aim,u,t,w);streaks(g,aim,F,shake*.56)}
   }
   for(let j=0;j<33;j++){
    let x=((j*127+F*.18-m*.49)%402+402)%402,y=131+68*sin(.045*j+sin(j*7)+.009*F);
    g.fillStyle=palettes[s.sky][4]+'83';g.fillRect(x,y,j%3?1:2,.86)
   }
  }
  return {c,h,m,z,b,X,Y,zoom,flash,f}
 }
 return {pose,frame}
}