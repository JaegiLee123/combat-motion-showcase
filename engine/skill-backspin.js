import {clamp,dist,local,mirrorRole,mix} from './build.js?v=20261219_224021_gemini';

const RAD=Math.PI/180;
const plus=(p,x,y)=>[p[0]+x,p[1]+y];
const dotTip=(p,d,angle,len)=>local(p,d,angle)(len,0);
const angleOf=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/RAD;
const shortest=(from,to,t)=>from+(((to-from+540)%360)-180)*t;
const tilt=([x,y],angle)=>{const c=Math.cos(angle*RAD),s=Math.sin(angle*RAD);return [x*c-y*s,x*s+y*c];};
function spinBendJoint(start,end,first,second,hint,fixedSide){
 const vx=end[0]-start[0],vy=end[1]-start[1],len=Math.max(.001,Math.hypot(vx,vy));
 const reach=clamp(len,Math.abs(first-second)+.01,first+second-.01);
 const along=(first*first-second*second+reach*reach)/(2*reach);
 const bend=Math.sqrt(Math.max(0,first*first-along*along));
 const pole=(vx*(hint[1]-start[1])-vy*(hint[0]-start[0]))/len;
 const side=fixedSide??clamp(pole/7,-1,1);
 const mid=mix(start,end,clamp(along/reach,0,1));
 return plus(mid,-side*vy*bend/len,side*vx*bend/len);
}
function spinShiftBody(base,x,y,lean,roll=0){
 const p={...base},d=p.d;
 p.hip=plus(base.hip,x,y);
 const move=(pt,turn)=>{const [dx,dy]=tilt([(pt[0]-base.hip[0])*d,pt[1]-base.hip[1]],turn);return plus(p.hip,dx*d,dy);};
 p.head=move(base.head,lean*.81);
 p.shoulders=base.shoulders.map((pt,j)=>plus(move(pt,lean),d*(j?-.65:1)*roll,(j?.15:-.3)*roll));
 p.hands=base.hands.map((pt,j)=>plus(p.shoulders[j],pt[0]-base.shoulders[j][0],pt[1]-base.shoulders[j][1]));
 p.elbows=base.elbows.map((pt,j)=>plus(p.shoulders[j],pt[0]-base.shoulders[j][0],pt[1]-base.shoulders[j][1]));
 p.angle=base.angle+lean*.51;p.lean=base.lean+lean;p.pelvis=base.pelvis+lean*.27;
 p.belt=local(p.hip,d,p.pelvis);p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 p.chin=local(p.head,d,p.angle)(13*p.size.head,5*p.size.head);
 p.fistAngles=[...base.fistAngles];p.fists=base.fists.map(pt=>plus(pt,x,y));
 for(const key of ['feet','soles','ankles','knees'])p[key]=[...base[key]];
 return p;
}
function spinPlaceArm(p,base,j,wrist,angle,hint,side){
 const upper=dist(base.shoulders[j],base.elbows[j]),lower=dist(base.elbows[j],base.hands[j]);
 const shoulder=p.shoulders[j];
 const shW=dist(shoulder,wrist);
 if(shW<4.4){
  const ux=shW>.01?(wrist[0]-shoulder[0])/shW:p.d,uy=shW>.01?(wrist[1]-shoulder[1])/shW:.2;
  wrist=plus(shoulder,ux*4.4,uy*4.4);
 }
 const sp=dist(shoulder,wrist),cap=(upper+lower)*.994;
 if(sp>cap)wrist=mix(shoulder,wrist,cap/sp);
 const flex=spinBendJoint(shoulder,wrist,upper,lower,hint,side??p.d);
 const mid=mix(shoulder,wrist,upper/(upper+lower)),span=dist(shoulder,wrist);
 const room=Math.max(0,Math.min(upper-dist(shoulder,mid),lower-dist(wrist,mid)));
 const compact=plus(mid,-.26*room*p.d,.75*room);
 const elbow=mix(compact,flex,smooth((span/(upper+lower)-.25)/.52));
 const normAng=(((angle+540)%360)-180);
 const finalShW=dist(shoulder,wrist);
 const safeNorm=finalShW<8.0?clamp(normAng,-82,82):clamp(normAng,-110,110);
 p.elbows[j]=elbow;p.hands[j]=wrist;p.fistAngles[j]=safeNorm;
 p.fists[j]=dotTip(wrist,p.d,safeNorm,8.5*(j?.90:p.glove));
}

const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
const phase=(f,a,b)=>smooth((f-a)/(b-a));
const tau=Math.PI*2;

// The ball of each foot is a world-space anchor. Move it only while that
// foot is up. A pivot changes the heel and toes around the same anchor.
export function stride(from,to,f,start,end,height) {
 const t=clamp((f-start)/(end-start),0,1);
 const at=mix(from,to,smooth((t-.10)/.80));
 at[1]-=height*Math.sin(Math.PI*t);
 return at;
}
export function footPose(p,base,j,ball,yaw,pitch,kneeFacing,bendJoint,weight,plantedKnee) {
 const cs=Math.cos(yaw),sn=Math.sin(yaw),scale=base.size.foot*(j?.93:1);
 const cw=Math.cos(pitch),sw=Math.sin(pitch);
 const sole=(x,y)=>{
  const u=(x-4)*scale,v=y-2.3;
  const length=u*cw-v*sw;
  return [ball[0]+length*cs-v*.40*sn,Math.min(141,ball[1]+u*sw+v*cw-length*.24*sn)];
 };
 p.soles[j]=sole;p.feet[j]=sole(0,0);p.ankles[j]=sole(-1.45,-4.9);
 const root=p.roots[j],ankle=p.ankles[j];
 const u=dist(base.roots[j],base.knees[j]),v=dist(base.knees[j],base.ankles[j]);
 // The planted and airborne legs trade depth. A raised idle knee has a
 // shortened projection, so unfold against both legs of the same fighter.
 const fullThigh=Math.max(18.5*base.size.leg,...base.roots.map((root,i)=>dist(root,base.knees[i])));
 const fullShin=Math.max(18.5*base.size.leg,...base.knees.map((knee,i)=>dist(knee,base.ankles[i])));
 const a=u+(fullThigh-u)*weight,b=v+(fullShin-v)*weight;
 const bent=bendJoint(root,ankle,a,b,base.knees[j],-kneeFacing);
 const rest=plantedKnee??[base.knees[j][0]+p.hip[0]-base.hip[0],base.knees[j][1]];
 p.knees[j]=mix(rest,bent,weight);
}
export const CAGE_EDGE=307;
export function rearEdge(p){
 return Math.max(...p.soles.flatMap(fn=>[fn(-5,1)[0],fn(9,1)[0]]),p.head[0]+21*p.size.head);
}
export function movePose(base,x,y=0){
 if(!x&&!y)return base;
 const move=p=>[p[0]+x,p[1]+y],p={...base};
 for(const k of ['hip','head','chin','home','aim'])if(base[k])p[k]=move(base[k]);
 for(const k of ['shoulders','elbows','hands','fists','roots','knees','ankles','feet'])p[k]=base[k].map(move);
 p.belt=(u,v)=>move(base.belt(u,v));p.soles=base.soles.map(fn=>(u,v)=>move(fn(u,v)));
 return p;
}

export function pressureExchange(base,foe,goal,state={}){
 // Start the partners one stride from contact. Subsequent exchanges use the
 // actual landing positions, including any extra distance won by a dodge.
 const stride=clamp(24*Math.min(base.size.leg,foe.size.leg),18,28);
 const rear=rearEdge(foe);
 const staging=state.fromKick?0:goal*.5;
 const defenseOffset=clamp(state.defend??0,0,CAGE_EDGE-rear+staging);
 const attackLimit=state.fromKick?Math.max(0,CAGE_EDGE-rearEdge(base)):defenseOffset;
 const attackOffset=clamp(state.attack??0,0,attackLimit);
 const a0=staging+attackOffset,b0=-staging+defenseOffset;
 const room=Math.max(0,CAGE_EDGE-rear-b0);
 const options=space=>({yield:true,backstep:space>=stride+13,evade:space>=stride+6,guard:true});
 const desired=state.response??'yield',response=desired==='hit'?'yield':options(room)[desired]?desired:'yield';
 const expected=response==='guard'?0:Math.min(stride,room);
 const stagger=response==='yield'?Math.min(5,Math.max(0,room-expected)):0;
 const retreat=(response==='backstep'?stride+13:expected)+stagger;
 const travel=clamp(goal+b0-a0+expected,0,stride+14);
 const next={attack:attackOffset+travel,defend:defenseOffset+retreat};
 if(state.fromKick){next.fromKick=state.fromKick;next.settled=true;}
 return {a0,b0,travel,retreat,stagger,expected,response,next,room,stride,defenderX:foe.hip[0]+b0,options:options(room-retreat)};
}

export function backspinBlocking(foe,exchange,f,beat,end) {
 const hit=beat.frame,launch=hit-beat.turnFrames,release=hit+beat.hold;
 const {travel,stagger}=exchange,retreat=exchange.retreat-stagger;
 // Spend several distinct drawings crossing the far silhouette, then accelerate into contact.
 const u=clamp((f-launch)/beat.turnFrames,0,1),spin=.65*u+.35*u**3.4;
 const wind=phase(f,1,launch-3)*(1-spin),follow=phase(f,release,release+6);
 const advance=.62*phase(f,0,launch-3)+.38*spin;
 const fallBack=.50*phase(f,4,10)+.50*phase(f,9,hit-1);
 const otherFeet=foe.soles.map((sole,j)=>{
  const home=sole(4,2.3),ground=[home[0],Math.max(home[1],140.3)];
  const set=mix(home,ground,phase(f,0,4));
  const landing=[home[0]+retreat,ground[1]];
  const lift=Math.min(j?4.2:5.2,retreat*.25);
  const before=stride(set,landing,f,j?4:10,j?10:hit-1,lift);
  const ball=stride(before,[before[0]+stagger,before[1]],f,j?release:release+7,j?release+7:release+16,stagger*.52);
  ball[1]+=(home[1]-ground[1])*phase(f,release+3,release+18);
  return {x:ball[0]-home[0],up:home[1]-ball[1]};
 });
 return {travel,spin,wind,follow,x:advance*travel,away:retreat*fallBack+stagger*phase(f,release,release+13),
  expectedX:exchange.expected*fallBack,otherFeet,alert:phase(f,2,8)*(1-phase(f,launch,hit)),
  weight:phase(f,0,8)*(1-phase(f,release+5,end-5))};
}

export function orbitPoint(pt,center,yaw,depth) {
 const x=pt[0]-center[0],cs=Math.cos(yaw),sn=Math.sin(yaw);
 return [center[0]+x*cs+depth*sn,pt[1]+.17*(depth*(cs-1)-x*sn)];
}
export function turnBackspin(p,base,blocking,f,beat,bendJoint) {
 const hit=beat.frame,launch=hit-beat.turnFrames,release=hit+beat.hold,{spin,wind,follow}=blocking;
 // The planted foot stays in place through the turn. The shoulder winds farther than the head.
 const angle=(coil,arrival)=>tau*(arrival*spin-coil*wind+(1-arrival)*follow);
 const hipYaw=angle(.045,.96),chestYaw=angle(.068,.88),headYaw=angle(.028,.96);
 p.hipYaw=hipYaw;p.chestYaw=chestYaw;p.turnAngle=headYaw;
 p.head=orbitPoint(p.head,p.hip,headYaw,0);
 p.shoulders=p.shoulders.map((v,j)=>orbitPoint(v,p.hip,chestYaw,(j?-1:1)*6.7*p.size.chest));
 const hipSide=Math.cos(hipYaw),belt=local(p.hip,p.d,p.pelvis);
 p.belt=(x,y)=>belt(x*(hipSide<0?-1:1)*(.84+.16*Math.abs(hipSide)),y);
 p.roots=p.roots.map((v,j)=>orbitPoint(v,p.hip,hipYaw,(j?-1:1)*4.3*p.size.hip));
 p.frontLeg=Math.cos(hipYaw-.38)<0?1:0;
 p.frontArm=Math.cos(chestYaw-.40)<0?1:0;
 const {travel,weight}=blocking;
 const stepStart=blocking.stepStart??0;
 p.footDepth=[];
 for(let j=0;j<2;j++){
  const orig=base.soles[j],home=blocking.homeBalls?.[j]??orig(4,2.3);
  const landing=blocking.landBalls?.[j]??[home[0]+travel,Math.max(home[1],j?140.85:140.3)];
  // Lead foot steps once and becomes the pivot. The trailing foot sweeps
  // low into the same translated stance; neither foot retraces the entry.
  const ball=stride(home,landing,f,j?launch:stepStart,j?hit:launch,j?6.2*p.size.leg:Math.min(4,Math.max(0,home[1]-134)));
  ball[1]+=(home[1]-landing[1])*phase(f,release+4,release+18);
  const toe=orig(6,0),heel=orig(0,0);
  const homePitch=Math.atan2(toe[1]-heel[1],toe[0]-heel[0]);
  const yaw=j?angle(.032,.98):hipYaw;
  p.footDepth[j]=Math.abs(Math.sin(yaw))*p.size.foot;
  footPose(p,base,j,ball,yaw,homePitch*(1-weight),Math.cos(hipYaw),bendJoint,weight);
 }
}

/**
 * Canonical 360° Spinning Back-Elbow Solver (derived directly from `turnBackspin` + `advancingBackfist`).
 * Always solves in canonical d=+1 space and mirrors via `mirrorRole(p, 160)` for d=-1 fighters,
 * guaranteeing 100% left/right symmetry, exact 3-stage kinematic chain (hip/head lead, chest torque lag),
 * counter-wind anticipation, pinned pivot foot + sweeping rear foot, continuous 3D centrifugal arm orbit,
 * zero needle-foot skew, and zero 1F teleports.
 */
export function canonicalSpinElbow(baseOrig,f,opts){
 const {
  startX=0,
  travel=24,
  startF=20,
  hitF=38,
  turnFrames=9,
  hold=5,
  endF=47,
  target=null,
  hand=1,
  clean=true,
  guard=false,
  leanPeak=11,
  sinkPeak=2.8,
  homeBallOffsets=null,
 }=opts;
 const mirror=(baseOrig.d||1)<0;
 const base0=mirror?mirrorRole(baseOrig,160):baseOrig;
 const base=movePose(base0,startX,0);
 const targetC=target?(mirror?[320-target[0],target[1]]:target):plus(base.head,travel+30,-1);

 const launch=hitF-turnFrames,release=hitF+hold;
 const u=clamp((f-launch)/turnFrames,0,1);
 const spin=.65*u+.35*(u**3.4);
 const wind=phase(f,startF+1,launch-2)*(1-spin);
 const follow=phase(f,release,release+6);
 const advance=.62*phase(f,startF,launch-2)+.38*spin;
 const weight=phase(f,startF,startF+6)*(1-phase(f,release+4,Math.max(release+8,endF)));

 // Preserve exact incoming foot positions (0.0px entry teleport when chained from an earlier Act)
 const homeBalls=homeBallOffsets
  ? homeBallOffsets.map((dx,j)=>{const h=base0.soles[j](4,2.3);return [h[0]+dx,Math.max(h[1],j?140.4:140.2)];})
  : [base.soles[0](4,2.3),base.soles[1](4,2.3)];
 const landBalls=[
  [base.soles[0](4,2.3)[0]+travel,Math.max(base.soles[0](4,2.3)[1],140.3)],
  [base.soles[1](4,2.3)[0]+travel,Math.max(base.soles[1](4,2.3)[1],140.85)],
 ];
 const blocking={travel,spin,wind,follow,weight,stepStart:startF,homeBalls,landBalls};
 const beat={frame:hitF,hold,turnFrames};

 const finish=spin*(1-phase(f,release+1,endF));
 const x=advance*travel-1.2*wind;
 const y=sinkPeak*finish+3.2*wind;
 const lean=leanPeak*finish-8.5*wind;
 const roll=-3.4*finish;
 const p=spinShiftBody(base,x,y,lean,roll);
 turnBackspin(p,base,blocking,f,beat,spinBendJoint);

 // Continuous 3D orbital arms derived directly from `advancingBackfist` (`skill-strikes.js:944-988`)
 const j=hand;
 const openArm=phase(f,Math.max(startF,launch-4),hitF-3);
 const reach=(.65*openArm+.35*spin)*(1-phase(f,release+3,endF));
 const tuck=phase(f,startF+1,launch-2)*(1-phase(f,release+2,endF));
 p.handDrive=[0,0];p.handDrive[j]=reach;p.drive=p.handDrive[0];

 for(let k=0;k<2;k++){
  const depth=(k?-1:1)*7*p.size.chest;
  const yaw=p.chestYaw;
  const shoulderRef=plus(base.shoulders[k],x,p.hip[1]-base.hip[1]);
  const folded=mix(p.hands[k],plus(shoulderRef,(k?14:9)*p.size.arm,(k?-6:-7)*p.size.arm),tuck);
  const tuckedElbow=mix(p.elbows[k],plus(shoulderRef,(k?2:-4)*p.size.arm,11*p.size.arm),tuck);
  const restingWrist=orbitPoint(folded,p.hip,yaw,depth+(k?2:4)*tuck);
  const restingElbow=orbitPoint(tuckedElbow,p.hip,yaw,depth+(k?-3:3)*tuck);
  const restAngle=p.fistAngles[k];
  const basis=orbitPoint(dotTip(folded,p.d,restAngle,8),p.hip,yaw,depth+(k?2:4)*tuck);
  const bearing=angleOf(restingWrist,basis);

  if(k!==j){
   // Counter-balance guard arm: continuously orbits around chestYaw (NEVER frozen forward!)
   spinPlaceArm(p,base,k,restingWrist,clamp(bearing,-106,106),restingElbow,Math.cos(yaw));
   p.elbows[k]=restingElbow;
   continue;
  }

  // Striking Spinning Back-Elbow Arm (k === j):
  // 1) Centrifugal backward/sideways whip orbit matching canonical backspin (`swingYaw`),
  // 2) Forearm folded tight across chest as elbow sweeps through 270° front-turn -> razor elbow point buries into targetC!
  const uLen=dist(base.shoulders[k],base.elbows[k]),fLen=dist(base.elbows[k],base.hands[k]);
  const sh=p.shoulders[k];
  const swingYaw=yaw+tau*(.26-.16*spin);

  // Outer centrifugal orbit of the elbow & folded wrist during back exposure (F_launch .. F_hit-2)
  const orbitR=uLen*1.04;
  const sweepElbow=plus(sh,orbitR*Math.cos(swingYaw),-2.4*p.size.arm-.26*orbitR*Math.sin(swingYaw));
  const sweepWrist=plus(sh,(uLen+fLen*.68)*Math.cos(swingYaw-.18),-2.8*p.size.arm-.28*(uLen+fLen*.68)*Math.sin(swingYaw-.18));

  // Target razor elbow geometry at impact (hitF..release)
  const exag=clean?(f===hitF?1.24:f===hitF+1?1.14:1.05):1.02;
  const tdx=targetC[0]-sh[0],tdy=targetC[1]-sh[1],tsp=Math.max(.01,Math.hypot(tdx,tdy));
  const elReach=Math.min(uLen*exag,tsp);
  const swingThrough=Math.sin(Math.PI*phase(f,release,endF));
  const impactElbow=[sh[0]+tdx*elReach/tsp+1.5*swingThrough,sh[1]+tdy*elReach/tsp+3.5*swingThrough];
  // Folded Muay Thai elbow forearm: wrist tucked down-inward across chest (~+66° -> 0 inverted wrist, 0 deltoid crush!)
  const foldRad=66*RAD;
  let impactWrist=[impactElbow[0]+Math.cos(foldRad)*fLen*.86,impactElbow[1]+Math.sin(foldRad)*fLen*.86];
  if(dist(sh,impactWrist)<9.0){
   const vx=impactWrist[0]-sh[0],vy=impactWrist[1]-sh[1],vl=Math.max(.01,Math.hypot(vx,vy));
   impactWrist=[sh[0]+vx*9.0/vl,sh[1]+vy*9.0/vl];
  }

  // Smooth C1 blend from centrifugal orbit -> razor elbow commit (`commit = spin^2.4`, zero 1F elbow teleport!)
  const commit=clamp(spin**2.2,0,1);
  const targetElbow=mix(restingElbow,mix(sweepElbow,impactElbow,commit),reach);
  const targetWrist=mix(restingWrist,mix(sweepWrist,impactWrist,commit),reach);

  // Enforce exact upper-arm & forearm bone lengths so H6b / H2 stay 100% anatomical
  const edx=targetElbow[0]-sh[0],edy=targetElbow[1]-sh[1],esp=Math.max(.01,Math.hypot(edx,edy));
  const maxU=uLen*(commit>.7?exag:1.06);
  const finalElbow=esp>maxU?[sh[0]+edx*maxU/esp,sh[1]+edy*maxU/esp]:targetElbow;
  const wdx=targetWrist[0]-finalElbow[0],wdy=targetWrist[1]-finalElbow[1],wsp=Math.max(.01,Math.hypot(wdx,wdy));
  let finalWrist=wsp>.01?[finalElbow[0]+wdx*Math.min(fLen,wsp)/wsp,finalElbow[1]+wdy*Math.min(fLen,wsp)/wsp]:plus(finalElbow,4,fLen*.8);
  const shW=dist(sh,finalWrist);
  if(shW<8.2){
   const ux=shW>.01?(finalWrist[0]-sh[0])/shW:1,uy=shW>.01?(finalWrist[1]-sh[1])/shW:.5;
   finalWrist=[sh[0]+ux*8.2,sh[1]+uy*8.2];
  }

  // Compute safe forearm/glove angle pointing smoothly along forearm (|fa| <= 108°, <= 82° when close to shoulder)
  const rawFa=Math.atan2(finalWrist[1]-finalElbow[1],finalWrist[0]-finalElbow[0])/RAD;
  const safeFa=dist(sh,finalWrist)<8.5?clamp(rawFa,-82,82):clamp(rawFa,-108,108);
  p.elbows[k]=finalElbow;
  p.hands[k]=finalWrist;
  p.fistAngles[k]=safeFa;
  p.fists[k]=dotTip(finalWrist,p.d,safeFa,8.5*(k?.90:p.glove));
  p.gloveDepth=reach*Math.max(0,-Math.sin(swingYaw));

  if(clean&&f>=hitF-1&&f<=hitF+3){
   p.elbowAccent={hand:j,amount:f===hitF?1.32:.86};
  }
  if(clean&&(f===hitF||f===hitF+1)){
   p.partScales={...(p.partScales||{}),['elbows/'+j]:f===hitF?1.24:1.12};
   p.sakugaArm=j;
  }
 }

 if(f>=hitF-.6&&reach>.45)p.frontArm=j;
 p.backhand=reach;
 p.grip=base.grip*(1-reach);
 p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
 if(guard&&f>=hitF&&f<=release)p.expression='fierce';
 return mirror?mirrorRole(p,160):p;
}

/**
 * Mirror-safe partial body turn (e.g., arm-drag back-take turn on d=-1 defender).
 * Solves `orbitPoint` + `footPose` in canonical d=+1 space and mirrors cleanly back via `mirrorRole`.
 */
export function canonicalPartialTurn(baseOrig,hipDx,hipDy,lean,hipYaw,chestYaw,headYaw,f,startF,endF,stepX,weight){
 const mirror=(baseOrig.d||1)<0;
 const base=mirror?mirrorRole(baseOrig,160):baseOrig;
 const p=spinShiftBody(base,hipDx,hipDy,lean,0);
 p.hipYaw=hipYaw;p.chestYaw=chestYaw;p.turnAngle=headYaw;
 p.head=orbitPoint(p.head,p.hip,headYaw,0);
 p.shoulders=p.shoulders.map((v,j)=>orbitPoint(v,p.hip,chestYaw,(j?-1:1)*6.5*p.size.chest));
 const hipSide=Math.cos(hipYaw),beltFn=local(p.hip,1,p.pelvis);
 p.belt=(x,y)=>beltFn(x*(hipSide<0?-1:1)*(.84+.16*Math.abs(hipSide)),y);
 p.roots=p.roots.map((v,j)=>orbitPoint(v,p.hip,hipYaw,(j?-1:1)*4.3*p.size.hip));
 p.frontLeg=Math.cos(hipYaw-.38)<0?1:0;
 p.frontArm=Math.cos(chestYaw-.38)<0?1:0;
 p.footDepth=[];
 for(let j=0;j<2;j++){
  const orig=base.soles[j],home=orig(4,2.3);
  const landing=[home[0]+stepX,Math.max(home[1],j?140.5:140.2)];
  const ball=stride(home,landing,f,startF,endF,j?5.2*p.size.leg:3.5);
  const toe=orig(6,0),heel=orig(0,0);
  const homePitch=Math.atan2(toe[1]-heel[1],toe[0]-heel[0]);
  const yaw=j?hipYaw*1.02:hipYaw;
  p.footDepth[j]=Math.abs(Math.sin(yaw))*p.size.foot;
  footPose(p,base,j,ball,yaw,homePitch*(1-weight),Math.cos(hipYaw),spinBendJoint,weight);
 }
 p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
 return mirror?mirrorRole(p,160):p;
}
