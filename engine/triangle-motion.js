import {phase,placeArm,poleElbow,sampleMatTrack,seated} from './mat-posing.js?v=20261219_224021_gemini';
import {fighterParts,detailParts as D} from './fighter-pixels.js?v=20261219_224021_gemini';
import {chokeCheckFrames} from './skill-library.js?v=20261219_224021_gemini';
import {MAT_Y} from './build.js?v=20261219_224021_gemini';

const {nearArm,farLeg,farArm,head}=fighterParts;
const separated=[[0,63],[1,63]];
const rushDepth=[[0,63^nearArm],[1,63],[0,nearArm]];
// The near leg crosses the opponent, with its own hem between thigh and shin.
// Keep the opposing face in front and expose the glove separately for the tap.
export const triangleCrossing=[[0,farLeg|farArm|D.trunk|head],[1,63^head],
 [0,D.nearThigh],[0,D.shorts],[0,D.nearShin],[1,head],[0,nearArm]];
const freeHand=triangleCrossing.map(([who,mask])=>[who,who===1?mask&~nearArm:mask]).concat([[1,nearArm]]);

// Positions are drawn around the original opening pair's midpoint. Shoes
// and knees have their own stage tracks so the hips can move over a plant.
const poses={
 redReady:[-43,103,5, -28,122,-30,138, -49,124,-57,138, 15,-22,10,-28],
 redRead:[-43,105,1, -28,123,-30,138, -50,125,-57,138, 15,-22,10,-28],
 redLoad:[-41,110,-10, -26,125,-30,138, -52,125,-57,138, 17,-19,4,-23],
 redLift:[-31,96,-27, -11,92,-1,107, -34,113,-29,119, 19,-17,13,-25],
 redFold:[-23,105,-46, -6,100,7,111, -7,91,9,97, 18,-17,11,-23],
 redLand:[-20,133,-53, -3,113,9,121, -7,107,11,111, -8,0,9,-22],
 redSeat:[-25,133,-33, -8,117,7,136, -26,116,-10,136, 13,-19,8,-23],
 redPost:[-33,130,-26, -15,114,-7,136, -33,119,-47,137, -15,5,13,-21],
 redPlant:[-39,119,13, -22,125,-27,138, -48,132,-57,138, 11,11,11,-22],
 redStand:[-41,103,7, -26,122,-27,138, -47,124,-57,138, 15,-23,10,-28],
 blueReady:[40,103,7, 25,122,24,138, 47,124,55,138, -16,-22,-10,-28],
 blueLoad:[38,108,15, 22,125,24,138, 47,125,55,138, -11,-18,-11,-24],
 blueBurst:[14,110,37, -2,127,-5,137, 30,124,52,135, -32,-14,-16,-22],
 blueBrake:[12,109,16, -2,126,-5,137, 30,125,48,137, -19,-10,-11,-24],
 blueDrop:[17,121,34, 1,136,13,138, 30,132,48,137, -19,8,-17,-21],
 blueMat:[25,119,7, 10,136,24,138, 34,132,48,138, -15,-11,-11,-23],
 bluePost:[28,117,31, 10,136,22,138, 42,126,55,137, -22,15,-15,-20],
 blueBack:[35,113,-8, 19,127,18,137, 46,127,55,137, -10,-12,-11,-25],
 blueStand:[42,104,3, 27,122,23,138, 49,124,57,138, -15,-23,-11,-27]
};
function figure(look,who,mid,name){
 const [x,y,tilt,kx,ky,fx,fy,bx,by,rx,ry,hx,hy,gx,gy]=poses[name],d=who?-1:1;
 const p=seated(look,d,[mid+x,y],tilt,[[kx-x,ky-y],[bx-x,by-y]],[[fx-x,fy-y],[rx-x,ry-y]],[[hx,hy],[gx,gy]]);
 p.matContact=Math.max(0,Math.min(.86,(y-112)/21));
 for(let j=0;j<2;j++)placeArm(p,j,p.hands[j],poleElbow(p.shoulders[j],p.hands[j],j?-d:d,p.size.arm));
 return p;
}
const redEntry=[[0,'redReady'],[13,'redReady'],[17,'redRead'],[20,'redLoad'],[26,'redLift'],[32,'redFold'],[40,'redLand'],[43,'redLand'],[59,'goal']];
const blueEntry=[[0,'blueReady'],[5,'blueLoad'],[7,'blueLoad'],[16,'blueBurst'],[21,'blueBurst'],[28,'blueBrake'],[30,'blueBrake'],[36,'blueDrop'],[38,'blueDrop'],[59,'goal']];
const redMat=[[22,'redSeat'],[28,'redSeat'],[32,'redLoadMat'],[37,'redFoldMat'],[43,'redLand'],[45,'redLand'],[59,'goal']];
const blueMat=[[22,'blueMat'],[27,'blueMat'],[32,'bluePost'],[37,'bluePost'],[40,'blueDrop'],[43,'blueDrop'],[59,'goal']];
poses.redLoadMat=[-27,132,-57,-10,115,6,135,-24,113,-11,133,13,-15,5,-22];
poses.redFoldMat=[-22,125,-62,-4,106,10,111,-9,101,7,102,15,-17,9,-23];

function sceneWith(base,pair,layers){
 const point=pair[1].shoulders[0];
 return {...base,poses:pair,layers,point,trail:[point,point,point]};
}
const center=scene=>(scene.poses[0].hip[0]+scene.poses[1].hip[0])/2;
export function triangleEntry(target,f,ground,blocked,blend){
 const mid=center(target),start=ground?22:0;
 f=Math.max(start,f);
 const pair=[ground?redMat:redEntry,ground?blueMat:blueEntry].map((marks,i)=>{
  if(blocked){
   const cut=ground?32:22;
   marks=[...marks.filter(([at])=>at<=cut),[cut+5,i?'blueBrake':ground?'redSeat':'redRead'],
    [cut+14,i?(ground?'blueMat':'blueStand'):(ground?'redSeat':'redStand')]];
   if(ground&&i)marks[marks.length-2][1]='bluePost';
  }
  return sampleMatTrack(marks,f,key=>key==='goal'?target.poses[i]:figure(target.looks[i],i,mid,key),blend);
 });
 const meet=ground?32:16,over=ground?37:28;
 const layers=f<meet?separated:f<over?rushDepth:blocked?separated:f<46?triangleCrossing:target.layers;
 if(!blocked&&f>=over&&f<=over+3)pair[1].expression='startle';
 return sceneWith(target,pair,layers);
}
// Offsets from the artist's sampled cel. The two knees converge along their
// drawn axis, so a changed pose still retains its silhouette and depth.
export function triangleHold(scene,age,edit){
 const f=Math.floor(age)%chokeCheckFrames;
 const beat=(start,peak,leave,end)=>phase(f,start,peak)*(1-phase(f,leave,end));
 const load=beat(0,3,4,6),pull=beat(4,6,9,22),answer=beat(6,9,11,23);
 if(!load&&!pull&&!answer)return scene;
 const [red,blue]=scene.poses,side=Math.sign(blue.hip[0]-red.hip[0])||red.d;
 const [near,far]=red.knees,dx=far[0]-near[0],dy=far[1]-near[1];
 const length=Math.hypot(dx,dy),close=(2.7*pull-.55*load)/Math.max(12,length);
 const x=dx*close,y=dy*close,shift=-2.6*side*answer;
 const joints={
  '0/hip':[side*(2.5*pull-.6*load),.6*load-3.3*pull],
  '0/knees/0':[shift+x,y+answer],'0/knees/1':[shift-x,-y+answer],
  '0/feet/0':[shift+.6*x,answer+.55*y],'0/feet/1':[shift-.6*x,answer-.55*y],
  '1/hip':[shift,1.3*answer],'1/head':[-side*answer,1.2*answer]
 };
 const out=edit(scene,{joints,angles:{'0/hip':side*(9*pull-2*load),'1/hip':-side*8*answer}});
 // A resting forearm rolls over its elbow. Keep that support instead of
 // lifting both gloves with the red torso; airborne custom poses stay free.
 const moving=out.poses[0],support=phase(red.elbows[0][1],MAT_Y-11,MAT_Y-4);
 const ox=(red.elbows[0][0]-moving.elbows[0][0])*support,oy=(red.elbows[0][1]-moving.elbows[0][1])*support;
 for(const limb of ['elbows','hands','fists']){
  const pt=moving[limb][0];
  moving[limb][0]=[pt[0]+ox,pt[1]+oy];
 }
 return out;
}
const redOut=[[0,'goal'],[4,'pre'],[7,'open'],[10,'open'],[18,'redSeat'],[26,'redPost'],[31,'redPost'],[38,'redPlant'],[40,'redPlant'],[49,'redStand']];
const blueOut=[[0,'goal'],[4,'pre'],[7,'clear'],[9,'clear'],[16,'bluePost'],[20,'bluePost'],[26,'blueBack'],[31,'blueBack'],[39,'blueStand']];
export function triangleExit(anchor,age,mode,goal,blend,edit){
 if(age<=0)return anchor;
 const mid=center(anchor);
 const offset=(joints,angles)=>edit(anchor,{joints,angles});
 if(mode==='escape'){
  const pre=offset({'1/head':[-1,2],'1/shoulders/0':[-1,2],'0/knees/0':[-1,1]});
  const clear=offset({'1/hip':[8,-7],'1/head':[4,-3],'1/hands/0':[2,5],
    '0/knees/0':[1,-9],'0/feet/0':[-9,-8],'0/knees/1':[-3,5],'0/feet/1':[4,6]}, {'1/head':-8,'0/feet/0':14});
  const pair=[redOut,blueOut].map((marks,i)=>sampleMatTrack(marks,age,key=>{
   if(key==='goal')return anchor.poses[i];
   if(key==='pre')return pre.poses[i];
   if(key==='open'||key==='clear')return clear.poses[i];
   return figure(anchor.looks[i],i,mid,key);
  },blend));
  return sceneWith(anchor,pair,age<=4?anchor.layers:age<=8?triangleCrossing:age<16?rushDepth:separated);
 }
 if(mode==='followup'&&goal){
  const opening=phase(age,1,6);
  const start=offset({'0/knees/0':[-4*opening,4*opening],'0/feet/0':[-7*opening,3*opening],
   '1/hands/0':[4*opening,3*opening],'1/head':[2*opening,-2*opening]});
  const pair=start.poses.map((p,i)=>sampleMatTrack([[6,'open'],[i?25:23,'goal']],age,k=>k==='goal'?goal.poses[i]:p,blend));
  return sceneWith(anchor,pair,age<6?anchor.layers:age<12?triangleCrossing:age<18?rushDepth:goal.layers);
 }
 const blue=anchor.poses[1];
 // The visible glove has two distinct contacts; the other ending drops
 // only once and comes to rest while the camera stays on the held drawing.
 const tap=mode==='tap';
 const hit=phase(age,3,6)*(1-phase(age,8,12))+phase(age,14,17)*(1-phase(age,19,25));
 const lift=phase(age,0,3)*(1-phase(age,20,27)),slump=phase(age,5,15);
 const wrist=tap?[blue.hands[0][0]+4*lift,blue.hands[0][1]-12*lift+17*hit]:
  [blue.hands[0][0]+14*slump,blue.hands[0][1]+(137-blue.hands[0][1])*slump];
 const dx=wrist[0]-blue.hands[0][0],dy=wrist[1]-blue.hands[0][1];
 const body=tap?{'1/head':[0,.8*hit]}:{'1/head':[-4*slump,9*slump],
  '1/shoulders/0':[-slump,4*slump],'1/shoulders/1':[-2*slump,4*slump],
  '1/elbows/1':[4*slump,7*slump],'1/hands/1':[8*slump,8*slump]};
 const out=offset({...body,'1/hands/0':[dx,dy],'1/elbows/0':[dx*.46,dy*.38]}, {'1/head':tap?0:17*slump});
 if(!tap&&age>=10)out.poses[1].expression=1;
 return sceneWith(anchor,out.poses,age<3?anchor.layers:freeHand);
}

