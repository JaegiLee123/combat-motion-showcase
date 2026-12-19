// Signed ring position: -1 and +1 are the two fences, zero is centre ring.
import {CAGE_EDGE} from './skill-backspin.js?v=20261219_224021_gemini';

const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
// Original staging coordinates used by the editable drawing offsets.
const steps=[
 [1,5,6,10,.08],[11,15,16,20,.12],[20,23,24,26,.08],
 [31,34,35,38,.12],[38,41,42,45,.12],[49,52,53,56,.12],
 [56,58,59,61,.09],[65,68,69,71,.13],[71,73,74,76,.14]
];
export function rollRigTravel(f,foot){
 let a=0,b=0;
 for(const [start,pass,swap,end,amount] of steps){
  a+=amount*smooth((f-start)/(pass-start));
  b+=amount*smooth((f-swap)/(end-swap));
 }
 return foot===0?a:foot===1?b:(a+b)*.5;
}
// Each transfer uses one plant per shoe. The fourth step reaches the fence.
const rollPlants=[[2,13,24,.28,.28],[30,37,44,.52,.64],[52,56,60,.73,.73],[64,69,74,1,1]];
export function rollTravel(f,leg,defender=false){
 let front=0,rear=0;
 for(const [a,b,c,toFront,toRear] of rollPlants){
  const delay=defender?(a===2?2:a===30?1:0):0;
  const start=a+delay,swap=b+delay,end=c+(delay?1:0);
  const first=smooth((f-start)/(swap-start)),last=smooth((f-swap)/(end-swap));
  front+=(toFront-front)*(defender?last:first);
  rear+=(toRear-rear)*(defender?first:last);
 }
 return leg===0?front:leg===1?rear:(front+rear)*.5;
}
export const rollPosition=(start,actor,f)=>start+((actor? -1:1)-start)*rollTravel(f);
export const againstFence=(position,defender)=>position*(defender?1:-1)>=.995;

// Distances are fractions of the space from centre to fence. Each slot belongs
// to one authored beat. Zero leaves the position unchanged on that beat.
export const pressureBeats=Object.freeze({
 'meteor-splash':[.25], 'meteor-suplex':[-.19], 'supernova-suplex':[-.12,-.14,-.19],
 'one-two':[.035,.09], 'knee-strike':[.25], 'spinning-backfist':[.24], 'oblique-kick':[.16],
 'ground-pound':[.25,0,0,0,0], 'double-jab':[.06,.12], 'rope-break':[0,.10,.12,.22],
 'level-change':[.25,0], 'body-lock':[.12,0], reshoot:[.10,0,.30,0], 'fault-line':[.22,0,0,0],
 'dart-hook':[0,.23], 'kick-cross':[0,.16], switchblade:[0,.18], afterimage:[0,.13,.16,.23],
 'side-stop':[0,.35], 'dutch-combo':[.08,.12,0], redline:[0,.08,.12,.22],
 teep:[.37], 'thunder-knee':[0,.42], 'eight-limbs':[.18,0,.10,.21],
 'phantom-cross':[0,-.30], 'titan-powerbomb':[0,0,.22], 'showtime-kick':[0,-.42],
 'eclipse-wheel':[.08,.26], 'asura-plum':[.12,.08,.08,.24],
 'chronos-liver':[0,.14,.28], 'iron-wolf-smash':[.16,.20,0,0,0], 'mirage-knee':[0,.24,.28],
 'abyss-heelhook':[.14,.12,0], 'valkyrie-thunder':[.10,.10,.30], 'garuda-cartwheel':[.18,.26],
 'typhoon-gazelle':[0,.18,.30], 'colossus-german':[.14,.16,.24], 'phantom-tornado':[.10,.18,.32],
 'leviathan-crucifix':[.14,.14,0,0], 'tempest-question':[.08,.08,.18,.44], 'indra-tiger-knee':[.22,.10,.24],
 'poatan-seuk-ppak':[.04,.06,.14], 'poatan-calf-hook':[.04,.12],
 'pavlovich-sledge-blitz':[.08,.14,.22], 'pavlovich-piston-cross':[.06,.09,.20]
});
const displacingGuards=new Set(['teep','side-stop','oblique-kick','thunder-knee','eight-limbs','tempest-question']);
const centreSkills={
 boxing:new Set(['check-hook']),
 kickboxing:new Set(['inside-low','double-kick','question-kick','wheel-kick','comet-heel']),
 freestyle:new Set(['switch-cross','level-feint','orbital-drop'])
};
export function centreOpening(base,id,position){
 return centreSkills[base]?.has(id) ? .06*Math.max(0,1-Math.abs(position)/.7) : 0;
}
export const physicalSide=(fighter,left)=>fighter===left?0:1;

// Armbar is authored from the right. In the arm triangle the attacker actually
// passes the other hips during the side transition, and stands up on that side.
export function leftAfterExchange(event,left){
 const crossing=event.skillId==='arm-triangle'&&event.response!=='guard'&&event.terminalFrame>=43;
 const showtime=event.skillId==='showtime-kick'&&(event.response??'yield')==='yield'&&event.terminalFrame>=46;
 const issen=event.skillId==='phantom-cross'&&(event.response??'yield')==='yield'&&event.terminalFrame>=30;
 const suplex=['meteor-suplex','supernova-suplex'].includes(event.skillId)&&(event.response??'yield')==='yield';
 const f=event.terminalFrame,chain=event.skillId==='supernova-suplex';
 const thrown=suplex&&f>=39&&(!chain||f<63||(f>=75&&f<100)||f>=115);
 return crossing||showtime||issen||thrown?1-left:left;
}
export function pressureSteps(skill,landed,terminal,{guard=false,evade=false,ground=false,pressure=false}={}){
 const distances=pressureBeats[skill.id];
 if(!distances||ground||evade||guard&&!displacingGuards.has(skill.id))return [];
 const steps=[];
 for(const [i,beat] of skill.beats.entries()){
  if(!distances[i]||beat.frame>terminal)continue;
  const contact=landed?.some(h=>h.frame===beat.frame);
  if(!guard&&!contact)continue;
  const distance=distances[i]*(guard ? .28 : 1)*(pressure ? 1.15 : 1);
  steps.push([beat.frame,distance]);
 }
 return steps;
}
export function pressurePosition(start,side,steps,frame){
 const sign=side?-1:1;
 let travel=0;
 for(const [contact,distance] of steps)travel+=distance*smooth((frame-contact+1)/9);
 return Math.max(-1,Math.min(1,start+sign*travel));
}
export function eventPosition(event,frame){
 const start=event.arenaFrom??0,side=physicalSide(event.actor,event.leftFrom??0);
 if(event.skillId==='dempsey-roll')return rollPosition(start,side,frame);
 if(event.arenaSteps)return pressurePosition(start,side,event.arenaSteps,frame);
 const end=event.arenaTo??start,contact=event.hits?.at(-1)?.frame??0;
 return start+(end-start)*smooth((frame-contact)/Math.max(1,event.terminalFrame-contact));
}

// Start the next standing drawing at each fighter's own landing mark. The
// authored poses take over before contact, so a close-range hit stays aligned.
export function arrivalOffset(hip,mark,frame,contact){
 if(mark==null||frame<0||frame>=contact-2)return 0;
 const t=smooth(frame/Math.max(1,contact-2));
 return (mark-hip)*(1-t*t);
}
// The atlas origin does not determine the location on the mat. At a fence the
// outside shoe or head fixes the pair's position, including after a turn.
export function boutShift(poses,position){
 const centre=160-(poses[0].hip[0]+poses[1].hip[0])/2;
 return centre*(1-Math.abs(position))+fenceShift(poses,position);
}

export function fenceShift(poses,position){
 if(!position)return 0;
 const side=Math.sign(position);
 let edge=-Infinity;
 for(const p of poses){
  edge=Math.max(edge,side*p.head[0]+20*p.size.head,side*p.hip[0]+9*p.size.hip);
  for(const sole of p.soles)edge=Math.max(edge,side*sole(-5,1)[0],side*sole(9,1)[0]);
 }
 const boundary=side>0?CAGE_EDGE:-(320-CAGE_EDGE);
 return side*Math.abs(position)*(boundary-edge);
}

