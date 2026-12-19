// BREAKLINE • exposure sheet in world space, 60 drawings per second.
// A track is continuous through other actors' beats, including offscreen falls.
import {arm,leg,torso,moves,pose,clamp,ease,lerp} from './impact-motion.js?v=20261219_224021_gemini';
import {mix,dist} from '../build.js?v=20261219_224021_gemini';
const pi=Math.PI, deg=pi/180;
const tracks=Array.from({length:11},()=>new Map());
export const end=851, edge=535, drop=114;
export const chapters=[[0,'양면 포위'],[126,'추격과 반전'],[272,'낙하 돌파'],[367,'가드와 반격'],[469,'협공'],[563,'공중 결착']];
export const hits=[], dust=[], swishes=[];
const singles=['hip','chest','head'],pairs=['shoulders','roots','elbows','fists','knees','ankles','toePts','heelPts'];
const plus=(p,x,y)=>[p[0]+x,p[1]+y];
const turn=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
function map(p,fn){
 const n={d:p.d,lean:p.lean,hurt:p.hurt||0};
 for(const a of singles)n[a]=fn(p[a]);
 for(const a of pairs)n[a]=p[a].map(v=>fn(v));
 return n;
}
function rig(x,y,d,l,a,b,c,e){
 const p=torso(d,x,y,l,0);
 [a,b].forEach(([u,v],i)=>arm(p,i,plus(p.shoulders[i],u*d,v)));
 [c,e].forEach(([u,v,z=0],i)=>leg(p,i,plus(p.roots[i],u*d,v),z));
 return map(p,v=>v);
}
const stand=(x,d=1,y=0,v=0)=>rig(x,101+y+v,d,10,[13,-7],[27,0],[-17,37-v],[17,37-v]);
const low=(x,d,y=0)=>rig(x,119+y,d,60,[11,22],[25,-10],[-45,19],[19,19]);
const tuck=(x,y,d)=>rig(x,y,d,34,[9,10],[18,-4],[-21,10,55],[6,8,17]);
const glide=(x,y,d)=>rig(x,y,d,36,[-30,19],[22,-7],[-34,27,49],[10,15,27]);
function rot(p,angle,center=p.hip){
 return map(p,([x,y])=>plus(center,...turn([x-center[0],y-center[1]],angle*deg)));
}
function put(i,f,p){tracks[i].set(f,p);return p}
function skid(f,x,y,d,n=1){dust.push({f,x,y:y+141,d,n})}
function dash(id,start,stop,a,b,y=0){
 const d=Math.sign(b-a),steps=Math.max(1,Math.round(Math.abs(b-a)/61));
 for(let f=start;f<=stop;f++){
  const u=(f-start)/(stop-start),phase=u*steps*2*pi;
  const x=lerp(a,b,u),dip=Math.sin(phase)**2, hip=105+6*dip;
  const feet=[0,pi].map(off=>{
   const t=phase+off,frac=(t/(pi*2)+.25)%1;
   const dx=frac<.5?15.25-61*frac:-15.25*Math.cos((frac-.5)*pi*2)-19*Math.sin((frac-.5)*pi*2);
   const lift=frac<.5?0:23*Math.sin((frac-.5)*pi*2);
   return [dx,138-hip-lift,lift*2];
  });
  const swing=j=>[1+j*27,10-j*16];
  put(id,f,rig(x,y+hip,d,37+6*dip,swing(Math.sin(phase)),swing(-Math.sin(phase)),...feet));
  if(f>start&&f<stop&&Math.floor(u*steps*2+.5)>Math.floor((u-1/(stop-start))*steps*2+.5))skid(f,x-10*d,y,-d,.35)
 }
}
function vault(id,f,g,a,b,y,z,h,d,spin=0){
 for(let i=f;i<=g;i++){
  const t=(i-f)/(g-f), x=lerp(a,b,t),v=lerp(y,z,t)-4*h*t*(1-t);
  const p=spin?tuck(x,v,d):glide(x,v,d);
  put(id,i,rot(p,spin*ease(t)));
 }
}
// The contact pose is authored once, transformed as a pair, then verified in world space.
const hipAt=[129.31,141.48,153,140.98];
function strike(f,id,target,m,x,d,y,h,opt={}){
 const move=moves[m],offset=hipAt[m],tx=x+d*(202-offset);
 const {fall=0,drift=0,pitch=0,pre=10,post=9,special=0}=opt;
 const point=([u,v],t)=>plus([x+drift*t,101+y+fall*t],...turn([d*(u-offset),v-101],d*pitch*deg));
 const hit={f,h,id,target,d,m,x,y,special,tx,angle:d*(move.angle+pitch*deg)+(d<0?pi:0)};
 for(let n=-pre;n<=h+post;n++){
  const t=n<=0?n:Math.max(0,n-h);
  const q=pose(move,move.peak+t,true,true),warp=v=>point(v,t),a=map(q.a,warp),b=map(q.b,warp);
  a.d=d;b.d=-d;
  if(opt.plant!==undefined){
   const v=opt.plant+138;
   b.hip[1]=Math.min(v-27,b.hip[1]);
   if(opt.plant===0){
    b.hip[1]+=5;
    b.chest[1]+=2;
    b.shoulders.forEach(r=>{r[1]+=2});
   }
   b.roots.forEach((r,i)=>{r[1]=b.hip[1]});
   b.balls=[];b.feet=[];b.soles=[];
   for(let j=0;j<2;j++)leg(b,j,[tx+d*(j?17:-16)+Math.max(0,t)*2,v-Math.max(0,t-2)*2]);
  }
  if(opt.air){
   const [ax,ay]=a.hip;
   if(m===1&&t<0){
    const lift=ease((t+9)/4)*(1-ease((t+2)/2));
    a.balls=[];a.feet=[];a.soles=[];
    leg(a,0,mix(a.ankles[0],[ax+20,ay+15],lift),19*lift-53*(1-lift));
    a.hands=[];a.fistAngles=[];
    arm(a,0,mix(a.fists[0],[ax-26,ay-7],lift));
   }
   const legs=rig(ax,ay,d,25,[-20,8],[19,-3],[-36,10+3*Math.sin(t*.3),22],[15,19,38]);
   for(const k of ['knees','ankles','toePts','heelPts']){
    a[k][1]=legs[k][0];
    if(!move.kick)a[k][0]=legs[k][1];
   }
  }
  if(!opt.miss&&n===0){hit.at=warp(q.aim);hit.tip=warp(q.tip)}
  put(id,f+n,a);
  if(!opt.miss&&t>=-(opt.ready??4)&&t<=(opt.after??5))put(target,f+n,b);
 }
 swishes.push(f-5);
 if(!opt.miss)hits.push(hit);
 return hit;
}
function prone(x,d,y,ang=0){
 const p=rig(x,y+130,-d,1,[6,38],[4,-34],[-4,48,-21],[3,46,18]);
 const r=rot(p,d*(88+ang));r.hurt=1;
 return floorFit(r,y);
}
function floorFit(p,y){
 const bottom=Math.max(p.head[1]+10.5,p.hip[1]+6,...p.fists.map(a=>a[1]+4.7),...p.elbows.map(a=>a[1]+3.5),...p.knees.map(a=>a[1]+4.1),...p.ankles.map(a=>a[1]+3),...p.toePts.map(a=>a[1]+2));
 return map(p,a=>plus(a,0,y+141-bottom));
}
function fly(id,start,stop,x,y,height,dir,turns=0,slide=23){
 const origin=tracks[id].get(start),[a,b]=origin.hip;
 const rest=prone(x,dir,y),z=rest.hip[1];
 for(let i=start+1;i<stop;i++){
  const t=(i-start)/(stop-start),u=ease(t*3.3),xp=lerp(a,x,t),yp=lerp(b,z,t)-height*4*t*(1-t);
  const loose=rig(xp,yp,-dir,-10,[-7,31],[28,18],[-8,43,22],[19,26,-12]);
  const s=rot(loose,dir*(turns*360+84)*t);s.hurt=1;
  const p=blend(map(origin,v=>plus(v,xp-a,yp-b)),s,u);
  const r=blend(p,map(rest,v=>plus(v,xp-x,yp-z)),ease((t-.77)/.23));
  const grounded=floorFit(r,y);
  put(id,i,grounded.hip[1]<r.hip[1]?grounded:r)
 }
 put(id,stop,rest);skid(stop,x,y,dir,1.25);
 for(let i=1;i<=22;i++){
  const t=i/22,hop=Math.max(0,Math.sin(t*pi*1.7));
  const p=prone(x+dir*slide*(2*t-t*t),dir,y,hop*-14);
  put(id,stop+i,map(p,v=>plus(v,0,-hop*7)))
 }
}
function out(e,to,f,h,y=0,turns=0,s=22){fly(e.target,e.f+e.h+5,f,to,y,h,e.d,turns,s)}
function blend(a,b,t){
 const n={d:t<.5?a.d:b.d,lean:lerp(a.lean,b.lean,t),hurt:lerp(a.hurt,b.hurt,t)};
 for(const k of singles)n[k]=mix(a[k],b[k],t);
 for(const k of pairs)n[k]=[0,1].map(i=>mix(a[k][i],b[k][i],t));
 return n;
}
// Reconstruct intermediate bends with the existing pole, without switching z-order at a pivot.
function sample(keys,t){
 let l=0,r=keys.length-1;
 if(t<=keys[l][0])return keys[l][1];
 if(t>=keys[r][0])return keys[r][1];
 while(r-l>1){const m=(l+r)>>1;if(keys[m][0]<=t)l=m;else r=m}
 const [s,a]=keys[l],[e,b]=keys[r],u=(t-s)/(e-s);
 if(t===s)return a;
 const p=blend(a,b,lerp(u,ease(u),e-s>=8?.46:.12));
 for(let i=0;i<2;i++){
  for(const [root,joint,end,l1,l2] of [['roots','knees','ankles',25,24],['shoulders','elbows','fists',18.8,21.2]]){
   const A=p[root][i],E=p[end][i],J=p[joint][i],d=dist(A,E);
   if(d<.01||d>=l1+l2)continue;
   const u=(E[0]-A[0])/d,v=(E[1]-A[1])/d;
   const j=Math.min(l1,(d*d+l1*l1-l2*l2)/(2*d));
   const k=(u*(J[1]-A[1])-v*(J[0]-A[0])<0?-1:1)*Math.sqrt(Math.max(0,l1*l1-j*j));
   p[joint][i]=plus(A,j*u-k*v,j*v+k*u)
  }
 }
 return p;
}

// I. The first rush overshoots. The pursuit from behind reaches the landing first.
put(0,0,stand(-15,1,0,4));put(0,15,stand(-9,1,0,0));
dash(1,0,17,184,103);strike(29,1,0,0,64,-1,0,1,{miss:true,post:4});
put(0,23,stand(-5,1,0,4));put(0,28,low(-14,1));put(0,33,low(-18,1));
skid(27,-28,0,-1,.6);
const one=strike(48,0,1,2,19,1,0,4,{post:6});
out(one,159,96,75,0,1);
dash(2,0,52,-231,-99);put(2,61,rig(-75,101,1,21,[-14,14],[28,-3],[-22,37],[17,37]));
put(0,62,low(26,-1));put(0,65,stand(44,-1,0,6));
const two=strike(76,0,2,3,-2,-1,0,4,{post:5});
out(two,-233,113,44);
dash(3,17,96,438,172);put(3,99,stand(153,-1));
put(0,91,low(10,1));
const three=strike(109,0,3,0,77,1,0,3);
out(three,311,142,27,0,0,26);
// II. The falling runner clips a fourth pursuer. Follow over the grounded group.
put(4,0,stand(517,-1));dash(4,57,124,517,328);put(4,133,stand(312,-1));
put(4,140,rig(334,103,-1,-32,[27,-11],[36,9],[-22,34],[21,35]));
put(4,149,rig(373,112,-1,-12,[26,-8],[20,23],[-14,26],[35,26]));
put(4,159,stand(391,-1,0,6));skid(139,317,0,1,1.5);
dash(0,123,136,101,166);put(0,138,low(174,1));
vault(0,140,166,183,270,103,88,53,1,360);skid(139,177,0,-1);
const four=strike(179,0,4,1,335,1,-6,6,{pre:11,post:7,air:true,plant:0,drift:1,special:1});
out(four,590,238,106,drop,1,8);
put(0,199,low(370,1));skid(198,366,0,-1);
put(0,209,stand(382,1,0,3));
// A fifth jumper crosses above the slide, planting behind the lead.
put(5,0,stand(682,-1,drop));dash(5,130,164,709,606,drop);
put(5,166,low(599,-1,drop));
vault(5,167,215,600,355,220,101,139,-1);
put(5,217,low(350,-1));skid(217,353,0,-1,1.4);
put(5,225,stand(343,1,0,6));put(5,232,rig(350,103,1,19,[15,22],[32,-6],[-23,35],[20,35]));
put(0,213,low(392,1));put(0,222,low(437,-1));skid(215,393,0,-1);
put(0,230,stand(446,-1,0,2));
const five=strike(245,0,5,0,425,-1,0,4,{post:7});
out(five,167,280,32,0,1);
// III. Past the lip of the viaduct. The lens follows the jump onto the lower deck.
put(0,262,low(417,1));dash(0,267,284,431,510);
put(0,286,low(517,1));skid(287,508,0,-1,1.5);
vault(0,288,320,526,626,102,143,86,1,360);
dash(6,235,315,988,774,drop);
put(6,322,rig(760,drop+109,-1,-9,[21,-14],[31,-9],[-17,29],[21,29]));
const six=strike(332,0,6,0,695,1,drop-17,8,{pitch:31,air:true,fall:2.3,drift:2.6,ready:0,plant:drop,post:5,special:2});
out(six,887,363,28,drop);
put(0,350,low(736,1,drop));skid(350,736,drop,-1,2);
put(0,362,stand(756,1,drop,5));
// IV. The counterforce transfers into the guard and a long, low skid.
dash(7,302,367,1142,883,drop);
const block=strike(381,7,0,3,841,-1,drop,5,{after:0,post:6,miss:true});
for(let f=375;f<=386;f++){
 const p=stand(775,1,drop,3);p.hands=[];p.fistAngles=[];
 arm(p,0,[795,drop+59]);arm(p,1,[798,drop+62]);
 put(0,f,p);
}
const blockPoint=tracks[7].get(381).toePts[0];
hits.push({...block,at:tracks[0].get(381).fists[0],tip:blockPoint,guard:true});
put(0,393,rig(733,drop+104,1,-17,[21,-12],[26,-7],[-21,34],[31,30,12]));
put(0,404,low(688,1,drop));skid(392,732,drop,1,1.3);skid(399,701,drop,1);
dash(7,398,410,815,766,drop);
strike(419,7,0,0,747,-1,drop,0,{miss:true,pre:8,post:4});
put(0,415,low(672,1,drop));put(0,421,low(675,1,drop));
const seven=strike(438,0,7,2,701,1,drop,6,{post:6,special:1});
out(seven,923,494,97,drop,1);
// V. Opposing arrivals share a single airborne extension, then separate on two arcs.
put(8,0,stand(-397,1));dash(8,174,355,-397,417);dash(8,356,389,420,517);
vault(8,390,427,520,608,104,drop+101,21,1);put(8,430,low(614,1,drop));
dash(8,436,466,607,668,drop);dash(9,365,489,1217,836,drop);
put(0,462,stand(722,-1,drop));put(0,471,low(735,-1,drop));
strike(476,8,0,0,690,1,drop,1,{miss:true,pre:8,post:6});
put(0,479,low(756,1,drop));skid(478,735,drop,-1,.8);
put(0,484,tuck(762,drop+93,1));put(0,491,rot(tuck(766,drop+72,1),-23));
put(8,490,stand(704,1,drop));put(9,493,stand(826,-1,drop));
const split=499;
for(let n=-6;n<=12;n++){
 const u=clamp((n+6)/6),t=Math.max(0,n-7),r=ease((u-.44)/.56)*(1-ease(t/8));
 const y=drop+65+7*(1-u)**2+.29*t*t;
 const p=rig(766,y,1,lerp(-20,6,r),[-16,18],[21,-4],[-8-40*r,11-15*r,35+143*r],[10+38*r,9-11*r,27-26*r]);
 put(0,split+n,p);
 for(const [i,d,j] of [[8,-1,0],[9,1,1]]){
  const a=stand(766+d*(70+t*3),-d,drop,d===1?3:-1);
  if(t){
   a.head[0]+=d*t*2.5;a.head[1]-=1.5*t;a.chest[0]+=d*t*1.7;a.hurt=1;
   for(let j=0;j<2;j++){
    a.shoulders[j][0]+=d*t*1.7;
    a.fists[j][0]-=d*t*1.4;a.elbows[j][1]-=t;
   }
  }
  put(i,split+n,a);
  if(!n)hits.push({id:0,target:i,d,at:plus(a.head,-d*6,4),tip:p.toePts[j],m:3,angle:d===1?-.15:pi+.15,f:split,h:7,special:2})
 }
}
swishes.push(494);
fly(8,511,546,558,drop,53,-1,1,12);fly(9,511,543,1065,drop,41,1,1);
put(0,518,tuck(774,drop+90,1));put(0,525,low(786,1,drop));skid(525,778,drop,-1,1.3);
put(0,541,stand(794,1,drop,3));put(0,559,stand(798,1,drop));
// VI. A last opponent chases through two planes, then an aerial pursuit and downward finish.
dash(10,501,562,1226,925,drop);
strike(576,10,0,1,885,-1,drop,2,{miss:true,post:7});
put(0,572,stand(764,1,drop));put(0,577,rig(749,drop+103,1,-27,[24,-3],[28,12],[-14,35],[28,35]));
put(0,588,stand(771,1,drop,5));
put(10,591,low(859,-1,drop));
const jab=strike(606,0,10,0,793,1,drop,3,{post:6});
put(10,623,rig(907,drop+105,-1,-13,[25,-4],[31,15],[-18,33],[30,33]));
put(0,625,low(822,1,drop));dash(0,630,643,840,879,drop);
put(10,635,stand(932,-1,drop));put(10,650,stand(958,-1,drop,6));
const up=strike(657,0,10,2,918,1,drop,6,{pre:11,post:7});
put(0,676,low(937,1,drop));skid(677,930,drop,-1,1.5);
vault(0,678,718,942,1051,drop+101,17,37,1,360);
const thrown=tracks[10].get(668);
for(let f=669;f<=730;f++){
 const t=(f-668)/62;
 const pivot=[lerp(thrown.hip[0],1157,t)+24*Math.sin(pi*t),lerp(thrown.hip[1],96,t)-4*91*t*(1-t)];
 const shape=blend(thrown,rig(...thrown.hip,-1,-15,[31,17],[9,30],[-14,41,30],[22,29,4]),ease(t*4));
 const spin=rot(shape,360*ease(t)+19*t);
 const p=map(spin,v=>plus(v,pivot[0]-thrown.hip[0],pivot[1]-thrown.hip[1]));
 p.hurt=1;put(10,f,p);
}
const finale=strike(734,0,10,3,1113,1,-46,10,{pitch:55,drift:1.5,fall:1.1,pre:10,post:5,air:true,ready:1,special:3});
out(finale,1296,768,15,drop,1,38);
put(0,755,rot(tuck(1152,92,1),54));put(0,765,glide(1182,155,1));
put(0,774,low(1205,1,drop));skid(774,1210,drop,1,2);
put(0,783,low(1213,1,drop));put(0,813,stand(1218,1,drop));put(0,830,stand(1218,1,drop,3));put(0,end,stand(1218,1,drop));
const sheets=tracks.map(s=>Array.from(s).sort((a,b)=>a[0]-b[0]));
const cache=sheets.map(()=>[]);
export function actor(id,f){
 const i=Math.max(0,Math.min(f,end));
 if(cache[id][i])return cache[id][i];
 const p=sample(sheets[id],i);
 const floor=p.hip[0]<edge?141:255;
 // Keep a compressed knee above the deck throughout the crouched change of direction.
 if(p.hip[1]>floor-33){
  for(const knee of p.knees)knee[1]=Math.min(knee[1],floor-4.1);
 }
 cache[id][i]=p;
 return p
}

const cams=[ // frame, center x/y, aperture height
 [0,1,73,232],[19,13,77,180],[34,15,90,153],[48,33,80,139],[55,38,77,145],
 [65,6,69,176],[76,-20,76,140],[90,19,62,206],[109,103,78,132],
 [120,157,77,181],[134,224,60,209],[156,282,45,242],[179,371,76,145],[191,408,55,201],
 [206,434,48,234],[223,395,72,183],[245,394,78,128],[258,409,74,168],[278,504,78,218],
 [304,614,100,340],[320,702,152,253],[332,733,188,166],[345,753,187,179],
 [364,790,178,183],[381,797,193,136],[403,765,167,240],[424,704,190,148],
 [438,722,192,142],[454,763,152,248],[476,736,188,175],[490,765,175,162],[499,766,183,159],
 [509,766,180,167],[529,782,168,244],[547,826,180,206],[577,813,193,172],
 [606,826,194,136],[621,865,180,180],[640,921,195,153],[657,944,195,136],
 [672,986,152,224],[696,1027,95,262],[717,1104,46,211],[734,1147,73,174],
 [745,1154,83,180],[759,1208,139,247],[769,1256,185,200],[784,1262,193,155],[813,1264,178,188],[851,1263,163,221]
];
export function view(f){
 let i=1;
 while(i<cams.length-1&&cams[i][0]<f)i++;
 const a=cams[i-1],b=cams[i],u=clamp((f-a[0])/(b[0]-a[0]));
 const [x,y,h]=[1,2,3].map(j=>{
  const prev=cams[Math.max(i-2,0)],next=cams[Math.min(i+1,cams.length-1)];
  const tangent=(p,q,r)=>(r[j]-q[j])*(q[j]-p[j])<=0?0:(r[j]-p[j])/(r[0]-p[0])*(b[0]-a[0]);
  return lerp(a[j],b[j],ease(u))+u*(1-u)*((1-u)*tangent(prev,a,b)-u*tangent(a,b,next))
 });
 return {x,y,h}
}
