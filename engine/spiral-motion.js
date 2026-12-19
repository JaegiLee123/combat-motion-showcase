import {clamp,mix} from './build.js?v=20261219_224021_gemini';
import {phase,placeArm,placeFoot,poleElbow,sampleMatTrack,seated} from './mat-posing.js?v=20261219_224021_gemini';
import {spiralMount as mount} from './skill-library.js?v=20261219_224021_gemini';
import {detailParts} from './fighter-pixels.js?v=20261219_224021_gemini';
import {applyPoseFrame} from './pose-editor/runtime.js?v=20261219_224021_gemini';

const pulse=(f,a,b,c,d)=>phase(f,a,b)*(1-phase(f,c,d));
const edit=(s,joints,angles)=>applyPoseFrame(s,{joints,angles});
// Hold the setup, spend fewer exposures crossing over, then let the weight land.
// F72, F84 and F127 are still the artist's original drawing coordinates.
const timing=[[0,0],[8,5],[16,14],[20,17],[23,23],[25,23],[29,29],
 [44,44],[45,45],[47,45],[53,53],[59,56],[63,59],[66,66],[68,66],
 [72,72],[78,76],[81,77],[84,84],[87,84],[94,94],[127,127]];
export function spiralExposure(f){
 const i=timing.findIndex(([at])=>at>=f);
 if(i<=0)return f;
 const [a,x]=timing[i-1],[b,y]=timing[i];
 return x+(y-x)*(f-a)/(b-a);
}
export function spiralGroundEntry(scene,f){
 if(f>=59)return scene;
 const ready=1-phase(f,34,43),push=pulse(f,33,38,39,46);
 const catchBeat=pulse(f,40,44,46,52),answer=pulse(f,44,48,49,58);
 const direction=Math.sign(scene.poses[1].hip[0]-scene.poses[0].hip[0])||1;
 const s=edit(scene,{'1/hip':[direction*(3*ready-3*push-4*answer),-2*ready+3*answer],
  '1/hands/0':[-direction*4*push,push],'0/hip':[-direction*(3*ready+2*push),push-2*catchBeat],
  '0/hands/0':[direction*(4*catchBeat-2*ready),-4*catchBeat],'0/elbows/0':[direction*catchBeat,-2*catchBeat]},
  {'0/hip':direction*(-5*push+7*catchBeat),'1/hip':direction*(-6*push+8*answer)});
 const mark=s.poses[0].hands[0];
 return {...s,point:mark,trail:[mark,mark,mark]};
}
export function spiralPass(scene,f){
 const wind=pulse(f,6,16,19,23),drive=pulse(f,20,23,25,31);
 const sweep=pulse(f,33,40,41,48),land=pulse(f,41,45,47,54);
 const seat=pulse(f,75,81,81,84),set=pulse(f,81,84,87,97);
 if(!(wind||drive||sweep||land||seat||set))return scene;
 const s=edit(scene,{'0/hip':[-2*wind+3*drive+3*sweep,2*wind-3*sweep+2*set],
  '1/hip':[2*drive+3*land,-2*sweep+2*land],'0/elbows/0':[-2*wind,-3*seat],
  '1/head':[2*land,land],'1/hands/0':[2*land,-2*land]},
  {'0/hip':-8*wind+7*drive+8*sweep-6*seat+5*set,'1/hip':-7*drive+7*land});
 s.landingMarks=[{f:45,x:s.poses[1].hip[0],landing:true},{f:84,x:s.poses[0].knees[0][0],landing:true}];
 return s;
}
function bridge(scene,f){
 const load=pulse(f,128,134,135,139),lift=phase(f,135,mount.check),lag=phase(f,137,143);
 const rise=11*lift-1.8*load;
 // The lower figure pivots with its feet planted. Its head stays near the mat.
 const p=scene.poses[1],dx=p.head[0]-p.hip[0],dy=p.head[1]-p.hip[1];
 const turn=Math.atan2(rise,Math.max(20,Math.abs(dx)))*Math.sign(dx||1);
 const neckY=dx*Math.sin(turn)+dy*(Math.cos(turn)-1)-rise;
 return edit(scene,{'1/hip':[1.4*lift,-rise],'1/head':[0,-neckY*.82],
  '1/knees/0':[2*lift,-3*lift],'1/knees/1':[lift,-2*lift],
  '0/hip':[-3*lag,-8*lag+load],'0/knees/0':[0,-4*lag],'0/knees/1':[-lag,-3*lag],
  '0/hands/0':[4*lag,3*lag],'0/elbows/0':[2*lag,2*lag]},
  {'1/hip':turn*180/Math.PI,'0/hip':-9*lag});
}
function pound(scene,f,beat){
 const j=beat.hand,age=f-beat.frame;
 const chamber=pulse(age,-13,-5,-3,0),snap=pulse(age,-3,0,2,10),recoil=pulse(age,0,2,3,11);
 if(!(chamber||snap||recoil))return scene;
 const s=edit(scene,{'0/hip':[-2*chamber+4*snap,-2*chamber+4*snap],
  '1/head':[2.5*recoil,1.2*recoil],'1/hands/0':[2*recoil,-2*recoil]},
  {'0/hip':-11*chamber+22*snap,'1/head':7*recoil});
 const [a,b]=s.poses,shoulder=a.shoulders[j],face=b.head;
 const raised=[shoulder[0]-a.d*(j?23:14)*a.size.arm,shoulder[1]-(j?10:13)*a.size.arm];
 const wrist=mix(mix(a.hands[j],raised,chamber),[face[0]-5*a.d,face[1]-7],snap);
 const elbow=mix(a.elbows[j],poleElbow(shoulder,wrist,a.d,a.size.arm),Math.max(chamber,snap));
 placeArm(a,j,wrist,elbow);
 if(age>=0&&age<=2)a.impactGlove={hand:j,width:age===0?1.18:1.06,length:1.04};
 s.point=a.fists[j];s.trail=[raised,mix(raised,s.point,.55),s.point];
 if(snap&&j!==(a.frontArm??0))s.layers=[...s.layers,[0,detailParts.farForearmInFront|detailParts.farGlove]];
 if(recoil)b.expression='startle';
 return s;
}
// Each figure gets its own low post before standing. The near foot is planted.
const releaseMarks=[
 [[143,'crest'],[146,'tip'],[149,'tip'],[157,'post'],[160,'post'],[173,'rise'],[182,'guard']],
 [[143,'crest'],[147,'tip'],[150,'tip'],[157,'side'],[161,'side'],[169,'post'],[180,'rise'],[191,'guard']]
];
function releasePose(scene,i,key,mid){
 const d=i?-1:1,x=mid+d*({side:-18,post:-27,rise:-35,guard:-42}[key]),look=scene.looks[i];
 const y={side:133,post:126,rise:112,guard:102}[key],low=key==='side'||key==='post';
 const lowerSteps={side:[-18,-27],post:[-5,6],rise:[27,40],guard:[27,56]};
 const shoes=i?lowerSteps[key].map(mark=>mid+mark):[mid-27,mid-(low?47:56)];
 const feet=shoes.map((fx,j)=>[fx-x,(j?138:137)-y]);
 const knee=feet.map(([ax,ay],j)=>[ax*.48+d*(low?5:j?1:6),ay*.5-(low?(j?5:10):0)]);
 const arms=low?[[d*19,6],[d*9,-14]]:[[d*16,-23],[d*8,-28]];
 const p=seated(look,d,[x,y],key==='side'?-49:key==='post'?24:key==='rise'?17:7,knee,feet,arms);
 p.matContact=low?.78:key==='rise'?.21:0;
 for(const j of [0,1])placeArm(p,j,p.hands[j],poleElbow(p.shoulders[j],p.hands[j],j?-d:d,p.size.arm));
 return p;
}
export function spiralAfter(scene,f,mode,blend){
 if(f<=mount.anchor)return scene;
 const crest=bridge(scene,Math.min(f,143));
 if(f<=143)return {...crest,f};
 if(mode==='escape'){
  const tip=edit(crest,{'0/move':[-5,0],'0/hands/0':[-7,8],'0/knees/0':[-4,0],
   '1/hip':[6,1],'1/hands/0':[4,-2]}, {'0/hip':-21,'1/hip':12});
  const mid=clamp((scene.poses[0].hip[0]+scene.poses[1].hip[0])/2,65,250);
  const poses=releaseMarks.map((marks,i)=>sampleMatTrack(marks,f,key=>key==='crest'?crest.poses[i]:
   key==='tip'?tip.poses[i]:releasePose(scene,i,key,mid),blend));
  // One heel clears the mat while the other finishes its step.
  for(const [j,start,end] of [[0,162,179],[1,171,190]]){
   if(f>start&&f<end){
    const foot=poses[1].feet[j],lift=3*Math.sin(Math.PI*(f-start)/(end-start));
    placeFoot(poses[1],j,[foot[0],foot[1]-lift]);
   }
  }
  return {...scene,f,poses,layers:f<152?scene.layers:[[0,63],[1,63]],point:poses[1].hands[0]};
 }
 const drop=phase(f,143,149),compression=pulse(f,145,149,150,155);
 const landed={...scene,poses:crest.poses.map((p,i)=>blend(p,scene.poses[i],drop))};
 const s=edit(landed,{'0/hip':[compression,2.2*compression],'1/head':[compression,0]},{'0/hip':5*compression});
 const beat=mount.punches.find(b=>f>=b.start&&f<b.end);
 const out=beat?pound(s,f,beat):s;
 return {...out,f,beat:beat??scene.beat,landingMarks:[{f:149,x:s.poses[0].hip[0],landing:true}]};
}
