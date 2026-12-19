import {drawnMuscle} from './muscle-scale.js?v=20261219_224021_gemini';
import {rigFor} from './body-rig.js?v=20261219_224021_gemini';
import {measurementsFor,signatureId,signatureBuild,signatureRestRow,OHTANI,SILVERBACK} from './signature-looks.js?v=20261219_224021_gemini';

export const RANGES={height:[155,225],weight:[50,180]};
export const STANDARD={height:178,weight:76,muscle:33};
export function bounds(key,weight){
 return key==='muscle'?[Math.round(weight*.26),Math.round(weight*.56)]:RANGES[key];
}
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function physique(saved={},defaults=STANDARD){
 const values={};
 for(const key of ['height','weight','muscle']){
  const [low,high]=bounds(key,values.weight);
  // weight and muscle keep a tenth of a kilogram, so a body grows a little every week instead of in whole-kilo steps
  const units=key==='height'?1:10;
  values[key]=clamp(Number.isFinite(saved[key])?Math.round(saved[key]*units)/units:defaults[key],low,high);
 }
 return values;
}

export const DRAMA=2.2;
// How trained a body looks, one number for every view (fight rig, portraits, weigh-in, tale of the tape) so the same
// body reads as equally built in the cage and on the scale (2026-11-28): a straight line from a fit recruit's drawn
// share (.365, real 45 %) to a freak's (.56, real 60 %), damped by belly fat. No threshold, so every couple of hundred
// grams of muscle shows a little.
export function trainedShare(muscle,weight,height=STANDARD.height){
 const h=height/STANDARD.height,soft=(weight-muscle)/(h*h*43),fat=clamp((soft-1.02)/.75,0,1);
 return clamp((muscle/weight-.365)/(.56-.365),0,1)*(1-.45*fat);
}
// How much a fully trained body fills each limb past the plain proportions (signature bodies keep their own builds).
export const TRAINED_FILL={upperarm:.12,forearm:.06,thigh:.05,calf:.04};
export function proportions(look){
 // Body changes read on screen: deviations from the standard build are drawn
 // about twice as strong as the raw numbers, so a 6 kg cut or a year of
 // muscle shows in the silhouette. The bounds below keep extremes drawable.
 const id=signatureId(look),rig=rigFor(look);
 const body=measurementsFor(id,rig),height=body?.heightCm??look.height,weight=body?.weightKg??look.weight;
 const muscle=(body?drawnMuscle(body.muscleKg,body.muscleFrameKg??weight):look.muscle)*(rig?.muscle??1);
 const h=height/STANDARD.height, mass=(weight/(h*h*STANDARD.weight)-1)*DRAMA;
 const lean=(muscle/(h*h*STANDARD.muscle)-1)*DRAMA;
 const soft=((weight-muscle)/(h*h*(STANDARD.weight-STANDARD.muscle))-1)*DRAMA;
 const bounded=(v,min=.72,max=1.64)=>clamp(v,min,max);
 // Exaggerated broadcast height-drama curve (centered at 190cm) so height gaps read instantly on 2D stage:
 //   178cm Tyson (~83 logical) vs 193cm Pereira/Ngannou (~95 logical, +15%) vs 218cm Choi (~116 logical, +40%!)
 //   while preserving exact 0px parity between same-height fighters (Pereira == Ngannou == Ohtani == Jon Jones).
 const dh=(height-190)/STANDARD.height;
 const heightFrameScale=clamp(1+dh*.55,.88,1.22);
 const size={
  definition:clamp((muscle/weight-.26)/.30,0,1),
  leg:clamp(1+dh*2.15,.72,1.48),
  torso:clamp(1+dh*1.75,.76,1.38),
  arm:clamp(1+dh*1.85,.76,1.42),
  head:clamp(.98+dh*.48,.86,1.12),
  chest:bounded((1+.44*lean+.17*mass)*heightFrameScale),
  waist:bounded((1+.66*soft-.20*lean)*heightFrameScale,.72,1.78),
  hip:bounded((1+.29*soft+.12*mass)*heightFrameScale),
  upperarm:bounded((1+.65*lean+.12*soft)*heightFrameScale),
  forearm:bounded((1+.33*lean+.09*soft)*heightFrameScale),
  thigh:bounded((1+.39*lean+.24*soft)*heightFrameScale),
  calf:bounded((1+.27*lean+.15*soft)*heightFrameScale),
  foot:clamp(1+dh*.65,.85,1.22),
 };
 if(!id){
  // The trained look fills the limbs a little past the plain proportions; the weigh-in adds the same on its front view.
  const pump=trainedShare(muscle,weight,height);
  for(const [key,fill] of Object.entries(TRAINED_FILL))size[key]*=1+fill*pump;
  size.definition=Math.max(size.definition,pump);
 }
 if(id){
  const lengthKeys=new Set(['leg','torso','arm','head','foot']);
  for(const [key,val] of Object.entries(signatureBuild[id]||{})){
   if(lengthKeys.has(key))size[key]=Math.max(.25,size[key]*val);
   else size[key]=Math.max(.25,val+(size[key]-1)*.35);
  }
  if(rig){
   for(const k of Object.keys(size))if(k!=='definition')size[k]*=rig[k]??1;
   for(const k of ['chest','waist','hip'])size[k]*=rig.trunkWidth??1;
  }
 }
 return size;
}
const rad=Math.PI/180;
export const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function local(origin,d,angle){
 const c=Math.cos(angle*rad),s=Math.sin(angle*rad);
 return (x,y)=>[origin[0]+d*(x*c-y*s),origin[1]+x*s+y*c];
}
export function segment(a,b,d,thickness=1){
 const dx=b[0]-a[0],dy=b[1]-a[1],scale=d*thickness/Math.max(.001,Math.hypot(dx,dy));
 return (t,w)=>[a[0]+dx*t-dy*w*scale,a[1]+dy*t+dx*w*scale];
}
export function joint(start,end,originalStart,originalJoint,originalEnd,size){
 const dx=end[0]-start[0],dy=end[1]-start[1],span=Math.max(.001,Math.hypot(dx,dy));
 const a=dist(originalStart,originalJoint)*size,b=dist(originalJoint,originalEnd)*size;
 const reach=clamp(span,Math.abs(a-b)+.001,Math.max(.002,a+b-.001));
 const along=(a*a-b*b+reach*reach)/(2*reach),off=Math.sqrt(Math.max(0,a*a-along*along));
 const side=Math.sign((originalEnd[0]-originalStart[0])*(originalJoint[1]-originalStart[1])-(originalEnd[1]-originalStart[1])*(originalJoint[0]-originalStart[0]))||1;
 return [start[0]+dx*along/reach-side*dy*off/span,start[1]+dy*along/reach+side*dx*off/span];
}
function shift(target,from,to){return [target[0]+to[0]-from[0],target[1]+to[1]-from[1]];}
function roots(at,hipScale=1){return [at(2.8*hipScale,1),at(-3.6*hipScale,1)];}

export const KNUCKLE=8.5;
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};

// A planted heel pivots around the ball, without dragging the contact patch across the mat.
function footFrame(plant,d,pitch,scale,grounded){
 const ball=[plant[0]+d*4*scale,plant[1]+2.3];
 const rotate=local(ball,d,pitch);
 return (x,y)=>{
  const pt=rotate((x-4)*scale,y-2.3);
  if(grounded)pt[1]=Math.min(pt[1],plant[1]+3);
  return pt;
 };
}
// Mat surface in stage coordinates. The torso outline uses these same transformed landmarks.
export const MAT_Y=141;
export function torsoPoint(p,x,y){
 const bend=smooth((-y-3)/14),tilt=p.pelvis+(p.lean-p.pelvis)*bend;
 const width=p.size.waist+(p.size.chest-p.size.waist)*smooth((-y-6)/13);
 return local(p.hip,p.d,tilt)(x*width,y*p.size.torso);
}
const backEdge=[[-9,-22],[-13,-17],[-11,-10],[-9,-3],[-7,3],[2,6]];
export function fit(row,look,who,offset=[0,0]){
 const [oldHip,oldHead,oldShoulders,oldElbows,oldHands,oldKnees,oldFeet,lean,pelvis,angle,squash,glove,grip,drive,hurt,wrap,oldHome,aim,pitches,approach,matContact=0]=row;
 const size=proportions(look),d=who?-1:1;
 const support=Math.max(oldFeet[0][1],oldFeet[1][1]);
 const vertical=Math.abs(Math.cos(pelvis*rad));
 const hip=[oldHip[0]+offset[0],oldHip[1]+(oldHip[1]-support)*(size.leg-1)*vertical+offset[1]];
 let feet=oldFeet;
 if(matContact&&who===1){
  const body={hip,d,pelvis,lean,size};
  const lowest=Math.max(...backEdge.map(([x,y])=>torsoPoint(body,x,y)[1]));
  const settle=(MAT_Y-lowest)*matContact;
  hip[1]+=settle;
  feet=oldFeet.map(([x,y])=>[x,Math.min(MAT_Y-2.3,y+settle)]);
 }
 const belt=local(hip,d,pelvis),oldRoots=roots(local(oldHip,d,pelvis)),thighRoots=roots(belt,size.hip);
 const torso=local(hip,d,lean),c=Math.cos(lean*rad),s=Math.sin(lean*rad);
 function upper(point,width,length){
  const dx=(point[0]-oldHip[0])*d,dy=point[1]-oldHip[1];
  return torso((dx*c+dy*s)*width,(-dx*s+dy*c)*length);
 }
 const head=upper(oldHead,1,size.torso),shoulders=oldShoulders.map(p=>upper(p,size.chest,size.torso));
 if(matContact&&who===1){
  const tilt=angle*rad,radius=size.head*Math.hypot(16*Math.sin(tilt),17*Math.cos(tilt));
  head[1]-=Math.max(0,head[1]+radius-MAT_Y)*matContact;
 }
 const handSpace=(v,j)=>[
  shoulders[j][0]+(v[0]-oldShoulders[j][0])*size.arm,
  shoulders[j][1]+(v[1]-oldShoulders[j][1])*size.arm];
 const hands=oldHands.map(handSpace),home=handSpace(oldHome,0);
 const soles=feet.map((sole,j)=>footFrame(sole,d,pitches[j],size.foot*(j===0?1:.93),sole[1]>=137.8));
 const ankles=soles.map(toe=>toe(-1.45,-4.9));
 const knees=ankles.map((end,j)=>{
  const previous=footFrame(oldFeet[j],d,pitches[j],j===0?1:.93,false)(-1.45,-4.9);
  const knee=joint(thighRoots[j],end,oldRoots[j],oldKnees[j],previous,size.leg);
  // The rear leg recedes in three-quarter view; compress its projected bend when grounded.
  const standing=smooth((end[1]-oldHip[1]-5)/18)*smooth((52-Math.abs(lean))/26);
  return mix(knee,mix(thighRoots[j],end,.5),standing*(j===1?.42:.04));
 });
 if(matContact&&who===0){
  for(let j=0;j<2;j++){
   const kneeFloor=MAT_Y-Math.max(3.1*size.thigh,3.7*size.calf)-(j?1:0);
   knees[j][1]+=(kneeFloor-knees[j][1])*matContact;
  }
 }
 return {d,hip,head,shoulders,hands,knees,feet,soles,ankles,home,aim,approach,roots:thighRoots,size,belt,lean,pelvis,angle,squash,glove,grip,drive,hurt,wrap,matContact,
  chin:local(head,d,angle)(13*size.head,5*size.head),oldChin:local(oldHead,d,angle)(13,5),
  oldHip,oldHands,oldShoulders,
  finish(strikeAxis=null){
   this.elbows=this.hands.map((end,j)=>joint(shoulders[j],end,oldShoulders[j],oldElbows[j],oldHands[j],size.arm));
   if(strikeAxis){
    const a=shoulders[0],b=this.hands[0],mid=mix(a,b,.47),length=Math.max(.01,dist(a,b));
    const flex=.65*size.arm;mid[0]-=d*(b[1]-a[1])/length*flex;mid[1]+=d*(b[0]-a[0])/length*flex;
    this.elbows[0]=mix(this.elbows[0],mid,smooth((drive-.20)/.80));
   }
   this.fistAngles=this.hands.map((h,j)=>{
    const e=this.elbows[j],dx=(h[0]-e[0])*d,dy=h[1]-e[1];
    const relaxed=Math.atan2(dy,Math.max(1.4,dx))/rad*(.75-.25*grip);
    return strikeAxis&&j===0?relaxed+(Math.atan2(strikeAxis[1],d*strikeAxis[0])/rad-relaxed)*smooth(drive):relaxed;
   });
   this.fists=this.hands.map((h,j)=>local(h,d,this.fistAngles[j])(KNUCKLE*(j===0?glove:.90),0));
  }};
}
export function mirrorRole(p,center) {
  const flip=v=>[2*center-v[0],v[1]];
  const result={...p,d:-p.d};
  for(const name of ['hip','head','chin','home']) result[name]=flip(p[name]);
  for(const name of ['shoulders','elbows','hands','fists','roots','knees','ankles','feet']) {
    result[name]=p[name].map(flip);
  }
  result.belt=(x,y)=>flip(p.belt(x,y));
  result.soles=p.soles.map(draw=>(x,y)=>flip(draw(x,y)));
  return result;
}

export function fitRest(row,look,who){
 const id=signatureId(look);
 if(!id)return fit(row,look,who);
 const p=fit(signatureRestRow(row,id,who),look,who);
 if(id===OHTANI){
  p.battingStance=true;
  // Join the second batting glove to the handle after physique has fitted both shoulders.
  p.hands[1]=[p.hands[0][0]+p.d*2,p.hands[0][1]+4.3];
 }
 if(id===SILVERBACK){
  p.hands.forEach((hand,j)=>{hand[1]=Math.max(...p.feet.map(f=>f[1]))-3.2-j;});
 }
 return p;
}

export function pairPoses(rows,looks,move){
 const fitPose=move==='idle'?fitRest:fit;
 const pair=[fitPose(rows[0],looks[0],0),fitPose(rows[1],looks[1],1)];
 const [initialRed,initialBlue]=pair;
 if(move==='tackle')for(let j=0;j<2;j++){
  initialRed.hands[j]=mix(initialRed.hands[j],shift(initialRed.oldHands[j],initialBlue.oldHip,initialBlue.hip),initialBlue.wrap);
  if(initialBlue.matContact){
   const pelvis=initialBlue.belt((j?7:4.5)*initialBlue.size.hip,(j?-3:4)*initialBlue.size.torso);
   initialRed.hands[j]=mix(initialRed.hands[j],pelvis,initialBlue.matContact);
  }
  initialBlue.hands[j]=mix(initialBlue.hands[j],shift(initialBlue.oldHands[j],initialRed.oldShoulders[j],initialRed.shoulders[j]),initialBlue.wrap*.86);
 }
 if(move!=='jab'&&move!=='guard'){pair.forEach(p=>p.finish());return pair;}
 const who=move==='jab'?0:1,receiver=pair[1-who];receiver.finish();
 let p=pair[who];
 if(!p.drive&&!p.approach){p.finish();return pair;}
 const heightOf=l=>measurementsFor(signatureId(l),rigFor(l))?.heightCm??l.height;
 const level=clamp((heightOf(looks[who])-heightOf(looks[1-who]))*.20,-6,10)*p.approach;
 p=fit(rows[who],looks[who],who,[0,level]);
 // Keep the drawn knuckle on the authored contact, including the frozen aim during recoil.
 const goal=who?receiver.fists[0]:shift(p.aim,receiver.oldChin,receiver.chin);
 let shoulder=p.shoulders[0],span=Math.max(.001,dist(shoulder,goal));
 const tip=KNUCKLE*p.glove,reach=31.4*p.size.arm+tip;
 const displacement=clamp(span-reach,-10,14)*smooth(p.drive);
 const dx=(goal[0]-shoulder[0])/span*displacement,dy=clamp((goal[1]-shoulder[1])/span*displacement,-5,7);
 p=fit(rows[who],looks[who],who,[dx,level+dy]);shoulder=p.shoulders[0];span=Math.max(.001,dist(shoulder,goal));
 const axis=[(goal[0]-shoulder[0])/span,(goal[1]-shoulder[1])/span];
 p.hands[0]=mix(p.home,[goal[0]-axis[0]*tip,goal[1]-axis[1]*tip],p.drive);
 const jab=move==='jab';
 const cheek=local(p.head,p.d,p.angle)((jab?14.8:11)*p.size.head,(jab?3.8:8)*p.size.head);
 const cover=smooth(p.approach*.82+p.drive*.35);
 p.hands[1]=mix(p.hands[1],cheek,cover);p.finish(axis);
 if(jab){
  const elbow=p.elbows[1],wrist=p.hands[1];
  const bearing=Math.atan2(wrist[1]-elbow[1],p.d*(wrist[0]-elbow[0]))/rad;
  p.fistAngles[1]+=(clamp(bearing,-100,-72)-p.fistAngles[1])*cover;
  p.fists[1]=local(wrist,p.d,p.fistAngles[1])(KNUCKLE*.90,0);
 }
 pair[who]=p;return pair;
}
