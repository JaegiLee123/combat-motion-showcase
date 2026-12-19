// 60 Hz exposure sheet for two anonymous stunt figures. Units match the bank's 320x160 rig.
import {MAT_Y, mix, dist, joint, local} from '../build.js?v=20261219_224021_gemini';
import {PAIR_PLANES} from '../partner-motion.js?v=20261219_224021_gemini';
export const moves=[
 {kind:'straight',name:'전진 스트레이트',peak:34,hold:6,n:121,angle:-.21,wind:-18,finish:33},
 {kind:'front',name:'관통 앞차기',peak:43,hold:8,n:142,angle:-.13,wind:17,finish:-38},
 {kind:'upper',name:'라이징 어퍼컷',peak:38,hold:6,n:133,angle:-1.09,wind:48,finish:18},
 {kind:'high',name:'초승달 하이킥',peak:46,hold:8,n:151,angle:-.68,wind:20,finish:-45},
].map((v,i)=>({...v,i,kick:!!(i%2)}));
export const clamp=t=>Math.min(1,Math.max(0,t));
export const ease=t=>clamp(t)**2*(3-2*clamp(t));
export const lerp=(a,b,t)=>a+(b-a)*t;
const rad=Math.PI/180;
const arc=(p,a,l)=>[p[0]+l*Math.cos(a*rad),p[1]+l*Math.sin(a*rad)];
const add=(p,x,y)=>[p[0]+x,p[1]+y];
function curve(t,keys){
 for(let i=1;i<keys.length;i++){
  const [x,a]=keys[i-1],[y,b]=keys[i];
  if(t<=y)return lerp(a,b,ease((t-x)/(y-x)));
 }
 return keys[keys.length-1][1];
}
// IK pole is anatomical and independent of screen-space draw order.
function hinge(a,b,len1,len2,sign){
 return joint(a,b,[0,0],[len1*.6,sign*len1*.8],[len1*.6+len2,sign*len1*.8],1);
}
function walk(x,t,segments){
 let y=0;
 for(const [on,off,to,h] of segments){
  const u=clamp((t-on)/(off-on));
  x=lerp(x,to,ease(u)); y+=h*Math.sin(Math.PI*u);
 }
 return [x,MAT_Y-3-y];
}
function torso(d,x,y,lean,yaw,headKick=0,headRise=0){
 const hip=[x,y],chest=local(hip,d,lean)(0,-30);
 const head=add(chest,d*(4.4+lean*.075)+headKick,-14.4+headRise);
 const shoulders=[add(chest,d*(-3+7*yaw),-1.5*yaw),add(chest,d*(3-7*yaw),1.5*yaw)];
 return {d,hip,chest,head,lean,angle:lean*.45,chin:add(head,5*d,5),pelvis:lean*.22,
  chestYaw:yaw,hipYaw:.48*yaw,matContact:0,roots:[add(hip,d*1.6,0),add(hip,-d*1.6,0)],
  size:{arm:1.2,leg:1.25,head:1,torso:30/21},shoulders,elbows:[],hands:[],fists:[],fistAngles:[],
  knees:[],feet:[],toePts:[],heelPts:[],balls:[],ankles:[],soles:[],expression:0};
}
function arm(p,j,tip){
 const a=p.shoulders[j],d=p.d;
 const len=dist(a,tip);
 const end=mix(a,tip,Math.min(1,39.9/Math.max(.01,len)));
 const elbow=hinge(a,end,18.8,21.2,d);
 p.elbows[j]=elbow;p.fists[j]=end;p.hands[j]=mix(elbow,end,16.2/21.2);
 p.fistAngles[j]=Math.atan2(end[1]-elbow[1],d*(end[0]-elbow[0]))/rad;
}
function leg(p,j,ankle,pitch=0){
 const root=p.roots[j];
 p.ankles[j]=ankle;
 p.knees[j]=hinge(root,ankle,25,24,-p.d);
 const at=local(ankle,p.d,pitch);
 p.feet[j]=at(3,1);p.heelPts[j]=at(-1,1);p.toePts[j]=at(8,1);
 p.balls[j]=at(4,3);p.soles[j]=(x,y)=>at(x,y+.7);
}
function receive(m,t,boost){
 const side=m.i===1,rise=m.i===2;
 const r=(a,b)=>ease((t-a)/(b-a)),wave=(a,b,c,d)=>r(a,b)*(1-r(c,d));
 const k=boost?1:.59;
 const knock=wave(0,4,6,19)*k,body=wave(1,9,11,28)*k;
 const shift=curve(t,[[1,0],[8,side?24:18],[17,side?40:32],[29,side?42:34],[45,18],[61,0]])*k;
 const read=wave(-21,-7,0,8);
 const land=wave(10,17,19,31);
 const lean=8+(side?15:-33)*body+(side?14:-11)*knock+9*land+3*wave(29,43,58,69);
 const y=101-(rise?6:2)*knock+land*7+2*wave(32,40,42,52);
 const p=torso(-1,202+shift,y,lean,-.38*body,knock*(side?-3:5.8),-knock*(rise?6:1.4)+body*(side?6:1));
 p.hurt=knock;
 const a=wave(2,10,14,30)*k;
 arm(p,0,add(p.shoulders[0],-16+read*5-9*a, -6+read*(side?-5:9)+15*a));
 arm(p,1,add(p.shoulders[1],-27+(rise?20:12)*read-2*a,1+read*(side?-14:8)+10*a));
 const disp=k*(side?42:34);
 // Rear foot catches the fall, front foot then gathers. Reverse in two steps.
 const lift=rise?13:7;
 leg(p,0,walk(185,t,[[3,12,185+disp,lift],[30,40,185+disp*.47,5],[46,55,185,4]]));
 leg(p,1,walk(218,t,[[1,11,218+disp,lift+2],[40,46,218+disp*.47,5],[55,63,218,4]]));
 return p;
}
function launch(m,t,boost,aim){
 const r=(a,b)=>ease((t-a)/(b-a)),wave=(a,b,c,d)=>r(a,b)*(1-r(c,d));
 const k=boost?1:.46,high=m.i===3,up=m.i===2,side=m.i===1;
 const peakX=[129.31,141.48,153,140.98][m.i],peakY=[100,99,108,94][m.i];
 const start=boost?95:115;
 const coil=wave(-25,-10,-7,0),press=wave(-9,0,3,17);
 const hipX=curve(t,[[-30,start],[-17,start+(up?10:3)],[-10,start+(up?6:-2)*k],[-5,peakX-17*k],
    [0,peakX],[5,peakX+4*k],[19,peakX-5],[33,peakX-10],[48,start+9],[63,start]]);
 const hipY=curve(t,[[-28,101],[-19,99],[-9,101+(up?6:7)*k],
  [-4,101+(up?7:6)*k],[0,peakY],[5,up?95:peakY+1],[15,107],[27,101],[36,104],[48,99],[62,101]]);
 const lean=9+(m.wind-9)*coil*k+(m.finish-9)*wave(-5,0,3,18)+
    (up?-29:side?-2:7)*wave(1,6,7,14)+5*wave(18,26,29,42);
 const yaw=-.46*coil*k+wave(-6,0,3,17);
 const p=torso(1,hipX,hipY,lean,yaw);
 const front=m.kick?peakX-7:peakX+(up?6:17), rear=peakX-(up?18:25);
 const support=walk(start+17,t,[[up?-12:-17,-4,front,8],[25,37,front-(front-start-17)*.57,5],[46,59,start+17,4]]);
 leg(p,1,support);
 const lift=wave(-17,-4,8,23),flick=wave(boost?-2:-6,0,2,11);
 if(m.kick){
  // Chamber and transfer to the standing leg. Use the same ankle arc on both sides of contact.
  const rest=walk(start-15,t,[[12,23,peakX-21,3],[35,46,start-15,6]]);
  const settle=wave(-14,-7,-4,0);
  const tuck=add(p.roots[0],9+8*press+(high?5:-2)*settle,12-13*press+(high?4:-4)*settle);
  const path=mix(rest,tuck,lift);
  const rot=(high?-29:-53)*flick+19*lift*(1-flick);
  const delta=local([0,0],1,rot)(8,1);
  const goal=add(aim,-delta[0]+3*wave(0,3,4,8),-delta[1]-(high?7:1)*wave(1,4,5,11));
  let pos=mix(path,goal,flick);
  if(high){
   // Keep the thigh forward of the torso while the heel circles back underneath it.
   pos[1]+=Math.sin(Math.PI*flick)*(t<0?13:11);
   if(t>0)pos[0]+=Math.sin(Math.PI*flick)*6;
   else pos[0]+=Math.sin(Math.PI*flick)*9;
  }
  const root=p.roots[0];
  pos=mix(root,pos,Math.min(1,48.85/Math.max(1,dist(root,pos))));
  leg(p,0,pos,rot);
  arm(p,0,arc(p.shoulders[0],-25+155*press,17+14*coil+20*press));
  arm(p,1,add(p.shoulders[1],25-7*press,-4+5*coil-5*press));
 }else{
  leg(p,0,walk(start-15,t,[[up?-11:-9,0,rear,8],[4,14,peakX-(up?15:19),4],[34,46,start-15,5]]));
  const wind=wave(-20,-7,-2,5)*k;
  const load=add(p.shoulders[0],15-(up?6:7)*wind, -7+(up?37:23)*wind);
  const forward=wave(boost?-2:-6,0,up?4:3,up?15:12);
  const pass=wave(0,4,6,14);
  const goal=add(aim,up?2*pass:6*pass,up?-26*pass:-2*pass);
  const tip=mix(load,goal,forward);
  if(up)tip[1]+=Math.sin(Math.PI*forward)*(t<0?11:-3);
  arm(p,0,tip);
  arm(p,1,add(p.shoulders[1],25+6*coil-10*press,-3-8*press+coil*4));
 }
 return p;
}
export function pose(m,f,boost=true,raw=false){
 const elapsed=f-m.peak, t=raw||elapsed<=0?elapsed:Math.max(1,elapsed-(boost?m.hold:1));
 const b=receive(m,t,boost),ref=receive(m,0,boost);
 const aim=m.i===1?add(mix(ref.hip,ref.chest,.58),-3,0):add(ref.head,m.i===2?-4:-6,m.i===2?6:2);
 const a=launch(m,t,boost,aim);
 return {a,b,aim,tip:m.kick?a.toePts[0]:a.fists[0],t,elapsed,layers:PAIR_PLANES};
}

export {arm,leg,torso};
