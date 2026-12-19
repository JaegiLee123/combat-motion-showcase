import {clamp,joint,local} from './build.js?v=20261219_224021_gemini';
import {detailParts,fighterParts} from './fighter-pixels.js?v=20261219_224021_gemini';
import {applyPoseFrame} from './pose-editor/runtime.js?v=20261219_224021_gemini';
import {FIRST_SIGNATURE_FACE} from './signature-looks.js?v=20261219_224021_gemini';

export const guardRoll={
 id:'tyson-guard-roll',ko:'댐프시롤 · 가드 위빙',en:'GUARD WEAVE',onlyFace:FIRST_SIGNATURE_FACE,
 count:120,hit:-1,hold:0,solo:true,
 poses:[[0,'기본 가드'],[17,'왼쪽으로 감기'],[28,'가드 아래로'],[39,'오른쪽으로 감기'],[119,'가드 복귀']]
};
function smooth(t){
 t=clamp(t,0,1);
 return t*t*(3-2*t);
}

export function guardRollFrame(ready,frame){
 const last=guardRoll.count-1,f=clamp(Math.floor(frame),0,last);
 const scene={...ready,solo:true,trail:true,f};
 if(f===0||f===last)return scene;
 const rest=ready.poses[0],d=rest.d,size=clamp(rest.size.torso,.8,1.25);
 const guard=smooth(f/10)*smooth((last-f)/13);
 const roll=smooth(f/17)*smooth((last-f)/22);
 const phase=(f-17)*Math.PI/22+.11*smooth((f-40)/17)-.16*smooth((f-80)/14);
 const side=-Math.cos(phase),cross=Math.sin(phase);
 const tilt=24*side*roll;
 // The hips lead the shoulders. Each crossing sinks below both side poses.
 const shift=-4.8*Math.cos(phase+.25)*roll;
 const dip=(3.8+(7.8+1.4*smooth((f-40)/17))*cross*cross)*roll;
 const shot=applyPoseFrame(scene,{
  joints:{
   '0/hip':[d*size*shift,size*dip],
   '0/head':[d*size*1.1*guard,size*2.0*guard]
  },
  angles:{'0/hip':tilt*d,'0/pelvis':-.83*tilt*d,'0/head':(10*guard-.52*tilt)*d}
 });
 const body=shot.poses[0];
 // Keep the glove tops on the mouth line as the head counter-rotates.
 // Using the chest angle for the wrists would lift them across the eyes at the left turn.
 const headTurn=body.angle-rest.angle,atHead=local(body.head,d,headTurn);
 const atGuard=(v,i)=>atHead((v[0]-rest.head[0])*d-(i?1.4:.45)*size*guard,
  v[1]-rest.head[1]-.75*size*guard);
 body.hands=rest.hands.map(atGuard);
 body.fists=rest.fists.map(atGuard);
 body.fistAngles=rest.fistAngles.map(angle=>angle+headTurn);
 body.elbows=body.shoulders.map((shoulder,i)=>joint(shoulder,body.hands[i],rest.shoulders[i],rest.elbows[i],rest.hands[i],1));
 body.knees=body.roots.map((root,i)=>joint(root,body.ankles[i],rest.roots[i],rest.knees[i],rest.ankles[i],1));
 return shot;
}

const trailParts=fighterParts.head|fighterParts.farArm|fighterParts.nearArm|detailParts.trunk;
const exposures=[
 {age:9,top:'#587aff',bottom:'#2447cc',alpha:.35},
 {age:5,top:'#4fbaff',bottom:'#245ee5',alpha:.52},
 {age:2,top:'#b1f3ff',bottom:'#368bff',alpha:.73}
];
export function createGuardTrail(drawActor){
 let buffer;
 return function drawTrail(ctx,scene,sample){
  const splash=scene.trailStyle==='splash',slot=scene.trailActor??0;
  if(splash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const fade=scene.trailStrength??Math.min(1,scene.f/12,((scene.trailCount??guardRoll.count)-1-scene.f)/12);
  if(!sample||fade<=0)return;
  if(!buffer){
   buffer=document.createElement('canvas');buffer.width=640;buffer.height=320;
  }
  const g=buffer.getContext('2d'),current=scene.poses[slot];
  for(const {age,top,bottom,alpha} of exposures){
   if(scene.f+(scene.trailBefore??0)<age)continue;
   const past=sample(scene.f-age),p=past.poses[slot];
   const distance=Math.hypot(p.head[0]-current.head[0],p.head[1]-current.head[1]);
   const opacity=alpha*fade*Math.min(1,distance/(1.6*age))*(splash?.72:1);
   if(opacity<.018)continue;
   g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,320,160);
   drawActor(g,slot?1-(past.lead??0):past.lead??0,past.looks[slot],p,undefined,undefined,splash?63:trailParts);
   const y0=p.head[1]-13*p.size.head,y1=Math.max(p.head[1]+1,p.hip[1]+4);
   const tint=g.createLinearGradient(0,y0,0,y1);
   tint.addColorStop(0,top);tint.addColorStop(.65,bottom);
   // Leave some of the cel's ink and highlights visible in each blue exposure.
   g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.76;g.fillStyle=tint;g.fillRect(0,0,320,160);
   const fadeOut=g.createLinearGradient(0,y0,0,y1);
   fadeOut.addColorStop(.42,'white');fadeOut.addColorStop(1,splash?'rgba(255,255,255,.75)':'transparent');
   g.globalCompositeOperation='destination-in';g.globalAlpha=1;g.fillStyle=fadeOut;g.fillRect(0,0,320,160);g.restore();
   ctx.save();ctx.globalAlpha*=opacity;ctx.drawImage(buffer,0,0,320,160);ctx.restore();
  }
 };
}
