import {mix,proportions} from './build.js?v=20261219_224021_gemini';
import {phase,placeArm,poleElbow,seated,sampleMatTrack} from './mat-posing.js?v=20261219_224021_gemini';
import {detailParts as D,fighterParts as P} from './fighter-pixels.js?v=20261219_224021_gemini';
import {applyPoseFrame} from './pose-editor/runtime.js?v=20261219_224021_gemini';

const apart=[[0,63],[1,63]];
// Only the sleeve coming towards the camera crosses the other silhouette.
const contact=[[0,63^P.nearArm],[1,63^P.nearArm],[0,P.nearArm],[1,P.nearArm]];
// The far shoe disappears behind blue. The near folded leg crosses the
// waistband, with its own shorts painted between thigh and shin.
const rideDepth=[[0,P.farLeg|P.farArm|D.trunk|P.head],[1,63^P.head],
 [0,D.nearThigh],[0,D.shorts],[0,D.nearShin|P.nearArm],[1,P.head]];
const midOf=s=>(s.poses[0].hip[0]+s.poses[1].hip[0])/2;
const cel=(x,y,lean,leadFoot,trailFoot,nearHand,farHand,d=1)=>({x,y,lean,feet:[leadFoot,trailFoot],hands:[nearHand,farHand],d});
// Shoe marks stay in stage space while the hips pass over a planted foot.
const drawings={
 ready:cel(-44,103,6,[-30,138],[-57,138],[15,-22],[8,-27]),
 load:cel(-40,108,16,[-30,138],[-57,138],[12,-23],[6,-21]),
 pass:cel(-22,103,21,[-10,138],[-44,134],[19,-23],[9,-19]),
 catch:cel(-16,104,17,[-6,138],[-36,136],[24,-22],[13,-22]),
 whip:cel(-13,105,3,[-6,138],[-32,138],[21,-20],[16,-21]),
 spring:cel(-12,110,6,[-6,138],[-28,138],[21,-19],[15,-20]),
 rise:cel(-9,98,11,[8,116],[-5,119],[21,-17],[13,-20]),
 check:cel(-8,105,9,[2,138],[-29,138],[24,-18],[15,-19]),
 land:cel(-11,131,5,[14,134],[8,137],[26,-19],[16,-23]),
 guard:cel(32,103,5,[17,138],[47,138],[-15,-22],[-9,-28],-1),
 probe:cel(20,104,16,[6,138],[42,138],[-27,-21],[-10,-26],-1),
 twist:cel(18,104,5,[6,138],[31,136],[-13,-19],[-7,-25],-1),
 spun:cel(17,103,5,[7,138],[29,133],[3,-19],[6,-24]),
 recoil:cel(18,103,13,[9,138],[32,136],[20,-17],[12,-23]),
 brace:cel(18,104,11,[14,138],[35,138],[23,-25],[11,-23]),
 buckle:cel(18,115,16,[14,138],[35,138],[28,-18],[15,-24]),
 fall:cel(14,126,3,[25,137],[38,138],[24,-3],[12,-19]),
 seat:cel(16,132,4,[48,138],[36,137],[20,-11],[9,-20]),
 redPost:cel(-26,129,-20,[-4,138],[-35,137],[-13,4],[14,-20]),
 redRise:cel(-36,116,13,[-23,138],[-50,138],[8,-2],[14,-22]),
 bluePost:cel(30,126,32,[43,138],[16,137],[20,6],[11,-17]),
 blueRise:cel(38,114,20,[49,138],[26,138],[11,-5],[14,-20]),
 blueTurn:cel(39,107,3,[51,138],[26,138],[10,-20],[7,-26]),
 blueStand:cel(42,103,7,[27,138],[56,138],[-15,-23],[-9,-28],-1)
};
function figure(look,mid,name){
 const {x,y,lean,feet,hands,d}=drawings[name];
 const shoes=feet.map(([a,b])=>[a-x,b-y]);
 const knees=shoes.map(([a,b],j)=>[a*.54+d*(j?2:7),b*.52-(y>118?(j?9:13):1)]);
 const p=seated(look,d,[mid+x,y],lean,knees,shoes,hands);
 p.matContact=.78*phase(y,110,131);
 for(const j of [0,1])placeArm(p,j,p.hands[j],poleElbow(p.shoulders[j],p.hands[j],j?-d:d,p.size.arm));
 return p;
}
const redCatch=[[0,'ready'],[5,'load'],[7,'load'],[13,'pass'],[15,'catch'],[17,'catch']];
const blueCatch=[[0,'guard'],[4,'guard'],[11,'probe'],[14,'probe'],[17,'twist']];
const redIn=[...redCatch,[20,'whip'],[24,'spring'],[25,'spring'],[29,'rise'],[33,'crest'],[34,'crest'],[39,'ride'],[47,'ride'],[52,'land'],[59,'goal']];
const blueIn=[...blueCatch,[21,'spun'],[25,'recoil'],[31,'brace'],[35,'brace'],[39,'buckle'],[40,'buckle'],[45,'fall'],[49,'seat'],[51,'seat'],[59,'goal']];
const redBlocked=[...redCatch,[27,'check'],[40,'load'],[51,'ready']];
const blueBlocked=[...blueCatch,[26,'probe'],[36,'guard'],[52,'blueStand']];
const redOut=[[0,'goal'],[4,'wind'],[8,'open'],[10,'open'],[19,'redPost'],[23,'redPost'],[33,'redRise'],[42,'ready']];
const blueOut=[[0,'goal'],[4,'wind'],[8,'open'],[10,'open'],[16,'bluePost'],[23,'blueRise'],[31,'blueTurn'],[45,'blueStand']];
const edit=(scene,joints,angles)=>applyPoseFrame(scene,{joints,angles});
function renderTrack(scene,marks,f,i,blend,special={}){
 return sampleMatTrack(marks,f,key=>key==='goal'?scene.poses[i]:special[key]?.poses[i]??figure(scene.looks[i],midOf(scene),key),blend);
}
// Airborne drawings travel with the carrying sprite, even when its scale
// changes. A short apex and a held silhouette separate the jump from the fall.
function rider(look,blue,crest){
 const leg=proportions(look).leg,w=Math.min(blue.size.hip,1.18*leg);
 const reach=14*Math.max(0,leg-blue.size.leg),lift=crest?5:0;
 const [x,y]=blue.hip,hip=[x-17*w,y-7-lift-reach];
 const knees=[[23*w,8+reach],[16*w,-2+reach]],feet=[[30*w,2+reach],[18*w,9+reach]];
 const p=seated(look,1,hip,crest?7:1,knees,feet,[[21,-16],[15,-21]]);
 p.matContact=0;
 return p;
}
function pivotShoes(p,look,mid,f){
 const t=phase(f,17,21),side=Math.sin(t*Math.PI);
 const a=figure(look,mid,'twist'),b=figure(look,mid,'spun');
 // Project the half turn onto the mat. The toe recedes into depth instead
 // of swinging below the ankle in the vertical picture plane.
 p.soles=a.soles.map((sole,j)=>(u,v)=>{
  const q=mix(sole(u,v),b.soles[j](u,v),t);
  return [q[0]-.4*side*v,q[1]-.22*side*(u-4)];
 });
 p.feet=a.feet.map((v,j)=>mix(v,b.feet[j],t));
 p.ankles=p.soles.map(sole=>sole(-1.45,-4.9));
 p.supportYaw=t*Math.PI;
}
function frame(scene,poses,layers){
 const point=poses[0].hands[0];
 return {...scene,poses,layers,point,trail:[point,point,point]};
}
function onMat(scene,f,blocked){
 const close=phase(f,36,40),answer=phase(f,41,44),settle=phase(f,47,59);
 const reach=(1-close)*(1-settle),catchBeat=close*(1-settle),recoil=answer*(1-settle);
 if(blocked){
  const miss=phase(f,40,48);
  return edit(scene,{'0/hip':[-6-4*miss,0],'0/hands/0':[2-15*miss,-6+9*miss],
   '1/hip':[6+5*miss,0],'1/hands/0':[-4*miss,-6*miss]}, {'0/hip':-5-7*miss,'1/hip':9+8*miss});
 }
 return edit(scene,{'0/hip':[-7*reach+2*catchBeat,-2*reach],'0/hands/0':[-7*reach+3*catchBeat,-5*reach],
  '1/hip':[6*(1-settle)-6*recoil,0],'1/elbows/0':[5*recoil,-2*recoil],
  '1/hands/0':[8*recoil,-4*recoil]}, {'0/hip':-7*reach+4*catchBeat,'1/hip':8*(1-settle)-17*recoil});
}
export function rearEntry(scene,f,ground,blocked,blend){
 f=Math.round(f);
 if(ground)return f>=59&&!blocked?scene:onMat(scene,f,blocked);
 if(f>=59&&!blocked)return scene;
 const blue=renderTrack(scene,blocked?blueBlocked:blueIn,f,1,blend);
 if(!blocked&&f>17&&f<21)pivotShoes(blue,scene.looks[1],midOf(scene),f);
 const red=sampleMatTrack(blocked?redBlocked:redIn,f,key=>{
  if(key==='goal')return scene.poses[0];
  if(key==='ride'||key==='crest')return rider(scene.looks[0],blue,key==='crest');
  return figure(scene.looks[0],midOf(scene),key);
 },blend);
 const pair=[red,blue];
 const ink=phase(f,10.5,19)*(1-phase(f,blocked?18:51,blocked?28:58));
 if(ink){
  const shoulder=blue.shoulders[0];
  const snap=blocked?0:phase(f,17,19)*(1-phase(f,20,24));
  const wrist=mix(red.hands[0],[shoulder[0]+4+4*snap,shoulder[1]-1-2*snap],ink);
  const elbow=mix(red.elbows[0],poleElbow(red.shoulders[0],wrist,1,red.size.arm),ink);
  placeArm(red,0,wrist,elbow);
 }
 if(!blocked&&(f>=18&&f<=23||f>=35&&f<=39))blue.expression='startle';
 const layers=f<12||blocked&&f>=29?apart:blocked||f<31?contact:f<52?rideDepth:scene.layers;
 const shot=frame(scene,pair,layers);
 if(!blocked){
  const mid=midOf(scene);
  shot.landingMarks=[{f:25-60,x:mid-6},{f:49-60,x:mid+16,landing:true}];
 }
 return shot;
}
const pulse=(age,a,b,c,d)=>phase(age,a,b)*(1-phase(age,c,d));
export function rearHold(scene,age){
 const f=Math.max(0,age)%24;
 const pull=pulse(f,3,6,8,17),resist=pulse(f,7,10,12,22);
 if(!pull&&!resist)return scene;
 return edit(scene,{'0/hip':[-2.4*pull,-pull],'1/hip':[-2*resist,-resist],
  '1/elbows/0':[2*resist,-2*resist],'1/hands/0':[3*resist,-3*resist]}, {'0/hip':-8*pull,'1/hip':-8*resist});
}
export function rearExit(scene,age,mode,blend){
 if(age<=0)return scene;
 if(mode==='escape'){
  const wind=edit(scene,{'1/hip':[-2,1],'1/hands/0':[-3,2]}, {'1/hip':-5});
  const open=edit(scene,{'0/hip':[-5,1],'0/elbows/0':[-4,1],'0/hands/0':[-12,-2],
    '1/hip':[8,-2],'1/hands/0':[7,2]}, {'0/hip':-9,'1/hip':13});
  const pair=[redOut,blueOut].map((m,i)=>renderTrack(scene,m,age,i,blend,{wind,open}));
  return frame(scene,pair,age<=5?scene.layers:age<11?contact:apart);
 }
 const tap=mode==='tap',hit=pulse(age,3,6,7,11)+pulse(age,14,17,18,23);
 const lift=pulse(age,0,3,20,26),slump=phase(age,4,18);
 const dx=tap?(-4*lift-5*hit):9*slump,dy=tap?(-11*lift+16*hit):16*slump;
 const out=edit(scene,{'1/hands/0':[dx,dy],'1/elbows/0':[dx*.5,dy*.45],
  '1/head':tap?[0,hit]:[2*slump,5*slump],'1/hands/1':tap?[0,0]:[7*slump,8*slump]},
  {'1/hip':tap?0:9*slump,'1/head':tap?0:10*slump});
 if(!tap&&age>=10)out.poses[1].expression=1;
 return out;
}

