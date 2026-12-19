import {act} from './behavior.js?v=20261219_224021_gemini';
import {terrain,floorY,tailPath} from './habitat.js?v=20261219_224021_gemini';
// The same skeleton and fatigue response are shared by both animals. All coordinates
// are world points (positive y down). Animation time is absolute, including foot locks.
export const {sin,cos,abs,hypot,atan2,PI,min,max,sqrt}=Math;
export const clamp=(t,l=0,h=1)=>min(h,max(l,t)), mix=(a,b,t)=>a+(b-a)*t;
export function smooth(t,l=0,h=1){t=clamp((t-l)/(h-l));return t*t*(3-2*t)}
export const windowed=(t,a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d));
export const add=(p,x,y)=>[p[0]+x,p[1]+y], blend=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)];
export const dist=(p,q)=>hypot(q[0]-p[0],q[1]-p[1]);
export const at=(p,x,y,a,d=1)=>add(p,d*(x*cos(a)-y*sin(a)),x*sin(a)+y*cos(a));
export const hash=n=>{let x=sin(8.103*n+33.351)*71401.53;return x-Math.floor(x)};
export const isMiss=e=>['air','bluff'].includes(e.type),jaw=e=>['bite','catch'].includes(e.type);
export const power={swat:.65,rake:.88,hook:.55,wrap:.17,block:.12,check:.26,ram:1,kick:.94,catch:.57,bite:.86,air:0,bluff:0};
export const opens=e=>['rake','swat','hook','bite','kick','catch'].includes(e.type);
// One visible hit clock. The final stop is released before the next catch,
// including two legs of the same pounce. Key poses must never be skipped.
const clocks=new WeakMap();
function contactClock(s){
 if(clocks.has(s))return clocks.get(s);
 const lead=new Map();
 for(const e of s.events)if(power[e.type]>=.5)lead.set(e.f,power[e.type]>.82?4:2);
 const anchors=new Set([0,s.n-1,...s.events.map(e=>e.f)]);
 for(const [,a,b] of s.jump||[]){anchors.add(a);anchors.add(b)}
 const beats=[...anchors].sort((a,b)=>a-b);
 const poses=Int16Array.from({length:s.n},(_,f)=>f);
 const visible=new Int16Array(s.n);
 for(let i=0;i<beats.length-1;i++){
  let n=beats[i],gap=beats[i+1]-n;
  let stop=min(lead.get(n)||0,Math.floor(gap/2.5));if(!stop)continue;
  const end=min(gap,20),start=min(stop+3,end-stop*1.5);
  for(let j=1;j<end;j++){
   let v=min(j,stop)*(1-smooth(j,start,end));
   poses[n+j]=n+j-Math.round(v)
  }
 }
 let frame=0;
 for(let i=0;i<s.n;i++){
  while(frame<s.n-1&&poses[frame]<i)frame++;
  visible[i]=frame
 }
 const clock={poses,visible};clocks.set(s,clock);return clock
}
export function sourceFrame(s,f,fx){
 const t=clamp(Math.round(f),0,s.n-1);
 return fx?.warp===false?t:contactClock(s).poses[t]
}
export function audibleFrame(s,t){return contactClock(s).visible[clamp(Math.round(t),0,s.n-1)]}
// Pelvis and shoulder height; neck reach and elevation; pitch, muzzle, takeoff,
// planted rear, side fall, supination, forelimb guarding and voluntary crouch.
const poses={
watch:[94,94,51,22,-.03,0],high:[96,101,43,35,-.09,0],snarl:[89,92,56,19,0,1],
stalk:[82,68,58,12,.08,0],creep:[67,45,60,7,.05,0,0,0,0,0,0,1],
load:[66,59,43,13,-.07,.8,0,0,0,0,0,1],low:[84,66,58,4,.12,1],
duck:[89,54,48,-1,.23,.7,0,0,0,0,0,.6],roar:[92,104,45,39,-.26,2],
pull:[78,103,38,25,-.19,1.2,0,.2],hurt:[72,96,36,26,-.23,1.55,0,.21],
run:[95,89,61,13,0,.6],spring:[100,112,55,16,-.05,1.4,14],
fly:[148,154,61,6,.10,1.8,61],pounce:[109,146,47,-3,.25,2,27,.18],
strike:[86,105,50,12,.04,1],brace:[81,93,38,21,.08,1,0,.14],
lean:[93,90,59,6,.09,1.35],brake:[67,75,40,19,.08,1],land:[84,55,54,8,.14,.85],
rise:[86,151,46,21,.03,1,0,.53],rear:[95,194,36,20,0,1.6,0,.88],
tall:[100,208,35,24,-.08,2,0,1],bite:[91,79,63,2,.21,2],
clench:[81,74,59,-1,.19,1],tug:[66,78,44,2,.14,1],
press:[91,68,44,-7,.32,1.84],pin:[76,58,51,-12,.42,1],
slide:[63,41,51,3,.19,1.2,0,0,.28],fall:[53,48,46,8,-.12,1.75,0,0,.53],
side:[34,35,49,5,-.17,1,0,0,1],roll:[36,39,51,12,-.28,1.55,0,0,1,.54],
back:[41,42,42,15,-.61,1.85,0,0,1,1],curl:[51,39,38,19,-.56,1,0,0,1,1,0,1],
kneel:[54,46,47,13,.04,.98,0,0,.12],limp:[88,76,45,23,.04,1,0,0,0,0,1]
};
// Shape-preserving cubic Hermite, extrema have a horizontal tangent.
function curve(rows,t){
 let i=0;while(i+2<rows.length&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h);
 return a.slice(1).map((v,j)=>{
  const m=k=>{if(k<1||k>=rows.length-1)return 0;
   const slope=p=>(rows[p+1][j+1]-rows[p][j+1])/(rows[p+1][0]-rows[p][0]);
   const x=slope(k-1),y=slope(k);return x*y<=0?0:2*x*y/(x+y)};
  return mix(v,b[j+1],u*u*(3-2*u))+u*(1-u)*h*((1-u)*m(i)-u*m(i+1))
 })
}
function channel(s,i){
 let phase=i*.34+.09;
 const rows=s.keys.map(k=>[k[0],k[i+1],...Array.from({length:12},(_,j)=>poses[k[3+i]][j]||0)]);
 const path=Array.from({length:s.n},(_,f)=>curve(rows,f));
 const travel=(f,r)=>(path[min(s.n-1,f+r)][0]-path[max(0,f-r)][0])/(min(s.n-1,f+r)-max(0,f-r));
 const facing=(f,shift=0)=>(i?-1:1)*(s.turn?.[i]||[]).reduce((a,k)=>a*cos(PI*smooth(f+shift,k-22,k+22)),1);
 const track=path.map(([x,h,b,n,y,p,m,fly,up,side,roll,limp,fold],f)=>{
  const lane=(s.depth?curve(s.depth,f)[0]:0)*(i?-1:1);
  const {g:ground,rise,air,u,z}=terrain(s,i,f,x,lane);
  let speed=travel(f,2),yaw=facing(f),face=facing(f,5),dir=yaw<0?-1:1,turn=1-abs(yaw);
  const running=smooth(abs(travel(f,10)),1.95,4.9)*(1-side)*(1-up);
  const moving=smooth(abs(speed),.06,1.55);
  let atNape=0,wounds=[],stun=0,pain=0,leg=0,shock=0,tense=0,roar=0,shove=0;
  let prowl=0,drive=0,jolt=0,receiver=0,release=0,swipe=0,pivot=0,raise=0,toss=0;
  for(const e of s.events){
   const t=f-e.f,w=power[e.type];
   if(e.type==='bite'&&e.to==='neck'&&e.side===1&&i===0)atNape=windowed(t,-23,-10,e.hold+9,e.hold+22);
   if(e.side===i){
    const strength=isMiss(e)?.83:max(.45,w);
    tense=max(tense,windowed(t,-27,-9,e.hold+2,e.hold+16));
    if(jaw(e))m=mix(m,2-smooth(t,0,6),windowed(t,-21,-4,e.hold,e.hold+8));
    let extension=windowed(t,-9,1,5,17)*strength;
    prowl+=windowed(t,-27,-13,-10,0)*strength;
    drive+=extension;
    swipe+=extension*(e.far?-1:1);
    release+=windowed(t,5+e.hold,13+e.hold,14+e.hold,31+e.hold)*strength;
    if(e.type==='rake'||e.type==='swat'||e.type==='air')raise+=strength*windowed(t,-22,-8,-6,5);
    if(e.type==='hook'||e.type==='wrap')pivot+=strength*windowed(t,-11,1,e.hold+4,e.hold+19);
    if(jaw(e)&&e.hold>40)toss+=sin(.214*t)*windowed(t,5,16,e.hold-9,e.hold);
   }else if(t>=0){
    stun+=w*windowed(t,0,4,6,19);
    jolt+=w*windowed(t,0,3,4,12);
    shock+=w*windowed(t,2,9,11,32);
    receiver+=w*windowed(t,5,15,17,37);
    if(opens(e)){
     wounds.push(e);pain+=w*smooth(t,0,19);
     if(e.to==='leg'||e.to==='wrist')leg+=w*windowed(t,8,19,110,250);
    }
    if(jaw(e))shove+=windowed(t,3,12,e.hold,e.hold+9)*sin(t*.24);
   }
  }
  for(const [start,id,dur] of s.calls)if(id===i)roar=max(roar,windowed(f,start-7,start+7,start+dur-10,start+dur+6));
  const fatigued=clamp((s.tired?.74:.04)+.14*pain+.1*f/s.n);
  const breath=sin(f*(s.tired?.169:.098)+i*2.7+.004*f*pain)+.33*cos(.045*f);
  const shake=breath*(1.25+2.35*fatigued);
  const slowMotion=abs(path[f][0]-path[max(0,f-1)][0]);
  phase+=slowMotion/mix(130,215,running)*(1+.23*leg);
  let loop=phase*2*PI,beat=sin(loop*2+.35);
  let run=running*(1-air)*(1-smooth(turn,.001,.34))*smooth(h,57,85)*smooth(b,46,76);
  let flex=(.5+.5*cos(loop))*run;
  let free=(1-side)*(1-up*.55),grounded=free*(1-air);
  if(s.ledge&&i===0){
   // Control the centre of the flight with one arc, independently of the paw reach.
   let lead=windowed(f,95,108,138,154);
   h=mix(h,95-12*cos(u*PI),lead);b=mix(b,107+19*cos(u*PI),lead);
   if(f<103)fly=0;else fly=rise;
  }else if(s.jump){h=mix(h,91-11*cos(u*PI),air);b=mix(b,99+14*cos(u*PI),air);fly=rise;}
  h+=rise;b+=rise;
  b+=shake+grounded*(3.5*beat*moving+run*(6*cos(2*loop)-7*sin(loop))-11*prowl+5*drive-7*release);
  h+=breath*.91+grounded*(3.8*sin(2*loop-1)*moving+run*(6*cos(2*loop)+7*sin(loop))-9*prowl-6*flex+3.5*release);
  b+=((s.slope?5.7*dir:0)+8*raise+4*roar-8*receiver+3.6*shove-9*leg*(.65+.35*beat))*free;
  h+=(-(s.slope?5.7*dir:0)-6*receiver+2.5*pivot)*free;
  if(up>.01){
   b+=up*(drive*9-prowl*19-13*shock+6*sin(.099*f+i*3));
   h+=up*(-4*prowl-6*receiver+5*sin(.13*f+3*i));
   x+=(i?1:-1)*(s.id==='last'?14:s.id==='tower'?26:4)*up;
  }
  if(s.id==='chase'&&i===1)b+=17*windowed(f,65,75,79,94);
  if(s.id==='rush')b=mix(b,94,windowed(f,115,125,128,143));
  if(s.id==='clinch'&&!i)b-=18*windowed(f,170,187,193,208);
  if(s.id==='slip'&&i===1){let trip=windowed(f,101,130,153,194);b-=9*trip;h+=7*trip}
  h=max(33,h);b=max(34,b);
  h=min(106+max(fly,0),h);b=min(100+max(fly,0)+up*132,b);
  if(s.id==='heels'&&i===0){
   const arc=windowed(f,190,216,252,273);
   const recoil=windowed(f,218,224,225,236)+windowed(f,247,254,257,268);
   b=mix(b,119+14*recoil-13*windowed(f,223,233,236,245),arc);h=mix(h,91-11*recoil,arc);
   p+=arc*(.28-.55*recoil);up=arc*.29;
  }
  let len=(i?124:126)-13*fold-20*flex-10*side-27*up**2-42*roll-14*up;
  len+=free*(3.6*drive-4*prowl+6*air-7*receiver-4.5*release);
  const bounce=up*(9*sin(.118*f+i*PI)+7*swipe);
  const shift=up*3-roll*9+3*air;
  const hip=[x-facing(f,-2)*(len*.5-shift+5.6*receiver+5*prowl)+dir*bounce*.39,ground-h-turn*10];
  const shoulder=[x+facing(f,1)*(len*.5+shift+(drive*7-5.5*prowl-7*shock+4*release)*free+5*pivot)+dir*bounce,ground-b+turn*4];
  const sideLook=clamp(.065*swipe+roar*.11+leg*.04,0,.14);
  m=max(m,2*roar,1.62*stun,tense*.77);
  p+=.034*breath-.27*stun+.055*shove-.21*roar+.078*swipe-.12*raise+.14*release+.06*toss;
  let head=add(shoulder,face*(n+3*roar-12*stun-2*fatigued+5*drive-6*prowl-4*toss),-y-shake*.87-10*jolt-6*roar+5*fatigued+3*shove-5*raise+5*release+6*toss);
  head[1]=min(head[1],ground-(i?43:34));
  if(s.id==='pass'){
   let vault=windowed(f,80,99,123,151);
   head[1]-=i===1?29*vault:-8*vault;
   p+=(i===1?-.17:.12)*vault
  }
  if(atNape>0){
   head[0]=mix(head[0],shoulder[0]+dir*72,atNape);
   head[1]=mix(head[1],ground-34,atNape)
  }
  if(s.id==='rush'){
   const brace=windowed(f,89,111,142,166);head=add(head,-dir*17*brace,(i?-28:14)*brace);p+=(i?.23:-.1)*brace
  }
  const a=atan2(shoulder[1]-hip[1],max(1,abs(shoulder[0]-hip[0])));
  const arch=-4-12*flex-8*fold-10*up+roll*5+breath*1.2-5*prowl+3*air+3*shock;
  const spine=add(blend(hip,shoulder,.47),sin(a)*arch*dir,cos(a)*arch);
  return {f,i,x,atNape,slope:s.slope,shelf:s.shelf,shadowY:s.ledge&&i===0?(x<s.ledge[0]?-s.ledge[1]:0):ground,d:dir,yaw,turn,face,sideLook,h,b,up,side,roll,fly,air,u,limp:max(limp,leg),fatigue:fatigued,fold,
   arch,spine,hip,shoulder,head,a,p,m,stun,shock,tense,roar,wounds,speed,running,moving,phase,flex,breath,ground,depth:1+lane*.046,z,
   drive,prowl,release,swipe,raise,feet:[],pads:[],limbs:[],hand:[0,0,0,0],claws:[0,0,0,0]};
 });
 return track
}
// Feet have a stance interval followed by a swing with toe clearance. During a
// gallop the two pairs cycle separately. Front and hind feet switch load on the
// two different sides of the spine's compression, with the lead paw offset.
const foreCycle=[[0,-45,31],[.14,-21,56],[.29,51,57],[.41,77,39],[.51,50,0],[.79,-17,0],[.91,-38,13],[1,-45,31]];
const hindCycle=[[0,48,12],[.075,34,0],[.265,-14,0],[.37,-62,21],[.5,-84,51],[.63,-74,67],[.81,7,60],[.93,43,27],[1,48,12]];
function stepFeet(track,k,s){
 const hind=k>=2,far=k%2,stagger=(far?-1:1)*(hind?-15:16),last=track.length-1;
 const neutral=c=>{
  const close=hind?smooth(88-c.h,0,38):smooth(86-c.b,0,42);
  const spread=hind?-4-25*close+11*c.up-5*c.prowl:3+48*close+4*c.tense;
  const base=(hind?c.hip:c.shoulder);
  return base[0]+(spread+stagger*(1+.44*c.up))*c.yaw+(far?-20:20)*c.turn
 };
 // Hind, ipsilateral fore, opposite hind, opposite fore. A 63% stance
 // gives diagonal overlap and leaves one hind pad available in a rear.
 let beat=0,targets=[],paws=[];
 const phase0=[.75,.25,0,.5][k]+.145+track[0].i*.179;
 for(let f=0;f<=last;f++){
  const c=track[f],prev=track[max(0,f-1)];
  let v=abs(c.x-prev.x),pitch=abs(c.b-prev.b)+abs(c.h-prev.h);
  beat+=clamp(.012+v*.0046+abs(prev.yaw-c.yaw)*.47+pitch*.001,.012,.057);
  targets.push(beat+phase0)
 }
 let start=0;
 while(start<last+1){
  let idx=Math.floor(targets[start]),end=start;
  let retract=0;
  for(let q=start;q<=last&&targets[q]<idx+.78;q++)retract=max(retract,-track[q].speed*track[q].yaw);
  const stance=.635-.30*smooth(retract,4,9);
  while(end<last&&targets[end+1]<idx+stance)end++;
  if(targets[start]<idx+stance){
   let mid=Math.round((start+end)/2);
   let anchor=neutral(track[mid]);
   paws.push({a:start,b:end,x:anchor});
   start=end+1
  }
  while(start<=last&&targets[start]<idx+1)start++
 }
 if(!paws.length||paws[0].a>0)paws.unshift({a:0,b:0,x:neutral(track[0])});
 if(paws.at(-1).b!==last)paws.push({a:last,b:last,x:neutral(track[last])});
 let key=0;
 for(let f=0;f<track.length;f++){
  const c=track[f],{d,running:run,ground:g,up,side,roll,air,yaw}=c,z=far?-5:0;
  const src=hind?c.hip:c.shoulder;
  while(key<paws.length-1&&paws[key+1].a<=f)key++;
  const a=paws[key],b=paws[min(paws.length-1,key+1)];
  const swing=f<=a.b?0:(f-a.b)/max(1,b.a-a.b),sweep=sin(PI*swing);
  const arc=clamp(abs(b.x-a.x)*.23+3,5,25);
  let x=mix(a.x,b.x,smooth(swing))+(hind?1:-1)*yaw*3.5*sweep**2;
  let y=g+z-arc*sweep**1.1;
  if((s.slope||s.shelf))y+=floorY(c,x)-floorY(c,c.x);
  if(s.id==='slip'&&c.i===1&&!hind){
   let slip=windowed(f,103+far*5,128+far*4,144,168);
   x=mix(x,src[0]+yaw*(90-far*28),slip);y=mix(y,g+z,slip)
  }
  const stand=max(smooth(c.b-c.fly,100,152),smooth(up,.035,.46));
  const dirSpeed=(track[min(last,f+9)].x-track[max(0,f-9)].x)/18;
  const fast=smooth(run,.26,.98)*smooth(dirSpeed*yaw,.9,3.25)*(1-c.turn)*(1-side)*(1-stand)*(1-air)*(1-smooth(c.fly,2,18))*smooth(c.h,53,78)*smooth(c.b,46,75);
  if(fast>0){
   const [dx,H]=curve(hind?hindCycle:foreCycle,(c.phase+(far?.122:0))%1);
   [x,y]=blend([x,y],add(src,yaw*dx,max(39+far*4,g+z-src[1]-H)),fast)
  }
  const float=s.jump?air:clamp(c.fly/24);
  if(hind){
   let coil=smooth(c.u,.41,.85),drop=smooth(c.u,.69,1);
   let tip=add(src,yaw*(-103+27*far+(123-far*44)*coil),47+23*far+26*coil+8*drop);
   if(!s.jump)tip=add(src,yaw*(-68+25*far+25*c.flex),min(76,abs(src[1]-g)-6));
   [x,y]=blend([x,y],tip,float);
  }else{
   let reach=sin(.106*f+far*2.7+c.i*2.3),spread=sin(.143*f+far*3.15);
   let fan=add(src,yaw*(72+12*reach+9*up-12*far),53+22*far-71*up+37*spread-22*c.drive);
   [x,y]=blend([x,y],fan,stand);
   let stretch=smooth(c.u,.05,.32),drop=smooth(c.u,.63,.94);
   let t=add(src,yaw*(62+49*stretch-24*far-65*drop),64+16*far-29*stretch+47*drop);
   if(!s.jump)t=add(src,yaw*(80-far*23),36+27*far);
   [x,y]=blend([x,y],t,float);
   if(!far)[x,y]=blend([x,y],add(src,yaw*(37-8*sin(f*.114)),39+5*c.breath),clamp(c.limp)*(1-stand)*(1-float));
  }
  // Swing the feet clear around the side of the chest during a fall. The rear
  // tucks up before the heel rakes; it never passes through the hip.
  if(side>.001){
   let sq=sin(f*.133+k*3.2),r=roll;
   let trail=hind?(-70+29*far+8*sq):(84-28*far+9*sq);
   let low=add(src,yaw*trail,g-src[1]+z-4-(far?6:0)-9*abs(sq));
   let lift=add(src,yaw*((hind?49:52)-16*far+18*sq-17*c.fold),-(hind?76:62)+13*cos(f*.155+k*2.9)+20*c.fold);
   let cross=blend(low,lift,r);
   if(hind){cross[0]-=yaw*36*sin(PI*r);cross[1]-=57*sin(PI*r)}
   else cross[0]+=yaw*14*sin(PI*r);
   [x,y]=blend([x,y],cross,side);
   // Swing clear of the greater trochanter on the way back to support.
   if(hind&&far)x-=yaw*42*sin(PI*side)**2*smooth(r,.06,.51);
  }
  let terrainY=g+z+((s.slope||s.shelf)?floorY(c,x)-floorY(c,c.x):0);
  c.feet[k]=[x,min(terrainY,y)];
  c.pads[k]={y:terrainY,plant:false,swing,fast,air:float,fixed:!swing&&fast<.001&&side<.001&&float<.001&&(hind||stand<.001&&(far||c.limp<.01))};
 }
}
export function landmark(c,key){
 const {d,head,shoulder:b,hip:h,p,spine:o}=c;
 switch(key){
 case 'muzzle':return at(head,31,12,p,d);
 case 'face':return at(head,13,2,p,d);
 case 'crest':return add(b,d*9,-25);
 case 'neck':return add(blend(b,head,.31-.20*c.atNape),0,-15-10*c.atNape);
 case 'chest':return add(b,15*d,11);
 case 'leg':return add(b,d*2,31);
 case 'wrist':return c.feet[0];
 case 'rump':return add(h,-d*4,3);
 case 'flank':return add(o,d*9,3);
 case 'belly':return add(b,-d*13,24);
 }
 throw Error(key)
}
function guide(pair,e,f){
 const r=f-e.f;if(r< -28||r>e.hold+34)return;
 const a=pair[e.side],b=pair[1-e.side],d=a.d,kind=e.type;
 let pt=landmark(b,e.to);
 if(jaw(e)){
  if(kind==='catch')return;
  const strength=windowed(r,-13,0,e.hold,e.hold+16);
  if(e.to==='neck')a.p=mix(a.p,(a.i?.65:.47)+.083*sin(r*.228)*windowed(r,4,11,e.hold-13,e.hold),strength);
  const origin=at(pt,-31,-12,a.p,d);
  a.head=blend(a.head,origin,strength);a.lock=strength;
  return
 }
 if(kind==='ram'||kind==='bluff')return;
 const k=(kind==='kick'?2:0)+e.far,src=k>1?a.hip:a.shoulder;
 const low=kind==='hook'||kind==='wrap',brace=kind==='block',air=kind==='air',kick=k>=2;
 const speed=brace?11:low?10:kick?7:8,hold=e.hold;
 let wind=smooth(r,e.type==='swat'&&e.f===255?-19:mix(-25,-18,a.up),-speed),whip=smooth(r,-speed,0);
 let cross=smooth(r,hold+1,hold+11),release=smooth(r,hold+11,hold+28-8*a.up);
 if(air){
  const lift=clamp(b.head[1]-src[1]-66,-66,-30);
  pt=add(src,d*93,lift);
 }
 let pre=add(src,d*(low?50:49+16*smooth(a.b,41,73)),low?42:-16+10*a.breath);
 let through=add(src,d*(low?55:75),low?-29:52);
 if(kind==='wrap'){pre=add(src,35*d,34);through=add(src,71*d,24)}
 if(brace){pre=add(src,d*31,42);through=add(src,d*47,28)}
 if(kick){pre=add(src,11*d,-69);through=add(src,64*d,-45)}
 if(a.air>0&&!kick)pre=blend(pre,add(src,d*(112-21*e.far),34+23*e.far),a.air);
 if(a.air>0&&a.i===0&&e.f>=146&&e.f<=150){
  pre=add(src,d*(99-17*e.far),-7-14*e.far);
  whip=smooth(r,-5,0)
 }
 if(a.up>.2&&!brace)pre=blend(pre,add(src,d*(low?65:76),low?37:-43),a.up);
 if(a.roll>.3&&!kick){pre=blend(pre,add(src,d*21,-65),a.roll);through=blend(through,add(src,d*86,-34),a.roll)}
 let target=blend(pre,pt,whip);
 // Lift with a curved path and shorten the power stroke. Never interpolate back
 // through the original planted foot between cocking the paw and releasing it.
 let arc=sin(PI*whip);
 target[0]+=d*(kick?3:17)*arc;
 target[1]+=(kick?-11:low?9:brace?-6:-26)*arc;
 target=blend(target,through,cross);
 target[0]+=d*13*sin(PI*cross);
 let amt=wind*(1-release)*(1-(a.pads[k].lock||0));
 if(!amt)return;
 let tip=blend(a.feet[k],target,amt);
 if(!kick){tip[0]+=a.d*(low?24:31)*sin(PI*amt);tip[1]-=9*sin(PI*amt)}
 tip[1]=min(tip[1],a.ground-1);
 a.feet[k]=tip;
 a.hand[k]=max(a.hand[k],amt);
 a.claws[k]=max(a.claws[k],smooth(r,-speed-2,-1)*(1-smooth(r,hold+6,hold+21))*(brace?.28:1));
 a.pads[k].mode=kind;
 a.pads[k].lock=max(a.pads[k].lock||0,windowed(r,-speed,0,hold+1,hold+11));
}
// Upper, lower and distal links. Near and far legs share the same fixed bind.
// Endpoints and elbow poles are separated before the inverse solution. An inward
// step rotates the upper arm toward the lens, the forearm back toward the chest.
const foreLinks=[41,42,20],hindLinks=[42,45,26];
function bones(c,k){
 const hind=k>1,far=k%2,d=c.d,datum=c.pads[k],g=datum.y,active=c.hand[k];
 const links=hind?hindLinks:foreLinks,[L,M,P]=links,T=L+M+P;
 let foot=c.feet[k],base=hind?c.hip:c.shoulder;
 let pro=clamp(d*(foot[0]-base[0])/(hind?58:65),-1,1);
 let reach=max(active,c.roll,smooth(g-foot[1],4,59));
 const offset=(far?-4:4)+pro*(hind?6:10);
 let src=add(base,c.yaw*offset+c.turn*(far?-21:21),-(far?3:0)-(hind?0:3.6*pro)-3*active+1.3*c.breath);
 let r=dist(src,foot),lim=T-1.15;
 // Ease the last few degrees of extension by letting the girdle travel early.
 const prepareDrive=clamp((r-lim+13)/14);
 if(prepareDrive>0){
  let move=min(4.5,(r-lim+13)**2/52);
  src=blend(src,foot,move/r);r-=move
 }
 // Protract or retract the shoulder girdle on the ribs before a loaded step.
 if(r>lim){
  let len=min(r-lim,hind?10:11+16*active);
  src=blend(src,foot,len/r);r-=len;
  if(r>lim){foot=blend(src,foot,lim/r);r=lim}
 }
 let dx=foot[0]-src[0],dy=foot[1]-src[1];
 const pole=(hind?-1:1)*d;
 const pitch=smooth(g-foot[1],2,39)*(1-(datum.lock||0));
 const crouch=smooth(89-(g-src[1]),0,50);
 let joint=hind?.996+.45*crouch+.24*pitch:mix(-.16+.11*pro,.74,pitch)+.08*crouch;
 // The hock comes forward under load. The wrist is almost straight at footfall.
 joint=mix(joint,hind?.21:.034,smooth(r/T,hind?.77:.79,.989));
 const maxPitch=acosSafe(((r-L)**2-M*M-P*P)/(2*M*P));
 joint=clamp(joint,-maxPitch*.95,maxPitch*.95);
 const maxBend=(hind?117:121)*PI/180;
 const b0=atan2(P*sin(joint),M+P*cos(joint)),q0=hypot(M+P*cos(joint),P*sin(joint));
 const minD=sqrt(max(0,L*L+q0*q0+2*L*q0*cos(maxBend-b0)));
 // Rotate all three links out of the sagittal plane when a paw tucks. Their
 // depth excursions alternate; a folded carpus does not detach from the elbow.
 // The independent z channel is retained for the fixed-length audit.
 let r0=max(.001,r);
 let proj=min(1,r0/minD),alpha=sqrt(max(0,1-proj*proj));
 let across=(far?-1:1)*(hind?-1:1),z=across*alpha;
 const orient=atan2(dy,dx),R=proj*q0;
 let A=proj*L;
 const beta=acosSafe((r*r-A*A-R*R)/(max(.00001,2*A*R)));
 const first=atan2(R*sin(beta),A+R*cos(beta));
 // Near a frontal turn, compress the bend in projection instead of swapping
 // its direction in a single frame. Rotate the pole about the endpoint axis.
 let elbow=first,mid=first-beta-b0,end=mid+joint;
 const ex=dx/r0,ey=dy/r0;
 let width=(1-smooth(c.turn,0,.975))*(1-.31*c.side);
 // Swivel toward the viewer to make room for the palm against the ground.
 let Ys=[src[1]+L*proj*ey*cos(elbow),foot[1]-P*proj*ey*cos(end)];
 let kA=L*proj*ex*sin(elbow)*pole,wA=-P*proj*ex*sin(end)*pole;
 let Xs=[src[0]+L*proj*ex*cos(elbow),foot[0]-P*proj*ex*cos(end)];
 const site=(k,x,y)=>(c.slope||c.shelf)?min(floorY(c,x),floorY(c,y))-(far?5:0)-5:g-5;
 const kG=site(0,Xs[0],Xs[0]-L*proj*ey*sin(elbow)*pole);
 const wG=site(1,Xs[1],Xs[1]+P*proj*ey*sin(end)*pole);
 if(kA>0)width=min(width,max(.08,(kG-Ys[0])/kA));
 if(wA>0)width=min(width,max(.08,(wG-Ys[1])/wA));
 width=clamp(width);
 const vector=(a,l,near)=>{
  let u=proj*l*cos(a),v=proj*l*sin(a)*width*pole;
  let dz=across*near*l*sqrt(max(0,1-proj**2*(cos(a)**2+(sin(a)*width)**2)));
  return [ex*u-ey*v,ey*u+ex*v,dz]
 };
 const u=vector(elbow,L,1),v=vector(mid,M,-1),w=vector(end,P,1);
 const knee=add(src,u[0],u[1]),wrist=add(foot,-w[0],-w[1]);
 const depth=[0,u[2],u[2]+v[2],u[2]+v[2]+w[2]];
 datum.plant=abs(g-foot[1])<.21&&active<.01&&c.side<.12&&c.air<.01;
 c.feet[k]=foot;
 return {src,knee,wrist,foot,far,hind,k,reach,claws:c.claws[k],links,depth,
   flexion:beta+b0,distal:joint,swivel:width,
   angle:atan2(w[1],d*w[0])}
}
function acosSafe(q){return Math.acos(clamp(q,-1,1))}
function sidestep(s,pair,f){
 const [t,l]=pair,dx=l.head[0]-t.head[0],dy=l.head[1]-t.head[1];
 const separation=dist(l.head,t.head);
 if(separation>62)return;
 let side=1;
 if(s.id==='reversal')side=1-2*smooth(f,201,253);
 if(s.id==='rush')side=-1;
 let pin=['vault','mane','heels','slip','clinch','reversal','rush'].includes(s.id);
 let v=smooth(62-separation,0,22),push=clamp((62-separation)*.52,0,18);
 if(s.id==='rush')v*=windowed(f,72,102,176,199);
 if(pin&&abs(dx)<55){
  // In a clinch the two muzzles go over and under. A locked jaw keeps its grip.
  let high=side>0?t:l,low=side>0?l:t;
  let reach=(1-smooth(abs(dx),28,55))*abs(side)*v;
  let lift=clamp(48-(low.head[1]-high.head[1]),0,42)*reach;
  high.head[1]-=lift*(1-(high.lock||0))*.86;
  low.head[1]=min(low.ground-(low.i?39:32),low.head[1]+lift*(1-(low.lock||0))*.28);
  high.p+=.17*reach*v*(1-(high.lock||0));
  low.p-=.18*reach*v*(1-(low.lock||0));
  push*=1-.67*reach;
 }
 if(s.id==='pass')push*=1-windowed(f,70,89,157,180);
 for(let a of pair){
  let q=1-(a.lock||0);
  a.head[0]-=push*a.yaw*q;
 }
}
// Rear and grapple choreography. Each knot records both sets of load-bearing
// hip / shoulder heights and their separation. The hips trail the uphill shove,
// with the spine arc returning the impulse before the other animal extends.
const pivots={
 tower:[
 // F   T hip/shoulder   L hip/shoulder   gap   balance
 [89,72,70,84,91,119,0],[103,93,163,69,82,137,2],
 [112,101,204,66,109,110,11],[122,87,186,72,151,93,15],
 [130,94,195,96,188,113,1],[135,104,218,92,188,122,-8],
 [142,89,183,67,138,119,12],[152,63,133,87,183,104,8],
 [161,72,149,104,214,109,-15],[169,74,153,90,193,100,-19],
 [180,94,201,68,144,106,9],[191,101,216,72,164,110,21],
 [199,88,180,72,153,101,23],[206,76,145,94,192,112,8],
 [211,71,142,101,213,121,-7],[218,84,165,78,162,110,-17],
 [227,101,207,65,132,97,13],[232,95,184,69,119,103,29],
 [241,88,154,62,87,127,33],[254,81,136,84,95,133,0]
 ],
 last:[
 [148,69,65,86,72,137,0],[162,63,101,92,190,105,-12],
 [174,86,170,100,209,106,-22],[181,96,205,93,177,117,4],
 [193,82,164,100,216,114,-11],[201,65,121,78,164,105,-17],
 [212,95,194,70,144,100,14],[220,98,213,75,155,98,26],
 [232,84,155,94,203,119,4],[238,67,121,77,151,108,-9],
 [248,96,192,66,103,89,25],[254,85,146,70,83,109,36],
 [262,76,97,61,72,127,21],[274,77,56,56,52,126,0]
 ]
};
function rearFootwork(s,tracks){
 const path=pivots[s.id];if(!path)return;
 for(let f=path[0][0];f<=path.at(-1)[0];f++){
  const [ht,bt,hl,bl,gap,balance]=curve(path,f);
  const mid=(tracks[0][f].x+tracks[1][f].x)*.5+balance;
  const m=windowed(f,path[0][0],path[0][0]+18,path.at(-1)[0]-14,path.at(-1)[0]);
  for(let i=0;i<2;i++){
   const c=tracks[i][f],d=c.d;
   const h=(i?hl:ht)+.68*c.breath-2*c.shock;
   const b=(i?bl:bt)+1.1*c.breath-3*c.shock;
   const span=sqrt(max(1570,127**2-(b-h)**2));
   let sh=mid-gap*.5*d;
   const shoulder=blend(c.shoulder,[sh,c.ground-b],m);
   const hip=blend(c.hip,[sh-d*span,c.ground-h],m);
   let back=smooth(b-h,55,108);
   let head=add(shoulder,d*(41-9*back-11*c.prowl-12*c.stun+6*c.drive+3*sin(f*.16+i*3.3)),-18-16*c.stun+9*c.drive+8*sin(f*.13+2.9*i));
   c.head=blend(c.head,head,m);
   c.hip=hip;c.shoulder=shoulder;c.h=c.ground-hip[1];c.b=c.ground-shoulder[1];
   c.up=mix(c.up,smooth(b-h,16,105),m);
   c.x=(hip[0]+shoulder[0])*.5;
   c.a=atan2(shoulder[1]-hip[1],max(1,abs(shoulder[0]-hip[0])));
   c.spine=add(blend(hip,shoulder,.47),sin(c.a)*c.arch*d,cos(c.a)*c.arch);
   c.p+=m*(-.14*back-.16*c.stun+.12*c.drive+.13*sin(f*.142+i*PI));
   c.running*=1-m;
  }
 }
 for(let track of tracks)for(let c of track){
  c.speed=(track[min(track.length-1,c.f+2)].x-track[max(0,c.f-2)].x)*.25
 }
}
// Reserve negative space around the two profiles when bodies overlap. A muzzle
// locked on the neck follows the corrected target, including the target's recoil.
function faces(s,pair,f){
 const [a,b]=pair;
 if(s.id==='pass')return;
 let bite=s.events.find(e=>e.type==='bite'&&f>=e.f-13&&f<e.f+e.hold+16);
 let headroom=(c,h)=>max(0,c.ground-(c.i?41:33)-h[1]);
 if(bite){
  const u=pair[bite.side],v=pair[1-bite.side],k=u.lock||0;
  let h=dist(u.head,v.head);
  let separation=clamp((59-h)*.86,0,30)*k;
  if(bite.to==='neck'){
   const down=min(headroom(v,v.head),separation*.79);
   const left=min(75-dist(v.head,v.shoulder),separation*1.12);
   v.head=add(v.head,v.d*max(0,left),down);
   v.p+=.13*k;
  }else if(bite.to==='leg'||bite.to==='chest'){
   v.head=add(v.head,-v.d*separation*.51,-separation);
   v.p-=.21*k;
  }
  let grip=at(landmark(v,bite.to),-31,-12,u.p,u.d);
  u.head=blend(u.head,grip,k)
 }
 let length=dist(a.head,b.head),prox=clamp((69-length)/22);
 if(!prox)return;
 const press=clamp(62-length,0,54)*prox;
 const release=1-max(a.lock||0,b.lock||0);
 let top=s.id==='rush'?b:a;
 if(s.id==='reversal'&&f>230)top=b;
 const exchange=s.id==='reversal'?windowed(f,172,197,239,274):0;
 let slope=s.id==='reversal'?1-2*smooth(f,205,252):top===b?-1:1;
 if(s.id==='tower'||s.id==='last')slope=clamp((b.head[1]-a.head[1])/29,-1,1);
 if(s.id==='clinch'&&f>212)slope=1;
 let w=press*release;
 for(let c of pair){
  let bias=(c.i?1:-1)*slope;
  let clear=clamp((b.head[0]-a.head[0]+8)/42,.17,1);
  let x=-(w*.58*clear+w*.63*exchange)*c.d,y=w*bias*(bias<0?.8:.27);
  c.head=add(c.head,x,min(headroom(c,c.head),y));
  let len=dist(c.head,c.shoulder);
  if(len>85&&!(c.lock>.01))c.head=blend(c.shoulder,c.head,85/len)
 }
}
function followHeads(s,tracks){
 for(let track of tracks){
  const offsets=track.map(c=>{
   const span=dist(c.head,c.shoulder);
   let q=span>76?blend(c.shoulder,c.head,76/span):c.head;
   return [q[0]-c.shoulder[0],q[1]-c.shoulder[1]]
  });
  for(let c of track){
   const s0=offsets[c.f],m=max(0,c.f-3),n=min(track.length-1,c.f+3);
   let abrupt=smooth(dist(offsets[m],offsets[n]),16,54);
   let sx=0,sy=0;
   for(let k=-4;k<=4;k++){
    let pt=offsets[clamp(c.f+k,0,track.length-1)],w=(5-abs(k))/25;
    sx+=pt[0]*w;sy+=pt[1]*w
   }
   const q=blend(s0,[sx,sy],.34+.66*abrupt);
   c.head=add(c.shoulder,q[0],q[1]);
   c.head[1]=min(c.head[1],c.ground-(c.i?41:33))
  }
 }
 for(let e of s.events){
  if(e.type!=='bite')continue;
  for(let f=max(0,e.f-13);f<=min(s.n-1,e.f+e.hold+16);f++){
   const c=tracks[e.side][f],victim=tracks[1-e.side][f];
   const pos=at(landmark(victim,e.to),-31,-12,c.p,c.d);
   c.head=blend(c.head,pos,(c.lock||0)**2)
  }
 }
}

// Contact poses which have to read under the opposing mane. These adjustments
// precede the paw-target pass, so a moving cheek is still the target on contact.
function faceBlocking(s,t){
 for(let c of t){
  const f=c.f;
  if(s.id==='rush'){
   const avoid=windowed(f,111,124,130,144);
   if(!c.i){
    c.head=blend(c.head,add(c.shoulder,19+7*c.breath,26+7*c.stun),avoid);
    c.p+=.185*avoid;
    c.sideLook=max(c.sideLook,.47*avoid);
   }else{
    c.head=add(c.head,4*avoid,-21*avoid);c.p-=.104*avoid
   }
  }
  if(s.id==='tower'){
   const cover=max(windowed(f,140,150,162,176),windowed(f,193,202,213,222));
   const upright=windowed(f,104,118,232,247);
   if(!c.i){
    // Dip under the cross. The head occupies the near plane between paws.
    c.head=add(c.head,-7*upright+5*cover,15*cover-6*upright);
    c.sideLook=max(c.sideLook,.51*cover);
    c.p+=.12*cover
   }else{
    c.head=add(c.head,8*upright+5*cover,-6*upright);
    c.p+=.064*upright
   }
  }
  if(s.id==='clinch'&&!c.i){
   const look=windowed(f,73,95,204,232);
   c.head=add(c.head,-26*look-8*windowed(f,109,140,188,220),-5*look);
   c.p+=.32*look;
   c.sideLook=max(c.sideLook,.38*windowed(f,128,145,169,186))
  }
  if(s.id==='heels'&&!c.i){
   const recoil=windowed(f,180,212,254,273);
   const turn=windowed(f,222,232,244,259);
   c.head=add(c.head,-9*recoil+15*turn,-(36+8*c.shock)*recoil+7*turn);
   c.sideLook=max(c.sideLook,.48*turn);
   c.p+=.27*recoil;
  }
 }
}
// Leave room for the kick: bring the non-striking heel back toward the hip,
// then catch the other heel on the return. The kicking paw keeps the target.
function legBlocking(s,t){
 if(s.id!=='heels')return;
 for(const c of t){
  const f=c.f;
  if(f<171||f>286)continue;
  if(c.i){
   const push=windowed(f,221,232,242,252);
   const coil=windowed(f,201,211,221,232);
   for(const k of [2,3]){
    const u=(1-c.hand[k])*(k===3?coil:windowed(f,229,239,253,269));
    if(u>0)c.feet[k]=blend(c.feet[k],add(c.hip,k===2?20+16*push:13-7*sin(f*.3),k===2?-58-10*cos(f*.27):-73-8*cos(f*.22)),u*.92);
   }
   const x=windowed(f,180,203,247,272);
   c.feet[1]=blend(c.feet[1],add(c.shoulder,-86+14*push,-35+7*sin(f*.165)-18*push),x);
  }else{
   // The tiger braces to one side of the head. Withdraw it after the second
   // push and separate the supporting elbow from the airborne rear paw.
   let v=windowed(f,180,203,251,276);
   let tip=add(c.shoulder,-57-15*c.shock,73+6*sin(f*.17));
   tip[1]=min(-14,tip[1]);
   c.feet[0]=blend(c.feet[0],tip,v);
  }
 }
}
// Filter swing targets, never solved elbows. Recover contiguous contact intervals
// as world-space pins. Attack targets and a deliberate skid are carried separately.
function walkingPins(s,track,k){
 const hind=k>=2,gap=c=>c.pads[k].y-c.feet[k][1];
 const unlocked=c=>c.hand[k]<.001&&c.side<.15&&c.air<.025&&c.fly<1&&c.turn<.05;
 const slip=c=>s.id==='slip'&&c.i===1&&!hind&&c.f>102&&c.f<161;
 const support=track.map(c=>unlocked(c)&&c.pads[k].fixed&&!slip(c));
 const raw=track.map(c=>c.feet[k].slice());
 for(let f=0;f<track.length;f++){
  const c=track[f],q=c.pads[k],weight=1-(q.lock||0);
  if(weight<=0)continue;
  let p=[0,0],n=0;
  for(let j=-5;j<=5;j++){
   let v=raw[clamp(f+j,0,track.length-1)],w=6-abs(j);
   p=add(p,v[0]*w,v[1]*w);n+=w
  }
  let mixed=blend(raw[f],[p[0]/n,p[1]/n],weight);
  mixed[1]=support[f]?q.y:min(q.y,mixed[1]);
  c.feet[k]=mixed
 }
 for(let f=0;f<track.length;f++){
  if(!support[f])continue;
  let last=f;
  while(last+1<track.length&&support[last+1]&&abs(raw[last+1][0]-raw[f][0])<30)last++;
  const a=track[f],b=track[last];
  const anchor=(raw[f][0]+raw[last][0])*.5;
  let delta=anchor-a.feet[k][0],end=anchor-b.feet[k][0];
  for(let j=f;j<=last;j++){
   let c=track[j],v=c.pads[k];
   if((s.slope||s.shelf))v.y=c.z+floorY(c,anchor)-(k%2?5:0);
   c.feet[k]=[anchor,v.y]
  }
  for(let r=1;r<=7;r++){
   for(let sign of [-1,1]){
    let j=sign===1?last+r:f-r;
    if(j<0||j>=track.length||support[j])continue;
    let c=track[j],weight=(1-smooth(r,0,8))*(1-(c.pads[k].lock||0));
    c.feet[k][0]+=(sign<0?delta:end)*weight;
    if(r<=4&&c.running>.1&&c.air===0&&c.hand[k]<.01)c.feet[k][1]=mix(c.feet[k][1],c.pads[k].y,(1-smooth(r,0,5))*.78)
   }
  }
  f=last
 }
}
// The ground pass may have transferred support from one diagonal to the other.
// Lock this second set of stance intervals as well, blending into the free swing.
function finalLocks(s,track,k){
 const contact=track.map(c=>abs(c.feet[k][1]-c.pads[k].y)<1.3&&c.side<.29&&(c.air<.04||c.pads[k].floorPin)&&c.hand[k]<.019&&!(s.id==='slip'&&c.i===1&&k<2&&c.f>=103&&c.f<=161));
 for(let i=0;i<track.length;i++){
  if(!contact[i])continue;
  let end=i;while(end+1<track.length&&contact[end+1])end++;
  const pos=track.slice(i,end+1).map(c=>c.feet[k][0]).sort((a,b)=>a-b);
  let centre=pos[Math.floor(pos.length/2)],l=-Infinity,r=Infinity;
  for(let j=i;j<=end;j++){
   let c=track[j],p=k>1?c.hip:c.shoulder,y=c.pads[k].y;
   let reach=k>1?120:112,dx=sqrt(max(0,reach**2-(p[1]-y)**2))+7;
   l=max(l,p[0]-dx);r=min(r,p[0]+dx)
  }
  if(r>=l)centre=clamp(centre,l,r);
  const pin=track.slice(i,end+1).find(c=>c.pads[k].floorPin);
  if(pin)centre=pin.feet[k][0];
  const deltas=[centre-track[i].feet[k][0],centre-track[end].feet[k][0]];
  for(let j=i;j<=end;j++){
   let c=track[j],q=c.pads[k];
   if((s.slope||s.shelf))q.y=floorY(c,centre)-(k%2?5:0);
   c.feet[k]=[centre,q.y]
  }
  for(let v=1;v<=6;v++)for(let j=0;j<2;j++){
   let idx=j?end+v:i-v;
   if(contact[idx]||!track[idx]||track[idx].pads[k].floorPin)continue;
   let c=track[idx];
   c.feet[k][0]+=deltas[j]*(1-smooth(v,0,7))*(1-(c.pads[k].lock||0));
  }
  i=end
 }
}

// Air time begins when the pushing pads actually release. On landing the lead
// paw takes the load, then the contralateral paw, then the other girdle.
// A caught forepaw leaves the other three supports free to receive the body.
function flightPins(s,t){
 const jump=s.jump?.find(r=>t[0].i===r[0]);if(!jump)return;
 const [i,take,land]=jump;
 function grip(k,frame,off,pre,n,glide){
  const hind=k>1,joint=hind?'hip':'shoulder',footY=(pre>0&&s.ledge?-s.ledge[1]:0)-(k%2?5:0);
  const x=t[frame][joint][0]+off;
  let a=frame-pre,b=frame+n;
  for(let j=a-glide;j<=b+glide;j++){
   if(!t[j]||t[j].hand[k]>.03)continue;
   let c=t[j],w=windowed(j,a-glide,a,b,b+glide);
   c.feet[k]=blend(c.feet[k],[x,footY],w);
   if(w>0&&w<1)c.feet[k][1]-=(pre?9:6)*sin(w*PI);
   if(w>.99)c.pads[k].floorPin=1;
  }
 }
 grip(2,take,-25,5,0,8);grip(3,take-2,4,5,0,7);
 if(s.ledge){
  grip(2,land,7,0,10,7);grip(3,land+3,29,0,9,8);
 }else{
  if(i===1)grip(0,land,25,0,7,8);
  grip(1,land+(i===1?2:0),21,0,5,9);
  grip(2,land+6,4,0,6,8);grip(3,land+8,27,0,6,8);
  // Sweep both front paws above the splintered end before launch, and fold
  // the hocks forward over the high fork as the hindquarters follow.
  for(let c of t){
   if(c.f<take-14||c.f>land+14)continue;
   for(let k=0;k<4;k++){
    let q=c.feet[k];
    let nearEdge=windowed(q[0],303,372,561,633);
    if(k<2&&c.f<take+16){
     q[1]=min(q[1],-(60+k*3)*nearEdge)
    }else if(k>=2&&c.f>=land-20){
     let high=windowed(c.f,land-22,land-14,land-8,land+6);
     q[0]+=high*29+26*windowed(c.f,land-13,land-4,land+1,land+6);
     q[1]=min(q[1],-92*high)
    }
   }
  }
 }
}
// A pad cannot make a second foot sound until it has cleared the surface again.
// Store both stance and visible clocks, for manual stepping and normal play.
function footfalls(s,tracks){
 const stamps=[],lifts=[];
 for(const track of tracks){
  for(let k=0;k<4;k++){
   const gaps=track.map(c=>max(0,c.pads[k].y-c.feet[k][1]));
   let loaded=gaps[0]<2,peak=gaps[0],last=-40,pin=track[0].feet[k],since=0;
   for(const c of track){
    const {f,i,d}=c,q=c.pads[k],v=gaps[f],foot=c.feet[k];
    const past=track[max(0,f-3)],later=track[min(s.n-1,f+3)];
    const hand=c.hand[k],free=hand<.07&&c.side<.39&&(!c.air||c.air<.28||q.floorPin);
    let rise=(gaps[min(f+3,s.n-1)]-gaps[max(0,f-3)])/6;
    let dx=(later.feet[k][0]-past.feet[k][0])/6;
    let swing=clamp((v+.71)/18);
    q.roll=(k>1?1:.78)*clamp(rise*.16,-.44,.7)*swing;
    q.load=0;
    if(v>=7.6){
     if(loaded&&free){
      let strength=clamp(Math.hypot(dx,rise)*.122+.076*abs(c.speed),.11,1);
      lifts.push({f,show:audibleFrame(s,f),pt:pin,i,k,d,w:strength,v:dx})
     }
     loaded=false
    }
    peak=max(v,peak);
    if(v>1.42||!free)continue;
    if(!loaded&&peak>=7.6&&f-last>7){
     const speed=abs(c.speed),arrive=max(0,-rise);
     const hard=s.jump?.some(([id,take,land])=>id===i&&f>=land-2&&f<=land+9);
     let w=clamp(speed*.084+c.shock*.36+arrive*.083+.18*smooth(peak,8,52)+(hard?.19:0),.16,1);
     last=f;since=0;
     stamps.push({f,show:audibleFrame(s,f),pt:[foot[0],q.y],i,k,d,w,v:c.speed,hard:!!hard});
     loaded=true;peak=0
    }
    if(loaded){
     pin=[foot[0],q.y];since++;
     q.load=(.29+.71*windowed(f-last,-1,1,2,8))*(1-smooth(v,0,1.55));
    }
   }
  }
  for(const c of track)if(c.f>0&&c.side>.56&&track[c.f-1].side<=.56){
   stamps.push({f:c.f,show:audibleFrame(s,c.f),pt:[c.x,c.ground],d:c.d,w:1.25,v:c.speed,i:c.i,k:4,hard:true})
  }
 }
 for(let a of [stamps,lifts])a.sort((x,y)=>x.f-y.f||x.i-y.i||x.k-y.k);
 return {stamps,lifts}
}
const cache=new WeakMap();
export function prepare(s){
 if(cache.has(s))return cache.get(s);
 const tracks=[channel(s,0),channel(s,1)];
 rearFootwork(s,tracks);
 for(let t of tracks)for(let k=0;k<4;k++)stepFeet(t,k,s);
 const frames=tracks[0].map((_,f)=>{
  const pair=tracks.map(t=>t[f]);
  // The biting skull moves first. The opposing forelimb can then meet its teeth.
  for(const e of s.events)if(jaw(e))guide(pair,e,f);
  sidestep(s,pair,f);faces(s,pair,f);

  return pair;
 });
 followHeads(s,tracks);
 for(const t of tracks)faceBlocking(s,t);
 act(s,tracks);
 // Transfer small postural corrections to the held muzzle as well.
 for(const e of s.events)if(e.type==='bite'){
  for(let f=e.f-13;f<=e.f+e.hold+16;f++){
   if(!frames[f])continue;
   const a=frames[f][e.side],b=frames[f][1-e.side];
   const p=at(landmark(b,e.to),-31,-12,a.p,a.d);
   a.head=blend(a.head,p,(a.lock||0)**3);
  }
 }
 for(let f=0;f<s.n;f++)for(const e of s.events)if(!jaw(e))guide(frames[f],e,f);
 for(let t of tracks){
  legBlocking(s,t);
  for(let k=0;k<4;k++)walkingPins(s,t,k);
  for(const c of t){
   for(let k=0;k<4;k++)if((s.slope||s.shelf)){c.pads[k].y=floorY(c,c.feet[k][0])-(k%2?5:0);c.feet[k][1]=min(c.feet[k][1],c.pads[k].y)}
   const gap=max(0,min(...c.feet.map((p,j)=>c.pads[j].y-p[1])));
   const level=gap*(1-smooth(c.running,.27,.86))*(1-smooth(c.side,.25,.57))*(1-clamp(c.fly/10))*(1-c.air);
   c.feet.forEach((p,j)=>{if(!c.hand[j])p[1]+=level});
   
  }
  flightPins(s,t);
  for(let k=0;k<4;k++)finalLocks(s,t,k);
  for(const c of t){
   c.limbs=[0,1,2,3].map(k=>bones(c,k));
   c.past=Array.from({length:14},(_,i)=>t[max(0,c.f-i)]);c.tail=tailPath(c);delete c.past;
  }
 }
 let impacts=s.events.map(e=>{
  let pair=frames[e.f],a=pair[e.side],b=pair[1-e.side],pt=landmark(b,e.to);
  let lim=(e.type==='kick'?2:0)+e.far;
  let tip=jaw(e)?landmark(a,'muzzle'):e.type==='ram'?landmark(a,'chest'):a.feet[lim];
  return {...e,pt,dir:a.d,tip,err:dist(pt,tip)}
 });
 const {stamps,lifts}=footfalls(s,tracks);
 const r={scene:s,frames,impacts,stamps,lifts};cache.set(s,r);return r
}

