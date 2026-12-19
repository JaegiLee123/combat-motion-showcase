// Choreography in stage space, 60 exposures/s. Hand and heel anchors live
// on the floor. The scapula, jaw and pelvis have independent paths.
import {add,blend,drawing,mix,ramp,win,clamp,R} from './silver-motion.js?v=20261219_224021_gemini';
import {loadRig} from './silver-weight.js?v=20261219_224021_gemini';
const {sin,cos,PI,max,min,round}=Math;
import {endings} from './silver-endings.js?v=20261219_224021_gemini';
import {finishCut} from './silver-falls.js?v=20261219_224021_gemini';
const neutral=[0,47.5,46,27.68,99.44,0,0];
const flat=[21,19,76,54,34,.42,.12];
const init=[0,...neutral];
export const groundIds=['buckle','haunch','fall','down','rise','death',...Object.keys(endings)];
const breath=(f,k)=>win(f,k-4,k,k+2,k+8);
export function stepAt(f,x,changes,h=8){
 for(const [a,b,to,lift] of changes){
   if(f<a)break;
   if(f<b){
     const t=(f-a)/(b-a);
     return [mix(x,to,ramp(t,.08,.92)),h+lift*sin(PI*t)];
   }
   x=to;
 }
 return [x,h]
}
export function body(src,id,f,pose,wrists,legs,play={}){
 const [x,height,tilt,hx,hy,yaw,turn]=pose;
 const h=height+1.95*(play.floor||0);
 const low=ramp(tilt,46,87),up=ramp(46-tilt,0,40);
 const hip=[0,-h],head=[hx,-hy];
 const spine=[32*sin(tilt*R),-h-45*cos(tilt*R)];
 const roots=src.roots.map((p,j)=>[p[0]+21*up+9*low,-h+p[1]+47.5+low*7]);
 const shoulders=src.shoulders.map((p,j)=>{
   const dx=(j?16.035:-17.59)*(1-.48*low-.36*up);
   const dy=(j?3.22:-4.7);
   const delta=play.shift?.[j]||[0,0];
   return add(spine,dx+delta[0],dy+delta[1]);
 });
 const hands=wrists.map(([X,H])=>[X-x,H>16&&H<16.4?-16.42:-H]),feet=legs.map(([X,H])=>[X-x,H>16&&H<16.4?-16.42:-H]);
 const {open=0,blink=0,eye=1,vent=0,swell=0}=play;
 const response={id,f,turn,open,blink,eye,breath:{swell,expel:vent,oral:open*.59+.25*vent,power:.86,flare:max(open,vent)}};
 const g=loadRig(src,{id,f,hip,head,roots,shoulders,hands,feet,x,tilt,turn,yaw,
   wrists:wrists.map(a=>a[2]??67),toe:legs.map(a=>a[2]||0),grip:[0,0],
   other:null,face:'normal',roar:0,yell:open,response,floorPose:play.floor||0});
 return g;
}
function knees(f,id,b){
 const buckle=id==='buckle';
 const path=buckle?[init,[14,3,47,48,31,98,.05,.22],[17,2,45,48,29,96,.08,.2],
  [21,-7,49,33,9,109,-.28,.62],[24,-8,48,34,9,106,-.26,.68],
  [28,-4,45,44,23,91,.14,.55],[33,4,35,64,41,60,.36,.2],
  [35,5,33,68,45,51,.43,.1],[39,5,39,59,40,68,.19,.24],
  [42,5,40,57,38,71,.14,.33],[47,8,33,67,44,54,.35,.24],
  [51,8,32,66,45,53,.34,.14],[57,8,36,62,42,65,.21,.13],
  [72,8,42,52,34,82,.11,.15],[86,4,44,50,31,91,.06,.35],
  [103,-1,47,44,26,100,-.09,.29],[121,...neutral]]:
  [init,[13,3,48,46,30,99,.03,.1],[18,5,43,53,34,90,.21,.05],
  [22,1,46,40,18,102,-.1,.41],[28,-10,51,22,4,111,-.16,.65],
  [36,-23,44,9,-9,108,-.23,.61],[42,-33,35,3,-12,98,-.15,.53],
  [46,-40,18,1,-12,79,-.11,.44],[48,-40,18,1,-12,79,-.11,.44],
  [54,-41,23,7,-4,85,.08,.32],[64,-40,19,12,5,79,.2,.24],
  [78,-37,20,18,10,76,.25,.27],[89,-34,33,14,5,94,-.05,.58],
  [100,-26,34,31,21,88,.16,.25],[110,-14,37,54,36,76,.29,.03],
  [122,-5,42,52,34,88,.14,.04],[140,1,48,43,25,103,-.04,.11],[156,...neutral]];
 const near=buckle?[[0,39,16,67],[20,39,16,67],[25,36,36,24],[29,54,29,29],[32,74,16,67],
   [65,74,16,67],[76,60,28,48],[89,39,16,67]]:
   [[0,39,16,67],[21,39,16,67],[29,40,60,16],[38,19,94,-8],
    [46,0,65,17],[48,0,65,17],[60,-5,47,47],[78,0,30,54],
    [93,6,48,33],[102,31,34,57],[111,39,16,67]];
 const far=buckle?[[0,70,16,67],[33,70,16,67],[38,90,35,27],[42,101,16,67],
   [55,101,16,67],[64,91,28,42],[73,70,16,67]]:
   [[0,70,16,67],[19,70,16,67],[28,58,76,0],[36,38,114,-23],[42,27,110,-11],
   [46,21,88,1],[48,21,88,1],[57,29,73,28],[75,23,46,58],
   [90,36,50,26],[107,49,16,67],[119,49,16,67],[127,60,25,47],[135,70,16,67]];
 const feet=buckle?[stepAt(f,-31,[[23,32,-47,10],[70,82,-31,8]]),[-3,8]]:
  [stepAt(f,-31,[[21,32,-21,13],[106,119,-31,11]]),stepAt(f,-3,[[32,44,11,17],[119,132,-3,10]])];
 const peak=buckle?34:46;
 return body(b,id,f,drawing(path,f),[drawing(near,f),drawing(far,f)],feet,{
   blink:max(breath(f,peak),.86*breath(f,peak+28),buckle?breath(f,21):0),eye:round(1-1.78*win(f,20,25,47,55)),
   open:.51*win(f,18,23,28,39)+.23*win(f,peak+5,peak+10,peak+15,peak+26),
   vent:win(f,peak-2,peak+6,peak+9,peak+21)+.62*win(f,70,76,83,93),
   swell:win(f,3,16,17,27)-.72*win(f,peak-5,peak,peak+4,peak+14)})
}
function floorSequence(f,id,b){
 const fall=id==='fall',rise=id==='rise',lo=fall?ramp(f,37,52):rise?1-ramp(f,30,67):1;
 const path=fall?[init,[12,2,48,43,26,101,-.03,.27],[17,1,45,50,31,96,.06,.2],
   [22,-5,46,36,14,104,-.09,.57],[31,2,46,47,28,89,.17,.44],
   [39,11,43,55,38,82,.24,.21],[45,16,41,62,43,72,.28,.04],
   [49,19,34,70,49,56,.38,.03],[52,...flat],[54,...flat],
   [60,22,22,74,52,41,.35,.24],[70,21,19,76,54,35,.47,.17],
   [83,21,19,75,53,36,.37,.14],[103,...flat]]:
   [[0,...flat],[12,21,19,76,54,36,.36,.17],[22,21,19,72,55,44,.09,.36],
    [32,21,19,74,52,40,.21,.29],[39,20,20,72,50,44,.19,.15],
    [53,19,24,62,46,57,.19,.1],[62,14,35,59,39,74,.12,.12],
    [71,10,38,51,33,86,.02,.18],[82,9,39,54,37,81,.14,.23],
    [93,5,42,47,31,94,.12,.13],[107,2,44,49,29,89,.13,.03],
    [119,-2,49,42,26,103,-.06,.11],[137,...neutral]];
 const lift=win(f,85,113,120,143);
 // Two different breaths lift the shoulder blade. The belly remains
 // supported while the loaded elbow rolls under the chest and back.
 const inhale=win(f,0,17,20,53)+.87*win(f,63,88,96,136);
 const twitch=win(f,43,52,55,67);
 const cycle=sin(2*PI*f/167);
 const pose=id==='down'?[21,19,76-4.5*inhale-3*lift,54-2*lift,34+3.4*inhale+10*lift,.42-.33*lift,.12+.32*lift]:drawing(path,f);
 const near=fall?[[0,39,16,67],[22,39,16,67],[31,58,39,9],[39,78,22,33],[43,84,16,67],
  [46,84,16,67],[50,94,22,39],[52,98,16,67]]:
  [[0,98,16,67],[22,98,16,67],[31,86,26,41],[40,59,16,67],[92,59,16,67],[102,48,25,44],[113,39,16,67]];
 const far=fall?[[0,70,16,67],[26,70,16,67],[33,102,40,14],[42,120,16,67]]:
 [[0,120,16,67],[44,120,16,67],[53,104,27,45],[63,80,16,67],[103,80,16,67],[113,75,24,62],[119,70,16,67]];
 const arms=[near,far].map(track=>drawing(track,id==='down'?0:f));
 if(id==='down'){
   const angle=67+8*twitch;
   arms[0]=[98+13*(cos(67*R)-cos(angle*R)),16,angle];
 }
 const feet=fall?[stepAt(f,-31,[[35,50,-47,7]]),stepAt(f,-3,[[50,63,-16,12]])]:
 rise?[stepAt(f,-47,[[78,94,-31,12]]),stepAt(f,-16,[[68,82,-3,9]])]:[[-47,8],[-16,8]];
 const vent=fall?win(f,52,58,62,76):rise?.78*win(f,28,33,37,48)+win(f,76,84,91,108):
   .83*win(f,13,28,34,58)+.67*win(f,90,100,114,130);
 const g=body(b,id,f,pose,arms,feet,{floor:lo,vent,
   shift:id==='down'?[[-1.6*inhale,-3.1*inhale-1.7*twitch],[0,-1.9*inhale]]:null,
   blink:fall?max(breath(f,23),ramp(f,46,51)):rise?1-ramp(f,4,17):1-.87*win(f,82,101,117,144),
   eye:round(1-lo),open:fall?.33*win(f,18,26,31,45):rise?.36*win(f,46,53,65,74):0,
   swell:fall?win(f,5,14,20,36)-win(f,48,52,60,81):rise?win(f,4,21,25,39)+win(f,43,52,60,74):1.36*inhale});
 g.grip=[lo*(id==='down'?(.45+.45*cycle):.45),0];
 return g
}
// A one-way ending. Let the hindquarters give out before the reaching
// forearm, then roll the near arm off the ribs as the cheek comes to rest.
function collapse(f,b){
 const sink=ramp(f,40,51),roll=ramp(f,36,63);
 const gasp=win(f,56,65,67,80);
 const pose=drawing([init,
   [10,1,46,48,30,96,.09,.18],[16,-3,46,42,23,96,-.01,.33],
   [23,-8,34,41,19,83,.12,.55],[27,-9,30,39,18,80,.19,.59],
   [32,-4,31,43,23,83,.11,.38],[37,4,32,54,34,72,.23,.24],
   [41,10,34,62,41,63,.34,.29],[45,16,33,70,48,53,.38,.4],
   [47,19,29,76,51,46,.4,.5],[49,22,22,76,55,36,.64,.65],
   [51,22,22,76,55,36,.64,.65],[55,24,19,75,56,28.9,.95,.84],
   [60,24,19.5,74,56,31,1.03,.86],[66,24,19.5,72,56,30,1.08,.87],
   [79,24,19,75,56,29.5,1.18,.91],[93,24,19,76,56,29.35,1.21,.91],
   [106,24,19,76,56,29.3,1.22,.91]],f);
 const near=drawing([[0,39,16,67],[23,39,16,67],[30,33,29,35],[36,24,36,15],
   [43,6,34,49],[49,-9,22,101],[54,-20,16,113],[58,-20,16,113]],f);
 // The palm loses its last tension without dragging across the dirt.
 const angle=113+11*ramp(f,57,88);
 if(f>=54){
   near[0]+=13*(cos(113*R)-cos(angle*R));
   near[2]=angle;
 }
 const far=drawing([[0,70,16,67],[28,70,16,67],[34,87,29,34],[40,103,16,67],
   [43,103,16,67],[47,120,24,31],[49,130,16,67]],f);
 const feet=[stepAt(f,-31,[[17,24,-43,7],[38,47,-58,6]]),
   stepAt(f,-3,[[26,34,-15,12],[49,60,-23,8]])];
 const g=body(b,'death',f,pose,[near,far],feet,{
   floor:sink,blink:Math.max(breath(f,21),.65*win(f,26,32,37,42),ramp(f,42,54)),eye:Math.round(1-ramp(f,10,26)),
   vent:.49*win(f,16,23,28,37)+.95*win(f,61,68,70,78),
   open:.29*win(f,15,25,30,44)+.10*gasp,
   swell:.66*win(f,3,12,15,28)-.6*win(f,41,49,53,62)+gasp,
   shift:[[8*roll,-5*roll-2.1*gasp],[4*roll,-2*roll-gasp]]
 });
 g.resting=roll;
 return g
}
export function groundClip(id,n,start){
 if(endings[id])return Array.from({length:n},(_,f)=>finishCut(id,f,start,body,stepAt));
 if(id==='death')return Array.from({length:n},(_,f)=>collapse(f,start));
 return Array.from({length:n},(_,f)=>id==='haunch'||id==='buckle'?knees(f,id,start):floorSequence(f,id,start))
}