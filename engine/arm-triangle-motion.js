import {clamp,dist,local,mix,proportions} from './build.js?v=20261219_224021_gemini';
import {applyPoseFrame,publishedCel} from './pose-editor/runtime.js?v=20261219_224021_gemini';
import {phase,placeArm,poleElbow,sampleMatTrack} from './mat-posing.js?v=20261219_224021_gemini';
import {arcKnee,exposure,matBody,matFigure,plus,putArm,stanceKnee,tuckMatHead} from './mat-contact-motion.js?v=20261219_224021_gemini';
import {footExposure,contactLayers} from './mat-contact-exposures.js?v=20261219_224021_gemini';
export {matFigure};
import {fighterParts as P,detailParts as D} from './fighter-pixels.js?v=20261219_224021_gemini';

const apart=[[1,63],[0,63]];
const turning=[[0,63^(P.head|P.nearArm)],[1,63],[0,P.head|P.nearArm]];
const caught=[[0,63^P.nearArm],[1,63^P.nearArm],[0,P.nearArm],[1,P.nearArm]];
const side=[[0,P.farLeg],[1,P.farLeg|P.nearLeg|D.farUpperArm|P.body],[0,P.nearLeg|P.body|D.farUpperArm],
 [0,D.farForearm|D.farGlove],[1,D.farForearm|D.farGlove|D.nearUpperArm],[0,P.head],[1,P.head],[1,D.nearForearm|D.nearGlove],
 [0,D.nearUpperArm|D.nearForearm|D.nearGlove]];
const add=(p,x,y)=>[p[0]+x,p[1]+y];
const pulse=(f,a,b,c,d)=>phase(f,a,b)*(1-phase(f,c,d));

function wrist(p,j,point,bend,elbow){
 const s=p.shoulders[j],w=mix(s,point,Math.min(1,33*p.size.arm/Math.max(.01,dist(s,point))));
 placeArm(p,j,w,elbow??poleElbow(s,w,bend,p.size.arm));
}
// Stations are pelvis X/Y, projected torso tilt and face tilt. The two actors
// have independent exposures, including the drawing before each reaction.
const armLead=[
 [0,146,122,35,9],[5,146,122,35,9],[12,143,124,30,8],[16,144,124,32,10],
 [19,150,121,41,13],[20,152,121,43,13],[23,152,121,43,13],[29,159,121,34,11],
 [34,175,123,13,7],[38,185,122,-12,-4],[42,196,124,-37,-10],[48,208,124,-54,-15],
 [52,212,123,-57,-14],[58,212,122,-57,-13],[63,211,120,-53,-12]
];
const armBlue=[
 [0,-62,-30],[11,-62,-30],[19,-62,-31],[21,-61,-26],[26,-62,-31],
 [38,-64,-33],[42,-64,-33],[45,-62,-29],[52,-63,-32],[66,-63,-32]
];
// Rebuild the drawing space that was on screen when the artist posed F57.
// Derive landmarks from the same proportions so either corner can wear it.
function referencePair(looks){
 const size=proportions(looks[0]),other=proportions(looks[1]),hip=[201,131],leg=other.leg;
 const b=matFigure(looks[1],1,hip,-82,-50,[add(hip,17*leg,-13),add(hip,22*leg,-2)],
  [[201+29*leg,138],[201+43*leg,135]],[[10,-16],[15,-6]],.94);
 const center=add(b.head,21,-18),offset=local([0,0],-1,64)(1.5,-34*size.torso);
 const baseX=199+local([0,0],1,-82)(1.5,-34*other.torso)[0]+43*size.torso;
 const a=matFigure(looks[0],-1,add(center,-offset[0],-offset[1]),64,13,
  [[baseX-12*size.leg,134],[baseX+8*size.leg,128]],[[baseX+7*size.leg,138],[baseX+25*size.leg,135]],
  [[-18,-10],[-16,-17]],.82);
 wrist(a,0,mix(add(a.shoulders[0],-17,8),add(b.head,-10,13),.81),-1,add(b.head,16,13));
 wrist(a,1,mix(add(a.shoulders[1],-19,2),add(b.head,-8,-9),.81),1,add(b.head,2,-11));
 b.shoulders[0]=add(b.shoulders[0],-5,-4);
 placeArm(b,0,add(b.head,-22,-33),add(b.head,9,-19));
 wrist(b,1,add(hip,15,3),-1,add(hip,-4,7));
 a.grip=.52+.36*.81;b.grip=.5;
 for(const p of [a,b]){p.frontArm=0;p.frontLeg=0;}
 return [a,b];
}
// Values are animated offsets from the approved cel. Keep both support
// polygons and the long glove silhouette while the torso settles.
function compressPose(poses,force,reply){
 if(!force&&!reply)return poses;
 return applyPoseFrame({poses},{joints:{
  '0/hip':[-1.1*force,2.6*force],'0/head':[-.8*force,.6*force],
  '0/elbows/0':[2.2*force,-1.1*force],'0/hands/0':[1.6*force,-1.4*force],
  '1/head':[1.5*reply,1.8*reply],'1/elbows/1':[-1.8*reply,-1.4*reply],
  '1/hands/1':[-3.6*reply,-2.7*reply]},angles:{'0/hip':-2.4*force,'1/head':3.6*reply}}).poses;
}
export function armTriangleHold(anchor,age){
 const f=((age%24)+24)%24;
 const [force,reply]=exposure([[0,0,0],[3,0,0],[8,-.66,-.43],[14,-1.10,-.92],
  [19,-1.14,-1.08],[21,.13,-.63],[22,.13,.10],[23,0,0]],f);
 return {...anchor,poses:compressPose(anchor.poses,force,reply)};
}
export function armTrianglePair(looks,skill,f,blend){
 if(f>=57){
  const [force,reply]=exposure([[57,0,0],[61,-.40,0],[64,-.47,-.10],[66,1,.14],[67,1,1],
   [70,1,1],[76,.18,.29],[83,.38,.25],[95,.36,.28],[109,-.14,.04],[122,0,0]],f);
  return compressPose(referencePair(looks),force,reply);
 }
 const [x,y,tilt,face]=exposure(armLead,f),[blueLean,blueFace]=exposure(armBlue,f);
 // The camera catches the red back in profile. Each body rolls on its own
 // exposure while the knee and toe retain their stage marks.
 const low=phase(f,32,59),land=phase(f,38,54);
 const leg=proportions(looks[1]).leg,blueHip=[197,132];
 const b=matBody(looks[1],1,blueHip,blueLean,blueFace-3*land,
  [[197+9*leg,116-8*land],[197+31*leg,128-17*land]],[[197+23*leg,139,0,0],[197+54*leg,138,0,1]],.96);
 const d=f<36?1:-1,step=phase(f,23,34),swing=phase(f,33,49);
 const [yawA,pitchA]=footExposure('arm-triangle','RA',f),[yawB,pitchB]=footExposure('arm-triangle','RB',f);
 const size=proportions(looks[0]).leg,px=v=>175+(v-175)*size;
 const across=phase(f,28,52),hipX=px(x+15*across-6*low+4*Math.sin(Math.PI*across));
 const hipY=y-6*across-8*low+Math.max(0,1-size)*24*across,nearKnee=px(153+53*step);
 const farTip=px(137+100*swing),farHeel=farTip-9*Math.cos(Math.PI*swing);
 const rearKnee=(hipX+farHeel)*.5-2+6*swing;
 const nearFootTurn=180*phase(f,24,39),farFootTurn=180*swing;
 const a=matBody(looks[0],d,[hipX,hipY],tilt*d+44*low,face*d+39*low,
  [[nearKnee,135-8*Math.sin(Math.PI*step)],[rearKnee,127-8*Math.sin(Math.PI*swing)]],
  [[px(172+40*step),138-6*Math.sin(Math.PI*step),Math.max(nearFootTurn,yawA),pitchA],
   [farTip,138-11*Math.sin(Math.PI*swing),Math.max(farFootTurn,yawB),pitchB]],.85);
 tuckMatHead(a,.64*low);
 const yaw=phase(f,24,49);a.chestYaw=Math.PI*Math.min(yaw,1-yaw);a.chestYaw+=.48*low;a.turnAngle=a.chestYaw+.37*low;
 const shift=phase(f,14,48);
 // Bring the blue cuff around the underside of the face. Both joints stay
 // on the clear side of its outline, even with the old published wrist offset.
 const front=phase(f,10,27),reach=phase(f,27,46);
 b.shoulders[0]=plus(b.shoulders[0],-1,3);
 const elbow=plus(b.head,3-7*front,20+2*front-b.size.head);
 const wrist=plus(b.head,-7-15*front-5*reach,18+3*front-8*reach);
 putArm(b,0,wrist,elbow);
 // Keep the second cuff in the negative space of the approach. It can
 // then unfold into the same blue sleeve at F57 without crossing the trunk.
 const carry=1-phase(f,22,49);
 const sleeve=plus(b.head,-11-4*front,-5-3*front);
 putArm(b,1,mix(plus(b.hip,11,1),sleeve,carry),
  mix(plus(b.hip,-4,5),plus(b.shoulders[1],-8,9),carry));
 const near=plus(b.head,8+6*shift-18*low,12),far=plus(b.head,-7+4*shift,8-3*low);
 putArm(a,0,near,plus(a.shoulders[0],1+5*shift,16+2*low));
 putArm(a,1,far,plus(a.shoulders[1],4-4*shift,12));
 a.grip=.60+.24*phase(f,14,20);b.grip=.50;
 if(f<=23)return [a,b];
 const goal=referencePair(looks);
 const poses=[a,b].map((p,i)=>{
  const t=phase(f,i?38:34,i?56:55),q=blend(p,goal[i],t);
  if(!i&&t<1){q.turnAngle=(a.turnAngle??0)*(1-t);q.chestYaw=(a.chestYaw??0)*(1-t);}
  return q;
 });
 // Land on the marks of the approved drawing. The edit offsets will be
 // applied after posing, so account for their remaining travel here.
 const key=publishedCel('arm-triangle',57),edit=publishedCel('arm-triangle',f);
 const offset=(cel,n)=>add(cel.joints['0/move']??[0,0],...(cel.joints['0/'+n]??[0,0]));
 const red=poses[0],end=goal[0];
 function anchor(n,j){
  const a=offset(key,n+'/'+j),b=offset(edit,n+'/'+j);
  return add(end[n][j],a[0]-b[0],a[1]-b[1]);
 }
 red.knees[0]=mix(red.knees[0],anchor('knees',0),phase(f,23,34));
 for(const j of [0,1]){
  const t=phase(f,j?35:25,49),mark=anchor('feet',j),old=red.soles[j],sole=end.soles[j];
  const dx=mark[0]-end.feet[j][0],dy=mark[1]-end.feet[j][1];
  red.soles[j]=(x,y)=>mix(old(x,y),add(sole(x,y),dx,dy),t);
  red.feet[j]=mix(red.feet[j],mark,t);red.ankles[j]=red.soles[j](-1.45,-4.9);
 }
 return poses;
}

export function armTriangleTap(start,f,age){
 const t=clamp(age,0,24);
 // A is the free blue hand in F57. B stays visible above the heads.
 const [lift,contact]=exposure([[0,0,0],[4,1,0],[6,0,1],[8,0,1],
  [13,1.15,0],[15,0,1],[17,0,1],[23,0,0]],t);
 const ease=phase(t,17,24);
 const s=applyPoseFrame(start,{joints:{'1/hands/0':[3.5*lift,-10*lift+1.5*contact],
  '1/elbows/0':[1.8*lift,-3.2*lift],'0/head':[1.2*ease,-1.2*ease],
  '0/hands/0':[1.8*ease,-ease]},angles:{'1/hands/0':-19*lift+8*contact}});
 return {...s,f,landingMarks:[]};
}

export function armTriangleBreak(start,age,blocked){
 const d=start.poses[0].d;
 const beat=blocked?[[0,0,0],[2,-.14,.16],[4,.18,1],[7,1,1],[12,1,1]]:
  [[0,0,0],[3,0,-.22],[5,.12,-.22],[7,.28,1],[9,1,1],[12,1,1]];
 if(age<=0)return start;
 const [red,blue]=exposure(beat,Math.min(age,12));
 const pose=applyPoseFrame(start,{joints:{
  '0/hip':[-8*d*red,-4*red],'0/head':[-3*d*red,-3*red],
  '0/hands/0':[-7*d*red,-4*red],'0/elbows/0':[-4*d*red,-2*red],
  '1/hip':[9*d*blue,-4*blue],'1/head':[4*d*blue,-2*blue],
  '1/hands/0':[-2*d*blue,-2*blue]},angles:{'0/hip':-8*d*red,'1/hip':7*d*blue}});
 const [a,b]=pose.poses,j=1,src=start.poses[1],toward=-d;
 // Bring the raised glove round the silhouette, set it on the red vest,
 // then leave a bent arm in guard as the bodies separate.
 const mark=add(mix(a.shoulders[0],a.hip,.23),-toward*5,-1);
 const guard=add(b.shoulders[j],toward*11,-7*b.size.arm);
 const crown=blocked?add(src.shoulders[j],toward*10,-11):
  add(src.head,-toward*5,-21*b.size.head);
 const pick=(f,p)=>[f,...p];
 const contact=blocked?4:6,push=blocked?6:8;
 const wristPath=[pick(0,src.hands[j]),pick(blocked?2:3,crown),
  pick(contact,mark),pick(push,mark),pick(push+1,mark),pick(13,guard)];
 const pt=exposure(wristPath,Math.min(age,13));
 const elbow=mix(src.elbows[j],add(b.shoulders[j],-toward*3,9*b.size.arm),phase(age,0,contact));
 putArm(b,j,pt,elbow);
 if(blocked){
  const t=phase(age,2,10),root=b.shoulders[0];
  putArm(b,0,mix(b.hands[0],add(root,toward*9,-5),t),mix(b.elbows[0],add(root,-toward*2,10),t));
 }
 if(age>=contact-1&&age<=push+2){
  pose.layers=[[1,P.farLeg|P.nearLeg|P.body|P.head|P.nearArm|D.farUpperArm],
   [0,63],[1,D.farForearm|D.farGlove]];
 }
 return pose;
}

// Stance midway through the rise, with both shoes on the mat and knees
// fitted to those shoes. The top and bottom fighters rise on separate beats.
function armTrianglePost(look,i,mid){
 const d=i?-1:1,leg=proportions(look).leg,x=mid+(i?30:-30);
 const hip=[x,138-(i?23:26)*leg];
 const soles=[[x+d*21*leg,139,i?180:0,0],[x-d*12*leg,138,i?180:0,3]];
 const p=matBody(look,d,hip,i?18:11,i?9:4,[hip,hip],soles,.12);
 p.knees=p.ankles.map((a,j)=>stanceKnee(p.roots[j],a,d,leg*(j?.79:1)));
 for(const j of [0,1]){
  const sh=p.shoulders[j];
  putArm(p,j,add(sh,d*(j?9:14),j?-6:0),add(sh,-d*2,12*p.size.arm));
 }
 return p;
}

function sampleRise(marks,f,draw,blend){
 let ends;
 const p=sampleMatTrack(marks,f,draw,(a,b,t)=>{
  ends={a,b,t};
  return blend(a,b,t);
 });
 if(ends){
  const {a,b,t}=ends;
  // Turn the foot across the mat instead of rotating a planted toe through it.
  p.footDepth=[];
  p.soles=a.soles.map((sole,j)=>{
   const other=b.soles[j],here=sole(9,1),there=other(9,1);
   const lift=Math.min(3,dist(here,there)*.15)*Math.sin(Math.PI*t);
   const turns=(here[0]-sole(-4,1)[0])*(there[0]-other(-4,1)[0])<0;
   p.footDepth[j]=(a.footDepth?.[j]??0)*(1-t)+(b.footDepth?.[j]??0)*t+(turns?Math.sin(Math.PI*t):0);
   return (x,y)=>plus(mix(sole(x,y),other(x,y),t),0,-lift);
  });
  p.feet=p.soles.map(fn=>fn(0,0));
  p.ankles=p.soles.map(fn=>fn(-1.45,-4.9));
  p.knees=p.ankles.map((foot,j)=>arcKnee(foot,a.knees[j],a.ankles[j],b.knees[j],b.ankles[j],t));
 }
 return p;
}
// Bring the feet back under the seated figure before its weight lifts.
function gatherFeet(start){
 const basePose=start.poses[1],settle=Math.max(0,132-basePose.hip[1]);
 const p=applyPoseFrame(start,{joints:{'1/hip':[2,settle],'1/head':[1,-1]},
  angles:{'1/hip':-.36*basePose.lean*basePose.d}}).poses[1];
 const leg=p.size.leg,x=p.hip[0];
 const shoes=[[x-17*leg,139,180,0],[x+16*leg,138,180,0]];
 const base=matBody(start.looks[1],-1,p.hip,0,0,[p.hip,p.hip],shoes,.65);
 p.soles=base.soles;p.feet=base.feet;p.ankles=base.ankles;
 p.knees=p.ankles.map((a,j)=>plus(a,(j?2:-4)*leg,-(j?11:15)*leg));
 return p;
}
export const armTriangleRise={post:armTrianglePost,gather:gatherFeet,sample:sampleRise};

export function armTriangleLayers(f){
 return contactLayers('arm-triangle',f);
}

// X coordinates relative to the center of the exchange. The first figure
// commits early. The second keeps its stance through the first contact.
const drawings={
 ready:[1,-43,103,7,4,[-28,119,-53,123],[-28,138,-56,136],[18,-22,9,-28],0],
 dip:[1,-38,109,18,8,[-25,122,-49,124],[-28,138,-56,136],[13,-21,8,-22],0],
 spring:[1,-31,108,24,12,[-18,121,-43,124],[-24,136,-55,136],[16,-22,10,-20],0],
 cross:[1,-21,107,27,12,[-5,123,-33,125],[-9,138,-46,133],[22,-16,17,-20],0],
 check:[1,-17,109,24,15,[-4,124,-29,127],[-9,138,-43,137],[22,-12,15,-19],.04],
 drop:[1,-18,118,40,20,[-6,133,-27,130],[-16,138,-45,136],[24,-11,20,-15],.39],
 post:[1,-25,122,40,18,[-11,135,-32,130],[-32,138,-49,136],[20,-6,16,-14],.76],
 guard:[-1,39,104,6,2,[25,120,51,123],[24,138,54,136],[-17,-22,-8,-28],0],
 feint:[-1,26,104,14,2,[11,121,42,121],[11,138,46,136],[-26,-22,-10,-25],0],
 checked:[-1,22,105,8,-3,[10,121,40,122],[11,138,46,136],[-20,-20,-10,-25],0],
 brace:[-1,19,113,-7,-6,[4,126,37,123],[7,138,46,136],[-16,-20,-9,-22],.04],
 turn:[1,21,119,-28,-18,[17,122,37,126],[14,137,48,135],[-12,-21,0,-20],.35],
 seat:[1,30,130,-51,-30,[34,116,48,124],[46,138,58,135],[-16,-20,4,-13],.72]
};
const red=[[0,'ready'],[6,'dip'],[11,'dip'],[15,'spring'],[17,'cross'],[20,'check'],[25,'check'],[30,'drop'],[34,'drop'],[43,'post'],[47,'post'],[59,'goal']];
const blue=[[0,'guard'],[5,'guard'],[13,'feint'],[18,'feint'],[22,'checked'],[25,'checked'],[32,'brace'],[34,'brace'],[42,'turn'],[49,'seat'],[51,'seat'],[59,'goal']];
function drawing(look,key,mid){
 const [d,x,y,lean,face,k,feet,h,contact]=drawings[key];
 const points=a=>[[mid+a[0],a[1]],[mid+a[2],a[3]]];
 return matFigure(look,d,[mid+x,y],lean,face,points(k),points(feet),[[h[0],h[1]],[h[2],h[3]]],contact);
}
export function armTriangleEntry(looks,f,target,blend){
 if(f>=59)return target;
 const mid=(target.poses[0].hip[0]+target.poses[1].hip[0])/2;
 const poses=[red,blue].map((track,i)=>sampleMatTrack(track,f,key=>key==='goal'?target.poses[i]:drawing(looks[i],key,mid),blend));
 // During the half turn, pivot the soles in the plane of the mat. In a side
 // projection the toes pass behind the heels, never underneath the floor.
 if(f>34&&f<42){
  const p=poses[1],a=drawing(looks[1],'brace',mid),b=drawing(looks[1],'turn',mid);
  const t=phase(f,34,42),depth=Math.sin(t*Math.PI);
  p.soles=a.soles.map((sole,j)=>(x,y)=>{
   const q=mix(sole(x,y),b.soles[j](x,y),t);
   return [q[0]-.45*y*depth,q[1]-.22*(x+3)*depth];
  });
  p.feet=p.soles.map(fn=>fn(0,0));p.ankles=p.soles.map(fn=>fn(-1.45,-4.9));
  p.supportYaw=t*Math.PI;
 }
 const [a,b]=poses,reach=phase(f,9,18)*(1-phase(f,42,58));
 if(reach){
  const q=add(b.shoulders[0],-1,1);
  wrist(a,0,mix(a.hands[0],q,reach),1,mix(a.elbows[0],add(a.shoulders[0],10,10),reach));
 }
 // The reaching glove carries on for two drawings after red changes height.
 const probe=pulse(f,5,12,15,23);
 if(probe)wrist(b,0,add(b.hands[0],-5*probe,-2*probe),-1,b.elbows[0]);
 const point=a.hands[0],layers=f<16?apart:f<33?caught:f<42?turning:f<53?side:target.layers;
 return {...target,poses,point,trail:[point,point,point],layers,
  landingMarks:[{f:-18,x:a.knees[0][0],landing:true},{f:-11,x:b.hip[0],landing:true}]};
}

