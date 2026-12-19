import {mix} from './build.js?v=20261219_224021_gemini';
import {phase,placeArm,poleElbow} from './mat-posing.js?v=20261219_224021_gemini';
import {movePose} from './skill-backspin.js?v=20261219_224021_gemini';
import {applyPoseFrame} from './pose-editor/runtime.js?v=20261219_224021_gemini';
import {rearHold,rearExit} from './rear-entry.js?v=20261219_224021_gemini';
import {backRide,chokeCheckFrames,SKILLS} from './skill-library.js?v=20261219_224021_gemini';

const pulse=(f,a,b,c,d)=>phase(f,a,b)*(1-phase(f,c,d));
function ride(anchor,age){
 const f=age%backRide.period;
 const push=pulse(f,1,7,9,17),catchBeat=pulse(f,7,11,13,23),settle=pulse(f,17,21,22,31);
 if(!push&&!catchBeat&&!settle)return anchor;
 const s=applyPoseFrame(anchor,{joints:{
  '1/hip':[4.4*push-2.8*catchBeat,-3.4*push+settle],'1/head':[push,-push],
  '1/knees/0':[2.8*push,-3.5*push],'1/knees/1':[1.4*push,-push],
  '0/hip':[1.7*push-2.8*catchBeat,-catchBeat],'0/knees/0':[2*push,-1.5*catchBeat],
  '0/elbows/0':[1.3*push,catchBeat],'0/hands/0':[2*push,-catchBeat],
  '1/elbows/0':[-2*catchBeat,-1.5*push],'1/hands/0':[-3*catchBeat,-2*push]},
  angles:{'1/hip':10*push-7*catchBeat+2*settle,'0/hip':3*push-8*catchBeat+settle}});
 return s;
}
export function backRideScene(anchor,clock,chokeAnchor,blend){
 const {age,linkAge,escapeAge,release,outcome}=clock;
 if(!(linkAge>=0)){
  if(escapeAge>=0)return rearExit(ride(anchor,Math.max(0,age-escapeAge)),escapeAge,'escape',blend);
  return ride(anchor,Math.max(0,age));
 }
 if(linkAge===0)return anchor;
 const to=chokeAnchor();
 // Preserve the stage mark occupied by the defender, even with an edited back ride.
 // Otherwise the seated pair slides across the mat to the standalone choke's origin.
 const dx=anchor.poses[1].hip[0]-to.poses[1].hip[0];
 const locked={...to,poses:to.poses.map(p=>movePose(p,dx))};
 const blocked=outcome==='blocked';
 if(linkAge<backRide.join||blocked){
  const t=blocked?.46*pulse(linkAge,0,5,6,12):phase(linkAge,1,backRide.join);
  if(!t)return anchor;
  const poses=anchor.poses.map((p,i)=>blend(p,locked.poses[i],t));
  const tip=mix(anchor.point,poses[0].hands[0],t);
  return {...anchor,poses,layers:t<.48?anchor.layers:locked.layers,point:tip,trail:[tip,tip,tip]};
 }
 const first=SKILLS['rear-naked-choke'].hit+1;
 const strain=Math.max(0,linkAge-(release>=0?release:0));
 const clockPhase=strain<first-chokeCheckFrames?0:(strain-first+chokeCheckFrames)%chokeCheckFrames;
 const held=rearHold(locked,clockPhase);
 if(!(release>=0))return held;
 const end=rearExit(held,release,outcome,blend);
 if(outcome!=='tap'&&outcome!=='out')return end;
 const relax=outcome==='tap'?phase(release,18,28):phase(release,14,27);
 if(!relax)return end;
 // Let the red glove settle on the knee after the signal, so the terminal
 // picture cannot read as the beginning of another hold cycle.
 const s=applyPoseFrame(end,{angles:{'0/hip':-6*relax}});
 const a=s.poses[0],j=a.frontArm??0,knee=a.knees[j];
 const wrist=mix(a.hands[j],[knee[0]-3*a.d,knee[1]-7],relax);
 placeArm(a,j,wrist,mix(a.elbows[j],poleElbow(a.shoulders[j],wrist,a.d,a.size.arm),relax));
 return s;
}
