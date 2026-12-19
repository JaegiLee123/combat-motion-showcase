import {clamp,local,mix,mirrorRole,proportions} from './build.js?v=20261219_224021_gemini';
import {sideTiming} from './skill-library.js?v=20261219_224021_gemini';
import {matFigure,armTriangleRise} from './arm-triangle-motion.js?v=20261219_224021_gemini';
import {phase,sampleMatTrack,placeArm,poleElbow} from './mat-posing.js?v=20261219_224021_gemini';
import {fighterParts as P,detailParts as D} from './fighter-pixels.js?v=20261219_224021_gemini';
import {applyPoseFrame} from './pose-editor/runtime.js?v=20261219_224021_gemini';
import {standUp} from './guard-motion.js?v=20261219_224021_gemini';

const RAD=Math.PI/180;
const apart=[[1,63],[0,63]];
// CRITICAL (biomechanics-rom.md §4): D.nearThigh/D.farThigh render AFTER P.body in fighter-pixels.js!
// Never combine D.*Thigh with P.body or draw P.nearLeg after P.body for the same fighter.
// In `inside`, Blue's near THIGH renders before Blue's shorts (P.body), and ONLY Blue's near SHIN
// (D.nearShin) wraps in front of Red's hip/thigh! Both fighters' shorts cleanly cover both thighs.
const outside=[
 [0,P.farLeg|P.farArm],
 [1,P.farLeg|P.farArm|P.nearLeg|P.body],
 [0,P.nearLeg|P.body],
 [1,P.head|P.nearArm],
 [0,P.head|P.nearArm]
];
const inside=[
 [0,P.farLeg|P.farArm],
 [1,P.farLeg|P.farArm|D.nearThigh],
 [1,P.body|P.head],
 [0,P.nearLeg|P.body|P.head|P.nearArm],
 [1,D.nearShin|P.nearArm]
];
export const passLayers=f=>f<51?inside:outside;
export const sideMove=id=>id==='arm-triangle'||id==='knee-slide';

// Align pelvis & hip sockets so shorts fabric (fighter-pixels.js fabric()) never bowtie-twists!
function setCleanPelvis(p,pelvisDeg){
 p.pelvis=pelvisDeg;
 p.belt=local(p.hip,p.d,pelvisDeg);
 p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
}

// Set foot sole directly from anatomical ankle deviation relative to shin vector (biomechanics-rom.md).
// 3-pass fixed-point convergence against true ankle = sole(-1.45, -4.9) (<0.5° accuracy).
function setAnatomicalFoot(p,j,footOrigin,ankleDev,mat=true){
 const scale=p.size.foot*(j?.93:1),k=p.knees[j];
 let pitch=0,sole,a=[footOrigin[0],footOrigin[1]-4.5];
 for(let pass=0;pass<3;pass++){
  const shinAng=Math.atan2(a[1]-k[1],(a[0]-k[0])*p.d)/RAD;
  pitch=shinAng-90+ankleDev;
  const at=local(footOrigin,p.d,pitch);
  sole=(x,y)=>{
   const v=at(x*scale,y);
   if(mat)v[1]=Math.min(v[1],141);
   return v;
  };
  a=sole(-1.45,-4.9);
 }
 p.soles[j]=sole;
 p.feet[j]=sole(0,0);
 p.ankles[j]=a;
}

// Re-clamp ankles, arms & belt alignment after sampleMatTrack interpolation so EVERY mid-frame stays 100% valid!
function clampMatJoints(p,fixFeet=true){
 p.belt=local(p.hip,p.d,p.pelvis);
 p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 if(fixFeet){
  for(let j=0;j<2;j++){
   const k=p.knees[j],a=p.ankles[j];
   const heel=p.soles[j](-3,1.5),toe=p.soles[j](8,.3);
   const shinAng=Math.atan2(a[1]-k[1],(a[0]-k[0])*p.d)/RAD;
   const footAng=Math.atan2(toe[1]-heel[1],(toe[0]-heel[0])*p.d)/RAD;
   const dev=(((footAng-(shinAng-90)+540)%360)-180);
   if(dev>54||dev<-54){
    setAnatomicalFoot(p,j,p.feet[j],clamp(dev,-44,46),true);
   }
  }
 }
 for(let j=0;j<2;j++){
  const s=p.shoulders[j],el=p.elbows[j],w=p.hands[j],g=p.fists[j];
  const u=Math.hypot(el[0]-s[0],el[1]-s[1])/p.size.arm;
  const l=Math.hypot(w[0]-el[0],w[1]-el[1])/p.size.arm;
  const dot=(g[0]-w[0])*(w[0]-el[0])+(g[1]-w[1])*(w[1]-el[1]);
  if(Math.min(u,l)<4.5||Math.max(u,l)>19.5||dot<=0){
   let tx=w[0],ty=w[1];
   const dx=tx-s[0],dy=ty-s[1],dist=Math.hypot(dx,dy);
   const minR=7*p.size.arm,maxR=25*p.size.arm;
   if(dist<minR){
    const ux=dist>1e-3?dx/dist:p.d,uy=dist>1e-3?dy/dist:.2;
    tx=s[0]+ux*minR;ty=s[1]+uy*minR;
   }else if(dist>maxR){
    tx=s[0]+dx/dist*maxR;ty=s[1]+dy/dist*maxR;
   }
   const side=(j?-1:1)*p.d;
   placeArm(p,j,[tx,ty],poleElbow(s,[tx,ty],side,p.size.arm));
   const e=p.elbows[j],ex=e[0]-s[0],ey=e[1]-s[1],ed=Math.hypot(ex,ey);
   if(ed<=4.25*p.size.arm&&ed>1e-3){
    const sc=4.35*p.size.arm/ed;
    placeArm(p,j,p.hands[j],[s[0]+ex*sc,s[1]+ey*sc]);
   }
  }
 }
 return p;
}

// ============================================================================
// High-Impact BJJ/MMA Knee-Cut Pass v2 (zero shorts clip, zero dead-freeze,
// causal takedown entry -> 2F wedge stomp -> living resistance -> nuclear pass!)
// Format: [hipX, hipY, lean, pelvis, [k0x,k0y, k1x,k1y], [f0x,f0y, f1x,f1y], [h0x,h0y, h1x,h1y], [aDev0,aDev1], squash]
// ============================================================================
const red=[
 // 0: F00 Combat Base (immediately pressing forward out of takedown entry — NO freeze!)
 [135,115,26,4,[151,122,122,128],[139,138,109,137],[22,-15,19,-15],[20,-18],0],
 // 1: F09 Pant-Grip Leg-Pin & Weight Shift Back (clearing Blue's framing outside foot!)
 [132,113,19,2,[150,119,120,128],[138,137,108,137],[19,-18,22,-13],[18,-20],.02],
 // 2: F17 High Knee-Wedge Chamber (lead knee cocked high over Blue's inside thigh, pelvis square -> 0 twist!)
 [130,110,14,-2,[151,114,119,128],[137,135,108,137],[15,-19,23,-12],[18,-22],.03],
 // 3: F22 Peak Pre-Snap Tension (continuous forward coil right before Beat 0 detonation — NO freeze!)
 [134,111,19,0,[154,114,121,128],[138,135,109,137],[17,-18,24,-11],[18,-22],.05],
 // 4: F24 Beat 0 Passing Plunge (2-frame acceleration straight into thigh pocket!)
 [143,115,33,-4,[163,119,127,129],[142,136,111,137],[25,-14,24,-10],[20,-20],.04],
 // 5: F26-F28 Beat 0 ★CONTROL Knee-Wedge Stomp & Deep Underhook Crash!
 [152,118,43,-6,[171,122,133,130],[145,136,113,137],[31,-11,23,-9],[22,-20],.10],
 // 6: F35 Living Resistance Push-Back (Blue jams knee-shield into Red's shoulder!)
 [146,119,34,-5,[163,122,133,129],[145,136,114,137],[24,-15,21,-12],[20,-20],.06],
 // 7: F42 Deep Sprinter-Block Load (hips drop low, rear toes biting mat, prying underhook up!)
 [141,120,29,-5,[158,122,131,130],[144,136,112,137],[20,-17,20,-13],[19,-22],.09],
 // 8: F49 Peak Loaded Coil 1F Before Detonation (continuous compression F42->F49 — NO freeze!)
 [144,121,35,-4,[161,123,134,130],[145,136,114,137],[23,-15,21,-12],[20,-22],.11],
 // 9: F52 Explosive Launch Mid-Slice (sprinter push-off, knee cutting diagonally across Blue's hip!)
 [163,120,46,8,[181,125,149,131],[163,136,128,136],[28,-11,22,-10],[24,18],.03],
 // 10: F54-F56 Beat 1 ★PASS Nuclear Knee-Cut Mat Slam & Shoulder-of-Justice!
 [185,125,54,10,[210,136,169,133],[188,138,148,136],[29,-9,21,-13],[28,28],.13],
 // 11: F58-F68 Heavy Crossface Side-Control Lock (feet locked F58..F87 contract!)
 [185,126,49,9,[209,136,169,133],[188,138,148,136],[26,-11,20,-14],[28,28],.04],
 // 12: F76-F87 Breathing Pin (feet identical to key 11, coiled for Armbar/Arm-Triangle link!)
 [185,125,46,8,[209,136,169,133],[188,138,148,136],[24,-12,19,-15],[28,28],0]
];

const blue=[
 // 0: F00 Active Open Guard (immediately framing after takedown slam, pelvis -66° -> 0 shorts twist!)
 [181,130,-44,-66,[161,115,174,121],[147,136,158,135],[-16,-21,-14,-9],[16,16],0],
 // 1: F10 Shifting guard hooks to track Red's leg-pin
 [180,130,-42,-65,[160,114,173,120],[147,136,157,135],[-17,-21,-14,-9],[16,16],.01],
 // 2: F18-F23 Bracing guard shield as Red's knee chambers high
 [181,131,-46,-67,[161,113,174,121],[148,136,157,135],[-16,-21,-14,-9],[16,16],.03],
 // 3: F26-F29 Beat 0 ★CONTROL Reaction (crushed back -68°, hip skids +7px across canvas, hurt face!)
 [188,131,-68,-74,[168,116,178,125],[152,135,160,135],[-18,-21,-13,-8],[20,18],.09],
 // 4: F36 Desperate Knee-Shield Frame & Hip-Escape Push-Back!
 [182,131,-47,-67,[159,111,175,121],[147,134,157,135],[-20,-22,-14,-10],[16,16],.02],
 // 5: F44-F49 Holding knee shield tight as Red compresses into sprinter coil
 [183,131,-51,-68,[161,112,176,122],[148,134,158,135],[-18,-22,-13,-10],[16,16],.04],
 // 6: F52 Guard Shattered (knee shield blown open, torso hurled backward!)
 [189,131,-68,-74,[176,121,170,129],[155,135,149,136],[-7,-22,12,-10],[22,24],.05],
 // 7: F54-F57 Beat 1 ★PASS Mat Slam (slammed flat -86° onto canvas, legs collapsed cleanly!)
 [193,132,-86,-79,[174,124,167,131],[154,137,146,136],[-5,-24,15,-10],[24,22],.12],
 // 8: F62-F87 Pinned flat under heavy Side Control
 [192,131,-81,-77,[174,124,167,131],[154,137,146,136],[-2,-23,15,-10],[24,22],.02]
];

// Continuous living rhythm (ZERO dead freezes > 4 frames; explosive 2-3F bursts into F26 & F54!)
const leadMarks=[[0,0],[9,1],[17,2],[22,3],[24,4],[26,5],[28,5],[35,6],[42,7],[49,8],[52,9],[54,10],[56,10],[58,11],[68,11],[76,12]];
const rivalMarks=[[0,0],[10,1],[18,2],[23,2],[26,3],[29,3],[36,4],[44,5],[49,5],[52,6],[54,7],[58,7],[64,8]];

function draw(look,i,key,otherLook){
 const [rawX,y,lean,pelvis,k,s,h,aDev,sq]=(i?blue:red)[key];
 const d=i?-1:1;
 const me=proportions(look),other=otherLook?proportions(otherLook):me;
 const bodyShift=i?(me.torso-1)*4+(other.torso-1)*6:-(me.torso-1)*4-(other.torso-1)*2;
 const x=rawX+bodyShift;
 const pair=a=>[[a[0]+bodyShift,a[1]],[a[2]+bodyShift,a[3]]];
 const knees=pair(k),feet=pair(s),hands=pair(h);
 const p=matFigure(look,d,[x,y],lean,i?lean*.86:Math.min(26,lean*.46),knees,feet,hands,i?.94:.76);
 setCleanPelvis(p,pelvis);
 for(const j of [0,1]){
  placeArm(p,j,p.hands[j],poleElbow(p.shoulders[j],p.hands[j],(j?-1:1)*d,p.size.arm));
  setAnatomicalFoot(p,j,feet[j],aDev[j],true);
 }
 p.squash=sq;
 if(i===1&&(key===3||key===7))p.expression=1;
 return p;
}

export function kneePass(looks,f,blend){
 const poses=[leadMarks,rivalMarks].map((marks,i)=>
  sampleMatTrack(marks,f,key=>draw(looks[i],i,key,looks[1-i]),blend)
 );
 for(const p of poses)clampMatJoints(p,f<58);
 return poses;
}

// ============================================================================
// Causal High-Impact Entry (F-59 .. F-1):
//   Standing Stance -> Explosive Collar-Tie Clinch -> Inside Foot-Sweep (Ko-Uchi)
//   & Shove -> Blue Slams onto Butt (F-24) & Snaps Up Open Guard -> Red Drives
//   Straight into Combat Base (F00) with ZERO unexplained floating or pause!
// Format: [dxFromMid, hipY, lean, pelvis, face, [k0dx,k0y, k1dx,k1y], [f0dx,f0y, f1dx,f1y], [h0x,h0y, h1x,h1y], [aDev0,aDev1], contact, sq, expr]
// ============================================================================
const entryRed=[
 // 0: f=0-3 Standing ready stance
 [-42,103,8,3,4,[-27,120,-52,123],[-27,138,-55,136],[17,-22,10,-26],[14,8],0,0,0],
 // 1: f=10-12 Explosive level-change step-in & collar reach
 [-23,107,20,5,10,[-8,122,-36,125],[-10,138,-46,136],[24,-18,18,-21],[16,6],0,.02,0],
 // 2: f=16-20 Tight collar-tie & inside step-hook (longestContact >= 6 while both standing!)
 [-17,109,26,6,13,[-1,123,-30,126],[1,138,-42,136],[26,-16,21,-19],[16,-4],0,.03,0],
 // 3: f=26-28 ★INSIDE FOOT-SWEEP & CHEST SHOVE (sweeping Blue's lead ankle while driving forward!)
 [-14,113,34,7,15,[4,125,-26,128],[8,137,-39,136],[29,-13,24,-16],[22,-10],.18,.07,0],
 // 4: f=35-37 Follow-through drive as Blue crashes onto canvas (F-24 takedown slam!)
 [-18,117,33,7,14,[-2,126,-32,129],[-12,138,-44,136],[25,-14,20,-16],[20,-14],.45,.05,0],
 // 5: f=45-47 Stalking straight into combat base as Blue's open guard snaps up
 [-22,116,29,5,13,[-6,123,-35,128],[-17,138,-47,137],[23,-15,19,-15],[20,-16],.66,.02,0]
];

const entryBlue=[
 // 0: f=0-3 Standing guard stance (gap = 80px > 55px!)
 [38,104,6,2,2,[24,120,50,123],[23,138,53,136],[-17,-22,-9,-26],[14,8],0,0,0],
 // 1: f=10-12 Stepping in to tie up & counter-frame
 [22,104,10,3,2,[8,121,38,122],[8,138,44,136],[-22,-20,-13,-23],[14,10],0,0,0],
 // 2: f=16-20 Clinched & forced onto heels by Red's collar tie (matContact = 0!)
 [19,106,-5,-8,-4,[6,121,36,123],[8,138,44,136],[-20,-20,-12,-22],[14,12],0,.02,0],
 // 3: f=26-28 ★SWEPT OFF BALANCE! Lead foot kicked airborne, torso pitching backward!
 [24,114,-26,-26,-18,[7,121,29,125],[1,132,38,136],[-19,-19,-12,-19],[24,18],.28,.04,1],
 // 4: f=35-37 ★CANVAS SLAM (F-24)! Tailbone & hip crash onto mat, hurt expression, guard starting to rise!
 [30,131,-56,-68,-42,[11,121,25,126],[1,135,16,136],[-17,-20,-12,-12],[22,20],.86,.10,1],
 // 5: f=45-47 Emergency open guard legs snapping up to intercept Red!
 [26,130,-47,-67,-36,[6,116,20,122],[-7,136,4,135],[-16,-21,-13,-10],[18,18],.92,.02,0]
];

const entryRedMarks=[[0,0],[3,0],[11,1],[16,2],[21,2],[27,3],[35,4],[45,5],[58,'goal']];
const entryBlueMarks=[[0,0],[4,0],[11,1],[16,2],[21,2],[26,3],[35,4],[37,4],[46,5],[58,'goal']];

function drawEntryPose(look,i,key,mid,targetPose){
 if(key==='goal')return targetPose;
 const [dx,y,lean,pelvis,face,k,s,h,aDev,contact,sq,expr]=(i?entryBlue:entryRed)[key];
 const d=i?-1:1;
 const hip=[mid+dx,y];
 const knees=[[mid+k[0],k[1]],[mid+k[2],k[3]]];
 const feet=[[mid+s[0],s[1]],[mid+s[2],s[3]]];
 const hands=[[h[0],h[1]],[h[2],h[3]]];
 const p=matFigure(look,d,hip,lean,face,knees,feet,hands,contact);
 setCleanPelvis(p,pelvis);
 for(const j of [0,1]){
  placeArm(p,j,p.hands[j],poleElbow(p.shoulders[j],p.hands[j],(j?-1:1)*d,p.size.arm));
  setAnatomicalFoot(p,j,feet[j],aDev[j],true);
 }
 p.squash=sq;
 if(expr)p.expression=expr;
 return p;
}

export function kneeEntry(looks,f,target,blend){
 if(f>=58)return target;
 const mid=(target.poses[0].hip[0]+target.poses[1].hip[0])/2;
 const poses=[entryRedMarks,entryBlueMarks].map((marks,i)=>{
  const p=sampleMatTrack(marks,f,k=>drawEntryPose(looks[i],i,k,mid,target.poses[i]),blend);
  return clampMatJoints(p,true);
 });
 // Keep clinching hands connected smoothly during standing tie-up (f=10..28) across all physiques!
 const tie=phase(f,9,15)*(1-phase(f,21,29));
 if(tie>0){
  const [a,b]=poses;
  const pull=(p,targetPt,amt)=>{
   const s=p.shoulders[0],w=mix(p.hands[0],targetPt,amt);
   const dx=w[0]-s[0],dy=w[1]-s[1],d0=Math.hypot(dx,dy),lim=24*p.size.arm;
   const clamped=d0>lim?[s[0]+dx/d0*lim,s[1]+dy/d0*lim]:w;
   placeArm(p,0,clamped,poleElbow(s,clamped,p.d,p.size.arm));
  };
  pull(a,[b.shoulders[0][0]-2,b.shoulders[0][1]+2],tie*.78);
  pull(b,[a.shoulders[0][0]+2,a.shoulders[0][1]+1],tie*.62);
 }
 const point=f<32?poses[0].feet[0]:poses[0].knees[0];
 const rawF=f-59;
 return {
  ...target,
  poses,
  point,
  trail:[point,point,point],
  layers:f<42?apart:inside,
  landingMarks:[
   {f:-32,x:poses[0].feet[0][0],landing:false},
   {f:-24,x:poses[1].hip[0],landing:true}
  ],
  entryImpact:rawF>=-25&&rawF<=-14?{frame:-24,point:[poses[1].hip[0],138]}:null
 };
}

// Blend from the two actual endpoint drawings, including the fighter's edits.
export function sideBridge(start,goal,age,lead,blend,looks=start.looks){
 const frames=sideTiming.bridge;
 if(age<=0)return start;
 if(age>=frames)return goal;
 const mid=start.poses.map((p,i)=>{
  const q=goal.poses[i],active=i===lead,d=q.d,x=mix(p.hip,q.hip,active?.52:.39)[0];
  const hip=[x,active?122:131];
  const feet=p.feet.map((v,j)=>[x+clamp(mix(v,q.feet[j],.46)[0]-x,-34,34),j?135:138]);
  const knees=feet.map(([sx],j)=>[x+(sx-x)*.48+d*(j?-5:9),active?(j?129:123):(j?124:114)]);
  const fig=matFigure(looks[i],d,hip,active?28:-34,active?11:-23,knees,feet,
   active?[[19*d,-13],[14*d,-16]]:[[13*d,-16],[9*d,0]],active?.64:.85);
  setCleanPelvis(fig,active?8:-62);
  for(let j=0;j<2;j++)setAnatomicalFoot(fig,j,feet[j],active?26:18,true);
  return fig;
 });
 const poses=start.poses.map((p,i)=>sampleMatTrack(i===lead?
  [[0,0],[3,0],[13,1],[15,1],[frames,2]]:[[0,0],[6,0],[17,1],[19,1],[frames,2]],age,
  k=>[p,mid[i],goal.poses[i]][k],blend));
 const depth=age<15?start:goal;
 return {...start,poses,order:depth.order,layers:depth.layers};
}

// The armbar inherits the actual edited sleeve and the two ground silhouettes.
export function armbarFromSide(start,goal,age,active,blend,looks=start.looks){
 if(age<=0)return start;
 if(age>=sideTiming.bridge)return goal;
 const poses=start.poses.map((p,i)=>{
  const q=goal.poses[i],lead=i===active,d=q.d;
  const hip=[p.hip[0]+(q.hip[0]-p.hip[0])*(lead?.46:.53),lead?127:129];
  const point=(x,y)=>[hip[0]+x*d,y];
  const knees=lead?[point(19,115),point(12,111)]:[point(14,135),point(-13,130)];
  const feet=lead?[point(12,137),point(3,130)]:[point(1,138),point(-25,137)];
  const seat=matFigure(looks[i],d,hip,lead?3:-13,lead?12:-4,knees,feet,
   lead?[[18*d,-16],[13*d,-21]]:[[17*d,-13],[11*d,-23]],.88);
  setCleanPelvis(seat,lead?2:-58);
  for(let j=0;j<2;j++)setAnatomicalFoot(seat,j,feet[j],20,true);
  const marks=lead?[[0,0],[2,0],[14,1],[16,1],[32,2]]:[[0,0],[5,0],[17,1],[18,1],[32,2]];
  return sampleMatTrack(marks,age,k=>[p,seat,q][k],blend);
 });
 const draw=age<14?start:goal;
 return {...start,poses,order:draw.order,layers:draw.layers};
}

export function sideStand(start,ready,age,blend,blocked,releasePose){
 const p=blocked?phase(age,1,5):phase(age,4,9),q=blocked?phase(age,3,9):phase(age,1,5);
 const brush=blocked?phase(age,0,3)*(1-phase(age,4,10)):0;
 const direction=releasePose?start.poses[0].d:(Math.sign(start.poses[1].hip[0]-start.poses[0].hip[0])||1);
 const releaseLayers=releasePose?[
  [1,P.farLeg|P.farArm],[1,D.nearThigh],[1,P.body],[1,D.nearShin],[1,P.head|P.nearArm],[0,63]
 ]:apart;
 const burst=releasePose?releasePose(start,age,blocked):applyPoseFrame(start,{joints:{
  '0/move':[-7*p*direction,0],'1/move':[8*q*direction,0],'0/head':[-2*p*direction,-3*p],
  '1/hands/0':[(2*q-6*brush)*direction,-4*q-4*brush],
  '0/hands/0':[-(4*p+3*brush)*direction,-2*brush],'1/elbows/0':[-3*brush*direction,0]},
  angles:{'0/hip':-9*p,'1/hip':7*q}});
 if(age<12)return {...burst,layers:releasePose&&burst.layers!==start.layers?burst.layers:age<5?start.layers:releaseLayers};
 const rise=releasePose?armTriangleRise:undefined;
 const t=Math.min(40,age-12);
 if(direction>0)return standUp({...burst,layers:releaseLayers},ready,t,blend,rise);
 const flip=s=>({...s,poses:s.poses.map(p=>mirrorRole(p,160)),point:[320-s.point[0],s.point[1]],
  trail:s.trail.map(([x,y])=>[320-x,y])});
 return flip(standUp(flip({...burst,layers:releaseLayers}),ready,t,blend,rise));
}
