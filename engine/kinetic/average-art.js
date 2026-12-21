import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
// Same wardrobe, fixed body draft, authored shorts, skin and head tiles as
// the original game. Only the joint paths are new. No per-frame image edits.
import {fighterRenderer,detailParts} from '../fighter-pixels.js?v=20261221_092647_codex';
import {sleeve} from './bat-uniform.js?v=20261221_092647_codex';
import {fitRest,local} from '../build.js?v=20261221_092647_codex';
import {defaultRig,adjustRigPose} from '../body-rig.js?v=20261221_092647_codex';
import {loadWardrobe} from '../wardrobe.js?v=20261221_092647_codex';
import {KR_AVG_MALE} from '../signature-looks.js?v=20261221_092647_codex';
import {getFighterPreset} from '../../core/fighter-registry.js?v=20261221_092647_codex';
import {S,soleWidth,lengths} from './average-motion.js?v=20261221_092647_codex';
import {R,add,clamp,chain,length,win} from './average-math.js?v=20261221_092647_codex';
const {sin,cos,abs,atan2}=Math;
const rig=defaultRig(KR_AVG_MALE),look={...getFighterPreset('kr_avg_male').look,bodyDraft:rig};
const image=async url=>{const im=new Image();im.src=new URL('../'+url,import.meta.url);await im.decode();return im};
const sheet=document.createElement('canvas');sheet.width=640;sheet.height=320;
const c=sheet.getContext('2d',{willReadFrequently:true}),X=160,Y=120;
let ref,draw,alternate;
export const ready=Promise.all([
 fetch(new URL('../art/rush-rig.json',import.meta.url)).then(r=>r.json()),
 loadWardrobe(image,{progressive:true})
]).then(async ([data,wardrobe])=>{
 await wardrobe.prepareHead(look);
 const rest=fitRest(data.clips.idle.boxing[0][0],look,0);rest.finish();
 ref=adjustRigPose(rest,rig);
 for(const [i,[a,b,d]] of [[0,['roots','knees','ankles']],[2,['shoulders','elbows','hands']]]){
   for(const j of [0,1]){
    const dist=(p,q)=>Math.hypot(ref[p][j][0]-ref[q][j][0],ref[p][j][1]-ref[q][j][1]);
    if(abs(dist(a,b)-lengths[i+j][0])>.01||abs(dist(b,d)-lengths[i+j][1])>.01)
      throw Error('kr_avg_male 원형 관절 길이가 바뀌었습니다.');
   }
 }
 // The channel uses the teal corner with this mascot on either side.
 alternate=fighterRenderer(data.drawings,wardrobe);
 data.drawings[0].colors.splice(12,4,...data.drawings[1].colors.slice(12,16));
 draw=fighterRenderer(data.drawings,wardrobe);
});
export function fitted(g){
 const to=([x,y])=>[X+x/S,Y+y/S],hip=to(g.hip);
 const hands=g.arms.map(l=>to(l[2])),elbows=g.arms.map(l=>to(l[1]));
 const fistAngles=hands.map(([x,y],j)=>atan2(y-elbows[j][1],x-elbows[j][0])/R);
 const ankles=g.legs.map(l=>to(l[2]));
 const soles=ankles.map((a,j)=>{
   const map=local(a,1,g.toe[j]),w=soleWidth(j);
   return (x,y)=>{
     const v=map((x+1.45)*w,y+4.9);
     if(g.partner)v[1]=Math.min(v[1],Y);
     return v
   }
 });
 const feet=soles.map(at=>at(0,0));
 return {...ref,d:1,hip,head:to(g.head),lean:g.tilt,pelvis:g.pelvis,
  angle:g.gaze,headTurn:0,squash:0,glove:.9,grip:0,drive:0,expression:g.expression,
  hands,elbows,shoulders:g.arms.map(l=>to(l[0])),fistAngles,
  fists:hands.map((p,j)=>local(p,1,fistAngles[j])(7.65,0)),
  roots:g.legs.map(l=>to(l[0])),knees:g.legs.map(l=>to(l[1])),
  feet,soles,ankles,belt:local(hip,1,g.pelvis),frontArm:0,frontLeg:0,
  farArmBehindLegs:true,appliedBodyRig:rig};
}
// The base character has projected joints and gloves. Preserve each palm
// and ankle target. The bag covers the shoulder seam, while the near
// forearm and glove can pass in front of the bag, tee and raised knee.
function dressed(c,g,p,bits){
 const pass=mask=>{if(mask)draw(c,0,look,p,p.expression,undefined,mask)};
 const r={gloved:true,arms:g.arms.map(l=>l.map(([x,y])=>[x/S,y/S,0]))};
 const cloth=(j,part)=>{
  c.save();c.translate(X,Y);sleeve(c,r,j,part);c.restore()
 };
 if(bits&4){pass(detailParts.farUpperArm);cloth(1,'upper');pass(detailParts.farForearm);cloth(1,'lower');pass(detailParts.farGlove)}
 pass(bits&11);
 if(bits&32){pass(detailParts.nearUpperArm);cloth(0,'upper')}
 pass(bits&16);
 if(bits&32){
  // Keep the outside of the sleeve visible below the bag even when
  // the upper arm points straight down. Protect the eyes and mouth.
  c.save();c.translate(...p.head);c.rotate(p.angle*R);
  c.beginPath();c.moveTo(-100,7.2);c.lineTo(-12,7.2);
  c.quadraticCurveTo(-6,11.6,1,12.2);c.lineTo(100,12.2);
  c.lineTo(100,100);c.lineTo(-100,100);c.closePath();c.clip();
  c.rotate(-p.angle*R);c.translate(-p.head[0],-p.head[1]);cloth(0,'upper');c.restore();
  pass(detailParts.nearForearm);cloth(0,'lower');pass(detailParts.nearGlove)
 }
 pass(bits&~63)
}
const cache=new Map();
const near=pts=>Math.min(...pts);
const far=pts=>Math.max(...pts);
function cel(g,bits){
 const key=g.id+'/'+g.f+'/'+g.expression+'/'+bits;
 if(!g.partner&&cache.has(key))return cache.get(key);
 const p=fitted(g);
 c.resetTransform();c.clearRect(0,0,640,320);c.setTransform(2,0,0,2,0,0);
 c.imageSmoothingEnabled=true;
 if(g.batTwist!=null){
  p.chestYaw=-g.batTwist*R*.72;
  p.size={...p.size,torso:p.size.torso*g.trunk,upperarm:p.size.upperarm*1.086,forearm:p.size.forearm*1.027};
  p.civilianCloth=true;
  p.handDrive=[0,.1];
  // Independent hand plates. Keep the two original corner palettes on clothing.
  p.bareHands=!!g.bareHands;
 }
 if(g.batTwist!=null)(g.rival?alternate:draw)(c,0,look,p,p.expression,undefined,bits);
 else{
  p.civilianCloth=true;
  p.size={...p.size,upperarm:p.size.upperarm*1.086,forearm:p.size.forearm*1.027};
  dressed(c,g,p,bits)
 }
 const xy=[p.head,p.hip,...p.knees,...p.hands,...p.elbows,...p.feet,...p.shoulders],xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]);
 const l=Math.floor((near(xs)-23)*2),t=Math.floor((near(ys)-23)*2);
 const w=Math.ceil((far(xs)+23)*2)-l,h=Math.ceil((far(ys)+23)*2)-t;
 const out={src:sheet,l,t,w,h,x:l-2*X,y:t-2*Y};
 if(!g.partner){
   const a=document.createElement('canvas');a.width=w;a.height=h;
   a.getContext('2d').drawImage(sheet,l,t,w,h,0,0,w,h);
   out.src=a;out.l=out.t=0;
   if(cache.size>=420)cache.delete(cache.keys().next().value);
   cache.set(key,out)
 }
 return out
}
export function paintKim(ctx,g,bits=63){
 const {src,l,t,w,h,x,y}=cel(g,bits);
 ctx.save();alignFace(ctx);ctx.imageSmoothingQuality="low";
 ctx.drawImage(src,l,t,w,h,x*S/2,y*S/2,w*S/2,h*S/2);ctx.restore();
 if(g.stone){
   const {p,spin}=g.stone;
   ctx.save();ctx.translate(...p);ctx.scale(S,S);ctx.rotate(spin);
   const face=(color,pts)=>{
     ctx.fillStyle=color;ctx.beginPath();
     for(const [x,y] of pts)ctx.lineTo(x,y);
     ctx.closePath();ctx.fill()
   };
   face('#20242d',[[-4,-1],[-2,-3.3],[1,-3.3],[4,-.3],[3,2.7],[-2.3,3.1],[-4,1]]);
   face('#777f94',[[-3,-.7],[-1.5,-2.4],[.6,-2.4],[3,.1],[2.4,1.9],[-1.9,2.3],[-3,.6]]);
   face('#c8d5d9',[[-3,-.7],[-1.5,-2.4],[.6,-2.4],[1,-.6],[-1,.3]]);
   face('#495469',[[1,-.6],[3,.1],[2.4,1.9],[-1.9,2.3],[-1,.3]]);
   ctx.restore()
 }
}
// A partner has already been solved by Silverback. Preserve its actual
// ankle/wrist lock, world travel, fore/back ordering and release frame.
function rawPartner(g){
 const p=g.other;
 if(!p)throw RangeError('상대역이 없는 동작입니다.');
 const [a,b,d]=p.legs[0],cross=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
 const face=cross>0?1:-1;
 const x=p.hip[0],to=v=>[(v[0]-x)*face,v[1]];
 const line=(u,v)=>atan2(face*(v[0]-u[0]),u[1]-v[1])/R;
 const tilt=line(p.hip,p.chest),gaze=line(p.chest,p.head);
 const toe=p.feet.map((v,j)=>{const u=p.legs[j][2];return atan2(v[1]-u[1],face*(v[0]-u[0]))/R});
 // The placeholder has a seven-unit back and smaller skull. Seat the
 // broader shirt on the deck without moving the caught wrist or ankle.
 let lift=clamp((p.hip[1]+19)/12)*9.7;
 const trunk=v=>add(to(v),0,-lift);
 // Never let a lifted shoulder pull the second hand away or lengthen
 // a link. The original two endpoints constrain the permissible lift.
 for(const [a,b,d] of [...p.arms,...p.legs]){
   const radius=length(a,b)+length(b,d)-.012;
   lift=Math.min(lift,Math.max(0,a[1]-d[1]+Math.sqrt(Math.max(0,radius**2-(d[0]-a[0])**2))));
 }
 function bind([a,b,d]){
   if(lift<.0001)return [to(a),to(b),to(d)];
   const sign=Math.sign((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]))*face;
   return chain(trunk(a),to(d),length(a,b),length(b,d),sign||1,157)
 }
 const arms=p.arms.map(bind),legs=p.legs.map(bind);
 // The gloved hand is broader than the partner's original open hand.
 // During the near miss, curl that elbow slightly earlier. This must
 // never alter a bite or a caught wrist, or shift either planted foot.
 if(g.id==='miss'&&g.f>=17&&g.f<=43){
   const [a,b,d]=arms[0];
   const gap=x+face*d[0]-g.mouth[0],v=24-gap;
   const retract=.5*(v+Math.sqrt(v*v+12))*win(g.f,17,25,36,43);
   const turn=Math.sign((b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1]));
   arms[0]=chain(a,add(d,face*retract,0),length(a,b),length(b,d),turn||-1,153)
 }
 const impact=g.landing??({bite:42,bite2:83,bite3:47,miss:Infinity}[g.id]??102);
 return {id:g.id,partner:true,f:g.f,d:face,x,hip:trunk(p.hip),chest:trunk(p.chest),head:trunk(p.head),
   tilt,gaze,pelvis:tilt-.52*sin(2*tilt*R)/(2*R),twist:0,legs,arms,toe,feet:p.feet.map(to),
   support:p.feet.map(v=>v[1]>=-5),expression:g.f<22?'normal':g.biting||(g.f>=impact&&g.f<impact+24)?'hurt':'panic'};
}
// Native matte contact. Sample the fully dressed actor with no shadows
// and no dust. Preserve every authored flight and anchor the caught limb
// by re-solving the two links, even when the wider costume needs clearance.
const landed=new WeakMap();
function deckHeight(p){
 const {src,l,t,w,h,x,y}=cel(p,63);
 const pic=src.getContext('2d'),lo=Math.max(0,Math.floor(-y-34));
 if(lo>=h)return -Infinity;
 const pixels=new Uint32Array(pic.getImageData(l,t+lo,w,h-lo).data.buffer);
 for(let k=pixels.length-1;k>=0;k--)if(pixels[k]>>>24>=80)return (y+lo+1+Math.floor(k/w))*S*.5;
 return -Infinity
}
const firstLand={catch:102,catch2:84,catch3:184,bite2:83,bite3:47};
const gripUntil={catch:107,catch2:89,catch3:160};
function seatPartner(g,p){
 if(!(g.f>=firstLand[g.id]))return p;
 const h=deckHeight(p);
 if(!Number.isFinite(h))return p;
 const fixes=p.hip[1]>-30||p.support.some(Boolean);
 if(!fixes&&h<1)return p;
 let dy=Math.min(3,.65-h);
 const pin=g.biting?'arms':g.f<=gripUntil[g.id]?'legs':null;
 if(pin){
   const [a,b,d]=p[pin][0];
   const span=length(a,b)+length(b,d)-.016;
   const dyMax=Math.sqrt(Math.max(0,span**2-(d[0]-a[0])**2));
   dy=clamp(dy,d[1]-a[1]-dyMax,d[1]-a[1]+dyMax)
 }
 if(Math.abs(dy)<.48)return p;
 const move=v=>add(v,0,dy);
 const shift=(key)=>p[key].map((l,j)=>{
   if(pin!==key||j)return l.map(move);
   const [a,b,d]=l,sign=Math.sign((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]));
   return chain(move(a),d,length(a,b),length(b,d),sign||1,173)
 });
 return {...p,hip:move(p.hip),chest:move(p.chest),head:move(p.head),legs:shift('legs'),arms:shift('arms'),
   feet:p.feet.map((v,j)=>pin==='legs'&&!j?v:move(v)),deckOffset:dy}
}
export function partner(g){
 if(!landed.has(g))landed.set(g,seatPartner(g,rawPartner(g)));
 return landed.get(g)
}
// A standing foot has an exact world-space contact already. The lower
// envelope is required only when the seat or flank takes over support.
const restingOffsets=new WeakMap();
export function settleOffset(p){
 if(!restingOffsets.has(p)){
   const h=deckHeight(p);
   restingOffsets.set(p,Number.isFinite(h)?clamp(.65-h,-9,7):0)
 }
 return restingOffsets.get(p)
}
export function paintPartner(ctx,g,bits){
 const h=partner(g);ctx.save();ctx.translate(h.x,0);ctx.scale(h.d,1);
 paintKim(ctx,h,bits);ctx.restore();return h
}

