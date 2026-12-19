import {hits,actor,dust,view,edge,drop} from './surge-motion.js?v=20261219_224021_gemini';
import {ease,lerp,clamp} from './impact-motion.js?v=20261219_224021_gemini';
import {figure,path,disc,bar,slash,ramp,rnd} from './impact-art.js?v=20261219_224021_gemini';
import {mix,dist} from '../build.js?v=20261219_224021_gemini';
const tau=Math.PI*2,ink='#0c1b2a',white='#fff9d9',sun='#ff702d',aqua='#09ffe3';
const off=([x,y],u,v)=>[x+u,y+v],rad=(p,a,l)=>off(p,l*Math.cos(a),l*Math.sin(a));
const hero={base:'#091125',far:'#24445b',light:'#4889a7',accent:aqua,eye:'#effff4'};
const foe={base:'#991e36',far:'#4b1c36',light:'#ff6151',accent:'#ffad41',eye:'#fff4ba'};
const shade={base:'#512840',far:'#3f273f',light:'#934357',accent:'#b96959',eye:'#e3937d'};
const plain={bend:p=>p,power:0,extension:0,fx:false};
function arc(g,a,b,c,color,w){
 g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...b,...c);g.strokeStyle=color;g.lineWidth=w;g.stroke()
}
function plate(w,h,scale,paint){
 const el=document.createElement('canvas');el.width=w*scale;el.height=h*scale;
 const g=el.getContext('2d');g.scale(scale,scale);paint(g);return el
}
function skyline(g){
 bar(g,0,0,1270,468,ramp(g,64,300,'#142843','#1d5277','#5ba8b7','#ffcca0','#ffe4ab'));
 disc(g,[583,218],91,91,'#ffcc7d1c');disc(g,[583,218],67,67,'#ffdf9f28');
 disc(g,[583,218],52,52,ramp(g,171,261,'#fffed9','#ffb661'));
 for(let i=0;i<260;i++){
  const x=1200*rnd(i+91),y=74+184*rnd(i+50),w=190*rnd(i+5),l=rnd(i+18)*9+.7;
  const c=i%3?'#16305634':'#ffe5ae59';
  path(g,[[x-w*.65,y+1],[x-w*.13,y-l],[x+w*.08,y-l*.8],[x+w*.2,y-l*.35],[x+w,y]],c);
  slash(g,[x-1.2*w,y+2],[x+w*.4,y+1],rnd(i+42)*2.4,'#fff3cd7e')
 }
 for(let layer=0;layer<3;layer++){
  const col=['#537497','#36617d','#154360'][layer];
  const y=302+layer*21;
  for(let j=0;j<99;j++){
   const seed=300+layer*80+j*5,x=13*j-1;
   const h=12+Math.pow(rnd(seed),3)*112,w=8+12*rnd(seed+1),v=y-h;
   bar(g,x,v,w,h,col);bar(g,x+w*.7,v,w*.31,h,'#12274461');bar(g,x,v,.9,h,'#ffda968a');
   bar(g,x+2,v-3,w*.42,4,col);
   if(h>55){
    bar(g,x+4,v-19,.6,19,col);disc(g,[x+4,v-19],.8,.8,'#ff6747');
    bar(g,x+2,v+3,w-4,1,sun);
   }
   for(let u=1;u<w*.72;u+=3)for(let k=9;k<h;k+=4){
    if(rnd(seed+k*8+u)<.46)bar(g,x+u,v+k,1.6,1.3,rnd(u+seed*k)>.6?'#ffdd94b5':'#99d9e68a')
   }
  }
  bar(g,0,y-143,1270,150,ramp(g,y-143,y,'#ffb98600','#ffe3b36b','#ffecbf'))
 }
 bar(g,0,335,1270,133,ramp(g,335,452,'#fee8bd','#69a2ac','#244963'));
 for(let i=0;i<26000;i++)bar(g,rnd(i+134)*1270,rnd(i+95)*461,rnd(i+4)*1.1,.34,i%2?'#fff5cd2b':'#0521231c');
}
function steel(g){
 const col='#1a4054';
 for(let n=0;n<9;n++){
  const x=n*242;
  path(g,[[x,156],[x-22,436],[x+20,436],[x+5,156]],col);
  bar(g,x,156,1.8,121,'#ffcb98');bar(g,x+1,132,1.1,28,col);
  bar(g,x-6,155,17,5,col);bar(g,x-7,168,19,3,col);
  disc(g,[x+1.5,132],2,2,sun);disc(g,[x+1.5,132],5,5,'#ff691734');
  arc(g,[x,159],[x+121,300],[x+242,159],col,2.3);
  for(let j=1;j<=17;j++){
   const t=j/18,z=159+282*t*(1-t);
   bar(g,x+242*t,z,.57,282-z,col)
  }
  for(let i=0;i<8;i++)path(g,[[x+i*30,303],[x+i*30+15,282],[x+i*30+30,303]],col,2);
 }
 bar(g,0,281,2180,7,col);bar(g,0,302,2180,4,col);
 bar(g,0,282,2180,1,'#ffb479');
}
function deck(g){
 const c='#122237';
 bar(g,0,0,240,39,ramp(g,0,38,'#4c6471','#f0ba8b','#5d6574','#132338'));
 bar(g,0,5,240,1.1,'#ffe7b5');
 for(let i=0;i<160;i++){
  const x=rnd(i)*240,y=rnd(87+i)*38;
  slash(g,[x,y],[x+20*rnd(i+18),y-.5],.55,i%4?'#11273c57':'#ffe7b5bf')
 }
 for(let i=0;i<6;i++)path(g,[[i*40+9,0],[i*40-9,38]],'#1f34439a',.7);
 bar(g,0,35,240,330,c);bar(g,0,35,240,2,'#060f22');
 for(let x=0;x<240;x+=15)path(g,[[x,35],[x+7,35],[x+3,40],[x-4,40]],'#e58e3a');
 bar(g,0,42,240,8,'#28394e');bar(g,0,49,240,.8,'#c76246');
 for(let x=0;x<240;x+=60){
  bar(g,x+9,43,42,4,'#0a1326');bar(g,x+12,44,30,1.5,'#ffae54');
  for(let j=0;j<8;j++)bar(g,x+8+j*6,55,3.5,13,'#071425')
 }
 for(let i=0;i<3;i++)path(g,[[80*i,53],[80*i+80,151],[80*i+80,247]],'#1c354b',8)
}
let sky,bridge,slab;
function background(g,{x,y,h},f){
 if(!sky){sky=plate(1270,468,2,skyline);bridge=plate(2180,455,2,steel);slab=plate(240,370,3,deck)}
 const X=x*.17+472,Y=214+y*.35;
 g.drawImage(sky,x-X,y-Y,1270,468);
 for(let i=0;i<10;i++){
  const bx=x-X+544+i*9+f*.088,by=y-Y+142+16*Math.sin(i*13+f*.014);
  const v=Math.sin(i+f*.32)*2;
  path(g,[[bx-3,by-v],[bx,by+.8],[bx+3.9,by-v*.64]],'#163049',.72)
 }
 g.save();g.translate(x*.48-435,y*.53-183);g.globalAlpha=.58;
 g.drawImage(bridge,0,0,2180,455);
 // Passing commuter cars behind the suspension spans.
 for(let i=0;i<12;i++){
  const a=(f*2.5+1920)%3460-850+i*79;
  bar(g,a,268,78,12,'#eef3d7');bar(g,a,277,78,3,'#bb312a');
  for(let j=0;j<8;j++)bar(g,a+4+j*9,270,7,5,'#30506a')
 }
 g.restore();
 bar(g,x-h-6,y-h*.53,2*h+12,h*1.1,ramp(g,y-h*.55,y+h*.44,'#ffe5c400','#ffdfb545','#ffe2b455'));
 for(let i=-1;i<7;i++){
  const a=i*303+103,b=a+303,cy=i<1?62:161;
  if(a>x+h+10||b<x-h-12)continue;
  const c='#17384b9e';
  bar(g,a,cy-92,2.8,230,c);bar(g,a-10,cy-67,21,2,c);
  bar(g,a-4,cy-93,11,2,sun);
  for(let z=0;z<3;z++)arc(g,[a+z*3,cy-68],[a+145,cy+18+12*z],[b,cy-68+(i===0?99:0)],c,.64);
 }
 // Lower line extends behind the edge of the upper line.
 for(const n of [1,0]){
  const ground=141+n*drop,z=ground-19;
  if(n&&x+h<edge-90||!n&&x-h>edge+5)continue;
  for(let j=n?-1:-5;j<(n?7:0);j++){
   const a=edge+j*240;
   if(a>x+h+12||a+241<x-h-12)continue;
   for(let i=0;i<6;i++)bar(g,a+i*40,z-14,1.2,17,'#264052a3');
   bar(g,a,z-14,240,1,'#19354bbf');bar(g,a,z-7,240,.48,'#19354baa');
   bar(g,a+6,z-15,4,1.9,'#ff7724');
   g.drawImage(slab,a-.15,z,240.3,370)
  }
  if(n===0){
   bar(g,edge-5,z,5,278,'#09142a');bar(g,edge-3,z+4,2,260,sun);
   g.font='900 51px Arial';g.fillStyle='#49607a';g.fillText('07',edge-81,z+111);
   for(let j=0;j<4;j++)bar(g,edge-79+16*j,z+126,11,4,sun);
  }
 }
}

function drawBody(g,id,p,q,f){
 const h=p.head,dir=p.d,neck=mix(h,p.chest,.53),face=Math.atan2(h[0]-p.chest[0],p.chest[1]-h[1]);
 const color=q.palette;
 figure(g,p,q,15);
 if(!id){
  // A pair of streamers samples the actual neck trajectory. They stay on the windward side at a pivot.
  for(let i=0;i<2;i++){
   const tail=[],hem=[];
   for(let j=0;j<=14;j++){
    const u=j/14,n=actor(0,Math.max(0,f-j)),k=mix(n.head,n.chest,.53);
    const pt=q.bend(off(mix(neck,k,.47),-u*(i?39:55),Math.sin(j*.38-f*.19)*u*5+u*(i?11:1)-3));
    tail.push(pt);hem.unshift(off(pt,0,(i?3.1:5.6)*(1-u*.95)));
   }
   for(const list of [tail,hem])for(let m=1;m<list.length-1;m++)list[m]=mix(list[m],mix(list[m-1],list[m+1],.5),.73);
   path(g,[...tail,...hem],i?'#008ca3':'#00e6cc');
   path(g,tail,'#a2ffef',.57)
  }
  disc(g,q.bend(neck),8.8,4,aqua,face);
 }
 const [x,y]=q.bend(h);
 g.save();g.translate(x,y);g.rotate(face);g.scale(dir,1);
 const sq=q.power?Math.exp(-(dist(h,q.aim)**2)/192)*q.power:0;
 g.scale(1-.27*sq,1+.14*sq);
 disc(g,[0,0],10.2,10.9,color.base);
 arc(g,[-9,-3],[-6,-11],[2,-10],color.light,.91);
 if(p.hurt>.45)path(g,[[4,-1],[7,1],[4,2]],color.eye,1);
 else path(g,[[1.9,-1.9],[9,.1],[4.9,2],[3.2,1]],color.eye);
 if(!id){
  path(g,[[-9.1,-4.2],[-3,-6],[5,-4.7],[-3,-4.5]],aqua);
  path(g,[[1.5,-2.4],[9.3,-.3],[5.4,.1]],aqua)
 }
 g.restore();figure(g,p,q,32)
}
function field(h,f){
 const t=f-h.f,a=h.angle,cs=Math.cos(a),sn=Math.sin(a);
 const power=(h.guard?.24:1)*(1-ease((t-h.h)/6));
 return {aim:h.at,power,bend:([x,y])=>{
  const dx=x-h.at[0],dy=y-h.at[1],r=dx*dx+dy*dy;
  if(r>1100)return [x,y];
  const stress=power*Math.exp(-r/160),v=(cs*dy-sn*dx)*.4;
  return [x+(cs*6-sn*v)*stress,y+(sn*6+cs*v)*stress]
 }}
}
function spray(g,f){
 for(const o of dust){
  const age=f-o.f;if(age<0||age>26)continue;
  const t=age/26;g.save();g.globalAlpha=.87*(1-ease(t));
  for(let j=0;j<16;j++){
   const u=rnd(j+o.x),height=(j%2?13:6)*o.n;
   const x=o.x+o.d*o.n*(u*(11+68*t)-6),y=o.y-4*t*(1-t)*height*rnd(j*9);
   if(j%3)slash(g,[x,y],[x+o.d*o.n*(3+t*26),y-(o.y-y)*.6],.5+o.n*1.6,j%2?'#feffed':'#febd7b');
   else disc(g,[x,y],1.6,1,ink,j+f*.4)
  }
  g.restore()
 }
}
function burst(g,h,f,front){
 const t=f-h.f,age=t-h.h;
 if(t<0||age>16)return;
 const a=h.angle,p=h.at,force=h.guard?.64:1+h.special*.16;
 const fade=1-ease(Math.max(0,age)/15),k=1-Math.exp(-(t+1)*.116);
 g.save();g.globalAlpha=fade;
 if(!front){
  const r=(17+48*k)*force;
  for(let j=0;j<28;j++){
   const b=a+tau*rnd(j+11),length=r*(.26+rnd(j*6+47));
   const s=rad(p,b,length*.2),v=rad(p,b,length);
   path(g,[s,rad(p,b-.084,length*.42),v,rad(p,b+.051,length*.44)],j%4===0?ink:j%3?white:sun);
  }
  g.translate(...p);g.rotate(a);
  for(let j=0;j<4;j++){
   g.beginPath();g.ellipse(j*2,0,r*(.23+j*.049),r*(.72+j*.095),0,-2.5+j*2,1.2+j*2);
   g.strokeStyle=[white,sun,white,ink][j];g.lineWidth=(j===0?3.2:.85)*fade;g.stroke()
  }
 }else{
  for(let j=0;j<32;j++){
   const b=a+(rnd(j+92)-.5)*(j%2?2.4:5.6),v=(19+84*rnd(j+108))*force;
   const from=rad(p,b,v*k+6),to=rad(p,b,v*k+7+v*.19*fade);
   const dy=.065*t*t;
   slash(g,off(from,0,dy),off(to,0,dy),j%3?.88:1.55,j%4===0?ink:j%2?sun:white)
  }
  if(age<3){
   const s=force*(1-ease((age+1)/4));
   for(let j=0;j<12;j++){
    const b=a+j*tau/12;
    const tip=rad(p,b,s*(j%3===0?24:7+9*rnd(j)));
    path(g,[rad(p,b-1.6,2*s),tip,rad(p,b+1.6,2*s)],j%2?white:'#ffe861')
   }
   disc(g,p,4*s,4*s,white);
  }
 }
 g.restore()
}
function trails(g,f,h){
 const t=f-h.f;
 if(t< -5||t>h.h+5)return;
 const move=!!(h.m%2),hand=h.f===499&&h.d>0?1:0,n=Math.min(f,h.f);
 const point=p=>move?p.toePts[hand]:p.fists[hand];
 g.save();g.globalAlpha=.8*(1-ease((t-h.h)/5));
 for(let j=0;j<10;j++){
  const trace=[];
  for(let i=0;i<=7;i++){
   const pt=point(actor(h.id,n-7+i));
   trace.push(rad(pt,h.angle+Math.PI*.5,(j-4.5)*1.41*(1-i/9)))
  }
  path(g,trace.slice(j%3),[white,h.id?sun:aqua,ink][j%3],j===4?3:.6+rnd(j))
 }
 g.restore()
}
const defeat=[999,96,113,142,238,280,363,494,546,543,768];
// The last landing breaks a specific deck seam. Fragments settle in the same coordinates on seek.
function buckle(g,f,fx){
 if(f<768)return;
 const t=f-768,p=[1298,255];
 for(let j=0;j<21;j++){
  const a=rnd(j+54)*tau;
  const u=rad(p,a,12+rnd(j+32)*22),v=rad(p,a+.14,39+57*rnd(j+78));
  const pts=[p,u,off(mix(u,v,.36),5,0),v].map(([x,y])=>[x,255+(y-255)*.18]);
  path(g,pts,ink,2.3);path(g,pts,'#ffaf53',.58)
 }
 if(!fx)return;
 g.save();g.globalAlpha=1-ease((t-20)/23);
 for(let i=0;i<48;i++){
  const d=i%2?1:-1,dx=d*(1+rnd(i+21)*4),th=2+4*rnd(i);
  const a=[p[0]+d*rnd(i)*51+t*dx,255-Math.max(0,t*(8*rnd(i+101)-.22*t))];
  const spin=i+t*.3;
  path(g,[rad(a,spin,th),rad(a,spin+2,th*.71),rad(a,spin+4,th)],i%4?ink:sun)
 }
 if(t<14){
  g.globalAlpha=1-ease(t/14);
  g.strokeStyle=white;g.lineWidth=3;
  g.beginPath();g.ellipse(...p,32+10*t,3+t,0,0,tau);g.stroke()
 }
 g.restore()
}
export function draw(g,f,fx=true){
 const W=g.canvas.width,H=g.canvas.height;
 const cam=view(f),{h}=cam;
 const focus=hits.filter(e=>f>=e.f&&f<=e.f+e.h+16);
 const hot=focus[0],k=hot?f-hot.f:0;
 const smash=fx&&hot&&hot.special>=2&&k===1;
 const jolt=fx&&hot?(1-ease((k-hot.h)/10))*(1.15+hot.special*.48):0;
 cam.x+=Math.sin(2.4*k)*jolt;cam.y+=Math.sin(2.1*k)*jolt*.66;
 if(fx&&f>=768&&f<782){
  cam.y+=Math.cos((f-768)*2.18)*(1-ease((f-768)/14))*4.2
 }
 const {x,y}=cam;
 g.save();g.setTransform(H/h,0,0,H/h,W/2-x*H/h,H/2-y*H/h);
 g.lineJoin=g.lineCap='round';
 if(smash)bar(g,x-h,y-h/2,h*2,h,ink);
 else background(g,cam,f);
 buckle(g,f,fx);
 const bodies=[];
 for(let i=0;i<11;i++){
  const p=actor(i,f),[a,b]=p.hip;
  if(Math.abs(x-a)>h+80||Math.abs(y-b)>h*.5+85)continue;
  const z=a<edge?141:255;
  if(!smash){
   const r=clamp(1-(z-b-37)/125);
   disc(g,[a-3,z+1],(i&&f>defeat[i]?55:30)*r,2.65*r,'#07172979')
  }
  bodies.push({i,p})
 }
 if(fx){
  for(const e of hits)trails(g,f,e);
  spray(g,f);
  for(const e of focus)burst(g,e,f,false);
  const lead=actor(0,f),speed=dist(lead.hip,actor(0,f-2).hip);
  if(speed>12&&!hot){
   for(let i=3;i>0;i--){
    g.save();g.globalAlpha=.11*(4-i);
    figure(g,actor(0,f-2*i),{...plain,palette:hero},63);g.restore()
   }
  }
  if(speed>8||hot){
   g.save();g.globalAlpha=hot?.54*(1-ease(k/16)):.31*clamp((speed-8)/8);
   const center=hot?hot.at:lead.hip;
   for(let j=0;j<74;j++){
    const a=rnd(82+j)*tau,r=h*(.35+rnd(j+f%4)*.37)/Math.max(.4,Math.abs(Math.sin(a)));
    slash(g,rad(center,a,r),rad(center,a,r+h*.5),rnd(j+8)*1.93,j%3?white:ink)
   }
   g.restore()
  }
 }
 // Keep the silhouetted lead in front. Only a contacting forelimb crosses that plane.
 bodies.sort((a,b)=>(a.i===0?10:f>=defeat[a.i]?0:1)-(b.i===0?10:f>=defeat[b.i]?0:1));
 for(const {p,i} of bodies){
  const e=focus.find(e=>e.id===i||e.target===i),q=fx&&e?field(e,f):plain;
  const palette=smash?{base:i?sun:white,light:ink,eye:ink,far:i?'#c83e48':'#bbdfda',accent:ink}:i===0?hero:f>defeat[i]+10?shade:foe;
  drawBody(g,i,p,{...q,palette},f);
 }
 if(fx)for(const e of focus)burst(g,e,f,true);
 if(fx){
  for(let j=0;j<60;j++){
   const a=x+h*(1-2*((rnd(j*13)+f*(.0009+.001*rnd(j))+x/2600)%1)),b=y+h*(rnd(j+90)-.5)+Math.sin(f*.048+j)*3;
   slash(g,[a,b],[a+2.8,b-1],.52,j%3?'#fffee3bf':'#ff7228')
  }
 }
 g.restore();
}
