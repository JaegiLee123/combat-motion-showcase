import {clamp,dist,local,MAT_Y,mix} from './build.js?v=20261219_224021_gemini';
import {seated,placeArm,placeFoot} from './mat-posing.js?v=20261219_224021_gemini';
import {applyPoseFrame} from './pose-editor/runtime.js?v=20261219_224021_gemini';
import {descend} from './skill-grapple.js?v=20261219_224021_gemini';
import {armbarEscapes} from './skill-library.js?v=20261219_224021_gemini';

const radians=Math.PI/180;
const lerp=(a,b,t)=>a+(b-a)*t;
const shortest=a=>((a+540)%360+360)%360-180;
const bearing=(a,b,d=1)=>Math.atan2(b[1]-a[1],d*(b[0]-a[0]))/radians;
const ease=t=>t*t*(3-2*t);
const floor=MAT_Y-3;
const soleDepth=sole=>Math.max(sole(-5,2.3)[1],sole(4,2.3)[1],sole(10,2.3)[1]);

// Each key gives the pelvis, upper-body tilt, two shoe marks on the mat,
// and the two wrists relative to the pelvis. The near and far shoes step
// at different times. Repeated shoe marks are weight-bearing contacts.
const red={
 sit:   {hip:[28,129],tilt:-60,feet:[[8,131,32],[21,138,0]],arms:[[12,-18],[-20,3]],contact:.94},
 post:  {hip:[34,123],tilt:-27,feet:[[15,138,0],[21,138,0]],arms:[[18,-17],[-18,12]],contact:.68},
 tuck:  {hip:[36,119],tilt:17, feet:[[15,138,0],[50,138,0]],arms:[[17,-21],[7,-17]],contact:.22},
 push:  {hip:[38,104],tilt:10, feet:[[15,138,0],[50,138,0]],arms:[[22,-24],[10,-24]],contact:0},
 air:   {hip:[41,96],tilt:2,   feet:[[23,130,-4],[52,131,3]],arms:[[25,-24],[13,-28]],contact:0},
 land:  {hip:[42,104],tilt:4,  feet:[[28,138,0],[52,138,0]],arms:[[23,-24],[13,-27]],contact:0},
 absorb:{hip:[42,108],tilt:9,  feet:[[28,138,0],[52,138,0]],arms:[[21,-23],[11,-25]],contact:0},
 guard: {hip:[42,102],tilt:6,  feet:[[28,138,0],[52,138,0]],arms:[[24,-23],[12,-29]],contact:0}
};
const blue={
 sit:   {hip:[-29,122],tilt:-5,feet:[[-20,138,0],[-46,136,18]],arms:[[9,-27],[22,-18]],contact:.70},
 post:  {hip:[-32,115],tilt:15,feet:[[-20,138,0],[-50,132,12]],arms:[[12,-27],[25,-21]],contact:.34},
 tuck:  {hip:[-35,105],tilt:10,feet:[[-20,138,0],[-52,138,0]],arms:[[12,-30],[23,-22]],contact:0},
 rise:  {hip:[-40,102],tilt:1, feet:[[-24,134,9],[-52,138,0]],arms:[[14,-28],[22,-25]],contact:0},
 guard: {hip:[-41,103],tilt:6, feet:[[-27,138,0],[-52,138,0]],arms:[[15,-26],[24,-22]],contact:0}
};

// Solve the hinge relative to the socket and the endpoint. The bend side is
// carried across drawings so a folded knee never changes side in one frame.
function hinge(root,end,upper,lower,side){
 const dx=end[0]-root[0],dy=end[1]-root[1],span=Math.max(.01,Math.hypot(dx,dy));
 const along=clamp((upper*upper-lower*lower+span*span)/(2*span),-upper,span+lower);
 const bend=Math.sqrt(Math.max(0,upper*upper-along*along))*side;
 return [root[0]+(dx*along-dy*bend)/span,root[1]+(dy*along+dx*bend)/span];
}
function setSole(p,j,pt,angle,footScale){
 const size=footScale*(j?.93:1);
 const toe=local([pt[0]+p.d*4*size,pt[1]+2.3],p.d,angle);
 p.feet[j]=pt;
 p.soles[j]=(x,y)=>toe((x-4)*size,y-2.3);
 p.ankles[j]=p.soles[j](-1.45,-4.9);
}
function plantGlove(p,j,knuckle){
 const upper=dist(p.shoulders[j],p.elbows[j]),lower=dist(p.elbows[j],p.hands[j]);
 const cuff=dist(p.hands[j],p.fists[j]);
 const elbow=hinge(p.shoulders[j],knuckle,upper,lower+cuff,elbowSide(p.shoulders[j],p.elbows[j],p.hands[j])||p.d);
 const wrist=mix(elbow,knuckle,lower/Math.max(.01,lower+cuff));
 placeArm(p,j,wrist,elbow);
}
function recoveryDrawing(start,look,i,key,mid,side){
 const chart=(i?blue:red)[key],d=(i?1:-1)*side,size=start.size;
 const [x,y]=chart.hip;
 const hip=[mid+side*x,floor+(y-floor)*size.leg];
 const feet=chart.feet.map(([x,y])=>[mid+side*x,floor+(y-floor)*size.leg]);
 const rel=feet.map(pt=>[pt[0]-hip[0],pt[1]-hip[1]]);
 const p=seated(look,d,hip,chart.tilt,rel,rel,chart.arms.map(([x,y])=>[x*d,y]));
 // fit() has already scaled the height off the floor. Pin the rig to the
 // authored hip mark once before placing the shoes and the cuffs.
 const shift=[hip[0]-p.hip[0],hip[1]-p.hip[1]];
 const moved=applyPoseFrame({poses:[p]}, {joints:{'0/move':shift}}).poses[0];
 moved.matContact=chart.contact;
 for(let j=0;j<2;j++){
  setSole(moved,j,feet[j],chart.feet[j][2],size.foot);
  moved.knees[j]=hinge(moved.roots[j],moved.ankles[j],18.7*size.leg,(j?17:18.3)*size.leg,-d);
  // The printed sprite needs room for its knee even at maximum muscle.
  moved.knees[j][1]=Math.min(MAT_Y-3.6*size.calf,moved.knees[j][1]);
  const [wx,wy]=chart.arms[j],hand=[hip[0]+d*wx*size.arm,hip[1]+wy*size.torso];
  placeArm(moved,j,hand,hinge(moved.shoulders[j],hand,16.8*size.arm,15.6*size.arm,d));
  if(!i&&j===1&&(key==='sit'||key==='post'))plantGlove(moved,j,[mid+side*49,floor]);
 }
 return moved;
}

function elbowSide(a,b,c){
 return Math.sign((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]));
}
function blendLimb(a,b,p,j,root,joint,end,t){
 const s=a[root][j],m=a[joint][j],e=a[end][j],u=b[root][j],v=b[joint][j],w=b[end][j];
 const sa=elbowSide(s,m,e),sb=elbowSide(u,v,w);
 const bend=lerp(sa,sb,t);
 return hinge(p[root][j],p[end][j],lerp(dist(s,m),dist(u,v),t),lerp(dist(m,e),dist(v,w),t),bend);
}
function between(a,b,t,rollFromToe=false){
 if(t<=0)return a;
 if(t>=1)return b;
 const p=descend(a,b,t);
 // Turn each shoe around the same ball instead of linearly collapsing two
 // different shoe orientations. Preserve the artist's scales at the cut.
 for(let j=0;j<2;j++){
  const axis=s=>bearing(s.soles[j](0,0),s.soles[j](5,0),p.d);
  const angle=axis(a)+shortest(axis(b)-axis(a))*t;
  const ball=mix(a.soles[j](4,2.3),b.soles[j](4,2.3),t);
  const scale=s=>dist(s.soles[j](0,0),s.soles[j](5,0))/5;
  const width=lerp(scale(a),scale(b),t);
  const pivotX=rollFromToe?(a.soles[j](-5,2.3)[1]>a.soles[j](10,2.3)[1]?-5:10):4;
  const pivot=pivotX===4?ball:mix(a.soles[j](pivotX,2.3),b.soles[j](pivotX,2.3),t);
  const toe=local(pivot,p.d,angle);
  p.soles[j]=(x,y)=>toe((x-pivotX)*width,y-2.3);
  if(rollFromToe){
   const newBall=p.soles[j](4,2.3);
   p.feet[j]=[p.feet[j][0]+newBall[0]-ball[0],p.feet[j][1]+newBall[1]-ball[1]];
  }
  p.ankles[j]=p.soles[j](-1.45,-4.9);
  p.knees[j]=blendLimb(a,b,p,j,'roots','knees','ankles',t);
  p.knees[j][1]=Math.min(MAT_Y-3.6*p.size.calf,p.knees[j][1]);
  p.elbows[j]=blendLimb(a,b,p,j,'shoulders','elbows','hands',t);
  const cross=q=>elbowSide(q.shoulders[j],q.elbows[j],q.hands[j]);
  if(cross(a)!==cross(b)){
   // The rear hand comes off the mat and sweeps around the shoulder.
   // Turn both bones through that arc; crossing the two wrist marks in a
   // straight line would leave a one-pixel upper arm halfway through.
   const sweep=(root,parent,child)=>{
    const from=bearing(a[parent][j],a[child][j]),to=bearing(b[parent][j],b[child][j]);
    const length=lerp(dist(a[parent][j],a[child][j]),dist(b[parent][j],b[child][j]),t);
    return local(root,1,from+shortest(to-from)*t)(length,0);
   };
   p.elbows[j]=sweep(p.shoulders[j],'shoulders','elbows');
   p.hands[j]=sweep(p.elbows[j],'elbows','hands');
  }
  const offset=q=>shortest(q.fistAngles[j]-bearing(q.elbows[j],q.hands[j],q.d));
  p.fistAngles[j]=bearing(p.elbows[j],p.hands[j],p.d)+offset(a)+shortest(offset(b)-offset(a))*t;
  const reach=lerp(dist(a.fists[j],a.hands[j]),dist(b.fists[j],b.hands[j]),t);
  p.fists[j]=local(p.hands[j],p.d,p.fistAngles[j])(reach,0);
 }
 if(b.partScales||a.partScales){
  p.partScales={};
  for(const k of new Set([...Object.keys(a.partScales??{}),...Object.keys(b.partScales??{})])){
   p.partScales[k]=lerp(a.partScales?.[k]??1,b.partScales?.[k]??1,t);
  }
 }
 return p;
}

function accent(start,side,late,amount,open){
 const j={},set=(key,x,y)=>{j[key]=[side*x*amount,y*amount];};
 if(!open){
  // Keep all three cuffs together while the two silhouettes compress.
  for(const k of ['1/hands/0','0/hands/0','0/hands/1'])set(k,late?4:2,-1);
  set('1/head',late?3:1,2);set('1/elbows/0',2,2);set('0/elbows/0',2,-1);
  set('1/hands/1',-2,late?7:2);set('1/elbows/1',-2,3);
 }else{
  const mag=late?1.12:1;
  set('1/hands/0',-29*mag,-13);set('1/elbows/0',-10*mag,2);
  set('1/shoulders/0',-3,-1);set('1/head',-7*mag,-2);set('1/hands/1',-4,3);
  set('0/hands/0',10,-3);set('0/hands/1',11,1);
  set('0/elbows/0',6,-3);set('0/elbows/1',7,1);set('0/head',5,-2);
  set('0/feet/0',7,-4);set('0/knees/0',4,-3);
  set('0/feet/1',13,7);set('0/knees/1',6,4);
 }
 const q=applyPoseFrame(start,{joints:j,angles:{'1/head':side*(open?-9:3)*amount}});
 if(open)q.poses[0]={...q.poses[0],expression:'startle'};
 return q.poses;
}

export function escapeToStance(start,looks,age,mode){
 if(age<=0)return start;
 const timing=armbarEscapes[mode],late=mode==='escape';
 const mid=(start.poses[0].hip[0]+start.poses[1].hip[0])/2;
 const side=Math.sign(start.poses[0].hip[0]-start.poses[1].hip[0])||1;
 const prepare=late?5:2, catchEnd=timing.snap-1;
 let poses,releaseTrail;
 if(age<=catchEnd)poses=accent(start,side,late,ease(Math.min(1,age/prepare)),false);
 else if(age<=timing.clear+2){
  const compressed=accent(start,side,late,1,false),freed=accent(start,side,late,1,true);
  // Most of the spacing is spent on a single exposure. Hold the separated
  // gloves for two more drawings before either athlete starts to get up.
  const t=age===timing.snap?.32:age===timing.snap+1?.90:1;
  poses=compressed.map((p,i)=>between(p,freed[i],t));
  if(age===timing.snap+1||age===timing.clear)releaseTrail=[compressed[1].fists[0],poses[1].fists[0]];
 }else{
  poses=start.poses.map((base,i)=>{
   const first=timing.clear+2, stagger=late?4:0;
   const ready=timing.redStand;
   const marks=i?[first,first+8,first+14+stagger,first+23+stagger,first+34+stagger,timing.stand]:
     [first,first+10,ready-22,ready-16,ready-13,ready-10,ready-6,ready-4,ready];
   const names=i?['break','sit','post','tuck','rise','guard']:
     ['break','sit','post','tuck','push','air','land','absorb','guard'];
   const k=marks.findIndex(f=>age<=f);
   const key=n=>n===0?accent(start,side,late,1,true)[i]:recoveryDrawing(base,looks[i],i,names[n],mid,side);
   if(k<0)return key(names.length-1);
   return between(key(k-1),key(k),ease((age-marks[k-1])/(marks[k]-marks[k-1])),i===1&&k===1);
  });
 }
 // Keep the submitted heel and toe registration until the break is over.
 // The first real weight shift rolls from that painted row to the mat.
 const landing=ease(clamp((age-timing.clear-2)/8,0,1));
 poses=poses.map((p,i)=>{
  // The defender only moves the upper body on the break. Sample the same
  // authored soles through the held drawings and the two release exposures.
  const legs=i===1&&age<=timing.clear+2?start.poses[i]:p;
  // Edited sole transforms read their source pose's feet. Move a separate
  // set of handles so translating the ankle never translates its sole twice.
  const out={...p,knees:legs.knees,feet:legs.feet.slice(),ankles:legs.ankles.slice(),soles:legs.soles.slice()};
  for(let j=0;j<2;j++){
   const bound=i===1?lerp(Math.max(MAT_Y,soleDepth(start.poses[1].soles[j])),MAT_Y,landing):MAT_Y;
   const depth=soleDepth(legs.soles[j])-bound;
   if(depth>0)placeFoot(out,j,[legs.feet[j][0],legs.feet[j][1]-depth*Math.min(1,age/3)]);
   if(age>timing.clear+2&&p.fists[j][1]>floor)plantGlove(out,j,[p.fists[j][0],floor]);
  }
  return out;
 });
 const point=poses[1].hands[0];
 return {...start,poses,point,releaseTrail,trail:[point,point,point],layers:age<=timing.clear+3?start.layers:[[0,63],[1,63]]};
}

