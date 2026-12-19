// Use the visible mouth of the original cel, including the changing jaw,
// as the contact point. No invisible target at the centre of the head.
import {add,blend,chain,drawing,mix,ramp,win,R} from './silver-motion.js?v=20261219_224021_gemini';
import {outlet,faceState} from './silver-face.js?v=20261219_224021_gemini';
import {ray,loadRig} from './silver-weight.js?v=20261219_224021_gemini';
import {partnerPose} from './silver-catch.js?v=20261219_224021_gemini';
const {sin,PI}=Math;
const headPixel=.8833108314606742;
export function bite(f,advance){
 const strike=win(f,28,40,45,60),pull=win(f,45,58,62,82);
 const snap=win(f,35,41,44,53),shut=win(f,41,45,61,65);
 const open=.98*win(f,27,36,39,45)+.3*shut+.66*win(f,61,65,67,77);
 const y=8.5*strike+9*pull-2*win(f,63,67,70,79);
 const g=loadRig(advance,{id:'bite',f,yell:open,clampJaw:shut,
   hands:advance.hands.map((p,j)=>add(p,j?-16*win(f,25,38,85,98):-10*win(f,40,49,70,82),0)),
   response:{...advance.response,open,eye:1,blink:win(f,41,44,45,49),breath:{
     swell:win(f,18,32,36,48)-.48,expel:.42*snap+.84*win(f,63,68,72,85),
     oral:open,power:.74,flare:.72*strike+.68*pull}},
   head:add(advance.head,6.5*strike+1.7*snap-5*pull,y),
   turn:advance.turn*(1-win(f,16,30,70,87)),
   yaw:advance.yaw*(1-win(f,17,27,70,84))+.14*strike+.45*pull-.17*win(f,62,67,71,81),
   shoulders:advance.shoulders.map((s,j)=>add(s,(j?4:2)*strike-4*pull,y*.36))});
 return catchArm(g)
}
export function catchArm(g){
 const {x,f}=g,at=outlet(faceState({...g,other:null}),0,headPixel);
 const grip=win(f,37,42,62,67),draw=win(f,44,57,61,69);
 const [X,height,lean,chin]=drawing([
   [0,149,40,-10,-4],[18,143,38,-16,-11],[30,140,40,-14,-7],
   [40,147,38,-7,-6],[44,150,35,-3,7],[48,149,34,6,16],
   [57,136,33,-19,-3],[62,133,32,-23,-15],[66,134,30,-18,-13],[71,156,37,13,18],
   [76,170,38,25,18],[86,175,33,10,-2],[99,164,36,-12,-7],
   [116,151,39,-13,-8],[125,149,40,-10,-4]
 ],f);
 // Let the wrist seat just inside the lips. Stabilise the shoulder while
 // the elbow is loaded so the hand cannot fall short of the contact.
 const hip=[X-x,-height],delta=at[0]-hip[0]+30;
 const incline=lean+grip*Math.min(0,delta-lean*.5)*1.94;
 const chest=ray(hip,incline-90,30),head=ray(chest,chin-90,13);
 const [front,span,far,extension]=drawing([
   [0,170,24,202,32],[19,156,25,199,29],[30,182,32,162,33],
   [39,205,31,134,27],[55,182,33,123,33],[64,156,34,112,33],
   [73,223,28,124,27],[83,212,23,95,34],[101,156,28,176,33],[125,170,24,202,32]
 ],f);
 const wrist=blend(ray(chest,front,span),at,grip);
 const withdraw=win(f,63,68,71,86);
 const brace=add(wrist,11,11);
 const angle=Math.atan2(brace[1]-chest[1],brace[0]-chest[0])/R;
 const unwrap=angle<0?angle+360:angle;
 const free=ray(chest,mix(far,unwrap,withdraw),mix(extension,17,withdraw));
 const arms=[chain(chest,wrist,18,17,1,151),chain(chest,free,18,17,1,151)];
 const step=(src,dest,a,b)=>{
   const t=ramp(f,a,b);
   return [mix(src,dest,t)-x,-4.86-9*sin(PI*t)]
 };
 const near=f<60?step(129,120,48,55):f<96?step(120,152,66,76):step(152,129,96,108);
 const back=f<87?step(168,193,71,81):step(193,168,87,97);
 const other=partnerPose(at,near,back,hip,chest,head,arms,[180+19*draw,180]);
 return {...g,other,mouth:at,biting:f>=42&&f<=62}
}
