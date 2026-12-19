// Side-on game choreography. Distances are in scene units, angles in
// degrees. The actor's lead ankle is the parent of the airborne chain.
// Every key is evaluated at the requested frame, including backwards seeks.
import {R,add,blend,clamp,chain,drawing,ramp} from './silver-motion.js?v=20261219_224021_gemini';
const {sin,cos,PI,min,max}=Math;
const polar=(p,deg,r)=>add(p,r*cos(deg*R),r*sin(deg*R));
const torso=[
 // frame, pinned shin-to-hip angle from vertical, span, trunk tilt, neck
 [0,31,40.2,-10,-5],[10,30,40,-13,-9],[19,27,37.3,-19,-12],
 [27,30,38.6,-14,-4],[32,36,36.4,-17,-8],[36,41,38.4,-6,5],
 [40,55,40.8,19,7],[43,66,43.1,42,23],[47,79,44.3,65,48],
 [51,100,44.8,75,63],[57,125,45.3,98,79],[65,143,45.35,132,119],
 [72,158,45.56,152,147],[78,169,45.65,165,160],[82,171,45.2,164,170],
 [86,164,44.7,157,166],[90,145,44.4,136,149],[94,124,43.3,116,125],
 [97,111,42.1,96,99],[99,106,41.5,87,72],[101,98,41.7,85,65],
 [102,97,42.3,90,65],[107,97,42.3,90,65]
];
const freeSwing=[
 [44,97,40],[47,108,39],[51,125,37],[57,151,34],[61,197,29],
 [66,258,27],[70,294,30],[76,317,34],[81,331,34],[86,324,33],
 [91,309,29],[96,296,28],[102,249,27],[107,249,27],
 [111,221,33],[117,190,34],[129,180,24],[143,183,18],[180,183,19]
];
const gestures=[
 // Hand arcs about the shoulder. The rear hand tries to catch the fall
 // long after the near one has reached for the ankle.
 [0,170,25,202,32],[11,164,24,195,32],[19,141,25,185,33],
 [27,151,23,196,31],[34,147,31,178,34],[41,182,34,138,32],
 [48,222,33,103,31],[56,243,33,98,30],[65,279,34,132,33],
 [72,316,34,142,34],[78,344,33,147,34],[84,356,33,151,33],
 [89,349,31,159,31],[94,338,32,207,33],[97,317,26,301,34],
 [100,273,24,320,34],[102,265,24,317,34],[107,265,24,317,34],
 [112,247,28,328,34],[118,232,31,350,34],[122,211,34,362,34.7],
 [128,207,32,352,34],[138,219,31,363,34.75],[149,229,28,363,34.75],
 [168,206,32,363,34.75],[180,204,32,363,34.75]
];
const toes=[
 [0,172,180],[34,172,180],[38,178,180],[43,194,180],
 [56,267,193],[68,304,331],[80,323,383],[91,304,351],
 [102,239,301],[107,239,301],[118,211,233],[128,233,194],[145,225,187],[180,224,188]
];
// Let the same partner get his feet back under him. Heights are
// measured from the floor. Both ankle anchors stay where the bounce
// left them until their own swing. The far hand takes a third support.
function recover(g,f,ref){
 const pin=g.pads[0],origin=ref.end[0]+56-g.x;
 const base0=[origin-44,-4.85],far0=[origin-22,-4.85];
 const target=carried(g,0,ref);
 const [shift,h,tilt,neck]=drawing([
    [150,0,7,85.4,52],[154,0,7,78,39],[160,3.1,7,56,19],
    [164,7.8,10.2,43,8],[167,13.5,14.2,36,3],[172,23,19,5,-16],
    [179,27,24.7,-14,-23],[185,29,31.8,-23,-14],
    [193,32,36.1,-18,-8],[201,39,31.7,-15,-4],
    [208,46.3,35.2,-19,-14],[215,48.5,41.8,-12,-7],
    [222,47.4,39.6,-8,-2],[234,origin-target.hip[0],-target.hip[1],-10,-5]
 ],f);
 const hip=[origin-shift,-h],chest=polar(hip,tilt-90,30),head=polar(chest,neck-90,13);
 const step=(src,dst,a,b,lift)=>{
   const t=clamp((f-a)/(b-a));
   return add(blend(src,dst,ramp(t,.08,.96)),0,-lift*sin(PI*t));
 };
 const base=step(base0,target.base,178,196,9.5);
 const free=step(far0,target.legs[1][2],198,211,6);
 // While the nearer hand reaches forward for balance, the palm
 // behind the trunk lands at f162 and straightens the loaded arm.
 const [swing,span,farAngle,farLen]=drawing([
   [150,229,28,3,34.75],[154,221,29,12,21],[157,211,30,53,13.1],
   [160,198,30,92,16.6],[162,191,31,104,23.4],[168,175,33.6,74,34],
   [174,174,34,55,32],[180,185,32,91,27],
   [188,203,26,147,23],[196,192,26,184,31],
   [204,177,25,213,30],[212,162,24,199,32],[221,174,26,206,30],[234,170,25,202,32]
 ],f);
 const plant=[origin+12,-4.85],trail=polar(chest,farAngle,farLen);
 const hand=blend(trail,plant,ramp(f,160,162)*(1-ramp(f,167,175)));
 const arms=[chain(chest,polar(chest,swing,span),18,17,1,151),chain(chest,hand,18,17,1,151)];
 const feetAngle=drawing([[150,225,187],[164,198,181],[174,179,180],[184,197,180],
     [192,174,180],[196,172,180],[203,172,202],[211,172,180]],f);
 const pose=partnerPose(pin,base,free,hip,chest,head,arms,feetAngle);
 // The heel is still raised when the nearer toes first touch down.
 // Effects and optional sound belong to these three contacts only.
 if(f===162)pose.plant={point:arms[1][2],strength:.32,sign:1};
 if(f===196)pose.plant={point:pose.feet[0],strength:.64,sign:-1};
 if(f===211)pose.plant={point:free,strength:.43,sign:1};
 return pose;
}
export function carried(g,f,ref){
 if(f>150)return recover(g,f,ref);
 const fromWorld=([x,y])=>[x-g.x,y];
 const pin=g.pads[0],plant=fromWorld(ref.start),end=fromWorld(ref.end);
 const release=ramp(f,107,123),bounce=sin(PI*clamp((f-107)/16));
 const base=f<27?plant:f<=107?pin:add(end,12*release,(-4.85-end[1])*ramp(f,107,118)-6*bounce);
 const [thigh,d,tilt,gaze]=drawing(torso,f);
 let hip=polar(base,thigh-90,d),angle=tilt,neck=gaze;
 if(f>=102){
   const [h,k,v]=drawing([[102,0,90,65],[107,0,90,65],[113,5.9,84,57],
     [119,3.9,87,63],[123,0,90,65],[130,1.1,89,65],[140,0,90,65],
     [150,0,85.4,52],[163,0,88.6,61],[177,0,90,65]],f);
   hip=[end[0]+42+14*release,-7-h];angle=k;neck=v;
 }
 const chest=polar(hip,angle-90,30),head=polar(chest,neck-90,13);
 const other=fromWorld([139,-4.85]),[spin,span]=drawing(freeSwing,f);
 const arc=polar(hip,spin,span);
 let free=blend(other,arc,ramp(f,43,49));
 // Load the rear heel through F43, then let the knee fold first.
 free[1]-=4.5*ramp(f,43,46)*(1-ramp(f,47,54));
 if(f>=116){
   const far=fromWorld([ref.end[0]+34,-4.85]);
   free=blend(free,far,ramp(f,116,126));
   free[0]+=(far[0]-free[0])*ramp(f,120,124);
 }
 const hands=drawing(gestures,f);
 const arms=[0,1].map(j=>chain(chest,polar(chest,hands[j*2],hands[j*2+1]),18,17,1,151));
 return partnerPose(pin,base,free,hip,chest,head,arms,drawing(toes,f));
}
export function partnerPose(pin,base,free,hip,chest,head,arms,toeAngle,sign=1){
 const legs=[chain(hip,base,23,23,-sign,150),chain(hip,free,23,23,-sign,150)];
 const feet=legs.map((leg,j)=>{
   const p=leg[2],a=toeAngle[j];
   const y=min(-4.7,p[1]+sin(a*R)*9);
   return [p[0]+Math.sign(cos(a*R))*Math.sqrt(max(0,81-(y-p[1])**2)),y];
 });
 return {arms,legs,head,hip,chest,feet,base,pin};
}
