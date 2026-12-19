import {bridge} from './dagger-transition.js?v=20261219_224021_gemini';
import {tool} from './bat-rig.js?v=20261219_224021_gemini';
import {planted,step,boot,fall,arms,guard,limb,lockArm,put,world,local,sub,along,plus,between,
        weapon,daggerGrip,toss,ramp,win,mix,drawing,clamp,R} from './dagger-poses.js?v=20261219_224021_gemini';
import {opponent,resist,strike,twoHands} from './dagger-strikes.js?v=20261219_224021_gemini';
import {book as batBook} from './bat-motion.js?v=20261219_224021_gemini';
const {sin,cos,min,max}=Math;
function relax(r,phase){
 r.armed=false;r.open=true;
 if(r.shoulders){
  const w=clamp(phase);
  const [a,e,h]=r.arms[0],angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/R;
  limb(r,0,mix(angle(a,e),98,w),mix(angle(e,h),-19,w))
 }
 delete r.dagger;return r
}
export function release(p,source,t,velocity,spin=1,loft=1){
 const from=source.dagger;
 const item=weapon(world(source,from.mid),source.face<0?180-from.angle:from.angle,from.rev);
 const obj=toss(item,t,velocity,spin,loft);
 relax(p,ramp(t,1,12));return obj
}
function kneel(t){
 const wave=win(t,14,32,35,48),pin=ramp(t,44,59);
 const p=put(fall(96+Math.round(8*win(t,8,26,79,107))));
 p.shoulders=p.arms.map(l=>l[0]);
 p.expr=pin>.46?'hurt':'grit';
 const struggle=pin*sin((t-57)*.24);
 const u=58-27*wave-43*pin+1.5*struggle,v=-52+14*wave+4*pin-2*struggle;
 limb(p,0,u,v);limb(p,1,23+24*pin,-104-16*pin);
 daggerGrip(p,v-21+60*pin);
 const b=opponent(27-5*wave+7*win(t,33,43,45,57)-.9*pin,21-3*pin+.35*struggle,22+pin+.7*struggle,15-9*pin,-17,
   t>32&&t<=40?'hurt':'grit',[boot(0,-15),boot(1,11)]);
 limb(b,0,53,-17);limb(b,1,62,-25);
 twoHands(b,p,pin);
 return {p,b,camera:-4}
}
// The counter is followed by a real-time beat. The second character still
// moves and tries to steady himself before dropping to a seated pose.
function delayed(s,f){
 const q=f-s.h,turn=q-20;
 let p,b,loose;
 if(turn<=0)p=strike(s,f,'late');
 else {
  const down=put(fall(min(179,turn+14)));
  p=bridge(strike(s,s.h+20,'late'),down,ramp(turn,0,17));
  if(turn<=3)daggerGrip(p,-5+turn*4);
  p.expr='hurt';p.open=true;
  p.look-=19*win(turn,0,4,6,15);
  p.head[0]-=3.2*win(turn,0,4,6,15);
  // The held pose is already blending into the unarmed fall.
  delete p.shoulders
 }
 if(turn>0){
  if(turn<=3)p.open=true;
  else loose=release(p,delayed(s,s.h+23).p,turn-3,.46,1,1.15)
 }
 const reel=win(q,0,4,7,17),counter=win(q,14,20,22,35);
 const base=66,slide=ramp(q,7,21);
 if(q<45){
  b=resist(base,-16,slide,4+17*reel+13*counter,3-8*reel,30-5*reel-2*counter,reel>.25?'hurt':'grit');
  const open=win(q,-14,-3,3,16);
  limb(b,0,73+63*open-86*counter,-60+81*open+25*counter);limb(b,1,48+31*open+33*counter,-51+53*open);
  b.counter=counter
 }else if(q<580){
  const t=q-45,cycle=t*2*Math.PI/88;
  const stumble=win(t,58,74,84,122)+win(t,194,219,235,270)+win(t,347,364,402,449)+win(t,478,489,510,532);
  const sag=ramp(t,20,100),tire=ramp(t,128,510);
  let base=50,drift=0,phase=0;
  for(const [a,b,dx] of [[48,83,18],[150,181,10],[209,242,-13],[301,340,-17],[384,413,15],[475,511,11]]){
   if(t>=b)base+=dx;
   else if(t>=a){drift=dx;phase=ramp(t,a,b);break}
  }
  const h=30-3*tire-5*stumble-.7*sin(cycle);
  const fold=3+(5+7*tire)*sag+14*stumble+2*sin(cycle-.38);
  b=resist(base,drift,phase,fold,fold*.72+sin(cycle)*2,h,stumble>.3?'hurt':t>54?'panic':'grit');
  limb(b,0,72+35*sag+5*sin(cycle),-60+48*sag+9*stumble);
  limb(b,1,48+29*sag-39*stumble,-51+67*sag-37*stumble+6*cos(cycle));
  if(q>558)b=bridge(b,put(fall(q-558),75,-1),ramp(q,558,580))
 }else b=put(fall(min(179,q-558)),75,-1);
 return {p,b,loose,camera:19+7*ramp(q,55,144)+8*ramp(q,560,638)}
}
function againstBat(s,f){
 const pass=s.kind==='cross',H=24,q=f-H;
 const sample=batBook(pass?'whiff-overrotate':'horizontal');
 if(pass&&f>47&&f<70){
  const from=againstBat(s,47),to=againstBat(s,70),u=(f-47)/23;
  const p=bridge(from.p,to.p,1-(1-u)**1.6),b=bridge(from.b,to.b,ramp(u,0,1));
  return {p,b,camera:37+59*ramp(f,14,64)}
 }
 const onOtherSide=pass&&f>=56;
 const b=put({...sample.frames[min(sample.frames.length-1,f)].p},pass?74:82,-1);
 let p;
 if(!pass){
  const [x,h,l,g,y,u,v,U,V]=drawing([
   [0,-9,30,6,2,-41,102,7,24,-56],[13,-2,28,10,2,-23,109,5,26,-56],
   [24,6,27,12,1,-17,91,5,26,-49],[27,5,25,-5,-24,-11,72,-6,32,-46],
   [31,1,22,-22,-35,-6,64,-13,31,-47],[39,-6,24,-27,-31,11,60,-58,29,-31],
   [54,-16,22,-9,-14,-12,52,-36,53,-28],[71,-22,24,19,22,-33,103,9,31,-45],
   [92,-25,26,7,12,-39,114,4,26,-52],[104,-25,27,6,5,-42,...guard.slice(0,2),25,-53]],f);
  const rear=f<26?boot(0,-14):step(0,-14,-19,f,26,41,5);
  const front=f<38?step(1,2,11,f,2,20):step(1,13,-24,f,38,55,4);
  p=arms(planted(x,h,l,g,y,[rear,front],q>0&&q<34?'hurt':q>0?'panic':'grit'),[u,v,v-13,U,V]);
  return {p,b,camera:31}
 }
 // Cross below the missed bat. Turn on a planted foot before facing
 // back into the court. The second exchange is staged on the other side.
 if(f<56){
  const [x,h,l,g,y,u,v,U,V]=drawing([
   [0,0,30,4,4,-40,105,6,27,-54],[11,5,24,22,11,-39,122,8,42,-28],
   [18,15,18,46,37,-42,112,9,32,-29],[24,29,15,62,54,-49,103,23,41,-25],
   [32,54,16,59,48,-46,107,22,39,-24],[40,79,19,43,32,-27,114,2,43,-39],
   [48,102,24,18,9,-12,105,6,34,-47],[55,119,26,0,1,12,97,9,30,-48]],f);
  const leg=(j,start,keys)=>{
   let x=start;
   for(const [a,b,dx]of keys){if(f<b)return step(j,x,dx,f,a,b,a===24?1.5:5);x+=dx}
   return boot(j,x)
  };
  const rear=leg(0,-10,[[8,23,46],[24,40,44],[41,55,45]]);
  const lead=leg(1,9,[[14,30,47],[31,47,46],[49,56,9]]);
  p=arms(planted(x,h,l,g,y,[rear,lead]),[u,v,v-15,U,V]);
 }else{
  const k=f-56,attack=win(k,20,32,35,47),turn=win(k,0,7,17,33);
  p=put(arms(planted(0,27-2*attack,5+12*attack,3,-36+68*attack,
   [boot(0,-8),boot(1,9)]),[96+12*turn-67*attack,7-17*attack,-12+7*attack,23+67*attack,-49]),120,-1)
 }
 if(onOtherSide){
  const response=win(f,88,94,96,118);
  const turn=win(f,58,70,74,86);
  const c=planted(0,28-4*turn-4*response,5+5*turn-21*response,4+5*turn-27*response,39,[boot(0,-9),boot(1,10)],response>.18?'hurt':'panic');
  const grip=plus(c.chest,[12-2*turn,9+5*turn,6]);
  const a=-88+28*turn-28*response;
  const v=[cos(a*R),sin(a*R),0];
  const item=tool(grip,v,8.45);
  limb(c,0,83,-38);limb(c,1,63,-43);
  for(const j of [0,1])lockArm(c,j,along(grip,v,j?4.3:-4.3),[j?1:-1,1.7,j?-1:1]);
  c.bat=item;c.attached=[true,true];
  return {p,b:put(c,74-11*ramp(f,90,109)),camera:37+59*ramp(f,14,64)}
 }
 return {p,b,camera:37+59*ramp(f,14,64)}
}
export function special(s,t){
 if(s.kind==='ground')return kneel(t);
 if(s.kind==='late')return delayed(s,t);
 return againstBat(s,t)
}
