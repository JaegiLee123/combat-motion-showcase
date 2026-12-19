import {clamp,local,mix,proportions} from './build.js?v=20261219_224021_gemini';
import {exposure,matBody,plus,putArm,stanceKnee} from './mat-contact-motion.js?v=20261219_224021_gemini';

// Angles are drawn in the torso's own plane. The first four describe the
// thighs and shins, the next four the upper arms and forearms, then the ankles.
const shapes={
 guard:[32,-10,-12,-31,15,155,-22,142,0,0],
 load:[60,-32,26,-66,-38,108,-58,88,8,18],
 kickOff:[36,-36,-8,-20,78,143,56,155,18,36],
 sail:[26,-18,-29,-67,2,7,158,159,48,66],
 tuck:[88,-72,54,-105,50,137,-20,124,32,60],
 star:[32,0,-45,-62,7,5,157,168,54,80],
 drop:[20,-30,-17,-63,50,104,99,133,47,68],
 flat:[17,-17,-14,-42,43,83,103,131,31,51],
 brace:[70,-45,42,-64,25,46,-15,59,12,28],
 flinch:[41,-28,-14,-48,64,135,34,150,8,22],
 fall:[59,-42,10,-34,80,151,-54,-97,4,23],
 floor:[47,-39,21,-28,56,139,4,126,-9,8],
 pulse:[73,-51,38,-34,77,146,19,153,-4,9],
 sit:[74,-41,46,-57,42,107,-24,52,5,14],
 check:[43,-32,-8,-41,85,90,28,142,5,2],
 cover:[45,-21,-13,-45,52,166,23,167,0,4]
};
// Each key fixes hip, profile, face, foot support and the near/far toe marks.
// Pins only move between stations where that foot is off the floor.
const cel=(f,x,y,tilt,face,shape,plant,front,rear)=>[f,x,y,tilt,face,plant,front,rear,...shapes[shape]];
// The rush is the setup drawing. Blue runs into the short check, then tumbles
// behind the attacker's take-off mark. The scored falling press has clear sky.
const firstJump=[
 cel(0,132,103,7,3,'guard',1,152,118),cel(4,132,104,6,2,'guard',1,152,118),
 cel(8,136,107,10,2,'cover',1,152,118),cel(10,140,109,13,4,'check',1,152,118),
 cel(12,140,109,13,4,'check',1,152,118),cel(18,135,105,4,0,'guard',1,152,118),
 cel(25,134,109,-1,-4,'load',1,152,118),cel(30,135,115,20,1,'load',1,152,118),
 cel(32,138,114,34,7,'load',1,152,118),cel(35,146,94,44,8,'kickOff',.24,152,118),
 cel(40,159,59,51,7,'sail',0,152,118),
 cel(44,168,54,71,14,'star',0,152,118),
 cel(47,178,81,78,22,'sail',0,152,118),cel(49,183,101,79,20,'drop',0,152,118),
 cel(50,186,119,84,23,'flat',0,152,118),cel(52,186,119,84,23,'flat',0,152,118)
];
const struck=[cel(56,185,117,76,23,'flat',0,175,145),
 cel(59,183,117,62,18,'brace',.22,175,145),cel(63,177,115,46,16,'brace',.67,173,143)];
function rise(f,x,front,rear){
 return [cel(f,x,116,39,14,'brace',.85,front,rear),cel(f+4,x-1,116,25,6,'load',1,front,rear),
  cel(f+11,x-3,102,9,3,'guard',1,front,rear),cel(f+19,x-3,104,8,3,'guard',1,front,rear)];
}
const attack=firstJump.concat(struck,rise(67,173,186,153));
const blueStart=[
 cel(0,206,103,5,1,'guard',1,186,228),cel(3,203,109,19,7,'load',1,186,228),
 cel(6,195,103,18,9,'kickOff',.27,174,210),cel(10,185,102,8,3,'cover',.92,171,205),
 cel(11,185,102,8,3,'cover',1,171,205),cel(13,188,102,-6,-7,'flinch',.8,171,205),
 cel(18,195,110,-39,-22,'fall',.25,179,211),cel(23,210,130,-77,-43,'pulse',0,200,234),
 cel(25,211,132,-79,-44,'pulse',0,200,234),cel(30,212,132,-75,-39,'floor',0,200,234),
 cel(41,212,130,-62,-30,'sit',0,200,234)
];
const tumble=[cel(48,212,129,-59,-29,'sit',0,200,234),cel(50,215,133,-80,-43,'pulse',0,200,234),
 cel(53,215,133,-80,-43,'pulse',0,200,234),cel(59,214,131,-74,-40,'floor',0,201,235),
 cel(64,214,131,-72,-38,'floor',0,201,235)];
function getUp(f,x){
 return [cel(f,x,132,-76,-42,'floor',0,198,235),cel(f+5,x+1,129,-45,-22,'sit',.45,201,240),
  cel(f+10,x+4,117,-8,-3,'brace',1,201,240),cel(f+16,x+5,103,3,0,'guard',1,201,240),
  cel(f+23,x+5,104,5,2,'guard',1,201,240)];
}
const receiver=blueStart.concat(tumble);
const recoil=receiver.concat(getUp(66,214));
const rebound=[cel(54,181,109,67,17,'tuck',0,179,145),cel(59,171,107,33,12,'brace',.45,179,145),
 cel(64,169,115,22,7,'load',1,179,145),cel(72,168,104,7,2,'guard',1,179,145)];
const miss=[cel(50,185,115,71,22,'brace',.05,184,150),cel(53,186,123,70,27,'flat',0,184,150),
 cel(58,180,117,53,17,'brace',.55,184,150),...rise(63,178,184,150)];
const failed={guard:firstJump.concat(rebound),evade:firstJump.slice(0,-2).concat(miss)};
const defence={
 guard:blueStart.concat([cel(47,214,131,-66,-33,'cover',0,201,237),cel(50,217,132,-73,-40,'cover',0,201,237),
  cel(53,217,132,-73,-40,'cover',0,201,237)],getUp(55,217)),
 evade:blueStart.concat([cel(43,218,128,-52,-12,'tuck',0,212,250),cel(48,240,125,-32,-10,'sit',.31,231,260),
  cel(52,252,116,2,-1,'brace',.86,237,270),cel(55,254,112,8,3,'load',1,237,270),cel(65,254,104,5,2,'guard',1,237,270)])
};
const rad=Math.PI/180;
function limb(origin,length,angle,d,tilt){
 return local(origin,d,tilt)(length*Math.sin(angle*rad),length*Math.cos(angle*rad));
}
function figure(look,d,row){
 const [x,y,tilt,face,plant,front,rear,...limbs]=row,s=proportions(look);
 const hip=[x,y+(y-138)*(s.leg-1)*plant];
 const ground=clamp((y-114)/18,0,1)*(1-plant);
 const pin=[front,rear].map((tx,j)=>[tx,139-j,d<0?180:0,0]);
 const p=matBody(look,d,hip,tilt,face,[hip,hip],pin,ground);
 for(const j of [0,1]){
  const knee=limb(p.roots[j],17*s.leg,limbs[2*j],d,tilt);
  const ankle=limb(knee,16*s.leg,limbs[2*j+1],d,tilt);
  const pitch=limbs[8+j],at=local(ankle,d,pitch),scale=s.foot*(j?.93:1);
  const floating=(u,v)=>at((u+1.45)*scale,v+4.9);
  const floor=Math.max(0,...[-4,4,9].map(u=>floating(u,1.5)[1]-139));
  const planted=p.soles[j],air=(u,v)=>plus(floating(u,v),0,-floor);
  const sole=(u,v)=>mix(air(u,v),planted(u,v),plant);
  p.soles[j]=sole;p.feet[j]=sole(0,0);p.ankles[j]=sole(-1.45,-4.9);
  const support=stanceKnee(p.roots[j],planted(-1.45,-4.9),d,s.leg*(j?.82:1));
  p.knees[j]=mix(plus(knee,0,-floor*.55),support,plant);
  const elbow=limb(p.shoulders[j],13*s.arm,limbs[4+2*j],d,tilt);
  putArm(p,j,limb(elbow,14*s.arm,limbs[5+2*j],d,tilt),elbow);
 }
 if(ground>.3){
  p.head[1]=Math.min(p.head[1],141-18*s.head);
  p.chin=local(p.head,d,face)(13*s.head,5*s.head);
 }
 return p;
}
export function splashScene(looks,skill,f,beat,ring){
 const response=ring?.response??'yield';
 const miss=response==='evade'||response==='guard';
 const flight=exposure(miss?failed[response]:attack,f);
 // A tall lead's face travels farther on the same dive. Keep the press
 // on the receiver's body and both profiles readable across weight classes.
 const reach=clamp((looks[0].height-looks[1].height-5)*.2,0,10);
 const shift=reach*clamp((flight[2]-37)/40,0,1);
 const a=figure(looks[0],1,[flight[0]-shift,...flight.slice(1)]);
 const b=figure(looks[1],-1,exposure(miss?defence[response]:recoil,f));
 const chest=p=>mix(p.hip,mix(...p.shoulders,.5),.65);
 const point=response==='evade'?chest(a):mix(chest(a),chest(b),.54);
 const land=miss&&response==='evade'?53:50;
 return {poses:[a,b],point,trail:[point],order:[1,0],response,
  landingMarks:[{f:23,x:211,landing:true},{f:land,x:miss?186:200,landing:true}]};
}
