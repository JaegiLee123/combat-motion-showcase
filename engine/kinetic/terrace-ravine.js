// The valley is painted once into several depth planes. Only the stone
// surface participates in choreography. There are no depth lanes.
import {mill,high,bank} from './terrace-delta.js?v=20261219_224021_gemini';
import {millBackdrop,millDeck,millMist} from './terrace-mill.js?v=20261219_224021_gemini';
import {clamp,mix,curve,ramp} from './average-math.js?v=20261219_224021_gemini';
import {journey,WEST,EAST,TOP,LOW,LIP,EDGE,deck,nearest} from './terrace-score.js?v=20261219_224021_gemini';
const {cos,sin,PI,max,min,abs,floor,round,sqrt,pow}=Math;
const wrap=(x,m)=>((x%m)+m)%m;
let seed=7161;
function rnd(n=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return n*seed/4294967296}
const pick=a=>a[floor(rnd(a.length))];
function layer(w,h,k=1){
 const t=document.createElement('canvas');
 t.width=Math.ceil(w/k);t.height=Math.ceil(h/k);
 const c=t.getContext('2d');c.scale(1/k,1/k);
 return c
}
function rect(c,x,y,w,h,color){
 c.fillStyle=color;c.fillRect(round(x),round(y),Math.ceil(w),Math.ceil(h))
}
function poly(c,points,col){
 c.fillStyle=col;c.beginPath();
 for(const p of points)c.lineTo(round(p[0]),round(p[1]));
 c.closePath();c.fill()
}
function oval(c,x,y,w,h,col,angle=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,angle,0,PI*2);c.fill()
}
function grad(c,y,b,colors){
 const g=c.createLinearGradient(0,y,0,b);
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function branch(c,path,color,line=1){
 c.beginPath();for(const p of path)c.lineTo(...p);
 c.strokeStyle=color;c.lineWidth=line;c.stroke()
}
function halo(c,x,y,r,s){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,s);g.addColorStop(1,'#ffe7b400');rect(c,x-r,y-r,2*r,2*r,g)
}
function leaf(c,x,y,w,h,color){
 poly(c,[[x,y],[x+w*.14,y+h*.58-abs(w)*.18],[x+w*.62,y+h*.97-abs(w)*.18],
   [x+w,y+h],[x+w*.46,y+h*.78+abs(w)*.07]],color)
}
function crown(c,x,y,z,colors){
 const w=z*(1.1+rnd(.8)),h=z*(.46+rnd(.5));
 for(let i=0;i<22;i++){
   const u=rnd(2)-1,a=x+w*u,b=y-h*(1-u*u)*rnd(1.16);
   const K=.17+rnd(.32);
   oval(c,a,b,w*K,h*K,colors[i>15&&u>-.46?1:0]);
   for(let j=0;j<7;j++)rect(c,a+w*K*(rnd(2)-1),b-h*K+rnd(h*K*.86),2+rnd(.27*z),1+rnd(.16*z),pick(colors))
 }
}
function tree(c,x,y,H,cl,side=1){
 const w=H*.056,off=H*(rnd(.3)-.07)*side;
 const stem=t=>[x+off*t*t+sin(t*5)*w*.8,y-H*t];
 const strip=[];
 for(let k=0;k<=20;k++){
   const t=k*.05,[X,Y]=stem(t);
   strip.push([X-w*(.18+1.26*(1-t)**4),Y])
 }
 for(let k=20;k>=0;k--){
   const t=k*.05,[X,Y]=stem(t);
   strip.push([X+w*(.18+1.26*(1-t)**4),Y])
 }
 poly(c,strip,cl[0]);
 for(let i=0;i<8;i++){
   const t=.32+rnd(.65),[a,b]=stem(t),d=(i%2?1:-1)*H*(.09+rnd(.26));
   const u=a+d,v=b-H*(.03+rnd(.19));
   poly(c,[[a,b+w],[a+.62*d,b-.45*(b-v)],[u,v],[u-.17*d,v],[a+.42*d,b-.51*(b-v)],[a,b-w*.44]],cl[0]);
   crown(c,u,v,H*(.041+rnd(.075)),cl)
 }
 crown(c,x+off,y-H,H*.13,cl)
}
const W=3060,H=1560,OX=530,OY=830;
function landscape(){
 seed=43004;
 const c=layer(W,H,2);
 // A humid cut through the escarpment. The sun stays behind the mountains.
 rect(c,0,0,W,H,grad(c,30,1410,['#267681','#81babc','#fbdda1','#ffd38c','#96bfb1','#507f83']));
 halo(c,1540,536,461,'#fff4b2eb');
 oval(c,1540,536,82,82,'#fff3c0');
 for(let i=0;i<88;i++){
   const x=rnd(W),y=265+rnd(351),z=rnd(120);
   rect(c,x,y,z*2,2+rnd(4),'#fff5cf58');
   for(let j=0;j<7;j++)rect(c,x+rnd(z*2),y-rnd(6),rnd(z*.5),4+rnd(7),'#fff5dc42')
 }
 for(let j=0;j<3;j++){
   const col=[['#8cae9d','#afbc97'],['#639690','#78a694'],['#447d7b','#658e79']][j];
   const path=[[0,H]];
   for(let x=0;x<W+4;x+=4){
     const y=555+j*96+106*sin(x*.009+1+j*4)+41*sin(x*.025+j*.7)+18*sin(x*.07)+rnd(9)+80*cos((x-1490)/204);
     path.push([x,y]);
     if(rnd()<.26)crown(c,x,y,3+rnd(11),col)
   }
   poly(c,[...path,[W,H]],col[0]);
   rect(c,0,456+j*112,W,690,grad(c,456+j*112,888+j*95,['#ffeaba00','#ffecb566','#d4ddbbde']))
 }
 halo(c,1504,611,384,'#ffebadba');
 const d=layer(W,H,1.6);
 for(let j=0;j<2;j++){
   const dark=j?'#285b5a':'#447678',light=j?'#55825f':'#88a576';
   for(let x=-40;x<W+180;){
     const w=60+rnd(212);
     const y=613+j*197+100*sin(x*.009+j*5)+72*sin(x*.016)+rnd(106);
     poly(d,[[x-64,H],[x-16,y+62],[x,y],[x+w*.71,y-12],[x+w,y+4],[x+w+48,H]],dark);
     for(let a=0;a<38;a++){
       const l=x+rnd(w),h=6+rnd(250);
       rect(d,l,y+rnd(26),3+rnd(25),h,pick(['#092d392e','#13334233','#bed8ae26']));
       crown(d,l,y-8-rnd(16),5+rnd(12),[dark,light])
     }
     for(let a=0;a<4;a++)tree(d,x+rnd(w),y,26+rnd(82),[dark,light]);
     x+=w-11
   }
   rect(d,0,450+j*162,W,940,grad(d,450+j*162,976+j*162,['#ebdeb500','#e9e6ac23','#c9dcb990','#99c8b9cb']))
 }
 // Three channels of falling water, glints added at display time.
 for(const [x,y,w]of cascades){
   for(let j=0;j<52;j++){
     const l=x+rnd(w);
     const z=1+rnd(8);
     rect(d,l,y+rnd(17),z,507,pick(['#c3efde8a','#f7ffdc6a','#ffffff3b','#74c2c770']));
     rect(d,l,y+9+rnd(14),z,3,'#edfffa9e')
   }
   halo(d,x+w/2,y+116,128,'#daffdf36')
 }
 for(let j=0;j<36;j++){
   const x=rnd(W),h=40+rnd(203);
   tree(d,x,1020+rnd(46),h,['#346966','#639269'])
 }
 rect(d,0,590,W,830,grad(d,590,1146,['#a6e1c800','#b7ddc122','#a2cab896','#a8bfa8']));
 const b=layer(W,H,1.42);
 for(let i=0;i<24;i++){
   const x=rnd(W),y=990+rnd(120);
   const h=rnd(385)+78;
   tree(b,x,y,h,['#23494d75','#44775a8a']);
 }
 for(const x of [263,528,894,2053,2277,2714]){
   const y=919+rnd(120);
   tree(b,x,y,565+rnd(293),['#234649ab','#3a66579e'],x<1530?-1:1)
 }
 for(let j=0;j<5;j++){
   const x=820+j*427;
   for(let i=0;i<14;i++){
     const m=x+rnd(107);
     poly(b,[[m,0],[m+12+rnd(32),0],[m-560,1140],[m-652,1140]],'#fff5bc0c')
   }
 }
 for(let i=0;i<215;i++)crown(b,rnd(W),1005+rnd(65),11+rnd(31),['#275656','#49765a']);
 rect(b,0,115,W,1190,grad(b,405,1173,['#b4ddc000','#bee3b614','#a3d4b72c','#316369b5']));
 return [c.canvas,d.canvas,b.canvas]
}
const cascades=[[858,548,47],[1282,673,111],[1434,714,32],[1777,607,80],[2211,566,127]];
let planes,sheets;
function mapPlane(c,p,ax,ay,v){
 const offX=720-v.z*(1030+OX+(v.x-1030)*ax),offY=405-v.z*(OY-80+(v.y+80)*ay);
 const span=round(W*v.z),origin=round(offX);
 for(let i=floor(-origin/span);origin+i*span<1440;i++){
    c.save();c.translate(origin+span*(i+(i&1)),round(offY));
    if(i&1)c.scale(-1,1);
    c.drawImage(p,0,0,span,round(H*v.z));c.restore()
 }
 return (x,y)=>[offX+x*v.z,offY+y*v.z]
}
export function sky(c,v,f){
 planes??=landscape();
 c.imageSmoothingEnabled=false;
 mapPlane(c,planes[0],.19,.21,v);
 const at=mapPlane(c,planes[1],.45,.48,v);
 for(const [x,y,w]of cascades){
   const [a,b]=at(x,y);
   if(a< -w*v.z||a>1440)continue;
   for(let j=0;j<44;j++){
     const l=(j*37.823)%w,t=wrap(f*(1.04+j%9*.16)+j*37.14,348);
     rect(c,a+l*v.z,b+(t+t*t*.0012)*v.z,1+j%3,(4+j%8+6*t/100)*v.z,'#ecfff564')
   }
 }
 mapPlane(c,planes[2],.77,.74,v);
 const [sx,sy]=at(1547,514);
 halo(c,sx,sy,v.z*502,'#ffda8580');
 const gaze=grad(c,0,810,['#102b3552','#ffeac600','#fee9c610','#142c3f5e']);
 rect(c,0,0,1440,810,gaze);
 c.save();c.globalAlpha=ramp(v.x,1540,2250)*(1-ramp(v.x,3120,4050));
 rect(c,0,0,1440,810,grad(c,0,810,['#0c253ecc','#21868c59','#61e6d52c','#13475391']));
 c.globalAlpha=ramp(v.x,3700,4830)*(1-ramp(v.x,5831,6480));
 rect(c,0,0,1440,810,grad(c,0,810,['#54314d82','#ffda9463','#b460373c','#36293a63']));
 const sun=1400-(v.x-4550)*.72;
 halo(c,sun,167,565,'#ffb959e0');halo(c,sun,167,223,'#fff2aed8');
 oval(c,sun,167,54,54,'#fff6d080');
 if(v.x>5620){
   c.globalAlpha=ramp(v.x,5620,6600)*(1-ramp(v.x,8000,8980));
   rect(c,0,0,1440,810,grad(c,0,810,['#0b1f40e0','#1359668a','#76dfc362','#143b5094']));
   c.globalAlpha=ramp(v.x,7980,9130);
   rect(c,0,0,1440,810,grad(c,0,810,['#381e4cc4','#ec815b87','#ffe3a782','#29304585']));
   const west=1310-(v.x-8860)*1.19;
   halo(c,west,239,720,'#ffa351ed');halo(c,west,239,260,'#fff4c8eb');oval(c,west,239,66,66,'#fffbdccc')
 }
 c.restore()
}


// Uneven weathered surfaces with short flatter patches for the foot plants.
const lips=[
  [-900,1],[-85,-10],[45,1],[110,2],[163,-1],[244,0],[315,-1],[376,2],[450,5],
  [508,3],[590,1],[700,-2],[757,-4],[839,-10],[940,-11],
  [1021,-11],[1120,-9],[1204,-12],[1300,-12],[1390,-8],[1500,1],
  [1575,1],[1633,1],[1709,-1],[1776,-6],[1834,1],[1990,-8],[2788,-2]
];
export function relief(x,h){
 if(h>=LOW-1||x>=EAST)return 0;
 if(x>=LIP&&x<=EDGE)return curve(x,lips)*(1-ramp(h,LOW-31,LOW));
 return curve(x,lips)
}
const mica=['#182d3b','#263f49','#3b5054','#536258','#70765e','#aaa56f'];
function basalt(c,x,y,w,h,colors=mica){
 const [a,b,d,m,l,t]=colors;
 const edge=.22+rnd(.37),toe=.12+rnd(.27);
 const x1=x+w*.13,x2=x+w*edge,x3=x+w*.82,x4=x+w,
  y1=y+.16*h,y2=y+.43*h,y3=y+.75*h,y4=y+h;
 const P=[x2,y],Q=[x3,y+h*.05],S=[x4,y2],T=[x+.81*w,y4-.1*h],U=[x+.38*w,y4],L=[x,y3],A=[x1,y1],V=[x+w*toe,y+h*(.35+rnd(.32))];
 poly(c,[P,Q,S,T,U,L,A],a);
 poly(c,[A,P,Q,[x+w*.63,y2],V,L],b);
 poly(c,[A,P,Q,[x+w*.65,y1],V],d);
 poly(c,[Q,S,[x+w*.65,y3],[x+w*.69,y1]],b);
 poly(c,[A,P,Q,[x+w*.33,y+h*.2]],m);
 poly(c,[A,P,[x+w*.73,y+h*.04],[x+w*.31,y+h*.1]],l);
 if(w>21){
   poly(c,[V,[V[0]+3,V[1]],[x+.52*w,y2],[x+.42*w,y4-.16*h]],a);
   for(let j=0;j<10;j++)rect(c,x+w*(.13+rnd(.68)),y+h*(.08+rnd(.38)),rnd(4),rnd(2),pick([l,b,m]))
 }
}
function fern(c,x,y,h,n=9){
 for(let i=0;i<n;i++){
   const dir=i%2?1:-1,w=h*(.22+rnd(.92))*dir,b=(.37+rnd(.87))*h,u=h*rnd(.47);
   const color=pick(['#1b4a42','#2f6748','#447943','#749746','#2f6041']);
   const pt=t=>[x+w*t**1.3,y-1.7*b*t+(b+u)*t*t];
   branch(c,Array.from({length:8},(_,i)=>pt(i/7)),color,1.5);
   for(let j=1;j<9;j++){
     const t=j*.11,p=pt(t),s=h*.22*(1-t*.59);
     leaf(c,...p,dir*s,-s*.88,color);
     leaf(c,...p,dir*s*.72,s*.88,color)
   }
   const p=pt(.7);leaf(c,...p,dir*h*.16,-h*.085,'#b9bc58')
 }
}
function vine(c,x,y,h){
 const path=[];
 for(let j=0;j<h;j+=3){
   const a=x+4*sin(.09*j)+.08*j;
   path.push([a,y+j]);
   if(j%6===0)leaf(c,a,y+j,(rnd(11)+2)*(j%12?1:-1),4+rnd(10),pick(['#17493b','#416c38','#73933f']))
 }
 branch(c,path,'#264b30',1.3)
}
function stoneStrip(l,r,level,type){
 const w=r-l,jungle=type==='cliff',river=type==='river',arch=type==='arch';
 const h=jungle?1060:river?530:193;
 const d=layer(w+222,h+196);
 d.translate(111-l,178);
 const top=x=>relief(x,level);
 function bottom(x){
   if(jungle||river)return h;
   if(l>=journey.climb)return 93+12*sin(x/34);
   if(l>=EDGE)return 22+6*sin(x/19)+3*sin(x/7);
   const a=min(x-WEST,EAST-x);
   return 26+67*(max(0,1-a/350)**2)+7*sin(x/49)+5*sin(x/23)+3*cos(x/9)+1.4*sin(x/3)
 }
 // The upper face overhangs deeply shadowed, undercut strata.
 if(jungle)for(let j=0;j<54;j++){
   const x=l+rnd(w),y=top(x);
   if(j%5===0)basalt(d,x,y-13-rnd(19),25+rnd(46),47);
   fern(d,x,y+5,12+rnd(36))
 }
 if(arch)for(let j=0;j<w/36;j++)fern(d,l+rnd(w),4,5+rnd(11));
 const profile=[];
 for(let x=l;x<r;x+=2)profile.push([x,top(x)+.9*rnd()]);
 profile.push([r,top(r)],[r,7]);
 if(jungle){
   const side=l<0?1:-1;
   for(let y=10;y<h;y+=5)profile.push([r+(side===1?(-13+12*sin(.062*y)+6*sin(y*.15)+rnd(6)):0),y]);
   for(let y=h;y>=9;y-=5)profile.push([l+(side===-1?(10+12*sin(.04*y)+4*sin(.13*y)+rnd(8)):0),y])
 }else{
   for(let x=r;x>=l;x-=2)profile.push([x,bottom(x)+rnd(5)])
 }
 poly(d,profile,'#192b36');
 d.save();d.clip();
 rect(d,l-40,-25,w+80,h+25,grad(d,-4,152,['#645b46','#313941','#232f36','#142732']));
 for(let y=-22;y<h;){
   let height=12+rnd(jungle?61:22);
   for(let x=l-53;x<r;){
     const width=23+rnd(jungle?176:79);
     const off=sin(x*.024)*7+cos(x*.053)*4;
     basalt(d,x,y+off,width,height*1.76);
     if(rnd()<.54)branch(d,[[x+9,y+5+off],[x+width*.34,y+off+2],[x+width*.72,y+off+4]],'#ac895435',1.7);
     x+=.72*width
   }
   y+=height*.86
 }
 if(!river){
   rect(d,l-10,-28,w+20,222,grad(d,0,jungle?260:53,['#c890463a','#081b2b22','#0a1d2ead']));
   for(let x=l;x<r;){
     const y=top(x),z=4+rnd(19);
     rect(d,x,y,z+1,5+rnd(5),pick(['#847148','#927d53','#8d9347','#647b42']));
     rect(d,x,y,z+3,1.5+rnd(2),'#e4c678');
     for(let j=0;j<8;j++)rect(d,x+rnd(z),y+rnd(12),rnd(5),rnd(2),pick(['#f5d18a','#37453b','#4d633e','#b1b350']));
     x+=z
   }
 }
 d.restore();
 if(!river){
   for(let x=l;x<r;x+=11+rnd(44)){
     const y=top(x);
     const n=5+rnd(21);
     for(let j=0;j<n;j++){
       const u=x+rnd(22),b=y+rnd(11)-2;
       rect(d,u,b,rnd(6),2+rnd(3),pick(['#497344','#2d5234','#82983b','#afba46']));
       if(j%3===0)leaf(d,u,y+1,2+rnd(3),-rnd(6)-2,'#849736')
     }
     if(rnd()<.57)for(let j=0;j<3;j++)vine(d,x+j*7,y+6,10+rnd(jungle?126:41));
   }
   if(jungle){
     const X=l<0?r:l;
     for(let j=0;j<10;j++)vine(d,X+(l<0?-1:1)*rnd(26),3,43+rnd(148));
     for(let j=0;j<24;j++){
       const y=20+rnd(340);
       fern(d,X+(l<0?-1:1)*14,y,rnd(22)+8)
     }
   }
 }else{
   rect(d,l,-1,w,h,grad(d,0,148,['#5f9790','#287078','#184454','#122938']));
   for(let i=0;i<w*1.8;i++){
     const x=l+rnd(w),y=rnd(220)**1.09;
     rect(d,x,y,rnd(54)*(.25+y/125),1+rnd(2),pick(['#82c4bc50','#ffedbd48','#2160739c','#0f2c3f6b']))
   }
   for(let x=l;x<r;){
     const n=2+rnd(34);
     rect(d,x,0,n,2,pick(['#d8ecbd','#90e2d7','#acd2ad']));
     x+=n+rnd(4)
   }
   for(let j=0;j<90;j++){
     const x=l+rnd(w),y=rnd(240)+26;
     basalt(d,x,y,17+rnd(82),11+rnd(34))
   }
 }
 if(jungle){
   const side=l<0?1:-1,X=side>0?r:l;
   d.save();d.translate(X,0);d.scale(side,1);
   // Fracture families on the cliff break the repeating shale seams.
   for(let j=0;j<15;j++){
     const x=-rnd(640),y=12+rnd(305),len=17+rnd(186),width=21+rnd(94);
     poly(d,[[x,y],[x-width*.42,y+.56*len],[x-width*.21,y+.74*len],
          [x-width,y+len*1.4],[x-width*.27,y+len*.55]],'#061c2997');
     poly(d,[[x,y],[x-3,y+len*.24],[x-width*.42,y+.56*len]],'#a8b67826')
   }
   for(let y=34;y<552;y+=58){
     const x=-rnd(490);
     crown(d,x,y,24+rnd(51),['#183d3c','#31543b']);
     for(let j=0;j<12;j++)vine(d,x-52+rnd(104),y,18+rnd(92))
   }
   for(let j=0;j<64;j++){
     const x=-20-rnd(362),y=42+rnd(529);
     fern(d,x,y,9+rnd(57))
   }
   for(let y=461;y>8;y-=18+rnd(22)){
     const protrude=10+45*ramp(y,92,209)+24*cos(y*.029);
     const x=protrude-116;
     basalt(d,x,y,98+rnd(46),53+rnd(83));
     if(y<376)fern(d,x+43,y+9,12+rnd(23))
   }
   d.restore()
 }
 if(arch){
   for(let x=l+6;x<r;x+=21+rnd(49)){
     if(rnd()<.55)vine(d,x,bottom(x)-7,rnd(28)+11)
   }
   if(r===LIP||l===EDGE){
     const x=r===LIP?r:l,dir=x===l?1:-1;
     for(let j=0;j<6;j++){
       basalt(d,x-9+dir*j*4,top(x)+6+j*4,18+rnd(17),11+rnd(13));
       vine(d,x+dir*j*4,top(x)+5,11+rnd(44))
     }
   }
 }
 return {l,r,level,type,canvas:d.canvas}
}
function makeSite(){
 seed=89816;
 return [[-760,WEST,TOP,'cliff'],[mill.stop,mill.stop+640,TOP,'cliff'],[WEST,LIP,0,'arch'],
  [EDGE,EAST,0,'arch'],[LIP,EDGE,0,'arch'],[WEST,mill.stop,LOW,'river'],[journey.climb,journey.lip,journey.bank,'arch'],
  [mill.pier,mill.raft,bank,'arch'],[mill.ledge,mill.edge,high,'arch']].map(a=>stoneStrip(...a))
}
function fissure(c,x,y,amt,dir){
 let a=x,b=y;
 for(let j=0;j<9*amt;j++){
   const u=a+dir*(5+8*sin(j*9.32)),v=b+3.7+sin(j*57)*3;
   branch(c,[[a+1,b],[u+1,v]],'#c19a5e',2);
   branch(c,[[a,b],[u,v]],'#0d2027',3.1-j*.23);
   a=u;b=v
 }
}
function rubble(c,f){
 for(let j=0;j<54;j++){
   const x=LIP+((j*163.33)%560);
   const t=f-847-j%18;
   if(t<0||t>=66)continue;
   const y=min(234,19+sin(j*23)*16+.104*t*t+t*sin(j));
   if(y>=230)continue;
   c.save();c.translate(x+t*sin(j*21),y);c.rotate(t*.054*(j%2?1:-1));
   const s=4+j%6*2;poly(c,[[-s,-s*.52],[-s*.42,-s],[s*.8,-s*.52],[s,0],[0,s],[-s*.71,s*.37]],'#223440');
   poly(c,[[-s,-s*.52],[-s*.42,-s],[s*.8,-s*.52],[0,0]],'#7d7456');c.restore()
 }
}
export function rock(c,f,v){
 sheets??=makeSite();
 const see=(l,r)=>r>v.x-v.w*.5-32&&l<v.x+v.w*.5+32;
 function put(o,y=o.level){
   if(see(o.l,o.r))c.drawImage(o.canvas,o.l-111,y-178)
 }
 scenery(c,f,see);
 if(v.x>5410)millBackdrop(c,f,v);
 put(sheets[5]);
 for(let j=0;j<4;j++)put(sheets[j]);
 if(f<900){
   const h=deck(f);
   if(f>873){
     c.save();c.beginPath();c.rect(LIP,-46,EDGE-LIP,LOW+48);c.clip();put(sheets[4],h);c.restore()
   }else put(sheets[4],h);
   if(f>=614)fissure(c,1298,h,ramp(f,614,631)*.46,-1);
   if(f>=839){
     for(const [x,d,lag]of [[1250,-1,0],[1195,1,1],[1340,1,3],[1089,-1,5],[1470,-1,7],[969,1,8]]){
       fissure(c,x,h,ramp(f,839+lag,847+lag),d)
     }
   }
 }else{
   // Settled slab in the shallows, broken away from the two abutments.
   c.save();c.beginPath();c.rect(LIP+6,LOW,EDGE-LIP-12,24);c.clip();
   put(sheets[4],LOW);c.restore();
   rect(c,LIP+6,LOW+2,EDGE-LIP-12,24,grad(c,LOW,LOW+24,['#22545569','#2c797bc4']));
 }
 if(f>=847&&f<930)rubble(c,f);
 // Animated specular streaks follow the current to the east.
 for(let j=0;j<870;j++){
   const x=WEST+wrap(j*419.83+f*(.35+(j%7)*.045),mill.stop-WEST);
   const y=LOW+3+((j*54.3)%114)+sin(j*42+f*.072);
   if(!see(x-20,x+20))continue;
   const l=(.52+.48*sin(f*.075+j*13))*(6+j%27);
   rect(c,x,y,l,1,j%3?'#c3fff097':'#fff2b7')
 }
 put(sheets[6]);put(sheets[7]);put(sheets[8]);
 if(v.x>5410)millDeck(c,f,v);
 if(see(journey.pivotX-320,journey.pivotX+320))liana(c,f)
}
export function air(c,f,v){
 if(v.x>5410)millMist(c,f,v);
 for(let j=0;j<274;j++){
   const x=wrap(883.8*j+f*(.59+.08*(j%7)),mill.stop)-160,y=wrap(105.18*j+.19*f+14*cos(f*.023+j),720)-541;
   if(abs(x-v.x)>v.w*.56||y>212)continue;
   if(j%6)rect(c,x,y,1,1,'#fffad5ad');
   else{
     const l=sin(f*.083+j*98);
     leaf(c,x,y,l*7,4*abs(l)+.2,j%2?'#ffc75e':'#c8cf6a')
   }
 }
}


// Painted buttress roots grow out of the far bank. All static decoration
// stays on one cached sheet, so scrubbing never advances a random stream.
const groves=new Map();
function fig(c,x,y,scale,d=1){
 if(!groves.has(x)){
   seed=281*x;
   const b=layer(1010,795);b.translate(350,672);
   b.lineCap='round';
   const bark=[[96,'#122e38'],[81,'#284143'],[62,'#354944'],[42,'#434f44'],[23,'#53604b']];
   const trunk=[[0,11],[18,-101],[-16,-225],[20,-302],[9,-388],[73,-510],[62,-695]];
   const arm=[[6,-325],[99,-400],[179,-410],[256,-393],[353,-395],[429,-417],[557,-407]];
   for(const path of [trunk,arm]){
     for(const [w,color]of bark)branch(b,path,color,w*(path===arm?.47:1));
     for(let j=0;j<44;j++){
       const t=(rnd(1)-.5)*(path===arm?37:86);
       branch(b,path.map(([a,h],k)=>[a+(path===arm?0:t)+5*cos(k*12+j),h+(path===arm?t:0)+rnd(7)]),pick(['#17292972','#8979556a','#182e399e','#2f4837']),rnd(3)+1)
     }
   }
   for(let j=0;j<40;j++){
      const k=(j%2?1:-1),w=rnd(190)*k;
      branch(b,[[15+rnd(29),-117-rnd(72)],[w*.18,-44-rnd(59)],[w*.75,-17-rnd(13)],[w,10]],pick(['#192f38','#3f4c40','#2a413a']),3+rnd(13));
      fern(b,w,6,21+rnd(39))
   }
   for(let j=0;j<47;j++){
     const a=rnd(784)-240,h=-447-rnd(105);
     crown(b,a,h,15+rnd(51),['#193d36','#576e38']);
     if(a<237||a>335)vine(b,a,h+12,38+rnd(179))
   }
   for(let j=0;j<39;j++)fern(b,rnd(395)+78,-407+rnd(12),14+rnd(19));
   groves.set(x,b.canvas)
 }
 c.save();c.translate(x,y);c.scale(scale*d,scale);c.drawImage(groves.get(x),-350,-672);c.restore()
}
function scenery(c,f,see){
 const {pivotX,pivotY}=journey;
 if(see(1470,1760)){
   for(const x of [1549,1646,1691]){
     poly(c,[[x-51,-1],[x+46,-1],[x+19,43],[x+14,141],[x+43,199],[x-51,199],[x-12,144],[x-14,44]],'#273b40');
     for(let j=0;j<8;j++)rect(c,x-13,27+j*18,24,16,j%2?'#40514b':'#38484b')
   }
 }
 if(see(pivotX-640,pivotX+425))fig(c,pivotX-276,LOW,1.08);
 if(see(2570,3380)){
    c.save();c.globalAlpha=.59;
    fig(c,2919,LOW,.70,-1);
    c.restore()
 }
 if(see(3480,4940)){
   fig(c,3790,LOW,.88,-1);fig(c,4604,127,1.18,-1)
 }
 for(const [x,y,w]of [[3161,-283,153],[5098,-368,244],[5747,-323,116]])if(see(x-90,x+w+100)){
    rect(c,x,y,w,LOW-y,grad(c,y,LOW,['#88dace42','#a6ece0a4','#f5ffebcd']));
    for(let j=0;j<125;j++){
      const k=wrap(j*2.342+f*(.006+.001*(j%6)),1);
      const a=x+w*wrap(j*1.343,1),b=y+(LOW-y)*k**1.39;
      rect(c,a,b,1+j%4,12+j%49,'#e4fff7a8');
      if(j<26)oval(c,a,LOW-18+9*sin(3*j+.037*f),19+j%16,22+7*cos(.026*f+j),'#cafff24c')
    }
    halo(c,x+w*.46,178,w,'#effff9a8')
 }
}
function liana(c,f){
 const [x,y]=journey.cable(f),u=journey.pivotX,v=journey.pivotY;
 const slack=f<journey.catchAt?0:f>journey.release?1-Math.exp(-.05*(f-journey.release)):0;
 const stem=(t,a=0)=>[mix(u,x,t)+a+slack*6*sin(t*PI)*cos(f*.052),mix(v,y,t)];
 const path=Array.from({length:33},(_,i)=>stem(i/32));
 c.save();c.lineCap='round';
 for(const [dx,w,col]of [[0,12,'#182730'],[0,9,'#534332'],[-1,6,'#776433'],[-2,2,'#caaa5a']])branch(c,path.map(([a,b])=>[a+dx,b]),col,w);
 for(let j=0;j<23;j++){
   const t=j/23;
   branch(c,[stem(t,4),stem(t+.023,-3),stem(t+.034,-5)],'#34432a',3);
   if(j%4===2&&j<18)leaf(c,...stem(t),j%8===2?18:-18,10,'#6c882f')
 }
 for(let j=0;j<15;j++){
    const n=f-journey.catchAt-j;
    if(n<0||n>83)continue;
    leaf(c,u+sin(j*37)*59+1.3*n,v+1.2*n+.037*n*n,14*cos(n*.21+j),6,'#a7ad35')
 }
 c.restore()
}

