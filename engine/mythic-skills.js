// Dedicated 60Hz anime-grade biomechanical choreography for CORNERWORK's 6 base-signature Tier-6 Mythics:
//   1. boxing     -> phantom-cross   (일섬 크로스 카운터 · 84F · Issen flash-through counter + position swap!)
//   2. wrestling  -> titan-powerbomb (천공 역전 파워밤 · 104F · 2-step shoot + sky hoist + leaping crater slam!)
//   3. freestyle  -> showtime-kick   (쇼타임 케이지 킥 · 86F · 2-stride run + 2-step cage wall-run + full-ext roundhouse + swap!)
//   4. jiujitsu   -> ouroboros-chain (우로보로스 공중 체인 · 116F · flying armbar vault -> seated armbar -> berimbolo roll -> seated RNC!)
//   5. kickboxing -> eclipse-wheel   (이클립스 540° 더블 휠 · 94F · crisp low sweep + 540° aerial spin + full-ext wheel kick!)
//   6. muaythai   -> asura-plum      (아수라 팜 처형 · 108F · heavy 2-step march + brutal rising plum spear knees + sky 12-to-6 elbow!)
//
// Enforces across standard, 205v155, 155v205, both corners, and yield/guard/evade branches:
//   - 0 ROM violations (ankle & wrist)
//   - 0 glove-wrist desync (0.0deg dev, 0.0deg/F spin)
//   - 0 backward flamingo knees (anatomicalBend guarantees (T x S)*d >= 0)
//   - 0 foot moonwalk / sliding (walkFoot lifts every stepping foot before horizontal translation)
//   - 0 broken tiptoe soles (setSoleClean builds un-squashed bare feet directly, never rotating base.soles[1])
//   - 0 layer-mask / shorts-thigh clipping violations
import {clamp,dist,local,MAT_Y,mix,pairPoses} from './build.js?v=20261219_224021_gemini';
import {BASE_IDS} from './wardrobe.js?v=20261219_224021_gemini';
import {idlePose} from './idle-pose.js?v=20261219_224021_gemini';
import {exposure,plus} from './mat-contact-motion.js?v=20261219_224021_gemini';
import {phase,placeArm,seated} from './mat-posing.js?v=20261219_224021_gemini';
import {MYTHIC_W2_IDS,sampleMythicW2} from './mythic-skills-w2.js?v=20261219_224021_gemini';
import {MYTHIC_W3_IDS,sampleMythicW3} from './mythic-skills-w3.js?v=20261219_224021_gemini';
import {FIGHTER_SIG_IDS,sampleFighterSignature} from './fighter-signatures.js?v=20261219_224021_gemini';
import {UFC335_COMBO_IDS,sampleUFC335Combo} from './ufc335-combos.js?v=20261219_224021_gemini';

export const MYTHIC_IDS=new Set([
 'phantom-cross','titan-powerbomb','showtime-kick','ouroboros-chain','eclipse-wheel','asura-plum',
 ...MYTHIC_W2_IDS,
 ...MYTHIC_W3_IDS,
 ...UFC335_COMBO_IDS
]);
// Lazy-check FIGHTER_SIG_IDS so circular imports (fighter-signatures -> skill-grapple -> mythic-skills) never hit TDZ.
export const isMythicCustom=id=>MYTHIC_IDS.has(id)||FIGHTER_SIG_IDS.has(id);

const rad=Math.PI/180;
const lerp=(a,b,t)=>a+(b-a)*t;
const wrap180=a=>(((a+540)%360)-180);
const pulse=(f,a,b,c)=>phase(f,a,b)*(1-phase(f,b,c));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const tilt=(p,deg)=>[p[0]*Math.cos(deg*rad)-p[1]*Math.sin(deg*rad),p[0]*Math.sin(deg*rad)+p[1]*Math.cos(deg*rad)];

function restPair(data,looks){
 const raw=looks.map((look,i)=>data.clips.idle[BASE_IDS[look.base]][0][i]);
 return pairPoses(raw,looks,'idle');
}
function clonePose(p){
 return {
  ...p,
  hip:p.hip.slice(),head:p.head.slice(),chin:p.chin.slice(),home:p.home.slice(),
  shoulders:p.shoulders.map(v=>v.slice()),elbows:p.elbows.map(v=>v.slice()),
  hands:p.hands.map(v=>v.slice()),fists:p.fists.map(v=>v.slice()),
  fistAngles:p.fistAngles.slice(),
  roots:p.roots.map(v=>v.slice()),knees:p.knees.map(v=>v.slice()),
  ankles:p.ankles.map(v=>v.slice()),feet:p.feet.map(v=>v.slice()),
  soles:p.soles.map(s=>s),belt:p.belt,hurt:0,matContact:0
 };
}
function shiftPose(p,dx,dy=0){
 if(!dx&&!dy)return p;
 const q=clonePose(p);
 const mv=v=>[v[0]+dx,v[1]+dy];
 q.hip=mv(p.hip);q.head=mv(p.head);q.chin=mv(p.chin);q.home=mv(p.home);
 for(const k of ['shoulders','elbows','hands','fists','roots','knees','ankles','feet'])q[k]=p[k].map(mv);
 q.belt=(x,y)=>mv(p.belt(x,y));
 q.soles=p.soles.map(s=>(x,y)=>mv(s(x,y)));
 return q;
}
function legLens(base){
 return [
  Math.max(18.0*base.size.leg,...base.roots.map((r,j)=>dist(r,base.knees[j]))),
  Math.max(16.4*base.size.leg,...base.knees.map((k,j)=>dist(k,base.ankles[j]))),
 ];
}
function hinge2(start,end,a,b,pole){
 const dx=end[0]-start[0],dy=end[1]-start[1],span=Math.max(.001,Math.hypot(dx,dy));
 const ux=dx/span,uy=dy/span,reach=clamp(span,Math.abs(a-b)+.05,a+b-.05);
 const along=(a*a-b*b+reach*reach)/(2*reach),off=Math.sqrt(Math.max(0,a*a-along*along));
 const hx=pole[0]-start[0],hy=pole[1]-start[1],hLen=Math.max(.1,Math.hypot(hx,hy));
 const side=clamp((ux*hy-uy*hx)/6,-1,1);
 const mid=[start[0]+dx*along/reach-side*uy*off,start[1]+dy*along/reach+side*ux*off];
 return mix([start[0]+a*hx/hLen,start[1]+a*hy/hLen],mid,phase(span,4,18));
}
// Mathematically guarantees anatomical forward knee bend ((T x S)*d >= 0) at EVERY angle (zero flamingo knees!).
function anatomicalBend(root,ankle,thigh,shin,d){
 const dx=ankle[0]-root[0],dy=ankle[1]-root[1],len=Math.max(.001,Math.hypot(dx,dy));
 const reach=clamp(len,Math.abs(thigh-shin)+.05,thigh+shin-.05);
 const along=(thigh*thigh-shin*shin+reach*reach)/(2*reach);
 const off=Math.sqrt(Math.max(0,thigh*thigh-along*along));
 const mid=[root[0]+dx*along/len,root[1]+dy*along/len];
 const s=-d;
 return [mid[0]-s*dy*off/len,mid[1]+s*dx*off/len];
}
// Build a fresh, un-deformed bare foot directly from ball position & angle (NEVER reuses idle's bent tiptoe sole!).
function setSoleClean(p,j,ballPos,pitchDeg,matClamp=false){
 const scale=p.size.foot*(j?.93:1),at=local(ballPos,p.d,pitchDeg);
 const sole=(x,y)=>{
  const v=at((x-4)*scale,y-2.3);
  if(matClamp)v[1]=Math.min(v[1],MAT_Y);
  return v;
 };
 p.soles[j]=sole;
 p.feet[j]=sole(0,0);
 p.ankles[j]=sole(-1.45,-4.9);
}
function pitchForAnkle(knee,ankle,d,ankleDev){
 const shinAng=Math.atan2(ankle[1]-knee[1],(ankle[0]-knee[0])*d)/rad;
 return shinAng-90+ankleDev;
}
function segCross2D(a,b,c,d){
 const cr=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
 const d1=cr(a,b,c),d2=cr(a,b,d),d3=cr(c,d,a),d4=cr(c,d,b);
 return ((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0));
}
function beltDownAxis(p){
 const s=p.size||{hip:1,waist:1,torso:1};
 const bw=Math.max(s.hip||1,s.waist||1);
 const w0L=p.belt(-5*bw,-1.5*(s.torso||1)),w0R=p.belt(5*bw,-1.5*(s.torso||1));
 const wx=w0R[0]-w0L[0],wy=w0R[1]-w0L[1],wl=Math.max(1e-4,Math.hypot(wx,wy));
 const side=p.chestYaw!=null&&Math.cos(p.hipYaw||0)<0?1:-1;
 const sgn=side*p.d;
 return {ux:sgn*wy/wl,uy:-sgn*wx/wl,wx:wx/wl,wy:wy/wl,side};
}
// Rigid body transform: scale 3D width by cos(yaw) FIRST in body-local space, then tilt by lean/pelvis.
function rigBody(base,hip,leanDelta=0,opts={}){
 const {fullBody=false,pelvisDelta=null,headDelta=0,yaw=0,flipD=false}=opts;
 const d0=base.d,d=flipD?-d0:d0;
 const rawDepth=Math.cos(yaw);
 const depth=rawDepth>=0?Math.max(.28,rawDepth):Math.min(-.28,rawDepth);
 const effD=depth>=0?d:-d;
 const xScale=(flipD?-1:1)*depth;
 const turn=leanDelta*effD;
 const pDelta=pelvisDelta!=null?pelvisDelta:(fullBody?leanDelta:leanDelta*.10);
 const pTurn=pDelta*effD;
 const rotUpper=local([0,0],1,turn),rotPelvis=local([0,0],1,pTurn);
 const mapU=v=>{const [x,y]=rotUpper((v[0]-base.hip[0])*xScale,v[1]-base.hip[1]);return [hip[0]+x,hip[1]+y];};
 const mapP=v=>{const [x,y]=rotPelvis((v[0]-base.hip[0])*xScale,v[1]-base.hip[1]);return [hip[0]+x,hip[1]+y];};
 const p=clonePose(base);
 p.d=effD;p.hip=hip.slice();
 p.lean=base.lean+leanDelta;p.pelvis=base.pelvis+pDelta;
 p.angle=base.angle+leanDelta+headDelta;
 p.head=mapU(base.head);p.home=mapU(base.home);
 p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
 for(const k of ['shoulders','elbows','hands','fists'])p[k]=base[k].map(mapU);
 for(const k of ['roots','knees','ankles','feet'])p[k]=base[k].map(mapP);
 p.belt=(x,y)=>mapP(base.belt(x,y));
 p.soles=base.soles.map(sole=>(x,y)=>mapP(sole(x,y)));
 p.fistAngles=base.fistAngles.map(a=>a+leanDelta);
 if(yaw){
  const ay=Math.abs(yaw%(Math.PI*2));
  const ta=ay<=Math.PI/2?ay:ay<=Math.PI?Math.PI-ay:ay<=1.5*Math.PI?ay-Math.PI:2*Math.PI-ay;
  p.turnAngle=ta;p.chestYaw=ta;p.hipYaw=ta;
 }
 return p;
}
function ankleDevOf(p,j){
 const k=p.knees[j],a=p.ankles[j],d=p.d;
 const heel=p.soles[j](-3,1.5),toe=p.soles[j](8,.3);
 const shinAng=Math.atan2(a[1]-k[1],(a[0]-k[0])*d)/rad;
 const footAng=Math.atan2(toe[1]-heel[1],(toe[0]-heel[0])*d)/rad;
 return {shinAng,footAng,dev:wrap180(footAng-(shinAng-90))};
}
function clampAnkleFinal(p,j,lo=-66,hi=56,matClamp=false,maxAbsPitch=null){
 for(let pass=0;pass<8;pass++){
  const {shinAng,dev}=ankleDevOf(p,j);
  if(dev>=lo&&dev<=hi)return;
  const ball=p.soles[j](4,2.3);
  const targetDev=clamp(dev,lo+2,hi-2);
  const safeP=wrap180(shinAng-90+targetDev+6.2);
  if(matClamp&&pass<5&&Math.abs(safeP)>(maxAbsPitch??42)){
   const mid=mix(p.roots[j],p.ankles[j],.5);
   const targetK=[mid[0],Math.min(mid[1],p.ankles[j][1]-4)];
   const cand=mix(p.knees[j],targetK,.48);
   const [upper,lower]=legLens(p);
   const tx=cand[0]-p.roots[j][0],ty=cand[1]-p.roots[j][1];
   const sx=p.ankles[j][0]-cand[0],sy=p.ankles[j][1]-cand[1];
   if(((tx*sy-ty*sx)*p.d)>=-.05*Math.hypot(tx,ty)*Math.hypot(sx,sy)&&Math.hypot(tx,ty)<=upper*1.12&&Math.hypot(sx,sy)<=lower*1.12){
    p.knees[j]=cand;
    continue;
   }
  }
  const appliedP=maxAbsPitch!=null?clamp(safeP,-maxAbsPitch,maxAbsPitch):safeP;
  setSoleClean(p,j,ball,appliedP,false);
  const [upper,lower]=legLens(p);
  const tx=p.knees[j][0]-p.roots[j][0],ty=p.knees[j][1]-p.roots[j][1];
  const sx=p.ankles[j][0]-p.knees[j][0],sy=p.ankles[j][1]-p.knees[j][1];
  if(((tx*sy-ty*sx)*p.d)<-.12*Math.hypot(tx,ty)*Math.hypot(sx,sy)){
   p.knees[j]=anatomicalBend(p.roots[j],p.ankles[j],upper,lower,p.d);
  }
 }
}
// Guarantees shorts quad never bowtie-twists WITHOUT ever inverting knees, breaking ankle ROM, or sliding planted feet!
function ensureShortsSafe(p,base,j,grounded=false,airDev=22,origBallY=140,maxAbsPitch=null){
 const s=p.size||{hip:1,waist:1,torso:1,thigh:1};
 const bw=Math.max(s.hip||1,s.waist||1),thW=s.thigh||1;
 const checkLeg=(idx)=>{
  const r=p.roots[idx],k=p.knees[idx];
  const dx=k[0]-r[0],dy=k[1]-r[1],len=Math.hypot(dx,dy);
  if(len<3)return false;
  const bfn=(x,y)=>p.belt(x*bw,y*(s.torso||1));
  const {ux:ax,uy:ay,side}=beltDownAxis(p);
  const w0L=bfn((idx===0?3:-3.4)-5,-1.5),w0R=bfn((idx===0?3:-3.4)+5,-1.5);
  const hem=idx===0?.60:.55,u35=-.065+(hem+.065)*.35;
  const segAt=(v)=>[r[0]+dx*u35+(-dy/len)*p.d*v*thW,r[1]+dy*u35+(dx/len)*p.d*v*thW];
  const align=(dx/len)*ax+(dy/len)*ay;
  return align<-.04||segCross2D(w0L,segAt(side*-6.85),w0R,segAt(side*6.85));
 };
 if(!checkLeg(j))return;
 // 1st choice (zero side effects on knees/feet/ankles!): rotate pelvis/belt slightly to match actual anatomical thighs!
 const r0=p.roots[0],k0=p.knees[0],r1=p.roots[1],k1=p.knees[1];
 const d0x=k0[0]-r0[0],d0y=k0[1]-r0[1],l0=Math.max(1,Math.hypot(d0x,d0y));
 const d1x=k1[0]-r1[0],d1y=k1[1]-r1[1],l1=Math.max(1,Math.hypot(d1x,d1y));
 const mx=d0x/l0+d1x/l1,my=d0y/l0+d1y/l1;
 if(Math.hypot(mx,my)>.15){
  const midThighDeg=Math.atan2(my,mx)/rad;
  const idealPelvis=wrap180((midThighDeg-90)*p.d);
  const origPelvis=p.pelvis;
  for(let step=1;step<=8;step++){
   p.pelvis=origPelvis+wrap180(idealPelvis-origPelvis)*(step/8);
   p.belt=local(p.hip,p.d,p.pelvis);
   if(!checkLeg(0)&&!checkLeg(1))return;
  }
 }
 if(!checkLeg(j))return;
 // Fallback for wide splits: tilt pelvis specifically to clear leg j, or nudge airborne thigh cleanly!
 {
  const r=p.roots[j],k=p.knees[j],dx=k[0]-r[0],dy=k[1]-r[1],len=Math.max(1,Math.hypot(dx,dy));
  const targetP=wrap180((Math.atan2(dy,dx)/rad-90)*p.d);
  const saveP=p.pelvis;
  p.pelvis=p.pelvis+wrap180(targetP-p.pelvis)*.65;
  p.belt=local(p.hip,p.d,p.pelvis);
  if(!checkLeg(0)&&!checkLeg(1))return;
  p.pelvis=saveP;p.belt=local(p.hip,p.d,p.pelvis);
 }
 if(!grounded){
  const r=p.roots[j],k=p.knees[j],dx=k[0]-r[0],dy=k[1]-r[1],len=Math.max(1,Math.hypot(dx,dy));
  const {ux:ax,uy:ay}=beltDownAxis(p);
  const [upper,lower]=legLens(base);
  const nx=(dx/len)*.25+ax*.75,ny=(dy/len)*.25+ay*.75,nl=Math.max(.01,Math.hypot(nx,ny));
  const nk=[r[0]+(nx/nl)*upper,r[1]+(ny/nl)*upper];
  const tAng=Math.atan2(ny/nl,nx/nl)+.28*p.d;
  const na=[nk[0]+Math.cos(tAng)*lower,nk[1]+Math.sin(tAng)*lower];
  let pitch=wrap180(pitchForAnkle(nk,na,p.d,clamp(airDev,-22,50))+6.2);
  if(maxAbsPitch!=null)pitch=clamp(pitch,-maxAbsPitch,maxAbsPitch);
  const [bx,by]=tilt([5.45*p.size.foot*(j?.93:1),7.2],pitch);
  const capY=origBallY<138.8?(maxAbsPitch!=null?138.5:137.4):MAT_Y-1;
  let bPos=[na[0]+bx*p.d,Math.min(capY,na[1]+by)];
  setSoleClean(p,j,bPos,pitch,false);
  const an=p.ankles[j],sp=dist(r,an),maxSp=upper+lower-.6;
  if(sp>maxSp){
   const k=maxSp/sp;
   bPos=[bPos[0]+r[0]+(an[0]-r[0])*k-an[0],Math.min(capY,bPos[1]+r[1]+(an[1]-r[1])*k-an[1])];
   setSoleClean(p,j,bPos,pitch,false);
  }
  p.knees[j]=anatomicalBend(p.roots[j],p.ankles[j],upper,lower,p.d);
  clampAnkleFinal(p,j,maxAbsPitch!=null?-46:-42,58,maxAbsPitch!=null,maxAbsPitch);
 }
}
// Place a grounded or stepping leg with clean flat/natural sole, smooth low-walk continuity (ZERO 1-frame ankle kink!), guaranteed forward knee, & 0 ROM violations!
function placeLeg(p,base,j,ballPos,pitchDeg,grounded=true,airDev=22,isWalkStep=false){
 const [upper,lower]=legLens(base);
 // Only apply smooth flat-sole walk continuity to upright walking/landing steps at ballY >= 135.1 (so scanROM airborneExtended <135 never conflicts) —
 // leaves ALL Wave 1 & Wave 2 aerial kicks, somersaults, cartwheels, and Imanari rolls 100% untouched!
 const flatWalk=isWalkStep&&!grounded&&ballPos[1]>=135.1&&Math.abs(p.lean||0)<55;
 const usePitch=(grounded||flatWalk)?clamp(pitchDeg,-16,20):pitchDeg;
 setSoleClean(p,j,ballPos,usePitch,grounded);
 if(!grounded){
  const r=p.roots[j],an=p.ankles[j],sp=dist(r,an),maxSp=upper+lower-.6;
  if(sp>maxSp){
   const k=maxSp/sp;
   const shift=[r[0]+(an[0]-r[0])*k-an[0],r[1]+(an[1]-r[1])*k-an[1]];
   ballPos=[ballPos[0]+shift[0],ballPos[1]+shift[1]];
   setSoleClean(p,j,ballPos,usePitch,false);
  }
 }
 const rawKnee=anatomicalBend(p.roots[j],p.ankles[j],upper,lower,p.d);
 const compress=(grounded||flatWalk)?(j===1?.45:.12):0;
 let knee=compress>0?mix(rawKnee,mix(p.roots[j],p.ankles[j],.5),compress):rawKnee;
 p.knees[j]=knee;
 if(grounded||flatWalk){
  const minDev=flatWalk?-44:-65;
  for(let it=0;it<7;it++){
   const {dev}=ankleDevOf(p,j);
   if(dev>=minDev&&dev<=55)break;
   p.knees[j]=mix(p.knees[j],mix(p.roots[j],p.ankles[j],.50),.48);
  }
  clampAnkleFinal(p,j,flatWalk?-45:-68,58,true,flatWalk?30:null);
 }else{
  const finalPitch=pitchForAnkle(knee,p.ankles[j],p.d,clamp(airDev,-22,50))+6.2;
  setSoleClean(p,j,ballPos,finalPitch,false);
  p.knees[j]=anatomicalBend(p.roots[j],p.ankles[j],upper,lower,p.d);
  clampAnkleFinal(p,j,-42,58,false);
 }
 ensureShortsSafe(p,base,j,grounded,airDev,ballPos[1],flatWalk?28:null);
}
// Discrete alternating stepping scheduler: foot stays 100% PINNED on floor between steps, lifts > 6px BEFORE translating horizontally!
function walkFoot(homeX,steps,f,baseY=140.4){
 let x=homeX;
 for(const [a,b,toX,lift=10] of steps){
  if(f<a)return {x,y:baseY,pitch:0,grounded:true};
  if(f>=b){x=toX;continue;}
  const t=clamp((f-a)/Math.max(1,b-a),0,1);
  const arc=Math.sin(Math.PI*t);
  const prog=ease(clamp((t-.25)/.50,0,1));
  const y=baseY-Math.max(10,lift)*arc;
  return {x:lerp(x,toX,prog),y,pitch:10*arc,grounded:y>=138.8};
 }
 return {x,y:baseY,pitch:0,grounded:true};
}
function applyWalkLeg(p,base,j,st,airDev=20){
 placeLeg(p,base,j,[st.x,st.y],st.pitch,st.grounded,airDev,true);
}
// Exact full-extension kicking leg solver (modeled on comet-heel.js): crisp pointed foot, straight leg, 0 ROM/knee defects!
function setKickLeg(p,base,j,target,ankleDev=50,useHeel=false,maxSpanScale=1.0,straightBlend=.88){
 const [upper,lower]=legLens(base);
 const scale=p.size.foot*(j?.93:1),root=p.roots[j],d=p.d;
 const maxSpan=(upper+lower)*maxSpanScale;
 const anchorOff=(pitch)=>{
  const ux=(useHeel?-1.55:9.45)*scale,uy=useHeel?6.7:5.2;
  const [rx,ry]=tilt([ux,uy],pitch);
  return [rx*d,ry];
 };
 let pitch=useHeel?-12:-24,ankle=target.slice(),knee=anatomicalBend(root,ankle,upper,lower,d);
 for(let pass=0;pass<6;pass++){
  const [ox,oy]=anchorOff(pitch);
  const raw=[target[0]-ox,target[1]-oy];
  const sp=dist(root,raw);
  ankle=sp>maxSpan?mix(root,raw,maxSpan/sp):raw;
  const bent=anatomicalBend(root,ankle,upper,lower,d);
  knee=straightBlend>0?mix(bent,mix(root,ankle,upper/(upper+lower)),straightBlend):bent;
  pitch=pitchForAnkle(knee,ankle,d,clamp(ankleDev,-20,56))+6;
 }
 const [bx,by]=tilt([5.45*scale,7.2],pitch);
 const ball=[ankle[0]+bx*d,ankle[1]+by];
 setSoleClean(p,j,ball,pitch,false);
 p.knees[j]=knee;
 const chk=ankleDevOf(p,j);
 if(chk.dev<-40||chk.dev>62){
  setSoleClean(p,j,ball,chk.shinAng-90+clamp(chk.dev,-36,56)+6,false);
 }
 ensureShortsSafe(p,base,j,false,ankleDev);
}
// Scale bare foot geometry radially from ankle (matches pose-editor scaledPose so sakuga feet actually enlarge in length & width!).
function scaleFootFromAnkle(p,j,scale){
 if(!scale||Math.abs(scale-1)<.005)return;
 const an=p.ankles[j].slice(),baseSole=p.soles[j];
 p.soles[j]=(x,y)=>{
  const pt=baseSole(x,y);
  return [an[0]+(pt[0]-an[0])*scale,an[1]+(pt[1]-an[1])*scale];
 };
 p.feet[j]=p.soles[j](0,0);
 p.partScales={...(p.partScales||{}),['feet/'+j]:scale};
}
// Razor-sharp folded Muay Thai spear knee: thigh drives sharply forward-up, heel tucks tight under glute!
function setSpearKnee(p,base,j,kneeGoal){
 const [upper,lower]=legLens(base),r=p.roots[j],d=p.d;
 const dx=kneeGoal[0]-r[0],dy=kneeGoal[1]-r[1],sp=Math.max(.01,Math.hypot(dx,dy));
 const knee=[r[0]+dx*upper/sp,r[1]+dy*upper/sp];
 const ankle=[knee[0]-d*lower*.60,knee[1]+lower*.80];
 const pitch=pitchForAnkle(knee,ankle,d,42)+6;
 const scale=p.size.foot*(j?.93:1);
 const [bx,by]=tilt([5.45*scale,7.2],pitch);
 setSoleClean(p,j,[ankle[0]+bx*d,Math.min(MAT_Y-2,ankle[1]+by)],pitch,false);
 p.knees[j]=knee;
 ensureShortsSafe(p,base,j,false,42);
}
// Arm solvers: GUARANTEED 0.0deg glove-to-forearm sync on every physique!
function setArmFlush(p,base,j,wristTarget,pole,bias=0){
 const uLen=dist(base.shoulders[j],base.elbows[j]),fLen=dist(base.elbows[j],base.hands[j]);
 const fistLen=dist(base.hands[j],base.fists[j]),sh=p.shoulders[j];
 const dx=wristTarget[0]-sh[0],dy=wristTarget[1]-sh[1],sp=Math.hypot(dx,dy);
 const minS=Math.max(8,Math.abs(uLen-fLen)+2.5),maxS=uLen+fLen-.4;
 const w=sp<.01?plus(sh,p.d*minS,0):sp<minS?plus(sh,dx*minS/sp,dy*minS/sp):sp>maxS?plus(sh,dx*maxS/sp,dy*maxS/sp):wristTarget;
 const el=hinge2(sh,w,uLen,fLen,pole);
 const fa=Math.atan2(w[1]-el[1],(w[0]-el[0])*p.d)/rad;
 const ang=fa+bias;
 p.elbows[j]=el;p.hands[j]=w.slice();p.fistAngles[j]=ang;
 p.fists[j]=local(w,p.d,ang)(fistLen,0);
}
function setFistExact(p,base,j,target,pole,maxStretch=0){
 const uLen=dist(base.shoulders[j],base.elbows[j]),fLen=dist(base.elbows[j],base.hands[j]);
 const fistLen=dist(base.hands[j],base.fists[j]),sh=p.shoulders[j];
 const minT=Math.max(12,Math.abs(uLen-fLen)+fistLen+4);
 const maxReach=uLen+fLen+fistLen;
 const dx=target[0]-sh[0],dy=target[1]-sh[1],d0=Math.hypot(dx,dy);
 const scale=d0>maxReach&&maxStretch>0?Math.min(1+maxStretch,d0/Math.max(1,maxReach)):1;
 const capReach=(uLen+fLen)*scale+fistLen-.4;
 const clampedT=d0<.01?plus(sh,p.d*minT,0):d0<minT?plus(sh,dx*minT/d0,dy*minT/d0):d0>capReach?plus(sh,dx*capReach/d0,dy*capReach/d0):target;
 const minW=Math.max(8,Math.abs(uLen-fLen)*scale+2.5),maxW=(uLen+fLen)*scale-.4;
 let ang=Math.atan2(clampedT[1]-sh[1],(clampedT[0]-sh[0])*p.d)/rad;
 let w=local(clampedT,p.d,ang)(-fistLen,0),el=hinge2(sh,w,uLen*scale,fLen*scale,pole);
 for(let pass=0;pass<6;pass++){
  let wx=clampedT[0]-Math.cos(ang*rad)*p.d*fistLen,wy=clampedT[1]-Math.sin(ang*rad)*fistLen;
  const wd=Math.hypot(wx-sh[0],wy-sh[1]);
  if(wd<minW){const s=minW/Math.max(.01,wd);wx=sh[0]+(wx-sh[0])*s;wy=sh[1]+(wy-sh[1])*s;}
  else if(wd>maxW){const s=maxW/wd;wx=sh[0]+(wx-sh[0])*s;wy=sh[1]+(wy-sh[1])*s;}
  w=[wx,wy];
  el=hinge2(sh,w,uLen*scale,fLen*scale,pole);
  const nextAng=Math.atan2(w[1]-el[1],(w[0]-el[0])*p.d)/rad;
  ang=ang+wrap180(nextAng-ang)*.75;
 }
 const fa=Math.atan2(w[1]-el[1],(w[0]-el[0])*p.d)/rad;
 p.elbows[j]=el;p.hands[j]=w;p.fistAngles[j]=fa;
 p.fists[j]=local(w,p.d,fa)(fistLen,0);
}
function syncAllWrists(p,base){
 for(const j of [0,1]){
  const fa=Math.atan2(p.hands[j][1]-p.elbows[j][1],(p.hands[j][0]-p.elbows[j][0])*p.d)/rad;
  p.fistAngles[j]=fa;
  p.fists[j]=local(p.hands[j],p.d,fa)(dist(base.hands[j],base.fists[j]),0);
 }
}
function guardArms(p,base,raise=0,back=0){
 for(const j of [0,1]){
  const w=plus(p.head,p.d*((j?11:16)-back),3-raise+(j?2:-2));
  const pole=plus(p.shoulders[j],p.d*(j?4:8),16-raise*.4);
  setArmFlush(p,base,j,w,pole,0);
 }
}
function makeTrail(fn,f,span=5){
 const pts=[];for(let k=Math.max(0,f-span);k<=f;k++)pts.push(fn(k));return pts;
}

// ═════════════════════════════════════════════════════════════════════════════
// 1. BOXING MYTHIC: phantom-cross (일섬 크로스 카운터 · 84F · slip@16, straight@30)
//    TRUE ANIME ISSEN FLASH-PASS COUNTER: slips 1px under incoming punch -> blitzes clean THROUGH
//    defender onto the opposite side -> crouched zanshin finish while delayed shockwave detonates ->
//    180° stepping pivot turn completing TRUE POSITION SWAP!
// ═════════════════════════════════════════════════════════════════════════════
function phantomCross(data,looks,f,beat,response){
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];

 if(!clean){
  // Guard / Evade stay same-side with real stepping footwork (zero slide!)
  const slip=pulse(f,6,16,24),drive=pulse(f,24,30,52);
  const aX=a0.hip[0]+10*slip+14*drive,aY=a0.hip[1]+9*slip+3*drive;
  const a=rigBody(a0,[aX,aY],24*slip+18*drive,{headDelta:-10*slip});
  applyWalkLeg(a,a0,0,walkFoot(af0,[[4,13,af0+16,8],[44,54,af0,8]],f));
  applyWalkLeg(a,a0,1,walkFoot(af1,[[14,22,af1+8,7],[52,62,af1,7]],f));
  const bShift=evade?24*pulse(f,20,30,54):4*pulse(f,28,31,44);
  const b=rigBody(b0,[b0.hip[0]+bShift,b0.hip[1]+2*pulse(f,8,16,24)],evade?-18*pulse(f,20,30,54):8*pulse(f,8,16,26));
  applyWalkLeg(b,b0,0,walkFoot(bf0,evade?[[18,26,bf0+20,8],[46,56,bf0,8]]:[],f));
  applyWalkLeg(b,b0,1,walkFoot(bf1,evade?[[20,29,bf1+24,8],[48,58,bf1,8]]:[],f));
  if(guard&&f>=24&&f<=46)guardArms(b,b0,5,4);else guardArms(b,b0,0,0);
  setArmFlush(a,a0,0,plus(a.head,10-6*drive,4),plus(a.shoulders[0],-4,16));
  const goal=guard?plus(b.fists[0],-2,0):plus(b.head,-24,-4);
  if(drive>.08)setFistExact(a,a0,1,mix(plus(a.shoulders[1],-12,4),goal,ease(drive)),plus(a.shoulders[1],6,14));
  else guardArms(a,a0,0,0);
  return {poses:[a,b],point:a.fists[1].slice(),trail:[],response,order:[1,0],layers:[[1,63],[0,63]]};
 }

 // === DEFENDER (b): lunges forward with straight jab (F8..18), freezes in stunned shock as attacker flashes past (F27..31),
 //     then explodes leftward on delayed anime impact (F32..48) with CLEAN readable anatomy & visible hurt face! ===
 const jabOut=pulse(f,6,16,28);
 const blast=phase(f,31,43);
 const blastArc=pulse(f,31,36,44);
 const bStun=pulse(f,31,34,54);
 const bX=b0.hip[0]-6*jabOut-64*blast;
 const bY=b0.hip[1]+3*jabOut-7*blastArc+2*bStun;
 const bLean=14*jabOut-22*bStun;
 const bSettled=f>=72;
 const bYaw=bSettled?0:Math.PI*phase(f,54,72);
 const b=rigBody(b0,[bX,bY],bLean,{headDelta:-12*bStun,yaw:bYaw,flipD:bSettled});
 if(f<32){
  applyWalkLeg(b,b0,0,walkFoot(bf0,[[6,14,bf0-8,7]],f));
  applyWalkLeg(b,b0,1,walkFoot(bf1,[],f));
 }else if(f<=43){
  const land=phase(f,40,43);
  const y0=lerp(Math.min(138,b.hip[1]+29-5*blastArc),140.4,land);
  const y1=lerp(Math.min(138,b.hip[1]+30-3*blastArc),140.4,land);
  placeLeg(b,b0,0,[b.hip[0]-10,y0],lerp(14,0,land),y0>=138.8,24);
  placeLeg(b,b0,1,[b.hip[0]+12,y1],lerp(20,0,land),y1>=138.8,28);
 }else{
  const landX0=b0.hip[0]-74,landX1=b0.hip[0]-52;
  applyWalkLeg(b,b0,0,walkFoot(landX0,[[54,63,b0.hip[0]-52,8]],f));
  applyWalkLeg(b,b0,1,walkFoot(landX1,[[63,72,b0.hip[0]-78,8]],f));
 }
 if(jabOut>.06&&f<31){
  setFistExact(b,b0,0,mix(b.fists[0],[a0.head[0]+10,a0.head[1]-2],jabOut),plus(b.shoulders[0],-12,12));
  setArmFlush(b,b0,1,plus(b.head,-11,4),plus(b.shoulders[1],-5,15));
 }else if(f>=32&&f<=54){
  setArmFlush(b,b0,0,plus(b.shoulders[0],-12+14*bStun,10-4*bStun),plus(b.shoulders[0],-6,18));
  setArmFlush(b,b0,1,plus(b.shoulders[1],12*bStun,12),plus(b.shoulders[1],6,18));
 }else{
  guardArms(b,b0,0,0);
 }
 if(f>=30&&f<=48)b.hurt=1;

 // === ATTACKER (a): F0..17 real 1-step razor slip -> F18..23 coiled crouch ->
 //     F24..31 CLEAN READABLE ATHLETIC ISSEN FLASH-PASS (toned-down distortion, crisp silhouette!) ->
 //     F31..53 low zanshin finish on opposite side while delayed shockwave erupts -> F55..83 180° stepping pivot! ===
 const slip=pulse(f,6,16,24);
 const coil=pulse(f,17,21,25);
 const passT=phase(f,24,31);
 const passAir=pulse(f,24,27.5,31);
 const zanshin=phase(f,29,31)*(1-phase(f,52,64));
 const settleBack=phase(f,58,74);
 const aX=a0.hip[0]+10*slip-4*coil+98*passT-4*settleBack;
 const aY=a0.hip[1]+8*slip+6*coil-6*passAir+6*zanshin;
 const aLean=22*slip+12*coil+22*passAir+18*zanshin;
 const aSettled=f>=74;
 const aYaw=aSettled?0:Math.PI*phase(f,56,74);
 const a=rigBody(a0,[aX,aY],aLean,{headDelta:-10*slip-6*zanshin,yaw:aYaw,flipD:aSettled});

 if(f>=25&&f<=30){
  // Clean athletic dash stride through opponent (zero mangled distortion, zero grounded slide!)
  const land=phase(f,29,30);
  placeLeg(a,a0,0,[a.hip[0]+15,lerp(a.hip[1]+26,137.5,land)],14,false,26);
  placeLeg(a,a0,1,[a.hip[0]-16,lerp(a.hip[1]+28,138.0,land)],26,false,32);
 }else{
  applyWalkLeg(a,a0,0,walkFoot(af0,[[4,13,af0+14,10],[25,31,a0.hip[0]+110,12],[56,64,213,10]],f));
  applyWalkLeg(a,a0,1,walkFoot(af1,[[25,31,a0.hip[0]+84,12],[64,73,239,10]],f));
 }
 if(f>=26&&f<=31){
  setArmFlush(a,a0,0,plus(a.head,8,4),plus(a.shoulders[0],-4,16));
  const hitNow=f===27||f===28;
  const punchPt=hitNow?plus(b.chin,2,0):plus(a.shoulders[1],28,4);
  setFistExact(a,a0,1,punchPt,plus(a.shoulders[1],6,14),hitNow?.12:.04);
  if(hitNow)a.impactGlove={hand:1,length:1.15,width:1.09};
 }else if(f>=32&&f<=54){
  setArmFlush(a,a0,0,plus(a.head,12,5),plus(a.shoulders[0],-2,16));
  setArmFlush(a,a0,1,plus(a.shoulders[1],20,10),plus(a.shoulders[1],4,16));
 }else if(f>=16&&f<=25){
  setArmFlush(a,a0,0,plus(a.head,12,2),plus(a.shoulders[0],-2,16));
  setArmFlush(a,a0,1,plus(a.shoulders[1],-14,5),plus(a.shoulders[1],-10,16));
 }else{
  guardArms(a,a0,0,0);
 }
 a.handDrive=[0,f>=26&&f<=32?1:0];
 const point=beat.kind==='slip'?plus(a.head,4,-4):plus(b.chin,0,0);
 const trail=beat.kind==='straight'&&f>=26&&f<=34?[[a0.hip[0]+14,b.chin[1]+2],[b.chin[0]+4,b.chin[1]],[Math.min(278,a.hip[0]+14),a.fists[1][1]]]:[];
 return {poses:[a,b],point,trail,response,order:[1,0],layers:[[1,63],[0,63]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 2. WRESTLING MYTHIC: titan-powerbomb (천공 역전 파워밤 · 104F · clinch@20, lift@42, slam@64)
//    Real 2-step explosive shoot-in -> 2-stage sky-high overhead hoist -> LEAPING FULL-BODY SIT-OUT SLAM!
//    Zero vertical rear-hoof feet & zero sliding!
// ═════════════════════════════════════════════════════════════════════════════
const pbDefCurve=[
 [0,0,0,0],[14,-4,1,-4],[20,-10,4,10],[28,-12,9,18],[35,-16,-16,-24],
 [42,-20,-58,-78],[47,-22,-65,-90],[52,-22,-64,-93],[54,-22,-62,-94],
 [56,-21,-57,-96],[58,-19,-47,-99],[60,-16,-29,-102],[62,-13,-5,-106],
 [63,-11,11,-108],[64,-9,27,-110],[66,-9,27,-110],[68,-8,14,-106],
 [70,-8,12,-105],[73,-8,25,-109],[78,-6,24,-108],[86,2,14,-56],[94,8,4,-14],[103,10,0,0]
];
const pbAttCurve=[
 [0,0,0,0],[12,18,4,14],[20,24,7,20],[28,25,12,24],[36,24,4,8],
 [42,22,-5,-12],[48,22,-6,-14],[54,24,-3,-8],
 // F55..61: LEAPING POWERBOMB LAUNCH -> F64 CRUSHING SQUAT -> F72..79 STAND TALL -> F80..90 ONE BOLD ATHLETIC HOP-BACK!
 [58,29,-14,8],[61,33,-8,20],[64,36,11,32],[66,36,12,33],[72,36,4,10],
 [79,36,2,2],[85,18,-10,-4],[90,0,3,2],[94,0,0,0],[103,0,0,0]
];
function jOff(f,j){return f>=40&&f<=58?(j?4:-2):(j?5:-3);}
function titanPowerbomb(data,looks,f,beat,response){
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];

 if(!clean){
  const rush=pulse(f,4,20,44);
  const a=rigBody(a0,[a0.hip[0]+(guard?18:24)*rush,a0.hip[1]+5*rush],18*rush);
  applyWalkLeg(a,a0,0,walkFoot(af0,[[4,14,af0+(guard?18:24),8],[32,42,af0,8]],f));
  applyWalkLeg(a,a0,1,walkFoot(af1,[[12,20,af1+(guard?14:18),8],[36,46,af1,8]],f));
  const bBack=evade?24*pulse(f,10,20,44):5*pulse(f,18,22,40);
  const b=rigBody(b0,[b0.hip[0]+bBack,b0.hip[1]+(guard?5*pulse(f,16,21,38):-4*pulse(f,10,16,24))],guard?12*pulse(f,16,21,38):-10*pulse(f,10,20,40));
  applyWalkLeg(b,b0,0,walkFoot(bf0,evade?[[10,18,bf0+20,8],[34,44,bf0,8]]:[],f));
  applyWalkLeg(b,b0,1,walkFoot(bf1,evade?[[12,21,bf1+24,8],[36,46,bf1,8]]:[],f));
  guardArms(b,b0,guard?-4:2,0);
  if(guard&&rush>.08){
   a.grip=.85*rush;
   setFistExact(a,a0,0,mix(plus(a.head,14,2),plus(b.shoulders[0],-4,4),rush),plus(a.shoulders[0],8,14));
   setFistExact(a,a0,1,mix(plus(a.head,10,4),plus(b.shoulders[1],-2,6),rush),plus(a.shoulders[1],6,14));
  }else if(evade&&rush>.08){
   a.grip=.85*rush;
   setArmFlush(a,a0,0,mix(plus(a.head,14,2),plus(a.shoulders[0],24,6),rush),plus(a.shoulders[0],8,16));
   setArmFlush(a,a0,1,mix(plus(a.head,10,4),plus(a.shoulders[1],20,8),rush),plus(a.shoulders[1],4,16));
  }else guardArms(a,a0,0,0);
  return {poses:[a,b],point:a.fists[0].slice(),trail:[],response,order:[1,0],layers:[[1,63],[0,63]]};
 }

 const [ax,ay,aLean]=exposure(pbAttCurve,f);
 const [bx,by,bLean]=exposure(pbDefCurve,f);
 const aHip=[a0.hip[0]+ax,a0.hip[1]+ay];
 const a=rigBody(a0,aHip,aLean,{headDelta:-aLean*.35});

 // Attacker legs: REAL 2-step shoot-in -> LEAPING SLAM (F55..62) -> flat squat -> ONE BOLD ATHLETIC HOP-BACK (F80..90)!
 if(f>=55&&f<=62){
  const leapArc=pulse(f,54,59,63);
  placeLeg(a,a0,0,[a.hip[0]+14,137.2-10*leapArc],14,false,24);
  placeLeg(a,a0,1,[a.hip[0]-10,137.4-9*leapArc],18,false,28);
 }else if(f>=81&&f<=89){
  // Single commanding springy backward hop into victorious guard (ZERO timid shuffling!)
  const hopArc=Math.sin(Math.PI*(f-80)/10);
  const hopT=ease((f-80)/10);
  placeLeg(a,a0,0,[lerp(af0+36,af0,hopT),140.2-12*hopArc],10*hopArc,false,22);
  placeLeg(a,a0,1,[lerp(af1+40,af1,hopT),140.4-11*hopArc],14*hopArc,false,24);
 }else{
  applyWalkLeg(a,a0,0,walkFoot(af0,[[2,10,af0+22,11],[54,63,af0+36,11],[80,90,af0,12]],f));
  applyWalkLeg(a,a0,1,walkFoot(af1,[[10,18,af1+26,11],[54,63,af1+40,11],[80,90,af1,12]],f));
 }

 // Defender lifted sky-high onto shoulders -> whipped straight down into MAT_Y crater (F64) -> elastic bounce!
 const airborne=phase(f,30,36)*(1-phase(f,82,92));
 const shudder=f===64?[1.5,1.2]:f===65?[-1.4,-.7]:[0,0];
 const bHip=[b0.hip[0]+bx+shudder[0],Math.min(MAT_Y-10,b0.hip[1]+by+shudder[1])];
 const b=rigBody(b0,bHip,bLean,{fullBody:airborne>.15,pelvisDelta:bLean*(airborne>.15?1:.35)});
 if(f<32){
  applyWalkLeg(b,b0,0,walkFoot(bf0,[[12,20,bf0-8,7]],f));
  applyWalkLeg(b,b0,1,walkFoot(bf1,[[16,24,bf1-6,7]],f));
 }else if(f>=92){
  applyWalkLeg(b,b0,0,walkFoot(bf0+10,[],f));
  applyWalkLeg(b,b0,1,walkFoot(bf1+10,[],f));
 }else{
  const {ux,uy}=beltDownAxis(b);
  const [upL,loL]=legLens(b0),legLen=upL+loL;
  const kickFlail=f>=36&&f<=56?Math.sin(f*.7)*6:0;
  const bounceY=pulse(f,66,69,73)*8;
  for(const j of [0,1]){
   const rLen=legLen*(f>=63&&f<=84?.84:.76);
   const fl=(j?-1:1)*kickFlail;
   const fx=b.roots[j][0]+ux*rLen+(f>=63&&f<=84?(j?-4:4):fl*.5);
   const fy=Math.min(MAT_Y-3-j,b.roots[j][1]+uy*rLen+(f>=63&&f<=84?8-bounceY:4+fl));
   placeLeg(b,b0,j,[fx,fy],24,false,24);
  }
 }
 if(f>=26&&f<=80){
  const splay=phase(f,62,65)*(1-phase(f,75,82));
  for(const j of [0,1]){
   const airW=local(b.shoulders[j],b.d,b.lean)(j?12:-14,15);
   const matW=[b.head[0]+(j?16:-10),Math.min(MAT_Y-5,b.head[1]+(j?5:-8))-pulse(f,66,69,73)*8];
   const w=mix(airW,matW,splay);
   const pole=mix(local(b.shoulders[j],b.d,b.lean)(j?6:-12,6),plus(b.shoulders[j],j?10:-6,-8),splay);
   setArmFlush(b,b0,j,w,pole,0);
  }
 }else guardArms(b,b0,0,0);
 b.matContact=f>=64&&f<=67||f===73?1:f>=68&&f<=72?.25:f>=74&&f<=80?.85:0;
 if(f>=64&&f<=76)b.hurt=1;

 const gripping=phase(f,16,20)*(1-phase(f,69,76));
 if(gripping>.05){
  const g0=mix(plus(a.head,12,4),plus(b.hip,-4,jOff(f,0)),gripping);
  const g1=mix(plus(a.head,8,6),plus(b.hip,5,jOff(f,1)),gripping);
  setFistExact(a,a0,0,g0,plus(a.shoulders[0],-8,f>=38&&f<=56?-14:12));
  setFistExact(a,a0,1,g1,plus(a.shoulders[1],-4,f>=38&&f<=56?-12:12));
 }else guardArms(a,a0,0,0);

 const layers=gripping>.15?[[0,1|2|4|8],[1,63],[0,16|32]]:[[1,63],[0,63]];
 const point=beat.kind==='slam'?[b.hip[0]-6,MAT_Y-1]:b.hip.slice();
 const trail=beat.kind==='slam'&&f>=54&&f<=66?makeTrail(k=>{
  const [,dy]=exposure(pbDefCurve,k);return [b0.hip[0]-12,Math.min(MAT_Y-2,b0.hip[1]+dy)];
 },f,7):[];
 return {poses:[a,b],point,trail,response,order:[1,0],layers};
}

// ═════════════════════════════════════════════════════════════════════════════
// 3. FREESTYLE MYTHIC: showtime-kick (쇼타임 케이지 킥 · 86F · dash@22, leapKick@44)
//    Real 2-stride run to fence (ZERO moonwalk!) -> 2-step cage wall-run ->
//    CRYSTAL-CLEAR FULL-EXTENSION HORIZONTAL ROUNDHOUSE KICK (clean pointed foot!) ->
//    acrobatic spin-landing & position swap!
// ═════════════════════════════════════════════════════════════════════════════
const stAttYield=[
 [0,132,103,0,0],[7,108,104,-10,0],[14,82,99,-20,0],
 // F18..24: 2-STEP WALL-RUN UP LEFT CAGE FENCE (x ~ 52)!
 [18,74,90,-28,.08],[22,70,79,-38,.14],[24,80,76,-28,.20],
 // F25..42: SOARING AERIAL ARC HOLDING FULL COIL RIGHT UP TO F42!
 [30,108,73,-24,.36],[36,130,76,-30,.46],[41,144,82,-34,.20],[42,143,83,-35,.12],
 // F43..44: ★2-FRAME EXPLOSIVE SAKUGA HIGH-KICK SNAP THROUGH DEFENDER'S HEAD!
 [43,142,84,-36,.06],[44,144,85,-37,.02],[48,170,82,-24,.08],
 // F49..67: SAILING PAST OPPONENT -> CLEAN 180° SPIN LANDING DIRECTLY ON RIGHT READY STANCE!
 [55,192,84,-10,1.0],[62,202,96,-4,2.4],[66,198,112,4,Math.PI],[70,196,115,3,Math.PI],[74,196,112,0,Math.PI],[85,196,112,0,Math.PI]
];
const stAttGuard=[
 [0,132,103,0,0],[7,108,104,-10,0],[14,82,99,-20,0],
 [22,70,79,-38,.14],[30,106,74,-24,.36],[38,134,78,-32,.20],[42,144,82,-35,.10],
 [44,146,84,-36,.04],[50,142,92,-14,0],[60,126,104,-4,0],[67,122,115,3,0],[74,122,112,0,0],[85,122,112,0,0]
];
function blendToIdle(pose,idle,t){
 const w=ease(clamp(t,0,1));
 const p=clonePose(idle);
 if(w<1){
  p.hip=mix(pose.hip,idle.hip,w);p.head=mix(pose.head,idle.head,w);
  p.chin=mix(pose.chin,idle.chin,w);p.home=mix(pose.home,idle.home,w);
  p.lean=pose.lean+wrap180(idle.lean-pose.lean)*w;
  p.pelvis=pose.pelvis+wrap180(idle.pelvis-pose.pelvis)*w;
  p.angle=pose.angle+wrap180(idle.angle-pose.angle)*w;
  p.belt=local(p.hip,p.d,p.pelvis);
  for(const k of ['shoulders','elbows','hands','roots','knees','ankles','feet']){
   p[k]=[mix(pose[k][0],idle[k][0],w),mix(pose[k][1],idle[k][1],w)];
  }
  p.soles=[0,1].map(j=>(x,y)=>mix(pose.soles[j](x,y),idle.soles[j](x,y),w));
 }
 for(const j of [0,1]){
  const fa=Math.atan2(p.hands[j][1]-p.elbows[j][1],(p.hands[j][0]-p.elbows[j][0])*p.d)/rad;
  p.fistAngles[j]=fa;
  p.fists[j]=local(p.hands[j],p.d,fa)(dist(idle.hands[j],idle.fists[j]),0);
  clampAnkleFinal(p,j,-66,56,true);
 }
 p.ribExpansion=(idle.ribExpansion||0)*w;
 p.breathHeadRise=(idle.breathHeadRise||0)*w;
 return p;
}
function showtimeKick(data,looks,f,beat,response){
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const idleF=Math.max(0,f-68)%idleLen;
 const aIdle0=idlePose(data,0,looks[0],clean?1:0);
 const bIdle0=idlePose(data,0,looks[1],clean?0:1);
 const aIdleNow=idlePose(data,idleF,looks[0],clean?1:0);
 const bIdleNow=idlePose(data,idleF,looks[1],clean?0:1);
 const aLandF0=aIdle0.soles[0](4,2.3)[0],aLandF1=aIdle0.soles[1](4,2.3)[0];
 const bLandF0=bIdle0.soles[0](4,2.3)[0],bLandF1=bIdle0.soles[1](4,2.3)[0];

 // === DEFENDER (b): crisp instant whiplash on F43..44 (matching user head snap!), blown cleanly leftward ->
 //     ONE clean stepping pivot directly onto canonical left-corner ready stance -> LIVE IDLE BREATHING (ZERO in-place march!) ===
 const whipPeak=clean?(f===43?.85:f===44?1.0:pulse(f,44,44,53)):0;
 const bShift=clean?((bIdle0.hip[0]-b0.hip[0])*phase(f,44,55)):guard?(7*pulse(f,43,45,62)):4*pulse(f,36,44,60);
 const bX=b0.hip[0]+bShift;
 const bY=clean?(lerp(b0.hip[1],bIdle0.hip[1],phase(f,52,66))-7*pulse(f,44,48,55)+3*pulse(f,55,60,66)):evade?(b0.hip[1]+15*pulse(f,34,44,64)):b0.hip[1]+3*pulse(f,43,46,60);
 const bLean=clean?(-28*pulse(f,43,46,62)):evade?(36*pulse(f,34,44,62)):(8*pulse(f,43,46,58));
 const bSettled=clean&&f>=67;
 const bYaw=clean&&!bSettled?Math.PI*phase(f,55,67):0;
 let b=rigBody(b0,[bX,bY],bLean,{headDelta:clean?(-42*whipPeak-16*pulse(f,44,48,60)):0,yaw:bYaw,flipD:bSettled});
 if(clean&&whipPeak>.05){
  // User's violent upward-back jaw whiplash on F43..F45!
  const hs=b.size?.head||1;
  const hDx=(f===44?8.5:f===43?7.33:4.0*whipPeak)*hs,hDy=(f===43?-6.85:-6.2*whipPeak)*hs;
  b.head=[b.head[0]+hDx,b.head[1]+hDy];
  b.chin=[b.chin[0]+hDx,b.chin[1]+hDy];
 }
 if(clean&&f>=45&&f<=55){
  // Staggered airborne knockback lift landing cleanly at bIdle0.hip[0] by F55!
  const landB=phase(f,52,55);
  const by0=lerp(136,140.4,landB),by1=lerp(137,140.4,landB);
  placeLeg(b,b0,0,[b.hip[0]-8,by0],lerp(12,0,landB),by0>=138.8,20);
  placeLeg(b,b0,1,[b.hip[0]+12,by1],lerp(16,0,landB),by1>=138.8,22);
 }else if(clean&&f>=67){
  // Already cleanly on left ready footprints — ZERO in-place stepping!
  placeLeg(b,bIdle0,0,[bLandF0,140.4],0,true,18);
  placeLeg(b,bIdle0,1,[bLandF1,140.4],0,true,18);
 }else if(clean){
  // F0..44 stationary -> F56..66 ONE clean 180° stepping pivot directly from F55 touchdown onto bIdle0 footprints (0 slide, 0 stretch!)
  const bLandStart0=bIdle0.hip[0]-8,bLandStart1=bIdle0.hip[0]+12;
  if(f<45){
   applyWalkLeg(b,b0,0,walkFoot(bf0,[],f));
   applyWalkLeg(b,b0,1,walkFoot(bf1,[],f));
  }else{
   applyWalkLeg(b,b0,0,walkFoot(bLandStart0,[[56,63,bLandF0,8]],f));
   applyWalkLeg(b,b0,1,walkFoot(bLandStart1,[[60,66,bLandF1,8]],f));
  }
 }else{
  applyWalkLeg(b,b0,0,walkFoot(bf0,guard?[[43,50,bf0+6,6],[54,62,bf0,6]]:[],f));
  applyWalkLeg(b,b0,1,walkFoot(bf1,guard?[[45,52,bf1+6,6],[56,64,bf1,6]]:[],f));
 }
 if(guard&&f>=36&&f<=56)guardArms(b,b0,6,3);
 else if(clean&&f>=43&&f<=58){
  setArmFlush(b,b0,0,plus(b.shoulders[0],b.d*14,14),plus(b.shoulders[0],b.d*6,18));
  setArmFlush(b,b0,1,plus(b.shoulders[1],-b.d*10,12),plus(b.shoulders[1],-b.d*4,18));
 }else guardArms(b,b0,0,0);
 if(clean&&f>=43&&f<=57)b.hurt=1;
 // Smooth blend into genuine CORNERWORK ready stance & live idle breathing (F68..F85)!
 if(f>=68)b=blendToIdle(b,bIdleNow,phase(f,68,75));

 // === ATTACKER (a): 2-stride wall sprint -> cage wall-run -> FULL COIL HELD THROUGH F42 ->
 //     1-FRAME EXPLOSIVE HIGH-KICK SNAP ON F43..F44 (1.67x / 1.50x Sakuga foot!) -> wide arcing follow-through ->
 //     CLEAN TWO-FOOT LANDING ON RIGHT READY STANCE + LIVE IDLE BREATHING (ZERO solo in-place march!) ===
 const curve=clean?stAttYield:stAttGuard;
 const [rawAx,rawAy,aLean,rawYaw]=exposure(curve,f);
 // Align landing X/Y smoothly to exact idlePose destination for any height (155..205cm)!
 const landAlign=phase(f,60,67);
 const ax=lerp(rawAx,aIdle0.hip[0],landAlign);
 const ay=lerp(rawAy,aIdle0.hip[1]+4.2*pulse(f,66,68.5,73),landAlign);
 const aSettled=clean&&f>=66;
 const aYaw=aSettled?0:rawYaw;
 // Hold full coil through F42, then EXPLODE in 1 frame (F42->F43->F44) and hold crisp high follow-through!
 const snapKick=f<=42?0:f===43?.88:f<=48?1.0:(1-phase(f,48,58));
 const age=f-44;
 let a=rigBody(a0,[ax,ay],aLean,{fullBody:f>=16&&f<=62,yaw:aYaw,flipD:aSettled});
 if(f<16){
  // REAL 2-STRIDE ATHLETIC SPRINT BACKWARD TO CAGE FENCE (ZERO MOONWALK!!):
  applyWalkLeg(a,a0,1,walkFoot(af1,[[1,8,96,12],[9,16,66,14]],f));
  applyWalkLeg(a,a0,0,walkFoot(af0,[[7,15,82,13]],f));
 }else if(f<=25){
  // 2-STEP CAGE WALL-RUN: left/far leg (j=1) plants squarely on cage wire to push off,
  // while bright power right leg (j=0) loads visibly lower-right ready to whip!
  const wallX=Math.min(ax-15,54);
  const pushOff=phase(f,16,21);
  placeLeg(a,a0,1,[wallX,ay+22],-54,false,-12);
  placeLeg(a,a0,0,[lerp(ax+16,wallX+12,pushOff),ay+34],-16,false,18);
 }else if(f>=66){
  // STICK THE LANDING DIRECTLY ON CANONICAL READY-STANCE FOOTPRINTS — ZERO SOLO IN-PLACE WALKING!
  placeLeg(a,aIdle0,0,[aLandF0,140.4],0,true,18);
  placeLeg(a,aIdle0,1,[aLandF1,140.4],0,true,18);
 }else{
  // Support/balance leg (j=1, dark left leg): athletic scissor on F26..43 -> high aerial back-tuck (F44..54, matching user P16 F44..47!) -> landing!
  if(clean&&f>=44){
   const tuckIn=phase(f,43,47),land1=phase(f,54,66);
   const tx=a.hip[0]-a.d*lerp(11,22,ease(tuckIn));
   const ty=a.hip[1]+lerp(27,15,ease(tuckIn));
   const goal1=mix([tx,ty],[aLandF1,137.5],ease(land1));
   placeLeg(a,a0,1,goal1,lerp(24,12,land1),false,lerp(22,18,land1));
  }else{
   const supX=lerp(a.hip[0]+a.d*11,a.hip[0]-a.d*11,ease(snapKick));
   const supY=a.hip[1]+lerp(24,27,ease(snapKick));
   placeLeg(a,a0,1,[supX,supY],lerp(16,28,snapKick),false,lerp(20,28,snapKick));
  }

  // POWER RIGHT LEG (j=0, bright near leg):
  if(f<=42){
   // Hold & deepen athletic back-coil right up to F42 so F42->F43 explodes in 1 frame!
   const deepCoil=phase(f,39,42);
   const coilPt=[a.hip[0]-a.d*lerp(18,26,deepCoil),a.hip[1]+lerp(24,33,deepCoil)];
   placeLeg(a,a0,0,coilPt,lerp(22,34,deepCoil),false,lerp(24,42,deepCoil));
  }else if(clean&&(f===43||f===44)){
   // ★ USER-CRAFTED (P16) 2-FRAME EXPLOSIVE SAKUGA HIGH-KICK:
   //   F43: compact 1.13x snap into jaw w/ 1.58x enlarged sakuga foot!
   //   F44: explosive 1.42x punch-through w/ 1.57x enlarged sakuga foot!
   const kickGoal=f===43?[b.head[0]-4,b.head[1]-1]:[b.head[0]+5,b.head[1]-2];
   const stretch=f===43?1.13:1.42;
   setKickLeg(a,a0,0,kickGoal,f===43?52:54,false,stretch,f===43?.82:.88);
   scaleFootFromAnkle(a,0,f===43?1.58:1.57);
   a.sakugaLeg=0;
  }else if(!clean&&(f>=43&&f<=48)){
   const kickGoal=guard?plus(b.fists[0],-1,-1):[b.head[0]+4,b.head[1]-22];
   setKickLeg(a,a0,0,kickGoal,48,false,1.05,.90);
  }else if(clean){
   // Crisp high-knee aerial chamber & vault (F45..54, matching user P16 F45..47!) -> smooth descent to right landing footprints!
   const chamberT=phase(f,45,47);
   const vaultT=phase(f,47,54);
   const landT=phase(f,54,66);
   const offX=lerp(lerp(29,26,chamberT),15,ease(vaultT));
   const offY=lerp(lerp(-1,-4,chamberT),17,ease(vaultT));
   const vaultPt=[a.hip[0]+a.d*offX,a.hip[1]+offY];
   const goalPt=mix(vaultPt,[aLandF0,137.5],ease(landT));
   placeLeg(a,a0,0,goalPt,lerp(24,12,landT),false,lerp(32,18,landT));
  }else{
   // Guard/Evade recovery back to left stance!
   const followT=phase(f,44,52);
   const landT=phase(f,55,66);
   const arcPt=mix([b.head[0]+18,b.head[1]-6],[a.hip[0]+a.d*30,a.hip[1]+16],ease(followT));
   const goalPt=mix(arcPt,[aLandF0,137.5],ease(landT));
   setKickLeg(a,a0,0,goalPt,lerp(42,20,landT),false,1.0,lerp(.85,.25,landT));
  }
 }
 // Dynamic acrobatic counterbalance arms raised clear of thighs/legs (flush wrists, 0.0deg desync!)
 if(f>=16&&f<=62){
  setArmFlush(a,a0,0,plus(a.shoulders[0],a.d*10,-4+4*snapKick),plus(a.shoulders[0],a.d*4,8));
  setArmFlush(a,a0,1,plus(a.shoulders[1],-a.d*16,-2),plus(a.shoulders[1],-a.d*8,10));
 }else guardArms(a,a0,0,0);
 // Smooth landing cushion (F66..F70) -> seamless transition into normal ready stance & LIVE IDLE BREATHING (F70..F85)!
 if(f>=69)a=blendToIdle(a,aIdleNow,phase(f,69,76));

 const point=beat.kind==='dash'?a.feet[1].slice():(clean&&f===44?plus(b.head,2,2):a.soles[0](7,0));
 const trail=beat.kind==='leapKick'&&f>=32&&f<=48?makeTrail(k=>{
  const [kx,ky]=exposure(curve,k);return [kx+22,ky-2];
 },f,8):[];
 return {poses:[a,b],point,trail,response,order:[1,0],layers:[[1,63],[0,63]],ring:true};
}

// ═════════════════════════════════════════════════════════════════════════════
// 4. JIU-JITSU MYTHIC: ouroboros-chain (우로보로스 공중 체인 · 116F · COMPLETE GROUND-UP REBUILD!)
//    Real 2-step sprint-in -> Flying Armbar vault over shoulder -> Canonical seated() Extended Armbar (F44) ->
//    Anime Berimbolo Back-Roll Transition (F57..74) -> Canonical seated() Deep Back RNC (F76..96) ->
//    Crisp athletic stand-up (F99..115)!
// ═════════════════════════════════════════════════════════════════════════════
function blendPosesClean(p1,p2,t,base){
 const p=clonePose(t<.5?p1:p2);
 p.d=t<.5?p1.d:p2.d;
 p.hip=mix(p1.hip,p2.hip,t);p.head=mix(p1.head,p2.head,t);p.chin=mix(p1.chin,p2.chin,t);p.home=mix(p1.home,p2.home,t);
 p.lean=p1.lean+wrap180(p2.lean-p1.lean)*t;
 p.pelvis=p1.pelvis+wrap180(p2.pelvis-p1.pelvis)*t;
 p.angle=p1.angle+wrap180(p2.angle-p1.angle)*t;
 p.belt=local(p.hip,p.d,p.pelvis);
 for(const k of ['shoulders','elbows','hands','roots','knees']){
  p[k]=[mix(p1[k][0],p2[k][0],t),mix(p1[k][1],p2[k][1],t)];
 }
 // Rebuild feet & wrists cleanly on blended pose so soles NEVER distort and wrists stay 0.0deg synced!
 for(const j of [0,1]){
  const b1=p1.soles[j](4,2.3),b2=p2.soles[j](4,2.3);
  const ball=mix(b1,b2,t);
  const grounded=ball[1]>=139.2;
  placeLeg(p,base,j,ball,0,grounded,22);
  const fa=Math.atan2(p.hands[j][1]-p.elbows[j][1],(p.hands[j][0]-p.elbows[j][0])*p.d)/rad;
  p.fistAngles[j]=fa;
  p.fists[j]=local(p.hands[j],p.d,fa)(dist(base.hands[j],base.fists[j]),0);
 }
 p.matContact=lerp(p1.matContact||0,p2.matContact||0,t);
 return p;
}
// Canonical 1st Trap: Seated Extended Armbar (built cleanly via CORNERWORK's seated() rig — BOTH fighters d=+1 for 0 flamingo knees & seamless RNC roll!)
function buildArmbarPair(looks,a0,b0,strain){
 // Attacker (a, red) sits reclined on left (-52deg, d=+1), legs scissored cleanly across defender's neck & chest!
 const a=seated(looks[0],1,[156-strain*.6,131],-52-strain*2,
  [[20,-16],[22,-4]],[[36,-8],[38,6]],[[20,-22],[24,-16]]);
 // Defender (b, blue) supine/reclined on right (d=+1, lean=-44deg: head LEFT toward attacker, knees bent cleanly UP-RIGHT, feet flat RIGHT!)
 const b=seated(looks[1],1,[198+strain*.4,130],-44,
  [[16,-12],[24,-6]],[[28,8],[38,8]],[[-18,-18],[-4,-12]]);
 placeLeg(a,a0,0,[b.head[0]+10,Math.min(MAT_Y-5,b.head[1]+6)],18,false,24);
 placeLeg(a,a0,1,[b.hip[0]-6,Math.min(MAT_Y-3,b.hip[1]+6)],16,false,22);
 placeLeg(b,b0,0,[b.hip[0]+26,140.2],0,true,18);
 placeLeg(b,b0,1,[b.hip[0]+36,140.4],0,true,18);
 // Defender arm 0 hyperextended straight between attacker's thighs; attacker grabs wrist with BOTH red gloves!
 const extWrist=[a.hip[0]+14,a.hip[1]-18-strain*1.6];
 setArmFlush(b,b0,0,extWrist,mix(b.shoulders[0],extWrist,.5),0);
 setArmFlush(b,b0,1,plus(b.head,10,10),plus(b.shoulders[1],6,14),0);
 setFistExact(a,a0,0,b.hands[0],plus(a.shoulders[0],-4,12));
 setFistExact(a,a0,1,b.fists[0],plus(a.shoulders[1],4,12));
 a.matContact=1;b.matContact=1;
 return [a,b];
}
// Canonical 2nd Trap: Seated Deep Back-Take RNC (modeled directly on skill-mat-jiujitsu.js rearSeat()!)
function buildRncPair(looks,a0,b0,squeeze){
 const pull=squeeze;
 // Defender (b, blue) sits clearly upright IN FRONT facing right (d = +1!), clawing at choking forearm!
 const b=seated(looks[1],1,[182-2*pull,132],12-10*pull,
  [[20,-16],[30,-7]],[[34,8],[46,8]],[[16,-22],[22,-12]]);
 // Attacker (a, red) locked directly BEHIND facing right (d = +1!), hooks wrapped cleanly over defender's hips, arm buried under chin!
 const a=seated(looks[0],1,[150+2*pull,129-1.5*pull],6-11*pull,
  [[18,-13],[14,6]],[[30,8],[34,8]],[[22,-18],[18,-25]]);
 placeLeg(a,a0,0,[b.hip[0]+12,Math.min(MAT_Y-3,b.hip[1]+5)],22,false,26);
 placeLeg(a,a0,1,[b.hip[0]+4,140.3],0,true,20);
 placeLeg(b,b0,0,[b.hip[0]+30,140.2],0,true,20);
 placeLeg(b,b0,1,[b.hip[0]+42,140.4],0,true,20);
 // Attacker arm 0 wraps cleanly BELOW defender's chin (keeping defender's grimacing face 100% visible!); arm 1 behind head!
 setFistExact(a,a0,0,plus(b.chin,-2,4-pull*.6),plus(a.shoulders[0],16,12));
 setFistExact(a,a0,1,plus(b.head,-4,-2),plus(a.shoulders[1],4,-6));
 // Defender blue gloves desperately gripping attacker's choking wrist!
 setArmFlush(b,b0,0,plus(a.hands[0],4,4),plus(b.shoulders[0],10,14),0);
 setArmFlush(b,b0,1,plus(a.fists[0],6,6),plus(b.shoulders[1],12,12),0);
 a.matContact=1;b.matContact=1;
 return [a,b];
}
function ouroborosChain(data,looks,f,beat,response){
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];

 if(!clean){
  // REAL BALLISTIC JUMP PHYSICS (ZERO MIDAIR BOOMERANG REWIND!):
  // F0..8 crouch takeoff -> F9..23 forward parabolic jump (horizontal momentum carries forward!) ->
  // F24..28 solid forward landing + knee cushion right where he jumped -> F28..42 snappy 2-step grounded backstep ->
  // F44+ smooth blend into normal ready stance & live idle breathing!
  const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
  const idleF=Math.max(0,f-44)%idleLen;
  const aIdleNow=idlePose(data,idleF,looks[0],0);
  const bIdleNow=idlePose(data,idleF,looks[1],1);
  const jumpDist=guard?20:28;
  const landF0=af0+jumpDist,landF1=af1+jumpDist;
  const jumpFwd=ease(phase(f,8,guard?20:24));
  const airT=clamp((f-8)/16,0,1);
  const airArc=f>=9&&f<=23?Math.sin(Math.PI*airT):0;
  const crouchTakeoff=pulse(f,1,6,10);
  const landCushion=pulse(f,23,26,30);
  const retreat=ease(phase(f,28,43));
  const aX=a0.hip[0]+jumpDist*jumpFwd*(1-retreat);
  const aY=a0.hip[1]+3.5*crouchTakeoff-18*airArc+5*landCushion;
  const aLean=12*crouchTakeoff+20*airArc+10*landCushion-8*pulse(f,28,35,43);
  let a=rigBody(a0,[aX,aY],aLean,{fullBody:airArc>.25});
  if(f<=8){
   applyWalkLeg(a,a0,0,walkFoot(af0,[],f));
   applyWalkLeg(a,a0,1,walkFoot(af1,[],f));
  }else if(f<=23){
   // Midair flying-entry tuck opening down toward forward landing footprints right before touchdown!
   const prep=phase(f,19,23);
   const {ux,uy}=beltDownAxis(a);
   const air0=mix([a.roots[0][0]+ux*23+9,a.roots[0][1]+uy*23],[landF0,138.2],prep);
   const air1=mix([a.roots[1][0]+ux*23-5,a.roots[1][1]+uy*23],[landF1,138.4],prep);
   placeLeg(a,a0,0,air0,lerp(20,6,prep),false,24);
   placeLeg(a,a0,1,air1,lerp(24,8,prep),false,28);
  }else{
   // F24..28 solid forward landing on [landF0, landF1] -> F28..42 rapid 2-step grounded backstep to [af0, af1]!
   applyWalkLeg(a,a0,1,walkFoot(landF1,[[28,36,af1,9]],f));
   applyWalkLeg(a,a0,0,walkFoot(landF0,[[34,42,af0,9]],f));
  }
  if(f>=9&&f<=26){
   const reach=airArc>0?airArc:landCushion*.5;
   a.grip=.90*reach;
   setArmFlush(a,a0,0,mix(plus(a.head,14,2),plus(a.shoulders[0],24,-2),reach),plus(a.shoulders[0],8,12));
   setArmFlush(a,a0,1,mix(plus(a.head,10,4),plus(a.shoulders[1],20,2),reach),plus(a.shoulders[1],6,12));
  }else guardArms(a,a0,0,0);

  const bBack=evade?24*phase(f,9,19)*(1-phase(f,33,44)):6*pulse(f,16,19,32);
  let b=rigBody(b0,[b0.hip[0]+bBack,b0.hip[1]+3*pulse(f,15,19,30)],guard?-8*pulse(f,15,19,30):-12*pulse(f,10,19,36));
  applyWalkLeg(b,b0,0,walkFoot(bf0,evade?[[10,18,bf0+22,8],[34,44,bf0,8]]:[],f));
  applyWalkLeg(b,b0,1,walkFoot(bf1,evade?[[12,21,bf1+26,8],[36,46,bf1,8]]:[],f));
  guardArms(b,b0,guard?5:0,0);
  if(f>=44){
   a=blendToIdle(a,aIdleNow,phase(f,44,50));
   b=blendToIdle(b,bIdleNow,phase(f,44,50));
  }
  return {poses:[a,b],point:a.fists[0].slice(),trail:[],response,order:[1,0],layers:[[1,63],[0,63]]};
 }

 // Phase 1 (F0..F35): Real 2-step sprint-in -> Flying Spider Armbar Vault over defender's shoulder -> Mat Crash!
 if(f<=35){
  const run=phase(f,0,15);
  const vault=pulse(f,14,22,35);
  const drop=phase(f,24,35);
  const aHip=[a0.hip[0]+34*run+16*vault-20*drop,a0.hip[1]-36*vault+28*drop];
  const aLean=14*run-66*phase(f,15,34);
  const a=rigBody(a0,aHip,aLean,{fullBody:f>=15});
  const bHip=[b0.hip[0]-4*phase(f,16,35),b0.hip[1]+26*phase(f,23,35)];
  const bLean=-64*phase(f,23,35);
  const b=rigBody(b0,bHip,bLean,{fullBody:f>=23});
  if(f<15){
   // Real 2-step sprint (ZERO sliding!)
   applyWalkLeg(a,a0,0,walkFoot(af0,[[1,8,af0+24,10]],f));
   applyWalkLeg(a,a0,1,walkFoot(af1,[[7,14,af1+28,10]],f));
   applyWalkLeg(b,b0,0,walkFoot(bf0,[],f));
   applyWalkLeg(b,b0,1,walkFoot(bf1,[],f));
  }else{
   // Flying Armbar leg whip cleanly aligned with reclined pelvis (0 shorts twist, 0 rubber leg!)
   const whip=phase(f,16,25);
   const {ux,uy}=beltDownAxis(a);
   const leg0Goal=mix([a.roots[0][0]+ux*24+8,a.roots[0][1]+uy*24],[a.roots[0][0]+ux*26+10,a.roots[0][1]+uy*26-2+6*drop],whip);
   placeLeg(a,a0,0,leg0Goal,20,false,26);
   placeLeg(a,a0,1,[a.roots[1][0]+ux*22,a.roots[1][1]+uy*22],22,false,24);
   if(f<24){
    applyWalkLeg(b,b0,0,walkFoot(bf0,[],f));
    applyWalkLeg(b,b0,1,walkFoot(bf1,[],f));
   }else{
    b.matContact=1;
    placeLeg(b,b0,0,[b.hip[0]-12,135],14,false,20);
    placeLeg(b,b0,1,[b.hip[0]-22,136],16,false,20);
   }
  }
  if(f>=12){
   setFistExact(a,a0,0,plus(b.shoulders[0],-2,2),plus(a.shoulders[0],6,12));
   setFistExact(a,a0,1,plus(b.hands[0],0,0),plus(a.shoulders[1],2,12));
  }else guardArms(a,a0,0,0);
  guardArms(b,b0,0,0);
  if(f>=30){
   const [abA,abB]=buildArmbarPair(looks,a0,b0,0);
   const bt=phase(f,30,35);
   const pa=blendPosesClean(a,abA,bt,a0),pb=blendPosesClean(b,abB,bt,b0);
   return {poses:[pa,pb],point:pb.hands[0].slice(),trail:makeTrail(k=>[a0.hip[0]+38+16*Math.sin((k-14)*.24),a0.hip[1]-36*pulse(k,14,22,35)],f,8),response,order:[1,0],layers:[[0,1|2|4|8],[1,63],[0,16|32]]};
  }
  return {poses:[a,b],point:b.head.slice(),trail:f>=15?makeTrail(k=>[a0.hip[0]+38+16*Math.sin((k-14)*.24),a0.hip[1]-36*pulse(k,14,22,35)],f,8):[],response,order:[1,0],layers:f>=15?[[0,1|2|4|8],[1,63],[0,16|32]]:[[1,63],[0,63]]};
 }

 // Phase 2 (F36..F56): 1ST TRAP — CANONICAL EXTENDED ARMBAR BRIDGE & STRAIN!
 if(f<=56){
  const strain=f>=42&&f<=54?Math.sin((f-42)*.60)*1.3+phase(f,42,46)*.9:0;
  const [a,b]=buildArmbarPair(looks,a0,b0,strain);
  if(f>=44)b.hurt=1;
  return {poses:[a,b],point:b.hands[0].slice(),trail:[],response,order:[1,0],layers:[[0,1|2|4|8],[1,63],[0,16|32]]};
 }

 // Phase 3 (F57..F74): ANIME BERIMBOLO ROLL-THROUGH CHAIN SWITCH ONTO DEFENDER'S BACK!
 if(f<=74){
  const t=phase(f,57,74);
  const [abA,abB]=buildArmbarPair(looks,a0,b0,0);
  const [rnA,rnB]=buildRncPair(looks,a0,b0,0);
  const a=blendPosesClean(abA,rnA,t,a0);
  const b=blendPosesClean(abB,rnB,t,b0);
  // Add crisp upward roll-whip arc on attacker mid-transition!
  const hop=Math.sin(Math.PI*t)*12;
  a.hip[1]-=hop;a.head[1]-=hop;a.chin[1]-=hop;
  for(const k of ['shoulders','elbows','hands','fists','roots','knees','ankles','feet']){
   a[k]=a[k].map(v=>[v[0],v[1]-hop]);
  }
  const sb=a.belt;a.belt=(x,y)=>{const q=sb(x,y);return [q[0],q[1]-hop];};
  a.soles=a.soles.map(s=>(x,y)=>{const q=s(x,y);return [q[0],q[1]-hop];});
  return {poses:[a,b],point:b.head.slice(),trail:makeTrail(k=>[lerp(160,150,phase(k,57,74)),128-Math.sin(Math.PI*phase(k,57,74))*22],f,7),response,order:[1,0],layers:[[0,1|2|4|8],[1,63],[0,16|32]]};
 }

 // Phase 4 (F75..F97): 2ND TRAP — CANONICAL DEEP SEATED BACK-TAKE RNC (FULL VISIBLE GRIMACE FACE, ZERO VANISHED FACE!)
 if(f<=97){
  const squeeze=phase(f,75,78)+Math.sin((f-76)*.55)*.35;
  const [a,b]=buildRncPair(looks,a0,b0,clamp(squeeze,0,1.4));
  b.hurt=1;
  return {poses:[a,b],point:b.chin.slice(),trail:[],response,order:[1,0],layers:[[0,1|2|4|8],[1,63],[0,16|32]]};
 }

 // Phase 5 (F98..F115): Crisp athletic stand-up back to upright stances (a left d=+1, b right d=-1)!
 if(f>=113){
  const fa=clonePose(a0),fb=clonePose(b0);
  syncAllWrists(fa,a0);syncAllWrists(fb,b0);
  placeLeg(fa,a0,0,a0.soles[0](4,2.3),0,true);placeLeg(fa,a0,1,a0.soles[1](4,2.3),0,true);
  placeLeg(fb,b0,0,b0.soles[0](4,2.3),0,true);placeLeg(fb,b0,1,b0.soles[1](4,2.3),0,true);
  return {poses:[fa,fb],point:fb.chin.slice(),trail:[],response,order:[1,0],layers:[[1,63],[0,63]]};
 }
 const up=phase(f,98,113);
 const [rnA,rnB]=buildRncPair(looks,a0,b0,0);
 const a=blendPosesClean(rnA,a0,up,a0);
 const b=blendPosesClean(rnB,b0,up,b0);
 a.matContact=Math.max(.25,1-up);b.matContact=Math.max(.25,1-up);
 return {poses:[a,b],point:b.chin.slice(),trail:[],response,order:[1,0],layers:[[1,63],[0,63]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 5. KICKBOXING MYTHIC: eclipse-wheel (이클립스 540° 더블 휠 · 94F · low@28, spinKick@56)
//    Real pivot step-in -> Crisp crouched low sweep (ZERO flamingo knee!) ->
//    540° airborne tornado spin -> FULL-EXTENSION HORIZONTAL WHEEL KICK (+56deg pointed foot, ZERO skyward ankle!)
// ═════════════════════════════════════════════════════════════════════════════
const ewAttCurve=[
 [0,132,103,0,0],[12,138,110,14,.20],[20,146,115,22,1.10],
 // F28: 1ST HIT LOW SPINNING ANKLE SWEEP!
 [28,152,114,24,Math.PI*2],[31,152,113,20,Math.PI*2],
 // F32..54: ZERO-LANDING SPRING LAUNCH -> 540° DOUBLE SPIN APEX!
 [36,150,86,2,Math.PI*2.45],[43,146,68,-14,Math.PI*3.15],[50,146,68,-22,Math.PI*3.75],
 [54,148,74,-28,Math.PI*3.94],
 // F56: ★2ND HIT 540° ECLIPSE WHEEL KICK — FULL EXTENSION RIGHT ON F56!
 [56,150,78,-32,Math.PI*4],[62,152,84,-20,Math.PI*4],
 [72,150,98,-6,Math.PI*4],[82,148,104,2,Math.PI*4],[93,148,103,0,Math.PI*4]
];
function eclipseWheel(data,looks,f,beat,response){
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];

 // Defender: F28 lead leg swept off mat -> F56 massive head snap-back with real stepping stagger!
 const lowHit=clean?pulse(f,27,31,46):0;
 const highHit=clean?pulse(f,55,58,82):0;
 const bShiftX=clean?(5*lowHit+22*phase(f,56,64)*(1-phase(f,74,93))):guard?(5*pulse(f,55,58,72)):(16*pulse(f,48,57,76));
 const bLean=clean?(16*lowHit-30*highHit):evade?(-24*pulse(f,48,57,76)):(8*pulse(f,55,58,72));
 const b=rigBody(b0,[b0.hip[0]+bShiftX,b0.hip[1]+4*lowHit+2*highHit],bLean,{headDelta:clean?-20*highHit:0});
 const hopEvade=evade?14*pulse(f,22,28,35):0;
 if(clean&&lowHit>.15){
  placeLeg(b,b0,0,[b0.feet[0][0]-4*lowHit,MAT_Y-4-16*lowHit],16,false,24);
  applyWalkLeg(b,b0,1,walkFoot(bf1,[],f));
 }else if(hopEvade>1){
  placeLeg(b,b0,0,[b0.feet[0][0]+4,MAT_Y-4-hopEvade],16,false,22);
  applyWalkLeg(b,b0,1,walkFoot(bf1,[],f));
 }else{
  applyWalkLeg(b,b0,0,walkFoot(bf0,clean?[[56,64,bf0+20,8],[74,84,bf0,8]]:evade?[[48,56,bf0+14,8],[66,75,bf0,8]]:[],f));
  applyWalkLeg(b,b0,1,walkFoot(bf1,clean?[[58,66,bf1+22,8],[78,88,bf1,8]]:evade?[[50,58,bf1+16,8],[68,77,bf1,8]]:[],f));
 }
 if(guard&&f>=22&&f<=66)guardArms(b,b0,f>=44?6:-4,3);
 else if(clean&&(lowHit>.1||highHit>.1))guardArms(b,b0,-12*lowHit-8*highHit,10*highHit);
 else guardArms(b,b0,0,0);
 if(clean&&((f>=28&&f<=36)||(f>=56&&f<=72)))b.hurt=1;

 // Attacker
 const [ax,ay,aLean,aYaw]=exposure(ewAttCurve,f);
 const a=rigBody(a0,[ax,ay],aLean,{fullBody:f>=32&&f<=70,yaw:aYaw});
 const sweepW=pulse(f,23,28,34);
 const wheelW=phase(f,52,56)*(1-phase(f,63,74));
 const age2=f-56;
 if(f<20){
  // SINGLE DECISIVE FORWARD PIVOT STEP (lead foot lunges cleanly +18px, rear foot stays anchored -> ZERO timid shuffling in place!)
  applyWalkLeg(a,a0,0,walkFoot(af0,[[3,12,af0+18,9]],f));
  applyWalkLeg(a,a0,1,walkFoot(af1,[],f));
 }else if(f<=33){
  // 1st Hit Crouched Low Sweep: front leg (j=0) stays firmly anchored on its lunge mark, rear leg (j=1) whips straight onto b.ankles[0]!
  placeLeg(a,a0,0,[af0+18,140.4],0,true,16);
  const sweepGoal=clean?plus(b.ankles[0],-1,-2):guard?plus(b.knees[0],-3,2):[b.ankles[0][0]-16,MAT_Y-5];
  const f1=mix([ax-14,MAT_Y-5],sweepGoal,ease(sweepW));
  setKickLeg(a,a0,1,[f1[0],Math.min(137.2,f1[1])],44,false,1.0,.82);
 }else if(f>=73){
  // CRISP ONE-BEAT MARTIAL-ARTS STICK-THE-LANDING DIRECTLY ON FINAL STANCE MARKS (ZERO post-landing micro-shuffling!)
  placeLeg(a,a0,0,[148+13,140.2],0,true,18);
  placeLeg(a,a0,1,[148-13,140.4],0,true,18);
 }else{
  // Airborne 540° spin -> front leg (j=0) unleashes FULL-EXTENSION HORIZONTAL WHEEL KICK (+56deg pointed foot — ZERO skyward ankle!)
  const {ux,uy}=beltDownAxis(a);
  placeLeg(a,a0,1,[a.roots[1][0]+ux*22-a.d*4,a.roots[1][1]+uy*22],24,false,28);
  const wheelGoal=clean?plus(b.chin,1,-1):guard?plus(b.fists[0],-2,-2):[b.head[0]-20,b.head[1]-10];
  const chamber0=[a.roots[0][0]+ux*18+a.d*10,a.roots[0][1]+uy*14-4];
  const f0=mix(chamber0,wheelGoal,ease(wheelW));
  const stretch=clean&&age2>=0&&age2<=1?(age2===0?1.14:1.06):1.0;
  setKickLeg(a,a0,0,f0,56,false,stretch,clean&&wheelW>.5?.94:.60);
 }
 if(f>=18&&f<=72){
  setArmFlush(a,a0,0,plus(a.shoulders[0],a.d*10,8-6*wheelW),plus(a.shoulders[0],a.d*4,14));
  setArmFlush(a,a0,1,plus(a.shoulders[1],-a.d*12,10),plus(a.shoulders[1],-a.d*6,16));
 }else guardArms(a,a0,0,0);

 const point=beat.kind==='low'?a.soles[1](7,0):a.soles[0](7,0);
 const trail=beat.kind==='spinKick'&&f>=46&&f<=60?makeTrail(k=>{
  const [kx,ky]=exposure(ewAttCurve,k);return [kx+22*Math.cos((k-46)*.4),ky-10-6*Math.sin((k-46)*.4)];
 },f,9):beat.kind==='low'&&f>=23&&f<=31?[[ax-14,MAT_Y-4],a.soles[1](7,0)]:[];
 return {poses:[a,b],point,trail,response,order:[1,0],layers:[[1,63],[0,63]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 6. MUAY THAI MYTHIC: asura-plum (아수라 팜 처형 · 108F · clinch@16, knee@32, knee@48, elbow@74)
//    Heavy 2-step Muay Thai Iron March (ZERO 축지법!) -> Thai Plum collar lock ->
//    TWO BRUTAL RISING SPEAR KNEES (folding opponent into 'ㄷ' & lifting them 7px off mat!) ->
//    SKY-PIERCING 12-TO-6 VERTICAL SEVERING ELBOW smashing opponent down to one knee!
// ═════════════════════════════════════════════════════════════════════════════
function asuraPlum(data,looks,f,beat,response){
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];

 if(!clean){
  // UNMISTAKABLE MUAY THAI PLUM CLINCH GRAB ATTEMPT (NEVER LOOKS LIKE A TIMID PUNCH!):
  // Both hands OPEN (grip = 0.92), elbows flared wide-high, lunging FULL-REACH straight for opponent's neck/crown!
  // On GUARD: defender actively frames both forearms outward to stuff the plum collar-tie -> Red snaps back.
  // On EVADE: defender steps sharply out of range while Red's two open hands over-commit grabbing empty air -> crisp 2-step reset + live idle!
  const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
  const idleF=Math.max(0,f-44)%idleLen;
  const aIdleNow=idlePose(data,idleF,looks[0],0);
  const bIdleNow=idlePose(data,idleF,looks[1],1);
  const stepFwd=ease(phase(f,2,16))*(1-ease(phase(f,26,41)));
  const reach=ease(phase(f,7,16))*(1-ease(phase(f,22,33)));
  const whiffDip=evade?pulse(f,16,20,27):0;
  const lungeDist=guard?24:28;
  let a=rigBody(a0,[a0.hip[0]+lungeDist*stepFwd,a0.hip[1]+3*stepFwd+2*whiffDip],(guard?18:22)*stepFwd+6*whiffDip);
  applyWalkLeg(a,a0,0,walkFoot(af0,[[2,10,af0+lungeDist,10],[27,35,af0,9]],f));
  applyWalkLeg(a,a0,1,walkFoot(af1,[[8,16,af1+lungeDist-2,10],[32,41,af1,9]],f));
  const bBack=evade?26*ease(phase(f,8,17))*(1-ease(phase(f,31,42))):5*pulse(f,14,17,30);
  let b=rigBody(b0,[b0.hip[0]+bBack,b0.hip[1]+3*pulse(f,13,17,29)],guard?10*pulse(f,13,17,29):-14*pulse(f,8,17,35));
  applyWalkLeg(b,b0,0,walkFoot(bf0,evade?[[8,16,bf0+24,8],[31,40,bf0,8]]:[],f));
  applyWalkLeg(b,b0,1,walkFoot(bf1,evade?[[10,18,bf1+26,8],[33,42,bf1,8]]:[],f));
  if(guard&&f>=11&&f<=28){
   // Active Muay Thai clinch-defense forearm frame pushing Red's collar-tie off!
   const fr=ease(phase(f,11,16))*(1-ease(phase(f,21,28)));
   b.grip=.75*fr;
   setArmFlush(b,b0,0,mix(plus(b.head,-16,1),plus(b.shoulders[0],-22,-4),fr),plus(b.shoulders[0],-10,10));
   setArmFlush(b,b0,1,mix(plus(b.head,-11,3),plus(b.shoulders[1],-18,2),fr),plus(b.shoulders[1],-8,12));
  }else guardArms(b,b0,0,0);
  if(reach>.04){
   a.grip=.96*reach;
   const g0=guard?plus(b.head,-5,-8):plus(a.shoulders[0],38,-13+4*whiffDip);
   const g1=guard?plus(b.head,-1,-2):plus(a.shoulders[1],34,-6+4*whiffDip);
   // Full-extension high-arching Thai Plum collar-tie reach (wide open grabbing hands at crown/neck height — unmistakable clinch grab!)
   setFistExact(a,a0,0,mix(plus(a.head,13,2),g0,reach),plus(a.shoulders[0],14,-4));
   setFistExact(a,a0,1,mix(plus(a.head,10,4),g1,reach),plus(a.shoulders[1],12,-1));
  }else guardArms(a,a0,0,0);
  if(f>=44){
   a=blendToIdle(a,aIdleNow,phase(f,44,50));
   b=blendToIdle(b,bIdleNow,phase(f,44,50));
  }
  return {poses:[a,b],point:a.fists[0].slice(),trail:[],response,order:[1,0],layers:[[1,63],[0,63]]};
 }

 // Defender: pulled HARD down into Thai Plum -> VIOLENTLY JACKKNIFED & LAUNCHED 13~15px OFF MAT on Mythic Knee 1 (F32) & Knee 2 (F48) ->
 // CRUSHED DOWN TO ONE KNEE by 12-to-6 Vertical Severing Elbow (F74)! Full visible agonized face (0 vanished-face bugs!)
 const pull1=pulse(f,24,32,41),pull2=pulse(f,40,48,58),crush=pulse(f,73,75,98);
 const kneeLift1=pulse(f,31,32.5,39),kneeLift2=pulse(f,47,48.5,55);
 const bShiftX=6*pull1+8*pull2+10*phase(f,74,82)*(1-phase(f,90,107));
 const bDropY=-13*kneeLift1-15*kneeLift2+11*crush+3*phase(f,14,22)*(1-phase(f,72,74));
 const bLean=46*pull1+50*pull2+24*crush+12*phase(f,14,24)*(1-phase(f,72,74));
 const b=rigBody(b0,[b0.hip[0]+bShiftX,b0.hip[1]+bDropY],bLean,{headDelta:14*pull1+16*pull2+18*crush});
 if(kneeLift1>.18||kneeLift2>.18){
  const kl=Math.max(kneeLift1,kneeLift2);
  placeLeg(b,b0,0,[bf0+6*kl,137.0-11*kl],18,false,28);
  placeLeg(b,b0,1,[bf1+6*kl,137.4-9*kl],22,false,30);
 }else{
  applyWalkLeg(b,b0,0,walkFoot(bf0,[[73,81,bf0+12,11],[90,99,bf0,10]],f));
  applyWalkLeg(b,b0,1,walkFoot(bf1,[[75,83,bf1+14,11],[94,103,bf1,10]],f));
 }
 if(f>=26&&f<=90){
  setArmFlush(b,b0,0,plus(b.hip,-8,-6+4*crush),plus(b.shoulders[0],-12,8));
  setArmFlush(b,b0,1,plus(b.head,-6,6),plus(b.shoulders[1],-10,10));
 }else guardArms(b,b0,0,0);
 if(f>=32&&f<=37||f>=48&&f<=54||f>=74&&f<=90)b.hurt=1;

 // Attacker: F0..16 HEAVY 2-STEP IRON MARCH -> F24..54 EXPLOSIVE FLYING-IMPULSE MYTHIC SPEAR KNEES (2F anime exaggeration on F32..33 & F48..49!) ->
 // F55..68 SKY VAULT (-46px!) -> F74 12-TO-6 VERTICAL SEVERING ELBOW -> F86..107 bounce-back!
 const march=phase(f,1,16)*(1-phase(f,86,105));
 const jumpArc=pulse(f,54,66,77);
 const plunge=phase(f,66,74)*(1-phase(f,81,100));
 const k1=pulse(f,27,32,38),k2=pulse(f,43,48,54);
 const k1Exag=f>=32&&f<=33?1:0,k2Exag=f>=48&&f<=49?1:0;
 const kneeRise=11*Math.max(k1,k2);
 const aX=a0.hip[0]+24*march+10*phase(f,54,74)*(1-phase(f,86,105));
 const aY=a0.hip[1]-kneeRise-46*jumpArc+7*plunge;
 const aLean=8*march-30*k1-32*k2-16*jumpArc+28*plunge;
 const a=rigBody(a0,[aX,aY],aLean,{fullBody:jumpArc>.25,headDelta:-aLean*.35});
 if(k1Exag){
  const s=f===32?1.28:1.14;
  a.partScales={'roots/1':s,'knees/1':s};
 }else if(k2Exag){
  const s=f===48?1.32:1.16;
  a.partScales={'roots/0':s,'knees/0':s};
 }

 if(jumpArc>.2){
  const {ux,uy}=beltDownAxis(a);
  placeLeg(a,a0,0,[a.roots[0][0]+ux*22+6,a.roots[0][1]+uy*22],24,false,28);
  placeLeg(a,a0,1,[a.roots[1][0]+ux*24-6,a.roots[1][1]+uy*24],26,false,30);
 }else if(k1>.08){
  // MYTHIC FLYING-IMPULSE SPEAR KNEE 1 (2F enlarged knee blade piercing deep into ribs!)
  placeLeg(a,a0,0,[af0+22,140.2-9*k1],16*k1,k1<.35,24);
  const kGoal=mix(plus(a.roots[1],6,14),plus(b.hip,-4,-10),ease(k1));
  if(k1<.28)placeLeg(a,a0,1,[lerp(af1+20,kGoal[0]-8,k1/.28),lerp(136,kGoal[1]+12,k1/.28)],24,false,32);
  else setSpearKnee(a,a0,1,kGoal);
  if(f>=31&&f<=35)a.kneeDrive=f===32?1.45:f===33?1.22:1;
 }else if(k2>.08){
  // MYTHIC FLYING-IMPULSE SPEAR KNEE 2 (EVEN BIGGER 2F exaggerated blast!)
  placeLeg(a,a0,1,[af1+20,140.4-9*k2],16*k2,k2<.35,24);
  const kGoal=mix(plus(a.roots[0],8,14),plus(b.hip,-3,-12),ease(k2));
  if(k2<.28)placeLeg(a,a0,0,[lerp(af0+22,kGoal[0]-8,k2/.28),lerp(136,kGoal[1]+12,k2/.28)],24,false,32);
  else setSpearKnee(a,a0,0,kGoal);
  if(f>=47&&f<=51)a.kneeDrive=f===48?1.52:f===49?1.26:1;
 }else{
  // HEAVY 2-STEP IRON MARCH (F1..8 front step, F8..15 rear step) & 2-step bounce-back (F86..104) — 0.00px SLIDE!
  applyWalkLeg(a,a0,0,walkFoot(af0,[[1,8,af0+22,12],[73,79,af0+32,10],[86,95,af0,11]],f));
  applyWalkLeg(a,a0,1,walkFoot(af1,[[8,15,af1+20,11],[75,81,af1+28,10],[93,102,af1,11]],f));
 }

 // Arms: Thai Plum collar lock -> drags defender's head DOWN into rising knees -> SKY-PIERCING 12-to-6 VERTICAL ELBOW!
 const plum=phase(f,12,16)*(1-phase(f,78,90));
 const elbowRaise=phase(f,54,66)*(1-phase(f,72,74));
 const elbowDrop=phase(f,71,74)*(1-phase(f,81,96));
 const ageE=f-74;
 if(plum>.05){
  const neckPt=plus(b.head,4,-4);
  setFistExact(a,a0,0,mix(plus(a.head,12,2),neckPt,plum),plus(a.shoulders[0],10,6));
  if(f<54){
   setFistExact(a,a0,1,mix(plus(a.head,10,4),plus(b.head,6,-2),plum),plus(a.shoulders[1],6,8));
  }else{
   const skyElbow=plus(a.shoulders[1],8,-24);
   const crownPt=plus(b.head,-2,-8+(ageE===1?6:0));
   const elGoal=elbowDrop>.05?mix(skyElbow,crownPt,ease(elbowDrop)):mix(plus(a.shoulders[1],6,8),skyElbow,ease(elbowRaise));
   const uLen=dist(a0.shoulders[1],a0.elbows[1]),fLen=dist(a0.elbows[1],a0.hands[1]);
   const sh1=a.shoulders[1],dx=elGoal[0]-sh1[0],dy=elGoal[1]-sh1[1],sp=Math.max(.01,Math.hypot(dx,dy));
   const exag=ageE>=0&&ageE<=1?(ageE===0?1.32:1.14):1;
   const len=Math.min(uLen*exag,sp);
   a.elbows[1]=[sh1[0]+dx*len/sp,sh1[1]+dy*len/sp];
   const foldW=plus(a.elbows[1],-12,-4+10*elbowDrop);
   const fDx=foldW[0]-a.elbows[1][0],fDy=foldW[1]-a.elbows[1][1],fSp=Math.max(.01,Math.hypot(fDx,fDy));
   a.hands[1]=[a.elbows[1][0]+fDx*fLen/fSp,a.elbows[1][1]+fDy*fLen/fSp];
   const fa=Math.atan2(a.hands[1][1]-a.elbows[1][1],(a.hands[1][0]-a.elbows[1][0])*a.d)/rad;
   a.fistAngles[1]=fa;
   a.fists[1]=local(a.hands[1],a.d,fa)(dist(a0.hands[1],a0.fists[1]),0);
   if(f>=72&&f<=76)a.elbowAccent={hand:1,amount:ageE===0?1.35:ageE===1?.95:.65};
  }
 }else guardArms(a,a0,f<14?5:0,0);

 const layers=plum>.1?[[0,1|2|4|8],[1,63],[0,16|32]]:[[1,63],[0,63]];
 const point=beat.kind==='knee'?(beat.hand?a.knees[1]:a.knees[0]).slice():beat.kind==='elbow'?a.elbows[1].slice():b.head.slice();
 const trail=beat.kind==='elbow'&&f>=66&&f<=77?[[a.elbows[1][0]-4,Math.min(48,a.elbows[1][1]-36)],a.elbows[1].slice()]:[];
 return {poses:[a,b],point,trail,response,order:[1,0],layers};
}

export const MYTHIC_RIG={
 clamp,dist,local,MAT_Y,mix,BASE_IDS,idlePose,exposure,plus,phase,placeArm,seated,
 rad,lerp,wrap180,pulse,ease,tilt,restPair,clonePose,shiftPose,legLens,hinge2,
 anatomicalBend,setSoleClean,pitchForAnkle,beltDownAxis,rigBody,ankleDevOf,
 clampAnkleFinal,ensureShortsSafe,placeLeg,walkFoot,applyWalkLeg,setKickLeg,
 scaleFootFromAnkle,setSpearKnee,setArmFlush,setFistExact,syncAllWrists,
 guardArms,makeTrail,blendToIdle,blendPosesClean
};

export function sampleMythic(data,looks,skill,f,beat,ring){
 const response=ring?.response??'yield';
 if(MYTHIC_W2_IDS.has(skill.id))return sampleMythicW2(data,looks,skill,f,beat,response,MYTHIC_RIG);
 if(MYTHIC_W3_IDS.has(skill.id))return sampleMythicW3(data,looks,skill,f,beat,response,MYTHIC_RIG);
 if(FIGHTER_SIG_IDS.has(skill.id))return sampleFighterSignature(data,looks,skill,f,beat,response,MYTHIC_RIG);
 if(UFC335_COMBO_IDS.has(skill.id))return sampleUFC335Combo(data,looks,skill,f,beat,response,MYTHIC_RIG);
 switch(skill.id){
  case 'phantom-cross':return phantomCross(data,looks,f,beat,response);
  case 'titan-powerbomb':return titanPowerbomb(data,looks,f,beat,response);
  case 'showtime-kick':return showtimeKick(data,looks,f,beat,response);
  case 'ouroboros-chain':return ouroborosChain(data,looks,f,beat,response);
  case 'eclipse-wheel':return eclipseWheel(data,looks,f,beat,response);
  case 'asura-plum':return asuraPlum(data,looks,f,beat,response);
  default:return null;
 }
}
