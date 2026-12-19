// The Silverback clock and coordinate system. An actor's joint coordinates
// are local to (x,0); world travel is accumulated separately, even on seek.
import {R,add,clamp,chain,curve,drawing,mix,ramp,win} from './average-math.js?v=20261219_224021_gemini';
import {timing,refine,articulate,pointToes,settle} from './average-detail.js?v=20261219_224021_gemini';
import {sheets,takeById} from './average-keys.js?v=20261219_224021_gemini';
export {sheets,takeById};
export const FPS=60, S=1.72;
const {sin,cos,PI,min,max,abs,sqrt}=Math;
const mod=(x,n)=>((x%n)+n)%n, pair=fn=>[fn(0),fn(1)];
const at=(p,a,r)=>add(p,cos(a*R)*r,sin(a*R)*r);
const turn=(x,y,a)=>[x*cos(a*R)-y*sin(a*R),x*sin(a*R)+y*cos(a*R)];
// From the two projected limbs of fitted kr_avg_male, boxing rest, near then far.
export const lengths=[[14.49203,12.19450],[12.40261,12.07040],[11.91312,9.33195],[12.44447,7.27333]];
const ankleH=7.75;
export function soleWidth(j){return .941573*(j?.93:1)}
function shoe(j,x,h,pitch,planted){
 const w=soleWidth(j),heel=-2.25*w,ball=8.45*w;
 const pivot=pitch<0?heel:ball, [u,v]=turn(pivot,ankleH,pitch);
 return {p:[x+pivot-u,-h-v],pitch,planted,x,h,heel,ball};
}
// The stance foot is stationary in world space. Toe-off changes the pivot,
// not the shin length. Advancing the pelvis one lap advances both prints.
function stride(s,f,j){
 const {id,n,plant,travel,roll,lift}=s;
 const u=mod(f+j*n/2,n),run=s.group==='달리기',back=id==='back';
 const reach=s.reach-(j?(id==='run2'?2.1:run?1.65:id==='walk3'?1.1:.52):0);
 const end=plant+(id==='limp'?(j?6:-7):id==='run3'?(j?-1:1):0);
 const push=reach-travel*end/n;
 const toe=back?-13:roll+(run&&j?(id==='run2'?7:4):0), heel=back?16:run?(id==='run2'?8:-4):id==='limp'?-4:-12;
 if(u<=end){
   const a=u/end,pitch=heel*(1-ramp(a,0,.23))+toe*ramp(a,run?.41:.65,1);
   return shoe(j,reach-u*travel/n,0,pitch,true)
 }
 const q=(u-end)/(n-end),dir=back?-1:1;
 // Ease into the ground at belt speed on either side of the swing.
 const strideSpeed=-travel*(n-end)/n;
 const over=run?(id==='run2'?5.35:3.8):1.75;
 const x=curve(q,[[0,push,strideSpeed*.79],[.18,push-dir*(run?6:2.4)],
   [.49,mix(push,reach,run?.49:.39),(reach-push)*2.24],
   [.82,reach+dir*over],[1,reach,strideSpeed*.96]]);
 const height=lift*(id==='limp'&&!j?.5:1);
 const [h,a]=drawing([[0,0,toe],[.23,height*.78,toe*(run?1.45:1.14)],
    [run?.33:.46,height,toe*.83],[.56,height*(run?.53:.90),toe*.39],[.76,height*(run?.40:.63),heel*.7],[.92,height*(run?.11:.14),heel*1.1],[1,0,heel]],q);
 return shoe(j,x,h,a,false);
}
function walk(s,f){
 const {id,n,h,rise,lean,travel,swing,bend,face}=s,phase=f/n;
 const run=s.group==='달리기',w=mod(phase*2,1);
 const [bounce]=drawing([[0,.32],[run?.29:.23,0],[run?.81:.71,1],[1,.32]],w);
 const sway=cos(2*PI*(phase-.07)),toss=sin(2*PI*(phase-.03));
 const duress=id==='limp'?3*max(0,sway):0;
 const hip=h+rise*bounce-duress, tilt=lean+(run?1.95:1.05)*sin(4*PI*(phase-.05))+.75*toss+duress;
 const gaze=(id==='walk2'?-6:id==='run3'?-6:lean*.55)+(run?4:2)*sin(4*PI*(phase-.13))+duress*4;
 const gestures=pair(j=>{
   const v=mod(phase+j*.5-.057,1);
   const [heave]=drawing([[0,-1],[.21,-.47],[.49,1],[.69,.59],[1,-1]],v);
   const drive=heave*(id==='back'?-1:1),async=cos(2*PI*(v-.095));
   if(id==='limp'&&j)return [-29+drive*4,109-async*8];
   const panic=id==='run3',offset=id==='walk2'?3:id==='back'?14:run?-14:-10;
   const pump=panic?(j?1.09:.77):1;
   return [offset+pump*swing*drive+(panic?(j?13:27):0),bend-(run?17:7)*async+(panic&&!j?23:0)];
 });
 return {x:phase*travel,hip,tilt,gaze,gestures,shoes:pair(j=>stride(s,f,j)),
    twist:sway*(run?15:8),expression:face,air:run};
}
function foothold(s,f,j,x){
 let a=s.feet0?.[j]??(j?-8:8);
 const track=s.tracks?.[j];
 if(track){
   const start=track[0][0],end=track.at(-1)[0];
   const [vx,h,pitch]=drawing(track,clamp(f,start,end));
   return shoe(j,vx-x,h,pitch,h===0&&!(f>start&&f<end&&s.id==='fly'))
 }
 if(s.id==='kick'&&!j){
   const [vx,hh,pitch]=drawing([[0,8,0,0],[15,8,0,0],[23,4,10,27],[30,6,19,19],[33,9,21,7],
     [37,20,28,-51],[40,20,27,-56],[47,8,18,1],[53,6,10,18],[61,8,0,0],[95,8,0,0]],f);
   return shoe(j,vx-x,hh,pitch,f<=15||f>=61)
 }
 for(const [side,begin,end,b,lift,toe] of s.steps){
   if(side!==j||f<=begin)continue;
   if(f>=end){a=b;continue}
   const u=(f-begin)/(end-begin),arc=sin(PI*u)**1.35;
   const swing=s.id==='cling'?(j?-1:1)*5.8*arc*sin(4*PI*u):0;
   return shoe(j,mix(a,b,ramp(u,0,1))-x+swing,lift*arc+abs(swing),toe*arc,false)
 }
 return shoe(j,a-x,0,0,true)
}
function action(s,f){
 let [x,hip,tilt,gaze,a,b,c,d,twist]=drawing(s.rows,f);
 const envelope=(s.rest?.11:s.air||s.prone?0:1)*win(f,0,12,s.n-14,s.n);
 if(s.air){
   const [a,b,x0,x1,y0,y1,arc]=s.air;
   if(f>=a&&f<=b){
     const u=(f-a)/(b-a);
     x=mix(x0,x1,u);hip=mix(y0,y1,u)+4*arc*u*(1-u)
   }
 }
 const breath=mod(f,83)/83,inhale=ramp(breath,0,.4)-ramp(breath,.42,1);
 hip+=.39*inhale*envelope;
 tilt+=envelope*.67*sin(2*PI*(f-3)/67);
 gaze+=envelope*1.3*sin(2*PI*(f-7)/73);
 // In profile the broad side of the bag and the lumbar contour
 // contact the floor at different angles. Let the hip settle into the
 // cloth when both knees are pulled off the floor.
 if(s.id==='ground')hip-=2.85*win(f,39,54,64,76)+2.37*win(f,77,93,104,118);
 if(tilt<-70&&hip<14)hip+=(.77+.66*ramp(-tilt,85,91))*ramp(-tilt,75,84)*(1-ramp(hip,11,14));
 const flick=sin(2*PI*(f-5)/41)*envelope*1.6;
 if(s.id==='hop'&&f>=30&&f<=61){
   const u=(f-30)/31;
   hip=31+72*u*(1-u);
 }
 const expression=s.faces.find(([start,end])=>f>=start&&f<=end)?.[2]||'normal';
 return {x,hip,tilt,gaze,twist,gestures:[[a,b+flick],[c,d-flick]],
   shoes:pair(j=>foothold(s,f,j,x)),expression};
}
function rig(s,v,f){
 const strideWeight=!s.rows?1:/^(into|away)-/.test(s.id)?win(f,0,13,s.n-14,s.n-1):0;
 // The crowd arrivals and exits ease into the same tall support as the
 // cyclic strides without changing either common rest pose.
 if(s.rows&&strideWeight){
   const run=s.id.includes('run'),phase=f/(s.n-1);
   const height=33.6+(run?1.35:.68)*cos(phase*6*PI+.34);
   v.hip=mix(v.hip,height,strideWeight);
   v.tilt=mix(v.tilt,v.tilt*.72,strideWeight)
 }
 const {tilt,twist,shoes}=v;
 const pelvis=tilt*mix(.32,s.prone?.78:.54,ramp(abs(tilt),36,66))+v.roll;
 if(s.prone){
   for(let j=0;j<2;j++){
     const ft=shoes[j],pitch=(j?47:42);
     if(!s.tracks)shoes[j]=shoe(j,ft.x,ft.h,ft.pitch+pitch*(s.id==='kneel'?1-ramp(f,j?57:15,j?86:55):1),ft.planted);
   }
 }
 const roots=pair(j=>turn((j?-2.2:2.05)+.044*twist*(j?1:-1),1,pelvis));
 // The near and far resting legs have different projected lengths.
 // Seat their sockets a half-difference either side of the same belt.
 if(strideWeight){
   const offset=(lengths[0][0]+lengths[0][1]-lengths[1][0]-lengths[1][1])*.5*strideWeight;
   roots[0][1]-=offset;roots[1][1]+=offset
 }
 // On take-off peel the rear heel away before the last contact.
 // A loaded toe stays fixed while the ankle passes over it.
 if(s.id==='hop'||s.id==='fly'){
   const ft=shoes[1],rock=s.id==='hop'?20*win(f,23,31,34,44):13*win(f,15,21,22,29);
   if(rock)shoes[1]=shoe(1,ft.x,ft.h,ft.pitch+rock,ft.planted)
 }
 return {...v,roots,pelvis,f}
}
function solve(s,v){
 const {x,height,tilt,gaze,twist,shoes,gestures,roots,pelvis,f}=v;
 const pivot=[0,-height],chest=at(pivot,tilt-90,18.45);
 const nape=at(chest,tilt-90,4.4),head=at(nape,gaze-90,5.83);
 const legs=pair(j=>chain(add(pivot,...roots[j]),shoes[j].p,...lengths[j],1,142));
 const grip=s.id==='cling'?win(f,26,40,96,106):s.id==='rest'?win(f,15,36,141,164):0;
 const arms=pair(j=>{
   const [a,b]=lengths[j+2],[deg,flex]=gestures[j];
   const half=4.65-3.55*Math.tanh(.045*twist)+
     (s.id==='drag'?1.9*win(f,8,22,130,145):s.id==='hold'?1.8*win(f,20,36,100,115):0);
   const shoulder=add(chest,...turn((j?1:-1)*half+v.reach[j],(j?.21:-.24)-v.lift[j],tilt));
   // The foreground glove takes weight on the ground while the far arm
   // reaches. A contact has one world-space mark for the entire pull.
   if(s.prone&&!j){
     const u=s.id==='faceFall'?ramp(f,36,53):s.id==='kneel'?1-ramp(f,24,46):1;
     if(u){
       const mark=s.id==='crawl'?drawing([[0,64.4,6.8],[10,59,9.4],[19,53.4,6.5],[33,53.4,6.5],
         [44,64,11],[54,70,10],[64,65.4,6.5],[84,65.4,6.5],[98,68,7.1],[115,80,10],[132,84.4,6.8]],f):
         s.id==='kneel'?drawing([[0,64.4,6.8],[12,58.5,9],[18,54,6.5],[32,54,6.5]],f):
         [64.4,6.8];
       const target=at(at(shoulder,90-deg,a),90-deg-flex,b);
       const hand=[mix(target[0],mark[0]-x,u),mix(target[1],-mark[1],u)];
       return chain(shoulder,hand,a,b,-1,142)
     }
   }
   // Keep the same bend half-plane for the entire arc including overhead.
   const guard=s.prone?Math.acos(clamp((-4.5-shoulder[1])/a,-1,1))/R:-Infinity;
   const alpha=Math.max(deg,guard);
   const elbow=at(shoulder,90-alpha,a);
   const wrist=at(elbow,90-alpha-clamp(flex,6,145),b);
   if(grip){
     const knee=legs[j][1],mark=s.id==='cling'?[(j?12.6:2.8)-x,j?-69:-70.4]:add(knee,j?1.4:-2.4,j?-6.3:-6.1);
     const target=[mix(wrist[0],mark[0],grip),mix(wrist[1],mark[1],grip)];
     return chain(shoulder,target,a,b,-1,144)
   }
   if(wrist[1]>-5.4||elbow[1]>-4.1){
     const y=min(wrist[1],-6);
     return chain(shoulder,[max(shoulder[0]+6,wrist[0]),y],a,b,-1,145);
   }
   return [shoulder,elbow,wrist]
 });
 return {...v,pivot,chest,head,legs,arms,grip}
}
function expose(s,{f,x,pivot,chest,head,legs,arms,tilt,gaze,pelvis,twist,shoes,expression}){
 const world=p=>[p[0]*S,p[1]*S];
 const toe=shoes.map(ft=>ft.pitch);
 const corners=(p,j)=>add(legs[j][2],...turn(p,ankleH,toe[j]));
 const feet=shoes.map((ft,j)=>world(corners(ft.ball,j)));
 const heels=shoes.map((ft,j)=>world(corners(ft.heel,j)));
 return {id:s.id,f,x:x*S,d:1,hip:world(pivot),chest:world(chest),head:world(head),
   tilt,gaze,pelvis,twist,legs:legs.map(l=>l.map(world)),arms:arms.map(l=>l.map(world)),
   feet,heels,toe,support:shoes.map(ft=>ft.planted),expression};
}
// Height of the dressed seat and flank measured from the hip at each
// angle, in world units. Constrain the torso before solving the knees.
// The airborne interval and each separate recoil keep their own keys.
function seatPressure(s,p){
 const {f}=p;
 let w=0;
 switch(s.id){
  case 'fall': w=win(f,34,42,43,47)+ramp(f,47,55);break;
  case 'down': w=1-ramp(f,23,30);break;
  case 'ground': w=win(f,5,22,44,54)+win(f,63,71,114,135);break;
  case 'sit': w=ramp(f,7,22);break;
  case 'rise': w=1-ramp(f,19,38);break;
  case 'scramble': w=ramp(f,0,16);break;
  case 'react-lifted': w=ramp(f,96,100);break;
  case 'fly': w=win(f,74,81,90,111);break;
  case 'react-seated': w=win(f,61,69,70,74)+ramp(f,74,79);break;
  default:return;
 }
 const a=Math.abs(p.tilt);
 const support=curve(a,[[0,10.1],[16,10.8],[29,11.5],[42,12.25],[54,13.2],[67,14.7],[77,15.7],[84,17.17],[91,20.4]]);
 p.height=mix(p.height,clamp(support/S,p.lo,p.hi),w)
}
// A raised toe can still intersect the ground when a deep knee bend
// reaches its angular limit. Give the hip room before toe-off, easing
// into the correction across neighbouring drawings. Never move a plant.
function clearSwing(s,prep){
 if(!s.id.startsWith('react-')||s.air||s.id==='react-seated')return;
 const lift=prep.map(p=>{
   const clearance=j=>{
     const ft=p.shoes[j];
     if(ft.planted)return 0;
     const root=add(p.roots[j],0,-p.height);
     const q=chain(root,ft.p,...lengths[j],1,142)[2];
     const bottom=q[1]-ft.p[1];
     return max(0,bottom-max(0,ft.h-.55))*1.09
   };
   return max(clearance(0),clearance(1))
 });
 prep.forEach((p,f)=>{
   let amount=0;
   for(let i=-6;i<=6;i++)amount=max(amount,(lift[f+i]||0)*(1-ramp(abs(i),0,6)));
   p.height=min(p.hi,p.height+amount)
 })
}
export function compile(s){
 const keys=Array.from({length:s.n},(_,f)=>s.rows?action(s,f):walk(s,f));
 const prep=timing(s,keys).map((v,f)=>rig(s,v,f));
 refine(s,prep,lengths,shoe);
 prep.forEach(v=>seatPressure(s,v));
 clearSwing(s,prep);
 const frames=prep.map(v=>solve(s,v));
 articulate(s,frames,lengths);settle(s,frames,lengths);pointToes(s,frames);
 return frames.map(v=>expose(s,v))
}
export const clips=new Map(sheets.map(s=>[s.id,compile(s)]));
// A loose prop moves with the near glove until release. Its world-space
// arc, bounce and spin remain identical when scrubbing or exporting.
function pebble(s,rows){
 const {pick,release,land}=s,base=-3.2*S;
 const held=g=>[g.x+g.arms[0][2][0]+3.2*S,g.arms[0][2][1]+2.3*S];
 const [start,depth]=held(rows[pick]),[x0,y0]=held(rows[release]);
 for(const g of rows){
   const {f}=g;
   let x=start,y=base,spin=0,phase='ground';
   if(f>=pick&&f<=release){
     [x,y]=held(g);y+=(base-depth)*(1-ramp(f,pick,pick+8));
     phase='held';spin=(f-pick)*.043
   }else if(f>release){
     const u=clamp((f-release)/(land-release)),t=clamp(f-land,0,14);
     x=x0+78*S*u+S*(t*.93-.026*t*t);
     const lift=t<8?5.3*t*(8-t)/16:1.8*(t-8)*(14-t)/9;
     y=mix(y0,base,u)-4*23*S*u*(1-u)-S*lift;
     spin=(release-pick)*.043+u*10+t*.22;
     phase=f<land?'free':t<14?'bounce':'rest'
   }
   g.stone={p:[x-g.x,y],spin,phase}
 }
}
pebble(takeById('stone'),clips.get('stone'));
export const lapDistance=rows=>takeById(rows[0].id).travel*S;
export function rowAt(rows,k){
 const f=Math.floor(k),lap=Math.floor(f/rows.length),g=rows[mod(f,rows.length)];
 return lap?{...g,x:g.x+lap*lapDistance(rows)}:g;
}
export function pose(id,f){
 const rows=clips.get(id);if(!rows)throw RangeError('Unknown motion '+id);
 const s=takeById(id);
 return s.entry===s.exit?rowAt(rows,f):rows[clamp(Math.floor(f),0,rows.length-1)];
}
// Distinct stride and timing for each extra. Pure, repeatable by index.
function unit(i,key){let x=Math.imul(i+143,key)|0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296}
export function cast(i){
 return {index:i,walk:'walk'+(1+Math.floor(unit(i,73)*3)),run:'run'+(1+Math.floor(unit(i,97)*3)),
   phase:unit(i,167),tempo:.89+.24*unit(i,277),scale:1,reaction:Math.floor(unit(i,137)*18)}
}
export function extra(i,mode,t){
 const spec=cast(i),id=spec[mode]??mode,s=takeById(id);
 if(!s)throw RangeError('Unknown motion '+id);
 const f0=s.rows&&(!s.rest||s.id==='crawl')?0:Math.floor(spec.phase*s.n);
 const f=f0+Math.floor(t*spec.tempo),g=pose(id,f);
 return {...g,x:g.x-pose(id,f0).x,actor:spec}
}


// Short approach for an extra with only a few steps of free space. Start
// and finish in the common stance instead of jumping between arbitrary
// phases of a continuous gait. All three footprints stay in world space.
const approaches=new Map();
for(const gait of sheets.slice(0,6)){
 const run=gait.group==='달리기',i=gait.idx;
 const n=[89,111,78,64,53,62][i],distance=[27,21,34,35,42,34][i];
 const a=[17,22,14,13,11,12][i],b=floorStep(.43),c=floorStep(.72);
 function floorStep(t){return Math.round(n*t)}
 const T=gait.lean,E=gait.bend,A=gait.swing,B=run?-12:-10,H=gait.h;
 const rows=[
   [0,0,29,6,0,-16,51,0,54,0],
   [a-3,-1,run?24.4:27.2,T*.6+2,1,-25,E+8,8,E+12,-6],
   [a+5,4,H,T+1.5,T*.4,B,E,4,E,0],
   [b-2,distance*.29,H+1,T,T*.57,B+A,E+4,B-A,E-6,12],
   [b+6,distance*.48,H-1,T+4,T*.7,B,E,-4,E+4,2],
   [c-2,distance*.77,H+1,T-6,T*.2,B-A,E-6,B+A,E+5,-10],
   [c+5,distance*.95,run?24.6:26.8,T*.33-3,-6,9,E+5,24,E,4],
   [n-6,distance+.5,28,9,6,-9,63,6,62,2],
   [n,distance,29,6,0,-16,51,0,54,0]
 ];
 const h=gait.lift,steps=[
   [1,a-3,b,distance*.48,h*.81,gait.roll*.55],
   [0,b-(run?4:-1),c,distance+8,h,gait.roll*.64],
   [1,c-(run?3:-1),n-5,distance-8,h*.57,gait.roll*.55]
 ];
 const s={rows,steps,id:'into-'+gait.id,faces:[[a,n-9,gait.face]],n};
 approaches.set(gait.id,{n,distance:distance*S,rows:compile(s)})
}
export const approach=id=>approaches.get(id);


const exits=new Map();
for(const [id,{distance}]of approaches){
 const d=distance/S,n=75;
 const rows=[
  [0,0,29,6,0,-16,51,0,54,0],[10,-1,27,1,-8,-2,68,18,57,4],
  [24,-d*.32,28,-7,-9,17,61,47,34,-6],[35,-d*.51,26,8,4,8,58,21,56,3],
  [45,-d*.75,27,3,-5,35,51,4,81,6],[55,-d*.92,26,-6,-8,30,66,19,65,0],
  [68,-d,28,9,7,-4,61,4,59,-3],[n,-d,29,6,0,-16,51,0,54,0]
 ];
 const s={id:'away-'+id,n,rows,steps:[[1,7,24,-d*.56-6,5,-16],[0,23,45,-d+8,6,18],[1,44,65,-d-8,5,9]],faces:[[12,44,'panic']]};
 exits.set(id,compile(s))
}
export const retreat=id=>exits.get(id);
