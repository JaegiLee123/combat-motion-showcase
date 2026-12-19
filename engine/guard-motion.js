import {clamp,mirrorRole,mix} from './build.js?v=20261219_224021_gemini';
import {sampleMatTrack,seated,placeArm,placeFoot,poleElbow,phase} from './mat-posing.js?v=20261219_224021_gemini';
import {detailParts as D,fighterParts as P} from './fighter-pixels.js?v=20261219_224021_gemini';
import {applyPoseFrame} from './pose-editor/runtime.js?v=20261219_224021_gemini';
import {guardRoutes,hipEscape,hipGuardBeats} from './skill-library.js?v=20261219_224021_gemini';

const separated=[[1,63],[0,63]];
const cross=[[0,P.farLeg|P.farArm|D.trunk|P.head],[1,63^P.nearArm],
 [0,D.nearThigh],[0,D.shorts],[0,D.nearShin|P.nearArm],[1,P.nearArm]];
const over=[[1,63],[0,63]];
const change=(s,joints,angles={})=>applyPoseFrame(s,{joints,angles});
const center=s=>(s.poses[0].hip[0]+s.poses[1].hip[0])/2;

// Hip relative to the pair, then the two knees, two shoes and two cuffs relative to the hip.
// The passing silhouette, foreground limb and partner's reaction differ at each accent.
const poses={
 seatTurn:[1,-11,128,8, [16,-14,24,-4],[22,8,36,1],[20,-22,13,-13]],
 sitBack:[-1,14,132,-24, [-14,-17,8,-11],[-25,3,22,4],[-13,-14,-18,-22]],
 coil:[1,-13,132,-57, [20,-18,12,-11],[33,-8,26,-18],[17,-25,9,-19]],
 leanIn:[-1,13,122,40, [-16,9,6,11],[0,15,26,14],[-22,-9,-17,-17]],
 behind:[1,-18,123,2, [14,-4,8,7],[25,6,-5,16],[24,-15,20,-24]],
 turned:[1,15,130,8, [22,-6,15,-14],[33,8,25,4],[13,-15,8,-23]],
 highLeg:[1,-18,132,-53, [24,-29,17,-18],[40,-24,32,-33],[17,-25,13,-17]],
 fold:[-1,15,124,50, [-13,8,6,10],[0,14,28,13],[-20,-8,-13,-20]],
 sideSit:[1,-18,130,-35, [18,-18,25,-5],[32,-5,40,-12],[26,-21,23,-17]],
 reach:[-1,14,121,34, [-15,9,8,12],[3,16,26,16],[-22,-17,-26,-13]],
 crossKnee:[1,-6,118,26, [15,-3,-10,13],[21,18,-23,18],[19,-6,6,-16]],
 onSide:[-1,14,133,-59, [-18,-14,-4,-18],[-30,-2,15,2],[-17,-20,-10,-23]],
 scoot:[1,-23,132,-36, [14,-19,21,-8],[28,4,34,0],[17,-18,-11,4]],
 post:[-1,18,125,18, [-12,4,7,9],[-6,12,25,12],[-12,-9,9,9]]
};
const staging={
 'back-take':['seatTurn','sitBack',cross], 'spiral-pass':['coil','leanIn',cross],
 'rear-naked-choke':['behind','turned',cross], 'triangle-choke':['highLeg','fold',cross],
 armbar:['sideSit','reach',cross], 'knee-slide':['crossKnee','onSide',over],
 'hip-escape':['scoot','post',separated]
};
function figure(look,row,mid){
 const [d,x,y,lean,k,f,h]=row,pair=a=>[[a[0],a[1]],[a[2],a[3]]];
 const p=seated(look,d,[mid+x,y],lean,pair(k),pair(f),pair(h));
 for(const j of [0,1])placeArm(p,j,p.hands[j],poleElbow(p.shoulders[j],p.hands[j],j?-d:d,p.size.arm));
 return p;
}
export function guardArrivalOffset(id){
 return id==='armbar'?-40:id==='rear-naked-choke'?44:0;
}
export function facingGoal(goal,next){
 if(next!=='armbar')return goal;
 const flip=([x,y])=>[320-x,y];
 return {...goal,point:flip(goal.point),trail:goal.trail.map(flip),poses:goal.poses.map(p=>{
  const pose=mirrorRole(p,160);
  if(p.floorContacts)pose.floorContacts=p.floorContacts.map(([x,w])=>[320-x,w]);
  return pose;
 })};
}
function collect(start,goal,f,timing,layers,draw,blend,sample=sampleMatTrack){
 const poses=timing.map((marks,i)=>sample(marks,f,k=>k==='start'?start.poses[i]:
  k==='goal'?goal.poses[i]:draw(k,i),blend));
 const point=poses[0].hands[0];
 return {...start,poses,layers,point,trail:[point,point,point],landingMarks:[]};
}
export function standUp(start,ready,f,blend,rise){
 const mid=clamp(center(start),57,263);
 const delta=i=>mid+(i?41:-41)-ready.poses[i].hip[0];
 const goal=change(ready,{'0/move':[delta(0),0],'1/move':[delta(1),0]});
 const landing=change(goal,{'0/hip':[1,4],'1/hip':[-1,3]},{'0/hip':7,'1/hip':-5});
 const air=change(goal,{'0/move':[5,-7],'1/move':[-4,-5],'0/knees/0':[2,-2],'1/knees/1':[-2,-2]});
 const load=change(start,{'0/hip':[-2,1],'1/hip':[1,1],'0/hands/0':[-4,3]},{'0/hip':6});
 const tracks=[
  [[0,'start'],[4,'load'],[5,'load'],[12,'post'],[15,'post'],[21,'air'],[22,'air'],[25,'land'],[27,'land'],[33,'goal']],
  [[0,'start'],[6,'start'],[11,'load'],[17,'post'],[19,'post'],[25,'air'],[26,'air'],[30,'land'],[32,'land'],[38,'goal']]
 ];
 if(rise)tracks[1]=[[0,'start'],[1,'start'],[9,'gather'],[11,'gather'],[18,'post'],[19,'post'],
  [25,'air'],[26,'air'],[30,'land'],[32,'land'],[38,'goal']];
 const post=[[1,-29,125,17,[15,-12,-7,6],[17,12,-15,13],[15,-17,-10,7]],
  [-1,29,122,23,[-16,-7,7,8],[-17,15,16,15],[-17,-18,9,8]]];
 const get=(k,i)=>{
  if(k==='gather')return rise.gather(start);
  if(k==='post')return rise?rise.post(start.looks[i],i,mid):figure(start.looks[i],post[i],mid);
  return ({air,land:landing,load})[k].poses[i];
 };
 const s=collect(start,goal,f,tracks,f<(rise?17:9)?start.layers:separated,get,blend,rise?.sample);
 s.landingMarks=[{f:start.f+25,x:landing.poses[0].feet[0][0],landing:true},{f:start.f+30,x:landing.poses[1].feet[0][0],landing:true}];
 return s;
}
export function guardBridge(start,target,next,age,blend){
 if(age<=0)return start;
 if(next==='stand')return {...standUp(start,target,age,blend),f:start.f+age};
 const {frames,accent}=guardRoutes[next],goal=facingGoal(target,next);
 if(age>=frames)return {...goal,f:start.f+age};
 const [red,blue,depth]=staging[next],mid=center(start)*.55+center(goal)*.45;
 const prep=change(start,{'0/hip':[-2,1],'0/elbows/0':[-2,1],'1/hands/0':[-2,-1]},{'0/hip':-5});
 const tracks=[[[0,'start'],[accent-7,'load'],[accent-5,'load'],[accent,'cross'],[accent+2,'cross'],[frames,'goal']],
  [[0,'start'],[accent-5,'start'],[accent-3,'load'],[accent+2,'cross'],[accent+4,'cross'],[frames,'goal']]];
 const s=collect(start,goal,age,tracks,age<accent-4?start.layers:age<frames-5?depth:goal.layers,
  (k,i)=>k==='load'?prep.poses[i]:figure(start.looks[i],poses[i?blue:red],mid),blend);
 return {...s,f:start.f+age};
}
// The escape contact stays at F48. The two figures run on separate exposures.
export function hipExposure(f,rival=false){
 const keys=rival?[[24,24],[46,31],[48,33],[50,39],[53,48],[56,56]]:
  [[24,24],[40,29],[44,31],[46,34],[47,39],[48,46],[50,48],[56,56]];
 if(f<=24||f>=56)return f;
 const i=keys.findIndex(([at])=>at>=f);
 const [a,x]=keys[i-1],[b,y]=keys[i];
 return x+(y-x)*(f-a)/(b-a);
}
export function hipBreak(scene,rival,f,plantX){
 if(f<=24||f>=56)return scene;
 const load=phase(f,25,40)*(1-phase(f,44,48));
 const snap=phase(f,45,48)*(1-phase(f,50,56));
 const lag=phase(f,48,51)*(1-phase(f,52,56));
 const s=change({...scene,poses:[scene.poses[0],rival.poses[1]]},{
  '0/hip':[1.4*load-3*snap,-2*load+snap],'0/hands/0':[2*load-2*snap,-load],
  '1/hands/0':[-5*lag,2*lag],'1/head':[2*lag,lag]
 },{'0/hip':7*load-6*snap,'1/hip':-6*lag});
 // Edited shoe transforms read their source feet lazily. Give the planted
 // drawing its own arrays so moving the heel cannot translate the shoe twice.
 const base=s.poses[0],p={...base,feet:[...base.feet],soles:[...base.soles],ankles:[...base.ankles],knees:[...base.knees]};
 s.poses[0]=p;
 const plant=phase(f,25,40)*(1-phase(f,49,56));
 const foot=mix(p.feet[0],[plantX,137.5],plant);
 placeFoot(p,0,foot);
 const root=p.roots[0],ankle=p.ankles[0];
 const knee=[(root[0]+ankle[0])/2+4*p.size.leg,Math.min(root[1],ankle[1])-13*p.size.leg];
 p.knees[0]=mix(p.knees[0],knee,plant);
 const point=p.hip;s.point=point;s.trail=[point,point,point];
 s.landingMarks=[{f:48,x:plantX}];
 return s;
}
export function recoverGuard(open,closed,f,denied,blend){
 const middle=center(open),to=denied?open:closed;
 const brace=change(open,{'0/hip':[2,-2],'0/hands/0':[4,-2],'1/hip':[-1,1]},{'0/hip':8});
 const catchPose=change(closed,{'0/hip':[-5,-2],'0/knees/0':[0,-4],'1/hip':[4,-2]},
  {'0/hip':-9,'1/hip':-8});
 const check=change(open,{'0/hip':[4,-1],'0/hands/0':[5,1],'1/hands/0':[-5,1]},{'1/hip':-6});
 const settle=denied?check:change(closed,{'0/hip':[-1,1],'1/hip':[-2,2]},{'0/hip':4});
 const [hit,close,end]=[hipEscape.catch,hipEscape.close,hipEscape.guardEnd];
 const tracks=[[[0,'start'],[7,'brace'],[10,'brace'],[hit,'catch'],[hit+2,'catch'],[close,'settle'],[end,'goal']],
  [[0,'start'],[8,'start'],[12,'reach'],[hit+3,'catch'],[hit+5,'catch'],[close+2,'settle'],[end,'goal']]];
 const draw=(key,i)=>key==='reach'?figure(open.looks[i],poses.reach,middle):
  ({brace,catch:denied?check:catchPose,settle})[key].poses[i];
 const scene=collect(open,to,f,tracks,f<hit-2?open.layers:f<close?cross:to.layers,draw,blend);
 const beats=hipGuardBeats();
 return {...scene,f,beat:beats[f<beats[1].start?0:1],
  landingMarks:denied?[]:[{f:close,x:closed.poses[1].knees[0][0]}]};

}
// Keep both silhouettes on the mat during the linked back take's first two beats.
export function lowBackTake(start,turn,guard,f,denied,blend){
 start=change(start,{'0/move':[-8,2],'1/head':[2,-2]},{'0/hip':-11});
 const load=change(start,{'0/hip':[-2,2],'1/hip':[1,-1],'0/hands/0':[-3,1]},{'0/hip':-8});
 const pull=change(turn,{'0/hip':[-3,2],'1/hip':[-4,1],'1/hands/0':[-2,-3]},{'1/hip':-9});
 const keys=denied?[[0,'start'],[15,'load'],[20,'load'],[25,'pull'],[27,'pull'],[49,'goal']]:
  [[0,'start'],[15,'load'],[20,'load'],[25,'pull'],[27,'pull'],[45,'goal']];
 return {...collect(start,denied?guard:turn,f,[keys,keys],f<23?start.layers:denied&&f>36?guard.layers:turn.layers,
  (k,i)=>(k==='load'?load:pull).poses[i],blend),f};
}

