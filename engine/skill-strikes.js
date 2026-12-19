import {splashScene} from './splash-motion.js?v=20261219_224021_gemini';
import {stageCometHeel, cometHeelExchange} from './comet-heel.js?v=20261219_224021_gemini';
import {clamp, dist, fit, fitRest, local, mirrorRole, mix, pairPoses, torsoPoint} from './build.js?v=20261219_224021_gemini';
import {BASE_IDS} from './wardrobe.js?v=20261219_224021_gemini';
import {signatureId, PEREIRA, PAVLOVICH} from './signature-looks.js?v=20261219_224021_gemini';
import {againstFence,fenceShift,rollPosition,rollRigTravel,rollTravel} from './arena-position.js?v=20261219_224021_gemini';
import {footwork} from './skill-footwork.js?v=20261219_224021_gemini';
import {routeTurn} from './route-motion.js?v=20261219_224021_gemini';
import {polishStandingBeat,bodyImpactGuard} from './skill-strike-polish.js?v=20261219_224021_gemini';
import {backspinBlocking,CAGE_EDGE,footPose,movePose,orbitPoint,pressureExchange,rearEdge,stride,turnBackspin} from './skill-backspin.js?v=20261219_224021_gemini';

const RAD=Math.PI/180;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const ramp=(a,b,v)=>smooth((v-a)/Math.max(.001,b-a));
const plus=(p,x,y)=>[p[0]+x,p[1]+y];
const cycle=t=>Math.sin(Math.PI*clamp(t,0,1));
const tilt=(p,angle)=>[p[0]*Math.cos(angle*RAD)-p[1]*Math.sin(angle*RAD),p[0]*Math.sin(angle*RAD)+p[1]*Math.cos(angle*RAD)];
const dotTip=(w,d,angle,tip)=>local(w,d,angle)(tip,0);

// Pixel-space choreography. Wind and curve are offsets in the canvas, not generated frames.
// The curved controls belong to the gesture, while the endpoint is fitted to this particular opponent.
const hands={
 straight:{zone:'head',lean:13,wind:[-8,2],curve:[-3,-2],angle:-6,reach:32},
 hook:{zone:'head',lean:4,wind:[-16,-6],curve:[5,-15],angle:9,reach:23},
 upper:{zone:'jaw',lean:-3,wind:[-5,19],curve:[9,13],angle:-61,reach:22},
 body:{zone:'rib',lean:19,wind:[-8,9],curve:[-3,8],angle:-14,reach:29},
 backfist:{zone:'head',lean:12,wind:[-26,1],curve:[-3,-24],angle:17,reach:28,spin:true},
 elbow:{zone:'jaw',lean:16,wind:[-11,-9],curve:[1,-9],angle:0,reach:15}
};
const legs={
 // The folded silhouette, release timing and sole pitch are authored per panel.
 knee:{zone:'kneeArc',lean:-24,fold:[62,126],open:.44,pitch:68,reach:17,knee:true},
 jumpKnee:{zone:'jaw',lean:-15,fold:[54,132],open:.44,pitch:80,reach:18,knee:true,air:13},
 round:{zone:'rib',lean:-24,fold:[-24,116],open:.44,pitch:8,reach:35},
 calf:{zone:'calf',lean:1,fold:[28,107],open:.33,pitch:14,reach:35},
 low:{zone:'thigh',lean:-7,fold:[12,115],open:.37,pitch:12,reach:36},
 oblique:{zone:'thigh',lean:-12,fold:[-34,133],open:.54,pitch:40,reach:32},
 front:{zone:'rib',lean:-15,fold:[-53,129],open:.49,pitch:-42,reach:33},
 side:{zone:'rib',lean:-29,fold:[-31,145],open:.52,pitch:-11,reach:38},
 high:{zone:'head',lean:-31,fold:[-50,131],open:.42,pitch:-54,reach:37},
 spinKick:{zone:'jaw',lean:-25,fold:[-32,103],open:.44,pitch:-28,reach:39,spin:true},
 axe:{zone:'head',lean:-16,fold:[-54,120],open:.32,pitch:55,reach:35,air:15},
 leapKick:{zone:'jaw',lean:-27,fold:[-45,128],open:.47,pitch:-21,reach:38,air:14}
};
const defenses={
 stepBack:{x:-23,y:-1,lean:-9},slip:{x:-3,y:9,lean:-26},dash:{x:17,y:6,lean:20},
 pivot:{x:-7,y:2,lean:-11},parry:{x:1,y:2,lean:-7},feint:{x:5,y:4,lean:11},
 check:{x:12,y:0,lean:-6,fold:[-17,113],open:.42}
};

function restPose(data,look,who){
 const id=signatureId(look);
 const row=data.clips.idle[BASE_IDS[look.base]][0][who];
 // ALL signature fighters use unified height-faithful fitRest (prevents Pereira 76px vs Ngannou 61px height mismatch!)
 const base=id?fitRest(row,look,who):fit(row,look,who);
 base.finish();
 if(id===PEREIRA)base.isPoatan=true;
 if(id===PAVLOVICH)base.isPavlovich=true;
 return base;
}

// The hint selects the joint's visible side when the endpoint crosses the shoulder or hip.
function bendJoint(start,end,first,second,hint,fixedSide,rigid=false){
 const vx=end[0]-start[0],vy=end[1]-start[1],len=Math.max(.001,Math.hypot(vx,vy));
 const reach=clamp(len,Math.abs(first-second)+.01,first+second-.01);
 const along=(first*first-second*second+reach*reach)/(2*reach);
 const bend=Math.sqrt(Math.max(0,first*first-along*along));
 const pole=(vx*(hint[1]-start[1])-vy*(hint[0]-start[0]))/len;
 const side=fixedSide??clamp(pole/7,-1,1);
 // A fully folded rigid link can project behind its shoulder on the wrist axis.
 const mid=mix(start,end,rigid?along/reach:clamp(along/reach,0,1));
 return plus(mid,-side*vy*bend/len,side*vx*bend/len);
}
function shiftBody(base,x,y,lean,roll=0){
 const p={...base},d=p.d;
 p.hip=plus(base.hip,x,y);
 function move(pt,turn){
  const [dx,dy]=tilt([(pt[0]-base.hip[0])*d,pt[1]-base.hip[1]],turn);
  return plus(p.hip,dx*d,dy);
 }
 p.head=move(base.head,lean*.81);p.shoulders=base.shoulders.map((pt,j)=>plus(move(pt,lean),d*(j?-.65:1)*roll,(j ? 0.15:-.3)*roll));
 p.hands=base.hands.map((pt,j)=>plus(p.shoulders[j],pt[0]-base.shoulders[j][0],pt[1]-base.shoulders[j][1]));
 p.elbows=base.elbows.map((pt,j)=>plus(p.shoulders[j],pt[0]-base.shoulders[j][0],pt[1]-base.shoulders[j][1]));
 p.angle=base.angle+lean*.51;p.lean=base.lean+lean;p.pelvis=base.pelvis+lean*.27;
 p.belt=local(p.hip,d,p.pelvis);p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 p.chin=local(p.head,d,p.angle)(13*p.size.head,5*p.size.head);
 p.fistAngles=[...base.fistAngles];p.fists=base.fists.map(pt=>plus(pt,x,y));
 for(const key of ['feet','soles','ankles','knees'])p[key]=[...base[key]];
 return p;
}

const relative=(a,b)=>[b[0]-a[0],b[1]-a[1]];
const angleOf=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/RAD;
const shortest=(from,to,t)=>from+(((to-from+540)%360)-180)*t;
const polar=(pt,length,angle)=>plus(pt,length*Math.cos(angle*RAD),length*Math.sin(angle*RAD));
function limited(start,end,length){
 const span=dist(start,end);
 return span>length?mix(start,end,length/span):end;
}
function setSole(p,j,point,angle,origin=[4,2.3],mat=false){
 const scale=p.size.foot*(j ? 0.93:1),at=local(point,p.d,angle);
 const sole=(x,y)=>{
  const v=at((x-origin[0])*scale,y-origin[1]);
  if(mat)v[1]=Math.min(v[1],141);
  return v;
 };
 p.soles[j]=sole;p.feet[j]=sole(0,0);p.ankles[j]=sole(-1.45,-4.9);
}
function plant(p,base,j,ball,clarity=1){
 setSole(p,j,[ball.x,ball.y],ball.pitch,[4,2.3],ball.y>=139.8);
 const root=base.roots[j],k=base.knees[j],a=base.ankles[j];
 // Both planted knees bend toward the facing direction. Copying the idle rear knee's perspective side made the rear
 // knee fold BACKWARD whenever a strike lowered the hips (bow-legged 'O' silhouette, longform u4 review).
 const side=-base.d;
 const hip=p.roots[j],ankle=p.ankles[j],upper=dist(root,k),lower=dist(k,a);
 const natural=bendJoint(hip,ankle,upper,lower,k,side);
 // A planted calf has visible rise. In three-quarter view the rear thigh can
 // rotate into depth, but its ankle must never cover the entire shin.
 const rise=clamp((ankle[1]-hip[1])*.52,lower*.59,lower*.94);
 const dx=Math.sqrt(Math.max(0,lower*lower-rise*rise));
 const clean=limited(hip,[ankle[0]+base.d*dx,ankle[1]-rise],upper*1.02);
 const silhouette=1-ramp(lower*.40,lower*.64,ankle[1]-natural[1]);
 const singular=1-ramp((upper+lower)*.28,(upper+lower)*.60,dist(hip,ankle));
 p.knees[j]=mix(natural,clean,clarity*Math.max(silhouette,singular));
}
function unfolded(base,j){
 const thigh=dist(base.roots[j],base.knees[j]),shin=dist(base.knees[j],base.ankles[j]);
 if(j===0)return [thigh,shin];
 // Idle rear limbs are depicted in perspective. As the rear leg turns broadside it uses the near leg's length.
 return [Math.max(thigh,dist(base.roots[0],base.knees[0])),Math.max(shin,dist(base.knees[0],base.ankles[0]))];
}
function armLengths(base,j){
 return [dist(base.shoulders[j],base.elbows[j]),dist(base.elbows[j],base.hands[j])];
}
function arm(p,base,j,wrist,angle,hint,side,flat=0,minimum=3.5){
 const [upper,lower]=armLengths(base,j),shoulder=p.shoulders[j];
 const forward=(wrist[0]-shoulder[0])*p.d;
 if(forward<minimum*p.size.arm)wrist=plus(wrist,p.d*(minimum*p.size.arm-forward),0);
 wrist=limited(shoulder,wrist,(upper+lower)*.994);
 const flex=bendJoint(shoulder,wrist,upper,lower,hint,side??p.d);
 const mid=mix(shoulder,wrist,upper/(upper+lower)),span=dist(shoulder,wrist);
 const room=Math.max(0,Math.min(upper-dist(shoulder,mid),lower-dist(wrist,mid)));
 const compact=plus(mid,-.26*room*p.d,.75*room);
 const elbow=mix(compact,flex,ramp(.25,.77,span/(upper+lower)));
 p.elbows[j]=mix(elbow,mid,flat);
 p.hands[j]=wrist;p.fistAngles[j]=angle;
 p.fists[j]=dotTip(wrist,p.d,angle,8.5*(j ? 0.90:p.glove));
}
function guard(p,base,j,weight){
 const original=p.elbows[j],at=local(p.head,p.d,p.angle);
 const cheek=at((j?11.2:5.5)*p.size.head,(j?2.1:11.8)*p.size.head);
 const target=mix(p.hands[j],cheek,weight);
 arm(p,base,j,target,shortest(p.fistAngles[j],j?-58:-38,weight),plus(p.shoulders[j],-5*p.d,23));
 p.elbows[j]=mix(original,p.elbows[j],weight);
}
function mark(p,zone){
 if(zone==='head'||zone==='jaw')return local(p.head,p.d,p.angle)((zone==='head'?12.5:10.5)*p.size.head,(zone==='head'?3.5:10.5)*p.size.head);
 if(zone==='kneeArc')return torsoPoint(p,10,-16.2);
 if(zone==='calf')return mix(p.knees[0],p.ankles[0],.55);
 if(zone==='thigh')return mix(p.roots[0],p.knees[0],.72);
 return torsoPoint(p,10,-12.8);
}
function phase(f,b){
 const pre=clamp((f-b.start)/Math.max(1,b.frame-b.start),0,1);
 const post=clamp((f-b.frame-b.hold)/Math.max(1,b.end-b.frame-b.hold),0,1);
 const sweep=ramp(.41,.99,pre),ret=1-ramp(.01,.95,post);
 return {pre,post,sweep,ext:sweep*ret,wind:ramp(0,.45,pre)*(1-sweep),recoil:cycle(ramp(0,.94,post)),impact:pre>=1&&post<.83};
}
function receiver(base,q,s,attacker,engaged,stage){
 const c=q.c,close=c.knee||c===hands.elbow,high=c.zone==='head'||c.zone==='jaw';
 const presence=Math.max(engaged*.43,ramp(close ? 0.01:.12,close ? 0.63:1,s.pre)*(1-ramp(close ? 0.40:.15,.99,s.post)));
 const assist=high?clamp((attacker.hip[1]-base.hip[1])*.55,0,9):0;
 const stop=q.zone?ramp(.92,1,s.pre)*(1-ramp(.10,.70,s.post)):0;
 const push=q.zone&&!stage?.fixedBase?s.recoil*(2.8+q.beat.power*.78):0;
 const upcoming=stage?.link?.next;
 const anticipate=upcoming&&(upcoming.knee||upcoming.c===hands.elbow)?stage.link.strength*.86:0;
 const closePosture=Math.max(close?presence:0,anticipate);
 const body=-clamp(base.lean*.93+14,13,40)*closePosture;
 const recoil=q.zone?(c.zone==='rib'||c.zone==='kneeArc'?6:-8)*s.recoil:0;
 const alert=stage?.alert??0;
 const incoming=(q.leg&&!q.knee?-6*presence:0)-12*alert-28*(stage?.evade??0);
 const frame=shiftBody(base,push+(stage?.oppositeX??0),0,body+recoil+incoming);
 let level=assist;
 if(q.leg){
  const leg=q.active??q.beat.hand,[thigh,shin]=unfolded(attacker,leg);
  const target=mark(frame,c.zone),air=c.air?c.air+clamp((attacker.hip[1]-base.hip[1])*.42,0,9):0;
  const off=q.knee?0:tilt([9.45*attacker.size.foot*(leg ? 0.93:1),5.2],c.pitch)[1];
  const arcadeLevel=attacker.hip[1]-air-(q.knee ? 0.65*thigh:(thigh+shin)*.60)+off-4+clamp((attacker.hip[1]-base.hip[1]-5)*.30,0,6);
  level=Math.max(level,clamp(arcadeLevel-target[1],0,high||q.knee?24:19));
 }
 if(q.hand&&high){
  const j=q.beat.hand,[u,l]=armLengths(attacker,j),target=mark(frame,c.zone);
  const offset=c===hands.elbow?0:Math.sin(c.angle*RAD)*8.5;
  const need=attacker.shoulders[j][1]-5-(c===hands.elbow?u*.67:(u+l)*.65)+offset-target[1];
  level=Math.max(level,clamp(need,0,17));
 }
 const threat=q.beat.incoming;
 const cast=threat?(s.incomingCast??(ramp(.23,.96,s.pre)*(1-ramp(.01,.92,s.post)))):0;
 const p=shiftBody(base,push+(stage?.oppositeX??0),level*presence+(close?2:0)*presence+s.recoil-(q.rise??0)*cast+(stage?.sink??0),
  body+recoil+incoming+8*cast+(stage?.tilt??0),threat==='hook'?-2.8*cast:2.8*cast);
 for(let j=0;j<2;j++){
  const fn=base.soles[j],ball=fn(4,2.3);
  const v=relative(fn(0,0),fn(6,0)),pitch=Math.atan2(v[1],v[0]*base.d)/RAD;
  // Defender absorbs the accent over the same footprint.
  const stride=stage?.oppositeFeet[j];
  const settle=Math.max(0,140.1-ball[1])*(stage?.oppositeSettle??presence);
  plant(p,base,j,{x:ball[0]+(stride?.x??0),y:ball[1]-(stride?.up??0)+settle,pitch},engaged);
  const cover=stage?.counterExchange ? .96*engaged : 0;
  guard(p,base,j,Math.max(cover,.28*engaged+.33*presence+.28*s.recoil,.86*alert,stage?.cover??0));
  if(closePosture>.001){
   const highGuard=local(p.head,p.d,p.angle)(j?8:3,j?-3:3);
   const cover=clamp(.86*closePosture+.11*s.recoil,0,1);
   const prior=p.elbows[j];
   arm(p,base,j,mix(p.hands[j],highGuard,cover),shortest(p.fistAngles[j],-54,cover),plus(p.shoulders[j],-4*p.d,16));
   p.elbows[j]=mix(prior,p.elbows[j],cover);
  }
 }
 if(alert){
  p.grip=Math.max(p.grip,.68*alert);
  if(alert>.42)p.expression='startle';
 }
 bodyImpactGuard(p,base,stage,arm);
 if(threat==='straight')incomingJab(p,base,q,s,cast);
 p.hurt=s.impact&&q.zone?1:0;p.squash=stop*.017;return p;
}
function turnHip(p,q,weight){
 if(!q.leg||q.active!==1)return;
 // The rear thigh comes out of depth and crosses the front plane at extension.
 const span=(p.roots[0][0]-p.roots[1][0]+1.7*p.size.hip)*weight;
 p.roots=[plus(p.roots[0],-.72*span,0),plus(p.roots[1],span,0)];
}
function action(base,other,beat){
 const hand=hands[beat.kind],leg=legs[beat.kind],c=hand||leg||defenses[beat.kind],j=beat.hand??0;
 if(!c)throw new RangeError('Unknown stand-up animation '+beat.kind);
 const q={beat,hand,leg,c,zone:c.zone,knee:c.knee,air:c.air,active:leg||c===defenses.check?j:null,travel:c.x||0};
 if(beat.incoming==='straight'){
  q.pass=plus(mark(base,'head'),-5-(beat.passThrough??0)*base.size.head,3);
  q.rise=clamp((other.shoulders[0][1]-q.pass[1]-11)*.65,0,8);
  const shoulder=shiftBody(other,0,-q.rise,8,2.8).shoulders[0];
  const [upper,lower]=armLengths(other,0),reach=(upper+lower)*.97+8.5;
  const dy=clamp(q.pass[1]-shoulder[1],-.91*reach,.91*reach);
  q.entry=clamp(shoulder[0]-q.pass[0]-Math.sqrt(reach*reach-dy*dy),0,beat.approachLimit??39);
 }
 if(c===defenses.check){
  const [thigh,shin]=unfolded(other,0);
  q.entry=clamp(other.hip[0]-base.hip[0]-q.travel-12*base.size.leg-(thigh+shin)*.82-8*other.size.foot,13,33);
  const frontBall=other.soles[0](4,2.3),rearBall=other.soles[1](4,2.3);
  q.supportStep=clamp(rearBall[0]-frontBall[0]-8*other.size.leg,0,q.entry);
  // In a narrow stance, split the closing distance between the two fighters
  // so the kicker's hip stays above the foot carrying their weight.
  const shared=Math.max(0,q.entry-q.supportStep-4*other.size.leg);
  q.travel+=shared;q.entry-=shared;
  q.checkDrop=clamp((other.hip[1]-base.hip[1]-1)*1.45,0,34);
 }
 if(!c.zone)return q;
 const foe=receiver(other,q,{pre:1,post:0,recoil:0,impact:true},base,1);
 const target=mark(foe,c.zone),high=c.zone==='head'||c.zone==='jaw';
 q.jump=c.air?c.air+clamp((base.hip[1]-other.hip[1])*.42,0,9):0;
 q.tilt=clamp(c.lean-base.lean*.67,-43,19);
 if(c.knee)q.tilt-=5;
 const roll=hand?(j?-3.4:3.4):0;
 const shaped=shiftBody(base,0,0,q.tilt,roll);turnHip(shaped,q,1);
 const root=(hand?shaped.shoulders:shaped.roots)[j];
 const dy=target[1]-root[1],scale=leg?base.size.leg:base.size.arm;
 q.level=hand?clamp(dy*.52,-7,14):high?clamp(dy+23*scale,-8.4,4):clamp(dy*.11,-2,2);
 if(c.knee)q.level=clamp(dy+q.jump+(c.air?10:12.5)*scale,-7,10);
 const [upper,lower]=armLengths(base,j);
 const [thigh,shin]=unfolded(base,j);
 let reach,offset=[0,0];
 if(hand){
  reach=c===hands.elbow?upper:Math.min(c.reach*scale,(upper+lower)*.96);
  if(c!==hands.elbow)offset=tilt([8.5*(j ? 0.90:1),0],c.angle);
  q.fold=c===hands.straight||c===hands.body?18:5;
 }else{
  reach=c.knee?thigh*.97:Math.min(c.reach*scale,(thigh+shin)*(c===legs.spinKick||c===legs.side ? 0.994:.965));
  if(beat.routeInk&&(c===legs.low||c===legs.calf))reach=(thigh+shin*.72)*.94;
  else if(!c.knee)offset=tilt([9.45*base.size.foot*(j ? 0.93:1),5.2],c.pitch);
 }
 const vertical=target[1]-offset[1]-(root[1]+q.level-q.jump);
 q.goal=target[0]-offset[0]-root[0]-Math.sqrt(Math.max((.22*reach)**2,reach*reach-vertical*vertical));
 return q;
}
function curve(start,goal,t,offset){
 const ctrl=plus(mix(start,goal,.52),offset[0],offset[1]);
 return mix(mix(start,ctrl,t),mix(ctrl,goal,t),t);
}
function incomingJab(p,base,q,s,cast){
 if(cast<.001&&s.wind<.001)return;
 const shoulder=p.shoulders[0],rest=p.elbows[0],pass=q.pass;
 const pocket=local(p.head,p.d,p.angle)(6,9),loaded=mix(p.fists[0],pocket,s.wind);
 const path=curve(loaded,pass,cast,[0,-1]);
 const bearing=Math.atan2(pass[1]-shoulder[1],(pass[0]-shoulder[0])*p.d)/RAD;
 const angle=shortest(p.fistAngles[0],clamp(bearing,-42,36),cast);
 const offset=local([0,0],p.d,angle)(8.5*p.glove,0);
 arm(p,base,0,plus(path,-offset[0],-offset[1]),angle,plus(shoulder,-5*p.d,15),p.d);
 p.elbows[0]=mix(rest,p.elbows[0],Math.max(cast,s.wind));
 p.handDrive=[cast,0];p.drive=cast;
 if(cast>.52)p.frontArm=0;
}
// Rotate the folded arm as a unit. The elbow follows an arc from its loaded
// silhouette; only its contact position is fitted to the current opponent.
function drawElbow(p,base,b,s,target){
 const j=b.hand,arc=b.elbowArc,shoulder=p.shoulders[j],[upper,lower]=armLengths(base,j);
 const ready=clamp(s.wind+s.ext,0,1);
 const release=s.pre>=1?1:clamp((s.ext-.08)/.92,0,1);
 const aim=limited(shoulder,target,upper*1.01);
 const finish=angleOf(shoulder,aim);
 // Keep the passing elbow outside the body even when the opponent is much shorter.
 const side=clamp(finish+Math.sign(arc.wind)*48,-59,59);
 const sweep=release<.62?arc.wind+(side-arc.wind)*release/.62:side+(finish-side)*(release-.62)/.38;
 const reach=upper+(dist(shoulder,aim)-upper)*release;
 const elbow=polar(shoulder,reach,sweep);
 const fold=-38+(arc.fold+38)*release;
 const temple=local(p.head,p.d,p.angle)(-2*p.size.head,3*p.size.head);
 const pocket=polar(elbow,lower*.93,fold);
 // The forearm turns towards the camera on its way past the temple.
 const wrist=mix(pocket,temple,.62*cycle(release));
 p.elbows[j]=mix(p.elbows[j],elbow,ready);
 p.hands[j]=mix(p.hands[j],wrist,ready);
 p.fistAngles[j]=shortest(p.fistAngles[j],angleOf(elbow,wrist)+8,ready);
 p.fists[j]=dotTip(p.hands[j],p.d,p.fistAngles[j],8.5*(j?.90:p.glove));
 p.elbowAccent={hand:j,amount:ready};
 return p.elbows[j];
}
function drawHand(p,base,q,s,target){
 if(q.beat.elbowArc)return drawElbow(p,base,q.beat,s,target);
 const {c,beat}=q,j=beat.hand,shoulder=p.shoulders[j],isElbow=c===hands.elbow;
 const tip=8.5*(j ? 0.90:p.glove);
 const restingElbow=p.elbows[j],at=p.hands[j],home=isElbow?p.elbows[j]:p.fists[j];
 const drawnLoad=beat.routeInk&&!isElbow&&!beat.turn;
 const linear=c===hands.straight||c===hands.body;
 const armScale=base.size.arm;
 const pocket=beat.compactBody?plus(shoulder,3*armScale,8*armScale):
  plus(shoulder,(linear?-(beat.windReach??24):c===hands.hook?-18:-12)*armScale,(c===hands.body?12:2)*armScale);
 // Keep the rib-side origin through release instead of sliding it back to the guard.
 const loadedWeight=beat.compactBody?clamp(s.wind+s.ext,0,1):s.wind;
 const loaded=drawnLoad?mix(home,pocket,loadedWeight):plus(home,c.wind[0]*armScale*s.wind,c.wind[1]*armScale*s.wind);
 let end=curve(loaded,target,s.ext,c.curve);
 let angle=shortest(p.fistAngles[j],c.angle,ramp(.12,.91,s.ext))-13*s.wind;
 if(beat.turn&&c===hands.backfist){
  const open=s.turnOpen;
  const yaw=p.chestYaw,span=armLengths(base,j).reduce((a,b)=>a+b)*.97+tip;
  const phase=yaw+(q.kickLink?-.19:.55);
  const sweep=plus(shoulder,span*Math.cos(phase),-5-span*.30*Math.sin(phase));
  end=mix(mix(loaded,sweep,open),target,s.ext);
  angle=shortest(angle,angleOf(shoulder,end),open*(1-s.ext));
 }
 if(isElbow){
  const [upper,lower]=armLengths(base,j);
  p.elbows[j]=limited(shoulder,end,upper*1.01);
  const tucked=plus(p.elbows[j],-9*base.size.arm,-8*base.size.arm);
  p.hands[j]=limited(p.elbows[j],mix(at,tucked,s.ext),lower);
  p.fistAngles[j]=angle;p.fists[j]=dotTip(p.hands[j],p.d,angle,tip);
  return p.elbows[j];
 }
 const wrist=plus(end,-Math.cos(angle*RAD)*tip,-Math.sin(angle*RAD)*tip);
 const broad=c===hands.hook||c===hands.backfist;
 const hint=plus(shoulder,broad?-2:-7,broad?8:22);
 const minimum=beat.turn?-48:drawnLoad?-32:3.5-6*ramp(.65,1,s.ext);
 const straight=beat.routeInk&&linear;
 arm(p,base,j,wrist,angle,hint,undefined,straight?s.ext**3:broad?.54*s.ext:0,minimum);
 const folded=drawnLoad?plus(shoulder,(beat.compactBody?-6:-15)*armScale,13*armScale):p.elbows[j];
 const elbow=mix(p.elbows[j],folded,s.wind*(1-s.ext));
 p.elbows[j]=mix(restingElbow,elbow,Math.max(s.wind,s.ext,s.turnOpen??0));
 return p.fists[j];
}
// Both low swings load on the floor. Keep a slow departure and concentrate speed near contact.
function lowSwing(frame,hit){
 const launch=Math.ceil(hit*.39);
 const u=clamp((frame-launch)/(hit-launch),0,1);
 const drive=u*(.30+.25*u+.45*u**5);
 const coil=ramp(1,launch-3,frame)*(1-drive);
 return {u,drive,coil};
}
// The last two or three drawings carry the release. The preceding small motion
// is continuous so that the loaded silhouette still breathes on the support.
function routeTiming(q,f){
 const b=q.beat,h=b.frame,start=h-b.releaseFrames,coil=start-b.coilFrames;
 const returning=ramp(q.release,Math.min(b.end,q.release+(q.knee?8:10)),f);
 const u=ramp(start,h,f),linear=q.c===hands.straight||q.c===hands.body;
 // A straight needs a passing drawing beyond the guarding fist before the contact smear.
 const passing=b.compactBody?u:linear||b.elbowArc?u*(1.48-.48*u):q.hand?.35*u+.65*u*u:u;
 const preparation=q.hand?ramp(Math.max(b.start,coil-4),start-3,f)*(.89+.11*ramp(start-4,start,f)):
  ramp(Math.max(b.start,coil-4),start,f);
 const wind=preparation*(1-passing);
 const extension=(.08*preparation+.92*passing)*(1-returning);
 return {wind,extension,passing,returning};
}
function legTime(q,f){
 const b=q.beat,pre=clamp((f-q.launch)/Math.max(1,b.frame-q.launch),0,1);
 const post=clamp((f-q.release)/Math.max(1,q.land-q.release),0,1);
 if(b.routeInk){
  const {extension,passing}=routeTiming(q,f),leave=b.frame-b.releaseFrames;
  const low=q.c===legs.low||q.c===legs.calf;
  const liftStart=b.turn?b.turn.pivot+4:q.c===legs.axe?leave-5:q.air?leave:low?leave-4:leave-6;
  const folded=q.c===legs.front||q.c===legs.side;
  const rise=q.linkIn?1:ramp(Math.max(b.start,liftStart-(folded?2:0)),folded?leave-3:leave+1,f);
  const settle=q.linkOut?1:1-ramp(q.release,q.land,f);
  return {pre:ramp(liftStart,b.frame,f),post,chamber:rise*settle,extend:extension*rise,
   coil:(1-passing)*ramp(b.start,leave,f)};
 }
 if(q.snapKick&&q.c===legs.low&&q.active===1){
  const {u,drive,coil}=lowSwing(f,b.frame);
  return {pre:u,post,coil,chamber:ramp(0,.68,u)*(1-ramp(.06,1,post)),extend:drive*(1-ramp(.02,.74,post))};
 }
 if(q.snapKick){
  const gather=ramp(q.launch-4,b.frame-6,f),release=ramp(b.frame-2,b.frame,f);
  return {pre,post,chamber:gather*(1-ramp(.06,1,post)),extend:release*(1-ramp(.02,.74,post))};
 }
 const chamber=(q.linkIn?1:ramp(0,.52,pre))*(q.linkOut?1:1-ramp(.06,1,post));
 const extend=ramp(q.c.open ?? 0.42,1,pre)*(1-ramp(.02,.74,post));
 return {pre,post,chamber,extend};
}
function legGesture(p,base,q,f,target){
 const j=q.active,c=q.c,b=q.beat,root=p.roots[j],{pre,post,chamber,extend}=legTime(q,f);
 const shinMark=b.routeInk&&(c===legs.low||c===legs.calf);
 const tipPoint=()=>c.knee||c===defenses.check?p.knees[j]:shinMark?mix(p.knees[j],p.ankles[j],.72):p.soles[j](8,.3);
 if(chamber<.0001)return tipPoint();
 const knee=p.knees[j],ankle=p.ankles[j],sole=p.soles[j];
 const [thigh,shin]=unfolded(base,j);
 const landingBall=sole(4,2.3),legScale=p.size.leg,nearFoot=p.size.foot*(j ? 0.93:1);
 const ankleA=clamp(angleOf(root,knee),-87,178);
 let ankleB=angleOf(knee,ankle);if(ankleB< -105)ankleB+=360;
 const soleStart=angleOf(sole(0,0),sole(6,0));
 const diagonal=q.snapKick&&c===legs.oblique;
 const chamberA=(diagonal?-64:c.fold[0])+(q.checkDrop??0),chamberB=diagonal?143:c.fold[1];
 let hitKnee,hitAnkle;
 let pitch=shinMark&&c===legs.calf?-20:c.pitch??38,hit=c===defenses.check?0:extend;
 if(c.knee){
  hitKnee=limited(root,target,thigh*1.012);
  hitAnkle=polar(hitKnee,shin*.985,c.air?121:112);
 }else if(shinMark){
  const mark=limited(root,target,thigh+shin*.72-.02);
  hitKnee=bendJoint(root,mark,thigh,shin*.72,plus(root,12,-16),-1);
  hitAnkle=plus(hitKnee,(mark[0]-hitKnee[0])/.72,(mark[1]-hitKnee[1])/.72);
 }else if(c===defenses.check){
  hitKnee=polar(root,thigh,-42);hitAnkle=polar(hitKnee,shin,108);
 }else{
  let tip=target;
  if(c===legs.axe&&post===0){
   const rise=ramp(.20,.65,pre),drop=ramp(.65,1,pre);
   const crest=plus(target,-7,-17*legScale);
   tip=mix(crest,target,drop);pitch=-76+(c.pitch+76)*drop;hit=rise;
  }
  const off=tilt([9.45*nearFoot,5.2],pitch);
  hitAnkle=limited(root,plus(tip,-off[0],-off[1]),(thigh+shin)*.998);
  hitKnee=bendJoint(root,hitAnkle,thigh,shin,plus(root,13,-18),-1);
 }
 const blend=(a,b,t)=>a+(b-a)*t;
 const upperA=blend(blend(ankleA,chamberA,chamber),angleOf(root,hitKnee),hit);
 let contactB=angleOf(hitKnee,hitAnkle);if(contactB< -135)contactB+=360;
 const lowerA=blend(blend(ankleB,chamberB,chamber),contactB,hit);
 const lengthA=(1-chamber)*dist(root,knee)+chamber*(thigh+(dist(root,hitKnee)-thigh)*hit);
 const lengthB=(1-chamber)*dist(knee,ankle)+chamber*(shin+(dist(hitKnee,hitAnkle)-shin)*hit);
 p.knees[j]=polar(root,lengthA,upperA);
 let end=polar(p.knees[j],lengthB,lowerA);
 let footAngle=shortest(shortest(soleStart,c.knee?50:28,chamber),pitch,hit);
 if((q.snapKick&&c===legs.low&&j===1||b.routeInk&&(c===legs.low||c===legs.calf))&&f<=b.frame){
  // Carry the ankle along one arc. Separately blending folded thigh and shin angles
  // used to send the foot out early and slow it down halfway to the mark.
  if(b.swingFromStance){
   // Preserve the projected thigh arc as the anchored foot lifts past the hip.
   // Near a folded pose the ankle alone cannot select a stable knee direction.
   const swing=shortest(angleOf(root,knee),angleOf(root,hitKnee),hit);
   p.knees[j]=polar(root,dist(root,knee)+(dist(root,hitKnee)-dist(root,knee))*hit,swing);
   const shinAngle=shortest(angleOf(knee,ankle),angleOf(hitKnee,hitAnkle),hit);
   end=polar(p.knees[j],dist(knee,ankle)+(dist(hitKnee,hitAnkle)-dist(knee,ankle))*hit,shinAngle);
  }else{
   end=mix(ankle,hitAnkle,hit);
   end[1]-=(c===legs.calf?4:11)*legScale*cycle(hit);
   const swingKnee=bendJoint(root,end,thigh,shin,plus(root,13,-18),-1);
   p.knees[j]=mix(knee,shinMark?mix(swingKnee,hitKnee,hit*hit):swingKnee,ramp(0,.34,pre));
  }
  footAngle=shortest(soleStart,pitch,hit);
 }
 if(diagonal&&chamber===1&&hit>0){
  const folded=polar(polar(root,thigh,chamberA),shin,chamberB);
  end=mix(folded,hitAnkle,hit);
  p.knees[j]=bendJoint(root,end,thigh,shin,plus(root,13,-18),-1);
 }
 setSole(p,j,end,footAngle,[-1.45,-4.9]);
 // The ball rolls off the mat for the last few pixels and rolls back on at the landing.
 const ball=p.soles[j](4,2.3),floor=Math.max(p.soles[j](-5,1.7)[1],p.soles[j](9,.5)[1],ball[1]);
 const release=ramp(0,.18,pre),arrive=q.linkOut?0:ramp(.52,.82,post);
 const lock=Math.max(1-release,arrive);
 const clear=(shinMark?1:5)*Math.min(ramp(0,.14,pre),1-ramp(.81,1,post));
 const dx=(landingBall[0]-ball[0])*lock,dy=Math.min(0,141-clear-floor);
 if(dx||dy){
  setSole(p,j,plus(end,dx,dy),footAngle,[-1.45,-4.9]);
  if(lock>.02){
   const pinned=bendJoint(root,p.ankles[j],thigh,shin,plus(root,16,-7),-1);
   p.knees[j]=mix(p.knees[j],pinned,lock);
  }
 }
 return tipPoint();
}
function signal(q,s,f){
 if(!q.air)return {lift:0,load:0,landing:0};
 const {pre,post}=legTime(q,f);
 if(q.beat.routeInk){
  // The axe has a visible crest before its descending accent. Other airborne
  // accents leave the mat only after the compressed, grounded drawing.
  const h=q.beat.frame,start=h-q.beat.releaseFrames-(q.c===legs.axe?5:0);
  const takeoff=ramp(start,q.c===legs.axe?h-3:h,f),descent=ramp(q.release,q.land,f);
  return {lift:q.jump*takeoff*(1-descent),load:5*ramp(q.beat.start,start,f)*(1-takeoff),
   landing:4*cycle(ramp(q.land-2,q.land+6,f))};
 }
 const up=1-(1-pre)**2,down=1-ramp(.00,.78,post);
 return {lift:q.jump*up*down,load:4.5*cycle(ramp(q.gather,q.launch,f)),landing:3.8*cycle(ramp(.70,1,post))};
}
function incomingKick(p,base,target,s){
 const chamber=ramp(.52,.79,s.pre)*(1-ramp(.02,.94,s.post));
 if(chamber<=0)return;
 const open=ramp(.66,1,s.pre)*(1-ramp(.02,.80,s.post));
 const root=p.roots[0],knee=p.knees[0],ankle=p.ankles[0],sole=p.soles[0];
 const [thigh,shin]=unfolded(base,0),pitch=12;
 const tip=local([0,0],p.d,pitch)(9.45*p.size.foot,5.2);
 const end=limited(root,plus(target,-tip[0],-tip[1]),(thigh+shin)*.998);
 const bent=bendJoint(root,end,thigh,shin,plus(root,13*p.d,-18),-p.d);
 const bearing=(a,b)=>Math.atan2(b[1]-a[1],(b[0]-a[0])*p.d)/RAD;
 const segment=(start,length,angle)=>local(start,p.d,angle)(length,0);
 const thighAngle=shortest(shortest(bearing(root,knee),11,chamber),bearing(root,bent),open);
 const shinAngle=shortest(shortest(bearing(knee,ankle),116,chamber),bearing(bent,end),open);
 const u=dist(root,knee),v=dist(knee,ankle);
 p.knees[0]=segment(root,u+(thigh-u)*chamber,thighAngle);
 const foot=segment(p.knees[0],v+(shin-v)*chamber,shinAngle);
 const pitchNow=shortest(shortest(bearing(sole(0,0),sole(6,0)),32,chamber),pitch,open);
 setSole(p,0,foot,pitchNow,[-1.45,-4.9]);
 const floor=Math.max(p.soles[0](-5,1.7)[1],p.soles[0](9,.5)[1],p.soles[0](4,2.3)[1]);
 // Recover to the stance anchor while the ball of the foot is still off the mat.
 const landing=ramp(.30,.62,s.post),clearance=3*ramp(.52,.68,s.pre)*(1-ramp(.64,.94,s.post));
 const dx=(sole(4,2.3)[0]-p.soles[0](4,2.3)[0])*landing,dy=Math.min(0,141-clearance-floor);
 if(dx||dy){
  setSole(p,0,plus(foot,dx,dy),pitchNow,[-1.45,-4.9]);
  if(landing){
   const plantedKnee=bendJoint(root,p.ankles[0],thigh,shin,p.knees[0],-p.d);
   p.knees[0]=mix(p.knees[0],plantedKnee,landing*chamber);
  }
 }
}
// The two rear-leg round kicks use the same skeleton in all six stances.
// Contact is on the shin itself, independent of the length of the drawn foot.
const shinContact=.78;
function solePitch(p,j){
 const sole=p.soles[j],dx=sole(6,0)[0]-sole(0,0)[0],dy=sole(6,0)[1]-sole(0,0)[1];
 return Math.atan2(dy,dx*p.d)/RAD;
}
function kickLegLengths(base){
 return [Math.max(18.4*base.size.leg,...base.roots.map((r,j)=>dist(r,base.knees[j]))),
  Math.max(16.4*base.size.leg,...base.knees.map((k,j)=>dist(k,base.ankles[j])))];
}
function kickTorso(base,calf,weight,turn,shift,wind=0,compression=0){
 const gather=(calf?6.4:7.3)*base.size.leg;
 const plantX=base.soles[0](4,2.3)[0]+3.6*base.size.leg;
 const overSupport=plantX-base.hip[0]-3.8*base.size.leg;
 const advance=gather*weight+(overSupport-gather)*turn;
 const counterLean=(calf?(base.isPoatan?5.5:9):13)+.72*Math.max(0,base.lean-12);
 // The planted feet stay put as the hips ease back and the knees take the weight.
 const poatanShort=calf&&base.isPoatan?.55:1;
 const x=advance-(calf?2.6:3.8)*base.size.leg*compression;
 const y=1.65*weight+shift*turn+(calf?2.4*poatanShort:1.1)*wind+(calf?1.3:2)*base.size.leg*compression;
 const p=shiftBody(base,x,y,-counterLean*turn+(calf?3*poatanShort:6)*wind-2.3*compression);
 // The hip leads the chest. The fighter keeps looking at the other character.
 const pelvis=((calf?6:17)*wind-(calf?74:84)*turn)*RAD;
 const chest=((calf?9:23)*wind-(calf?42:56)*turn)*RAD;
 p.hipYaw=pelvis;p.chestYaw=chest;p.turnAngle=-.18*turn;
 p.shoulders=p.shoulders.map((v,j)=>orbitPoint(v,p.hip,chest,(j?-1:1)*6.3*p.size.chest));
 const belt=local(p.hip,p.d,p.pelvis);
 p.belt=(x,y)=>belt(x*(1-.28*turn),y+.14*x*turn);
 p.roots=p.roots.map((v,j)=>orbitPoint(v,p.hip,pelvis,(j?-1:1)*4.4*p.size.hip));
 p.frontArm=0;
 return p;
}
function supportPivot(p,base,time,calf){
 const {plant,turn,step}=time,home=base.soles[0](4,2.3),depth=base.size.foot;
 const ball=[home[0]+3.6*base.size.leg*step,
  home[1]+(140.45-home[1])*plant];
 // The rear foot takes the load first. The lead foot then lifts, advances
 // a few pixels and sets down into a two-foot fighting stance.
 if(time.stepOut>0){
  ball[0]+=(calf?2.8:3.8)*base.size.leg*smooth(time.stepOut);
  ball[1]-=(calf?3:3.6)*base.size.leg*cycle(time.stepOut);
 }
 // A quarter-view pivot around the ball, not an ankle-pitch rotation of the whole leg.
 const yaw=(calf?65:78)*RAD*(.14*plant+.86*turn);
 const pitch=solePitch(base,0)*RAD*(1-plant);
 const cs=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const sole=(x,y)=>{
  const u=(x-4)*depth,v=y-2.3,z=u*cp-v*sp;
  return [ball[0]+z*cs-v*.30*sn,Math.min(141,ball[1]+u*sp+v*cp-.37*z*sn)];
 };
 p.soles[0]=sole;p.feet[0]=sole(0,0);p.ankles[0]=sole(-1.45,-4.9);
 p.supportYaw=yaw;p.footDepth=[1.12*sn*depth,0];
 const [thigh,shin]=kickLegLengths(base);
 const knee=bendJoint(p.roots[0],p.ankles[0],thigh,shin,base.knees[0],-1);
 p.knees[0]=mix(base.knees[0],knee,plant);
}
function roundKickTime(f,q){
 const h=q.beat.frame,r=q.release,calf=q.beat.kind==='calf';
 const {stepStart:start,planted,loaded,swing,land,guard}=q.beat.kickTiming;
 const entry=ramp(start,planted,f),restore=ramp(land+1,guard,f);
 const load=ramp(planted,loaded,f),wind=load*(1-ramp(swing,h-2,f));
 // A thigh kick winds the torso over the rear footprint. The knee passes through
 // its lifted silhouette during the swing; it never waits there for the release.
 const takeoff=calf?planted:swing;
 const snap=clamp((f-h+2)/2,0,1)**1.1;
 const chamber=calf?load:.66*clamp((f-takeoff)/(h-takeoff),0,1)**1.25+.34*snap;
 const travel=clamp((f-r)/(land-r),0,1),settle=.68*travel+.32*smooth(travel);
 const step=entry-settle,plant=entry;
 const weight=(.16*ramp(0,start,f)*(1-entry)+entry)*(1-.76*restore);
 // Ease into one breath over the rear footprint, then unwind into the existing swing.
 const compression=ramp(loaded-2,swing+1,f)*(1-ramp(swing,h-2,f));
 const carry=clamp((f-swing)/(h-2-swing),0,1)**1.22;
 const opening=calf?.52:.36,burst=opening*carry+(1-opening)*snap;
 const turn=(.98*burst+.02*load)*(1-ramp(r,land+2,f));
 const stepOut=clamp((f-land-1)/(guard-land-1),0,1);
 return {weight,plant,step,wind,compression,chamber,burst,turn,recovery:settle,settle,takeoff,stepOut};
}
function lowKickReceiver(base,q,f,end,mode,target){
 const h=q.beat.frame,r=q.release,calf=q.beat.kind==='calf';
 if(f===0||f===end)return base;
 const ready=ramp(0,9,f)*(1-ramp(r+13,end,f));
 const read=ramp(h-17,h-3,f)*(1-ramp(r+2,r+18,f));
 const clean=mode==='yield',miss=mode==='evade'?read:0,cover=mode==='guard'?read:0;
 const flick=clean?ramp(h-.4,h,f)*(.12+.88*ramp(r,r+3,f))*(1-ramp(r+4,r+15,f)):0;
 const hips=clean?ramp(r+1,r+6,f)*(1-ramp(r+8,r+22,f)):0;
 const p=shiftBody(base,base.size.leg*(18*miss+(calf?5.8:3.6)*hips),
  -4.3*ready+(calf?3.5:6.5)*hips,(calf?11:14)*hips-clamp(8+.84*base.lean,8,34)*ready-9*miss-3*cover);
 for(let j=0;j<2;j++){
  const ball=base.soles[j](4,2.3);
  const retract=j===0?(-3.8*ready+31*miss+(calf?12.4:1.6)*flick)*base.size.leg:0;
  const up=j===0?(10*miss+(calf?5.4:0)*flick)*base.size.leg:0;
  plant(p,base,j,{x:ball[0]+retract,y:ball[1]+(140.4-ball[1])*ready-up,
   pitch:solePitch(base,j)*(1-ready)+(j===0?20*miss+(calf?17:0)*flick:0)});
  p.knees[j]=mix(base.knees[j],p.knees[j],ready);
  guard(p,base,j,(j?.48:.62)*ready+.2*cover);
 }
 if(clean&&!calf)p.knees[0]=plus(p.knees[0],1.8*flick,3.6*flick);
 if(cover&&target){
  const [u,v]=kickLegLengths(base),ratio=calf?.75:.72;
  const knee=bendJoint(p.roots[0],target,u,v*ratio,p.knees[0],1);
  const ankle=plus(knee,(target[0]-knee[0])/ratio,(target[1]-knee[1])/ratio);
  p.knees[0]=mix(p.knees[0],knee,cover);
  setSole(p,0,mix(p.ankles[0],ankle,cover),shortest(solePitch(p,0),38,cover),[-1.45,-4.9]);
 }
 p.frontLeg=0;p.hurt=clean&&f>=h&&f<r+11?1:0;
 return p;
}
function lowKickRange(base,other,q,end){
 const calf=q.beat.kind==='calf',f=q.beat.frame,t=roundKickTime(f,q);
 const exposed=lowKickReceiver(other,q,f,end,'yield');
 const aim=calf?mark(exposed,'calf'):mix(exposed.roots[0],exposed.knees[0],.55);
 const [u,v]=kickLegLengths(base);
 const span=(u+shinContact*v)*(calf?.90:.94);
 const initial=kickTorso(base,calf,1,1,0).roots[1];
 const shift=clamp(aim[1]-initial[1],-span*.68,span*.68);
 const lower=aim[1]-initial[1]-shift;
 const p=kickTorso(base,calf,1,1,lower);supportPivot(p,base,t,calf);
 // Fit the camera pair to the actual on-screen support segments of this fighter.
 const reach=(dist(p.roots[0],p.knees[0])+shinContact*dist(p.knees[0],p.ankles[0]))*(calf?.90:.94);
 const dy=aim[1]-p.roots[1][1];
 const gap=aim[0]-p.roots[1][0]-Math.sqrt(Math.max(.01,reach*reach-dy*dy));
 const actor=movePose(base,gap*.5),rival=movePose(other,-gap*.5);
 const target=plus(aim,-gap*.5,0);
 const loaded=kickTorso(actor,calf,1,.02,lower,1),rear=actor.soles[1](4,2.3);
 plant(loaded,actor,1,{x:rear[0],y:rear[1],pitch:solePitch(actor,1)});
 // Keep the chamber anchored while the torso opens. Moving these marks with the hip
 // would spend most of the screen travel before the release drawing.
 const knee=calf?plus(loaded.knees[1],4*base.size.leg,-4*base.size.leg):polar(loaded.roots[1],.97*u,-20);
 const ankle=calf?plus(loaded.ankles[1],5*base.size.leg,-4*base.size.leg):polar(knee,.91*v,56);
 return {actor,rival,target,block:calf?plus(target,-2.2,-5.5):target,lower,knee,ankle};
}
// The far arm follows one articulated arc. Reaching for a wrist target across the
// shoulder used to invert the elbow and point the glove back into the forearm.
function lowKickBalanceArm(p,base,q,f,compression){
 const {planted,loaded,swing,land}=q.beat.kickTiming;
 const active=ramp(planted,loaded+1,f)*(1-ramp(q.release,land+3,f));
 if(!active)return;
 const follow=ramp(swing,q.beat.frame,f);
 const shoulder=p.shoulders[1],elbow=p.elbows[1],wrist=p.hands[1];
 const upper=angleOf(shoulder,elbow),fore=angleOf(elbow,wrist);
 const bend=shortest(0,fore-upper,1);
 const gathering=53+11*compression;
 const upperAngle=shortest(upper,gathering+(155-gathering)*follow,active);
 const bendAngle=shortest(bend,-111+76*follow,active);
 const [upperLength,foreLength]=armLengths(base,1);
 const blendLength=(a,b,length)=>dist(a,b)*(1-active)+length*active;
 p.elbows[1]=polar(shoulder,blendLength(shoulder,elbow,upperLength),upperAngle);
 const foreAngle=upperAngle+bendAngle;
 p.hands[1]=polar(p.elbows[1],blendLength(elbow,wrist,foreLength),foreAngle);
 const gloveOffset=shortest(0,p.fistAngles[1]-fore,1);
 p.fistAngles[1]=foreAngle+gloveOffset*(1-active)+8*active;
 p.fists[1]=dotTip(p.hands[1],p.d,p.fistAngles[1],8.5*.90);
}
function roundKickPose(range,q,f,end,mode){
 const {actor,rival:other,lower}=range,calf=q.beat.kind==='calf';
 const t=roundKickTime(f,q),base=movePose(actor,3.6*actor.size.leg*t.settle);
 const point=p=>mix(p.knees[1],p.ankles[1],shinContact);
 if(f===0)return {poses:[base,other],point:point(base)};
 const goal=mode==='guard'?range.block:range.target;
 const p=kickTorso(base,calf,t.weight,t.turn,lower,t.wind,t.compression),foe=lowKickReceiver(other,q,f,end,mode,goal);
 supportPivot(p,base,t,calf);
 const root=p.roots[1];
 const u=dist(p.roots[0],p.knees[0]),v=dist(p.knees[0],p.ankles[0]);
 const impactKnee=bendJoint(root,goal,u,shinContact*v,p.knees[1],-1);
 const through=plus(impactKnee,(goal[0]-impactKnee[0])/shinContact,(goal[1]-impactKnee[1])/shinContact);
 const home=base.soles[1](4,2.3),j=1;
 plant(p,base,j,{x:home[0],y:home[1],pitch:solePitch(base,j)});
 const homeKnee=mix(base.knees[j],p.knees[j],t.weight);
 const landing=p.ankles[j],leg=base.size.leg;
 // The thigh kick lifts the bent leg clear of the lead knee. The calf kick keeps
 // its ankle by the rear footprint; its narrow silhouette has daylight between the shins.
 const kneeMark=calf?plus(range.knee,-1.9*leg*t.compression,1.1*leg*t.compression):range.knee;
 const ankleMark=calf?plus(range.ankle,-.85*leg*t.compression,0):range.ankle;
 const loadedKnee=mix(homeKnee,kneeMark,t.chamber),loadedAnkle=mix(landing,ankleMark,t.chamber);
 const curve=cycle(t.burst)*leg;
 p.knees[j]=plus(mix(loadedKnee,impactKnee,t.burst),0,-(calf?6:8.5)*curve);
 const ankle=t.recovery?mix(through,landing,t.recovery):
  plus(mix(loadedAnkle,through,t.burst),0,-(calf?3.5:6.5)*curve);
 ankle[1]+=(calf?.8:1.6)*cycle(t.recovery);
 const homePitch=solePitch(base,j);
 const pitch=shortest(homePitch,calf?-52:-18,((calf?.06:.26)*t.chamber*(1-t.burst)+t.burst)*(1-t.recovery));
 setSole(p,j,ankle,pitch,[-1.45,-4.9]);
 const bottom=Math.max(...[[-5,1.7],[4,2.3],[9,1]].map(([x,y])=>p.soles[j](x,y)[1]));
 const departure=f<q.beat.frame?(calf?4:6)*ramp(t.takeoff,t.takeoff+2,f)*(1-t.burst):0;
 const floor=141-departure;
 if(bottom>floor){
  setSole(p,j,plus(ankle,0,floor-bottom),pitch,[-1.45,-4.9]);
  if(departure)p.knees[j]=plus(p.knees[j],0,.48*(floor-bottom));
 }
 if(t.recovery){
  // Unwind toward the rear footprint without flipping the knee as the leg crosses
  // the support shin. Preserve a visible ankle-to-knee segment in this projection.
  const back=t.recovery,knee=mix(impactKnee,homeKnee,back);
  const ankle=p.ankles[j],span=Math.min(10*leg,dist(homeKnee,landing));
  const rise=Math.sqrt(Math.max(0,span*span-(ankle[0]-knee[0])**2));
  knee[1]=Math.min(knee[1]+(calf?2.4:3.2)*leg*cycle(back),ankle[1]-rise);
  p.knees[j]=knee;
 }
 p.frontLeg=(calf?t.burst:t.chamber)*(1-t.recovery)>.18?1:0;
 p.shinOverShorts=!calf&&p.frontLeg===1&&p.knees[1][1]<p.roots[1][1]+2*leg;
 for(let k=0;k<2;k++)guard(p,base,k,(k?.50:.79)*t.weight);
 if(calf){
  const rear=p.shoulders[1],reach=base.size.arm;
  const balance=mix(p.hands[1],plus(rear,-12*reach,11*reach),.74*t.turn);
  const elbow=p.elbows[1],angle=shortest(p.fistAngles[1],14,t.turn);
  arm(p,base,1,balance,angle,plus(rear,-9,13));
  p.elbows[1]=mix(elbow,p.elbows[1],t.turn);
 }else lowKickBalanceArm(p,base,q,f,t.compression);
 p.grip=base.grip*(1-.68*t.turn);
 return {poses:[p,foe],point:point(p)};
}
// One entry and one flight. All anchors are in mat coordinates so a camera
// pan or a replay seek cannot change the place where either fighter lands.
function easeKneeStance(p,base,x,f){
 const active=ramp(0,6,f)*(1-ramp(43,53,f));
 if(active===1)return;
 for(const key of ['knees','roots','hands','fists','elbows']){
  p[key]=p[key].map((pt,k)=>mix(plus(base[key][k],x,0),pt,active));
 }
}
function kneeOpponent(base,f,mode,early=0,late=0){
 const read=ramp(4,20,f)*(1-ramp(27,46,f));
 const shoot=mode==='tackle'?read:0,block=mode==='guard'?read:0,dodge=mode==='backstep'?read:0;
 const contact=ramp(21,22,f);
 const recoil=(mode==='yield'||mode==='tackle')?(.55*contact+.45*ramp(25,29,f))*(1-ramp(31,49,f)):0;
 const brace=block*(.48*contact+.52*ramp(25,28,f))*(1-ramp(29,38,f));
 const retreat=early*ramp(2,21,f)+late*(.68*ramp(25,28,f)+.32*ramp(28,39,f));
 const fold=shoot*clamp(52-base.lean,10,47);
 const drop=clamp((base.hip[1]-base.head[1]-21)*.66,1.5,10);
 const entry=4*base.size.leg*shoot;
 // The chest opens on impact, then folds as the hips and feet catch up.
 const jolt=mode==='yield'?contact*(1-ramp(25,33,f)):0;
 const p=shiftBody(base,retreat-entry,(drop*shoot+2*block+(mode==='tackle'?-2.5:7.5)*recoil-5*jolt+2*brace)*base.size.leg,
  fold-15*dodge+(mode==='tackle'?-30:29)*recoil-42*jolt-7*brace,2*block);
 p.squash=base.squash+(mode==='tackle'?-.085:.12)*recoil;
 for(let j=0;j<2;j++){
  const sole=base.soles[j],home=sole(4,2.3),ground=[home[0],home[1]+Math.max(0,140.6-home[1])*ramp(0,8,f)*(1-ramp(40,51,f))];
  const entering=mode==='tackle'&&j===0?stride(ground,plus(ground,-7*base.size.leg,0),f,4,14,3):ground;
  const anchor=mode==='tackle'&&j===0?stride(entering,ground,f,32,42,3):ground;
  const first=stride(anchor,plus(anchor,early,0),f,j?2:11,j?11:21,Math.min(5,early*.27));
  const ball=stride(first,plus(first,late,0),f,j?25:29,j?30:40,Math.min(7,late*.34));
  const pitch=Math.atan2(sole(6,0)[1]-sole(0,0)[1],(sole(6,0)[0]-sole(0,0)[0])*base.d)/RAD;
  plant(p,base,j,{x:ball[0],y:ball[1],pitch},read);
  guard(p,base,j,Math.max(.4*read,.6*recoil));
  if(shoot||block){
   const target=block?torsoPoint(p,j?8:14,j?-19:-24):plus(p.shoulders[j],-19*p.size.arm,12*p.size.arm);
   arm(p,base,j,mix(p.hands[j],target,shoot+block),shortest(p.fistAngles[j],block?-65:8,shoot+block),p.elbows[j]);
  }
 }
 easeKneeStance(p,base,retreat-entry,f);
 p.hurt=Number((mode==='yield'||mode==='tackle')&&f>=22&&f<=33);
 return p;
}
function kneeImpactShape(base,other,mode){
 const foe=kneeOpponent(other,22,mode);
 const top=mode==='guard'?foe.hands[0]:torsoPoint(foe,8,-23);
 const bottom=mode==='guard'?foe.elbows[0]:torsoPoint(foe,10,-10);
 const t=clamp((base.hip[1]-14-top[1])/(bottom[1]-top[1]||1),.12,.82);
 const target=mode==='tackle'?local(foe.head,foe.d,foe.angle)(10*foe.size.head,-2*foe.size.head):mix(top,bottom,t);
 const length=Math.max(19.5*base.size.leg,...base.knees.map((k,j)=>dist(base.roots[j],k)));
 const height=Math.min(clamp(base.hip[1]-target[1]-8*base.size.leg,8*base.size.leg,Math.min(30*base.size.leg,base.head[1]-31*base.size.head)),
  base.hip[1]+length*.72-target[1]);
 const p=shiftBody(base,0,-height,-19,-4);
 turnHip(p,{leg:true,active:1},1);
 // Fit the jump height to the visible thigh if the opponent changes level.
 const rise=target[1]-p.roots[1][1],dy=clamp(rise,-.88*length,.88*length);
 const dx=Math.sqrt(length**2-dy**2);
 return {goal:target[0]-p.roots[1][0]-dx,height:height+(dy-rise),target,rootY:target[1]-dy,contactWeight:t};
}
function kneeExchange(base,other,shapes,state={}){
 const step=clamp(30*Math.min(base.size.leg,other.size.leg),24,35);
 const home=Math.min(shapes.yield.goal-step,shapes.tackle.goal-15)/2,edge=Math.max(0,CAGE_EDGE-rearEdge(other)+home);
 const defend=clamp(state.defend??0,0,edge);
 const nearest=Math.max(shapes.guard.goal,shapes.yield.goal,shapes.tackle.goal)-2*home;
 const attack=clamp(state.attack??0,0,defend+nearest);
 const a0=home+attack,b0=defend-home,room=edge-defend;
 const evadeSpace=step*.82+7;
 // At the fence a defender cannot make room for every possible entry. Check
 // the available space before launch so a new branch never reverses the thigh.
 function options(space,separation){
  const fits=(shape,reserved=0)=>shape.goal+separation+space-reserved>=-.001;
  const backstep=space>=evadeSpace&&fits(shapes.yield,evadeSpace);
  return {yield:fits(shapes.yield),backstep,evade:backstep,guard:fits(shapes.guard),tackle:fits(shapes.tackle)};
 }
 const separation=b0-a0,available=options(room,separation);
 const desired=state.response==='evade'?'backstep':state.response;
 const response=available[desired]?desired:['yield','guard','tackle'].find(key=>available[key]);
 const shape=shapes[response]??shapes.yield;
 const gap=shape.goal+b0-a0;
 const escape=response==='backstep'?evadeSpace:0;
 const early=Math.min(room-escape,Math.max(0,(response==='tackle'?8:step*.70)-gap));
 const late=response==='backstep'?0:Math.min(room-early,response==='guard'?4:30*other.size.leg);
 const toHit=Math.max(0,gap+early);
 const carry=response==='backstep'?Math.min(9,escape*.3):Math.min(6,late*.45);
 const travel=toHit+carry,retreat=early+escape+late;
 return {a0,b0,room,stride:step,evadeSpace,response,early,escape,late,toHit,travel,retreat,
  next:{attack:attack+travel,defend:defend+retreat},defenderX:other.hip[0]+b0,
  available,options:options(room-retreat,separation+retreat-travel)};
}
function advancingKnee(base,other,shape,e,f,end){
 const j=1,mode=e.response;
 if(f===0||f===end){
  const poses=f===0?[base,other]:[movePose(base,e.travel),movePose(other,e.retreat)];
  return {poses,point:poses[0].knees[j]};
 }
 const foe=kneeOpponent(other,f,mode,e.early+e.escape,e.late);
 // F19 is the last loaded drawing on the mat. The whole fighter leaves on
 // F20, passes through one low silhouette and reaches the opponent on F22.
 const release=mode==='backstep'?22:25,land=38;
 const burst=clamp((f-19)/3,0,1)**1.36,fall=clamp((f-release)/(land-release),0,1);
 const air=f<=22?burst:1-fall**1.55;
 const entry=ramp(0,7,f),touch=ramp(land,land+4,f)*(1-ramp(land+4,51,f));
 const load=(.42*ramp(2,11,f)+.58*ramp(10,20,f))*(1-burst);
 const step=Math.min(10*base.size.leg,e.toHit*.30);
 const dx=.72*step*entry+(e.toHit-.72*step)*burst+(e.travel-e.toHit)*fall;
 const fold=burst*(1-ramp(release+1,42,f));
 const sink=9.2*base.size.leg*load+4.1*touch;
 const lean=(22-.15*base.lean)*load-19*fold+4*touch;
 const p=shiftBody(base,dx,sink-shape.height*air,lean,3*load-4*fold);
 p.squash=base.squash+.085*load-.055*fold;
 turnHip(p,{leg:true,active:j},fold);
 for(let k=0;k<2;k++){
  const fn=base.soles[k],home=fn(4,2.3),groundY=Math.max(home[1],140.7);
  const start=k?home:stride(home,[home[0]+step,groundY],f,0,7,home[1]<137?0:3);
  const progress=k?ramp(19,42,f):ramp(19,land,f);
  const ground=groundY+(home[1]-groundY)*ramp(44,52,f);
  const ball=mix(start,[home[0]+e.travel,ground],progress);
  const heel=Math.atan2(fn(6,0)[1]-fn(0,0)[1],fn(6,0)[0]-fn(0,0)[0])/RAD;
  const trail=k?ball:mix(ball,plus(p.hip,-(31+8*cycle(burst))*base.size.leg,19*base.size.leg),air);
  plant(p,base,k,{x:trail[0],y:k?ball[1]-air*(shape.height+6*base.size.leg):trail[1],pitch:heel+air*(k?22:24)},1);
  guard(p,base,k,(k?.82:.58)*fold+.68*load+.20*touch);
 }
 // Let the near glove counter the rising leg. Keeping both gloves parked
 // on the cheeks makes the airborne pose look like a translated idle sprite.
 const swing=burst*(1-ramp(release,39,f));
 if(swing){
  const shoulder=p.shoulders[0],elbow=p.elbows[0],wrist=p.hands[0];
  const upperAngle=angleOf(shoulder,elbow),foreAngle=angleOf(elbow,wrist);
  const upper=shortest(upperAngle,168,swing);
  const bend=shortest(shortest(0,foreAngle-upperAngle,1),-36,swing);
  p.elbows[0]=polar(shoulder,dist(shoulder,elbow),upper);
  p.hands[0]=polar(p.elbows[0],dist(elbow,wrist),upper+bend);
  p.fistAngles[0]=upper+bend+shortest(0,p.fistAngles[0]-foreAngle,1)*(1-swing);
  p.fists[0]=dotTip(p.hands[0],p.d,p.fistAngles[0],8.5*p.glove);
 }
 // This target belongs to the launch. A backstep leaves it in empty space.
 const target=plus(shape.target,e.b0+e.early,0);
 const folded=plus(target,dx-e.toHit,p.roots[j][1]-shape.rootY);
 const knee=mix(p.knees[j],folded,fold);
 const shin=Math.max(17.5*base.size.leg,...base.ankles.map((a,i)=>dist(a,base.knees[i])));
 const contactDrop=Math.min(124-target[1],.76*shin);
 const ankleDrop=Math.max(-.82*shin,contactDrop-.62*shin*cycle(burst));
 const ankleBack=Math.sqrt(Math.max(0,shin*shin-ankleDrop*ankleDrop));
 const ankle=mix(p.ankles[j],plus(knee,-ankleBack,ankleDrop),fold);
 const sole=p.soles[j],pitch=angleOf(sole(0,0),sole(6,0));
 setSole(p,j,ankle,shortest(pitch,60,fold),[-1.45,-4.9]);
 p.knees[j]=knee;p.frontLeg=fold>.25?j:0;p.shinOverShorts=fold>.5;
 p.kneeDrive=burst*(1-ramp(release+1,35,f));
 easeKneeStance(p,base,dx,f);
 p.grip=base.grip*(1-.7*fold);
 return {poses:[p,foe],point:p.knees[j]};
}
function advancingBackfist(base,other,q,f,end,exchange) {
 if(f===0||f===end){
  const pair=f===0?[base,other]:[movePose(base,exchange.travel),movePose(other,exchange.retreat)];
  return {poses:pair,point:pair[0].fists[q.beat.hand]};
 }
 const hit=q.beat.frame,release=q.release,launch=hit-q.beat.turnFrames;
 const s=phase(f,q.beat),blocking=backspinBlocking(other,exchange,f,q.beat,end);
 const attitude=ramp(3,launch,f)*(1-ramp(release+1,release+20,f)),miss=exchange.response==='evade'||exchange.response==='backstep';
 const snap=exchange.response==='yield'?ramp(release,release+3,f)*(1-ramp(release+6,release+24,f)):0;
 const stage={oppositeX:blocking.away,oppositeFeet:blocking.otherFeet,oppositeSettle:0,alert:blocking.alert,fixedBase:true,
  tilt:-21*snap,sink:3.5*snap,
  evade:exchange.response==='evade'?attitude:0,cover:exchange.response==='guard'?attitude:0};
 const foe=receiver(other,q,{...s,recoil:snap,impact:exchange.response==='yield'&&f>=q.beat.frame&&f<=q.release+8},base,blocking.weight,stage);
 const {wind,spin}=blocking;
 const reach=(.90*ramp(1,launch-3,f)+.10*spin)*(1-ramp(release+4,release+21,f));
 const finish=spin*(1-ramp(release+1,release+19,f));
 const p=shiftBody(base,blocking.x-1.2*wind,q.level*finish+3.5*wind,q.tilt*finish-9*wind,-3.4*finish);
 turnBackspin(p,base,blocking,f,q.beat,bendJoint);
 const sight=miss?receiver(other,q,s,base,blocking.weight,{...stage,oppositeX:blocking.expectedX,evade:0}):foe;
 const target=exchange.response==='guard'?foe.fists.reduce((a,b)=>a[0]<b[0]?a:b):mark(sight,'head'),j=q.beat.hand;
 const tuck=ramp(2,launch-3,f)*(1-ramp(release+2,release+20,f));
 p.handDrive=[0,0];p.handDrive[j]=reach;p.drive=p.handDrive[0];
 for(let k=0;k<2;k++){
  const depth=(k?-1:1)*7*p.size.chest;
  const yaw=p.chestYaw,amount=k===j?reach:0;
  const shoulder=plus(base.shoulders[k],blocking.x,p.hip[1]-base.hip[1]);
  const folded=mix(p.hands[k],plus(shoulder,(k?14:9)*p.size.arm,(k?-6:-7)*p.size.arm),tuck);
  const tuckedElbow=mix(p.elbows[k],plus(shoulder,(k?2:-4)*p.size.arm,11*p.size.arm),tuck);
  const restingWrist=orbitPoint(folded,p.hip,yaw,depth+(k?2:4)*tuck);
  const restingElbow=orbitPoint(tuckedElbow,p.hip,yaw,depth+(k?-3:3)*tuck);
  const restAngle=p.fistAngles[k];
  const basis=orbitPoint(dotTip(folded,p.d,restAngle,8),p.hip,yaw,depth+(k?2:4)*tuck);
  const bearing=angleOf(restingWrist,basis);
  // Open to the outside of the silhouette. Starting on the forward radius
  // reads as a second punch before the turn has even begun.
  const swingYaw=yaw+2*Math.PI*(.46-.31*spin);
  const tangent=Math.atan2(-.26*Math.sin(swingYaw)+.18,Math.cos(swingYaw))/RAD;
  const angle=shortest(bearing,shortest(tangent,q.c.angle,finish),amount);
  const tip=8.5*(k?.90:p.glove);
  const goal=plus(target,-Math.cos(angle*RAD)*tip,-Math.sin(angle*RAD)*tip);
  // The outgoing glove stays on the rotating shoulder's radius until it
  // clears the body, then reaches the receiver's current position.
  const [up,low]=armLengths(base,k),radius=(up+low)*.96;
  const sweep=plus(p.shoulders[k],radius*Math.cos(swingYaw),-4*p.size.arm-.32*radius*Math.sin(swingYaw));
  const swingThrough=cycle(ramp(release,release+17,f));
  const drive=mix(sweep,plus(goal,2*swingThrough,7*swingThrough),spin**4);
  const wrist=mix(restingWrist,drive,amount);
  arm(p,base,k,wrist,angle,restingElbow,Math.cos(yaw),0,-Infinity);
  p.elbows[k]=mix(restingElbow,p.elbows[k],amount);
  if(k===j){
   // A long arm aimed toward the lens gets shorter in projection. Its
   // elbow stays on that projected radius instead of folding to the hip.
   const elbow=mix(p.shoulders[k],p.hands[k],up/(up+low));
   const near=Math.max(0,-Math.sin(swingYaw));
   elbow[0]+=4.8*p.size.arm*near**6;
   elbow[1]+=2.5*p.size.arm;
   p.elbows[k]=mix(p.elbows[k],elbow,amount);
   // The outbound elbow passes under the shoulder as the wrist crosses the chest.
   // A straight blend crosses the shoulder itself, collapsing the upper arm.
   p.elbows[k][1]+=5.5*p.size.arm*cycle(ramp(1,launch-3,f));
   p.gloveDepth=amount*near;
  }
 }
 if(f>=hit-.6&&reach>.5)p.frontArm=j;
 p.backhand=reach;
 p.grip=base.grip*(1-reach);
 if(exchange.response==='guard'&&f>=launch&&f<release+10){
  const g=foe.fists[0][0]<foe.fists[1][0]?0:1;
  const meet=limited(foe.fists[g],p.fists[j],6);
  const adjust=ramp(launch,hit,f)*(1-ramp(release+1,release+10,f));
  const wrist=plus(foe.hands[g],(meet[0]-foe.fists[g][0])*adjust,(meet[1]-foe.fists[g][1])*adjust);
  arm(foe,other,g,wrist,foe.fistAngles[g],foe.elbows[g]);
 }
 p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
 return {poses:[p,foe],point:p.fists[j]};
}
function upperOpponent(base,q,f,end,mode,level,depth=1){
 const h=q.beat.frame,r=q.release,leg=base.size.leg;
 const block=mode==='guard',shoot=mode==='tackle',dodge=mode==='evade',hit=!block&&!dodge;
 const retreat=!block&&!shoot,travel=(block?-14:shoot?-17:dodge?43:16)*leg;
 const start=retreat?(dodge?h-26:h-21):h-23,arrive=h-2;
 const shift=travel*ramp(start,arrive,f),late=(hit?11:block?2:0)*leg;
 const follow=late*ramp(r+1,r+13,f),x=shift+follow;
 if(f===0||f===end)return movePose(base,f===0?0:travel+late);
 const effort=ramp(0,10,f)*(1-ramp(end-12,end,f));
 const read=ramp(start,h-2,f)*(1-ramp(r+2,r+20,f));
 const fold=shoot?clamp(45-base.lean,5,41)*depth:block?clamp(24-base.lean,4,20):dodge?-17:-5;
 const rebound=hit?ramp(r,r+3,f)*(1-ramp(r+6,r+23,f)):0;
 const lift=hit?ramp(r,r+3,f)*(1-ramp(r+3,r+12,f)):0;
 const brace=block?ramp(r,r+2,f)*(1-ramp(r+4,r+12,f)):0;
 const p=shiftBody(base,x,(shoot?6*depth:block?3:0)*leg*read+level*effort+2*brace+2.7*rebound-4*lift,
  fold*read-20*rebound-3*brace);
 p.head=plus(p.head,0,-1.6*lift);p.angle-=4*lift;
 p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
 for(let j=0;j<2;j++){
  const sole=base.soles[j],home=sole(4,2.3);
  const ground=plus(home,0,Math.max(0,140.6-home[1])*effort);
  const first=(retreat?j===1:j===0),split=(start+arrive)*.5;
  const step=stride(ground,plus(ground,travel,0),f,first?start:split,first?split:arrive,Math.min(5,Math.abs(travel)*.35));
  const ball=stride(step,plus(step,late,0),f,j?r+1:r+8,j?r+8:r+15,Math.min(4,late*.4));
  const pitch=Math.atan2(sole(6,0)[1]-sole(0,0)[1],(sole(6,0)[0]-sole(0,0)[0])*base.d)/RAD;
  plant(p,base,j,{x:ball[0],y:ball[1],pitch},effort);
  guard(p,base,j,.65*effort);
  if(block||shoot){
   const wrist=block?local(p.head,p.d,p.angle)((j?13:19)*p.size.head,(j?7:15)*p.size.head):
    plus(p.shoulders[j],-17*p.size.arm,13*p.size.arm);
   const elbow=p.elbows[j];
   arm(p,base,j,mix(p.hands[j],wrist,read),shortest(p.fistAngles[j],block?-64:12,read),elbow);
   p.elbows[j]=mix(elbow,p.elbows[j],read);
  }
  if(effort<1)for(const key of ['elbows','knees','hands','fists'])p[key][j]=mix(plus(base[key][j],x,0),p[key][j],effort);
 }
 p.hurt=Number(hit&&f>=h&&f<=r+10);p.squash=hit&&f>=h?.045*(1-ramp(r,r+4,f)):0;
 return p;
}
const upperMark=(p,mode)=>mode==='guard'?mix(p.hands[0],p.elbows[0],.47):local(p.head,p.d,p.angle)(8.5*p.size.head,12*p.size.head);
function upperStance(base,drop,coil,turn){
 const p=shiftBody(base,0,drop+6.5*base.size.leg*coil,11*coil+clamp(4-base.lean,-37,8)*turn,3*turn-3*coil);
 p.pelvis+=-7*coil+9*turn;p.belt=local(p.hip,p.d,p.pelvis);
 p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 return p;
}
function upperRange(base,other,q,end,mode){
 const h=q.beat.frame,angle=mode==='guard'?-46:-76,tip=8.5*base.glove;
 const twist=mode==='guard'?.58:1;
 const reach=armLengths(base,0).reduce((a,b)=>a+b,0),nominal=upperStance(base,0,0,twist).shoulders[0];
 const deep=upperMark(upperOpponent(other,q,h,end,mode,0),mode);
 const tall=mode==='tackle'?upperMark(upperOpponent(other,q,h,end,mode,0,0),mode):deep;
 // Catch the shorter shooter's entry earlier in its level change.
 const depth=mode==='tackle'?clamp((base.hip[1]+2*base.size.leg-tall[1])/Math.max(1,deep[1]-tall[1]),.16,1):1;
 const sight=upperMark(upperOpponent(other,q,h,end,mode,0,depth),mode);
 const offset=tilt([tip,0],angle);
 const level=clamp(nominal[1]-(sight[1]-offset[1])-.64*reach-3,0,17);
 const target=upperMark(upperOpponent(other,q,h,end,mode,level,depth),mode);
 const drop=clamp(target[1]-offset[1]-.23*reach-nominal[1],-3,Math.min(21,125-base.hip[1]));
 const dy=target[1]-offset[1]-nominal[1]-drop;
 const projected=(mode==='guard'?.58:.87)*reach;
 const dx=Math.sqrt(Math.max((reach*.23)**2,projected**2-dy**2));
 // Stage each encounter at its working distance before the first drawing.
 // The retreating opponent may leave this range; the glove never tracks a miss.
 const gap=target[0]-offset[0]-nominal[0]-dx;
 const pair=[movePose(base,gap*.5),movePose(other,-gap*.5)];
 return {pair,angle,level,depth,drop,twist,target:plus(target,-gap*.5,0)};
}
function advancingUpper(shape,q,f,end,mode){
 const [contactBase,other]=shape.pair,h=q.beat.frame,r=mode==='evade'?h:q.release;
 const travel=(mode==='guard'?9:mode==='tackle'?12:21)*contactBase.size.leg;
 const rise=ramp(h-2,h,f),entry=.84*ramp(2,h-6,f)+.16*rise;
 const base=movePose(contactBase,(entry-1)*travel);
 const foe=upperOpponent(other,q,f,end,mode,shape.level,shape.depth);
 if(f===0||f===end)return {poses:[base,foe],point:base.fists[0]};
 const ready=ramp(0,11,f)*(1-ramp(end-13,end,f));
 const unwind=1-ramp(r+3,r+23,f);
 const drive=rise*unwind,load=ramp(6,h-8,f)*(1-rise),block=mode==='guard';
 const follow=ramp(r,r+4,f)*(1-ramp(r+4,r+15,f));
 const p=upperStance(base,shape.drop*ready,load,drive*shape.twist);
 for(let j=0;j<2;j++){
  const fn=base.soles[j],ball=fn(4,2.3),a=fn(0,0),b=fn(6,0);
  const pitch=Math.atan2(b[1]-a[1],b[0]-a[0])/RAD;
  const y=ball[1]+Math.max(0,140.7-ball[1])*ready;
  // The near foot takes the new ground. The far foot pivots through impact and gathers on recovery.
  const endX=contactBase.soles[j](4,2.3)[0],home=[endX-travel,y];
  const step=stride(home,[endX,y],f,j?r+2:2,j?r+15:h-6,(j?3.5:5)*base.size.leg);
  plant(p,base,j,{x:step[0],y:step[1],pitch:pitch+(j?29:9)*drive},ready);
  guard(p,base,j,.5*ready);
 }
 const cheek=local(p.head,p.d,p.angle)(21*p.size.head,8*p.size.head),rest=p.elbows[1];
 arm(p,base,1,mix(p.hands[1],cheek,ready),shortest(p.fistAngles[1],-60,ready),rest);
 p.elbows[1]=mix(rest,p.elbows[1],ready);
 const angle=shortest(shortest(p.fistAngles[0],-26,load),shape.angle,drive);
 const home=p.hands[0],chamber=[p.hip[0]+7*p.size.arm,Math.min(p.hip[1]+3*p.size.torso,shape.target[1]+(block?20:31)*p.size.arm+4)];
 const offset=tilt([8.5*p.glove,0],shape.angle);
 const wrist=plus(shape.target,-offset[0]+(block?-1:1)*follow,-offset[1]+(block?1:-5)*follow);
 const start=mix(home,chamber,f<=h?ramp(6,h-8,f):0);
 const path=curve(start,wrist,drive,[2*p.size.arm,5*p.size.arm]);
 const elbow=p.elbows[0];
 arm(p,base,0,path,angle,elbow,1,0,-8);
 p.elbows[0]=mix(elbow,p.elbows[0],ready);
 p.handDrive=[drive,0];p.drive=drive;p.frontArm=0;p.grip=base.grip*(1-.9*Math.max(load,drive));
 if(ready<1)for(const key of ['elbows','knees','hands','fists'])p[key]=p[key].map((pt,i)=>mix(base[key][i],pt,ready));
 return {poses:[p,foe],point:p.fists[0]};
}
function comboTorso(plan,base,x,lead,rear,gather,transfer,advance,after,level){
 const [jab,cross]=plan.actions,[leadLevel,rearLevel]=plan.comboLevels;
 return shiftBody(base,x-1.8*gather-2.4*transfer+advance+1.3*after,
  leadLevel*lead+rearLevel*rear+2*gather+3.2*transfer+level,
  jab.tilt*lead+cross.tilt*rear-5*gather-8*transfer+3*after,
  3.4*lead-3.4*rear-1.5*gather+2.3*transfer);
}
function stageOneTwo(plan,base,other){
 const jab=plan.actions[0];
 plan.comboStep=3.4*Math.min(base.size.leg,other.size.leg);
 const heightGap=Math.max(0,other.hip[1]-base.hip[1]-2);
 // Take some height in the stance and leave the rest to the inclined punch line.
 plan.comboDrop=Math.min(3,heightGap*.20);
 plan.comboLevels=plan.actions.map(q=>q.level-Math.min(Math.max(0,q.level),heightGap*.55));
 plan.comboAim=plan.actions.map(q=>{
  const k=q.beat.hand,feet=plan.at(q.beat.frame),advance=k*plan.comboStep;
  feet.oppositeX+=advance;
  const foe=receiver(other,jab,{pre:1,post:0,recoil:0,impact:true},base,feet.engaged,feet);
  const target=mark(foe,'head'),tip=8.5*(k?.90:base.glove);
  const actor=comboTorso(plan,base,feet.x,1-k,k,0,k?0:.22,advance,0,plan.comboDrop);
  const shoulder=actor.shoulders[k],dy=target[1]-shoulder[1];
  const length=armLengths(base,k).reduce((a,b)=>a+b)+tip;
  const dx=Math.sqrt(Math.max(1,length*length-dy*dy));
  const gap=shoulder[0]+dx-target[0];
  return {point:plus(target,gap,0),angle:Math.atan2(dy,dx)/RAD,gap,feet:feet.oppositeFeet};
 });
}
function oneTwoExchange(plan,base,other,q,f,end){
 const [jab,cross]=plan.actions,one=jab.beat.frame,two=cross.beat.frame,j=q.beat.hand;
 const [firstAim,lastAim]=plan.comboAim,close=firstAim.gap-lastAim.gap;
 other=movePose(other,lastAim.gap);
 if(f===0||f===end)return {poses:[base,other],point:base.fists[j]};
 // Seat each step before its release. Both hands use the same timeline across the beat boundary.
 let stanceFrame=f;
 if(f<one)stanceFrame=Math.min(one,f*one/(one-4));
 if(f>jab.release&&f<two){
  const step=(f-jab.release)/(two-4-jab.release);
  stanceFrame=Math.min(two,jab.release+(two-jab.release)*step);
 }
 const feet=plan.at(stanceFrame);
 const jabOut=ramp(one-2,one,f),crossOut=ramp(two-2,two,f)**1.7;
 const lead=jabOut*(1-ramp(jab.release,jab.release+8,f));
 const rear=crossOut*(1-ramp(cross.release,cross.release+13,f));
 const gather=ramp(2,one-6,f)*(1-jabOut);
 const transfer=(.22*jabOut+.78*ramp(jab.release,two-5,f))*(1-crossOut);
 const cover=ramp(0,10,f)*(1-ramp(end-12,end,f));
 const after=ramp(cross.release,cross.release+3,f)*(1-ramp(cross.release+4,cross.release+13,f));
 const advance=plan.comboStep*crossOut*(1-ramp(cross.release+7,end-3,f));
 const level=plan.comboDrop*ramp(0,one-6,f)*(1-ramp(cross.release+6,end-3,f));
 const p=comboTorso(plan,base,feet.x,lead,rear,gather,transfer,advance,after,level);
 p.pelvis+=-2*gather-5*transfer+4*rear;
 p.belt=local(p.hip,p.d,p.pelvis);
 p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 p.handDrive=[lead,rear];p.drive=lead;p.frontArm=0;
 p.grip=base.grip*(1-.91*Math.max(lead,rear,gather,transfer));
 const face=local(p.head,p.d,p.angle);
 for(let k=0;k<2;k++){
  const ball=feet.feet[k];
  plant(p,base,k,{...ball,pitch:ball.pitch+(k?13*rear:3*lead)},feet.engaged);
  const reach=k?rear:lead,wind=k?transfer:gather;
  const pocket=face((k?20:2)*p.size.head,(k?8:13)*p.size.head);
  const home=mix(p.hands[k],pocket,cover);
  const chamber=plus(home,(k?-1.6:-3.4)*p.size.arm*wind,(k?3:2)*p.size.arm*wind);
  const {angle:bearing,point:target}=plan.comboAim[k];
  const angle=shortest(shortest(p.fistAngles[k],k?-59:-53,cover),bearing,reach);
  const tip=8.5*(k?.90:p.glove),wrist=plus(target,-Math.cos(bearing*RAD)*tip,-Math.sin(bearing*RAD)*tip);
  const elbow=p.elbows[k],goal=mix(chamber,wrist,reach),align=ramp(.55,1,reach);
  arm(p,base,k,goal,angle,plus(p.shoulders[k],-7,22),undefined,align);
  p.hands[k]=mix(p.hands[k],goal,align);
  p.fists[k]=dotTip(p.hands[k],p.d,angle,tip);
  p.elbows[k]=mix(elbow,p.elbows[k],Math.max(cover,reach));
 }
 const flick=ramp(jab.release,jab.release+2,f)*(1-ramp(jab.release+3,two-4,f));
 const snap=ramp(cross.release,cross.release+3,f)*(1-ramp(cross.release+5,cross.release+17,f));
 const weight=ramp(cross.release+1,cross.release+7,f)*(1-ramp(cross.release+8,end-2,f));
 const give=plan.comboStep*ramp(jab.release+1,jab.release+6,f)*(1-ramp(cross.release+7,end-3,f));
 const approach=close*ramp(1,one-4,f)*(1-ramp(jab.release+1,two-4,f));
 const oppositeFeet=firstAim.feet.map((foot,k)=>{
  const first=foot.x+close,last=lastAim.feet[k].x+plan.comboStep;
  const lift=dx=>Math.min(4.5,Math.abs(dx)*.30);
  const inStep=stride([0,0],[first,0],f,k?9:1,k?one-4:9,lift(first));
  const giveStep=stride(inStep,[last,0],f,k?jab.release+1:jab.release+7,k?jab.release+7:two-3,lift(last-first));
  const settle=stride(giveStep,[0,0],f,k?cross.release+3:cross.release+14,k?cross.release+14:end-3,lift(last));
  return {x:settle[0],up:-settle[1]};
 });
 const react={...feet,fixedBase:true,oppositeX:feet.oppositeX+approach+give+1.6*flick+6.4*weight,
  oppositeFeet,tilt:-6*flick-19*snap,sink:2.6*weight};
 const struck=f>=one&&f<=jab.release+5||f>=two&&f<=cross.release+9;
 const foe=receiver(other,jab,{pre:ramp(0,one-5,f),post:ramp(cross.release+5,end,f),
  recoil:.42*flick+.85*snap,impact:struck},base,feet.engaged,react);
 foe.squash=f<one?0:f<two?.026*(1-ramp(jab.release,jab.release+3,f)):.054*(1-ramp(cross.release,cross.release+4,f));
 return {poses:[p,foe],point:p.fists[j]};
}
// Both jabs share one motion clock so crossing the beat boundary never resets the lead hand.
function punchPulse(beat,f,recovery,miss,acceleration){
 const release=beat.frame+(miss?0:beat.hold);
 return ramp(beat.frame-2,beat.frame,f)**acceleration*(1-ramp(release,release+recovery,f));
}
function doubleJabStance(base,shape,f,miss){
 const {one,two,step,level,end}=shape;
 const first=punchPulse(one,f,5,miss,1.30),second=punchPulse(two,f,8,miss,1.90);
 const ready=ramp(0,one.frame-7,f)*(1-ramp(two.frame+two.hold+12,end,f));
 const gather=ramp(3,one.frame-2,f)*(1-ramp(one.frame-2,one.frame,f));
 const reload=ramp(one.frame+one.hold,two.frame-2,f)*(1-ramp(two.frame-2,two.frame,f));
 const progress=.44*ramp(2,one.frame-7,f)+.56*ramp(one.frame+one.hold,two.frame-5,f);
 const p=shiftBody(base,step*progress-1.3*gather-reload+2*first+3*second,
  level*ready+1.6*gather+1.9*reload,8*first+14*second-4*gather-3*reload,2.2*first+4.2*second);
 for(let j=0;j<2;j++){
  const ball=base.soles[j](4,2.3),from=j?one.frame+one.hold:2,land=j?two.frame-5:one.frame-7;
  const seated=stride(ball,plus(ball,j?step:.71*step,0),f,from,land,j?2.8:3.4);
  const foot=j?seated:stride(seated,plus(ball,step,0),f,two.frame+two.hold+1,two.frame+two.hold+9,1.8);
  plant(p,base,j,{x:foot[0],y:foot[1],pitch:solePitch(base,j)+(j?8:2)*(first+second)},ready);
 }
 return {p,first,second,ready,gather,reload};
}
function doubleJabRival(base,shape,f,mode,travel){
 const {one,two,end,duck}=shape,block=mode==='guard',miss=mode==='evade';
 const t1=one.frame,t2=two.frame,release=two.frame+two.hold;
 const ready=ramp(0,t1-6,f)*(1-ramp(release+12,end,f));
 const flinch=(b,len)=>f<b.frame?0:1-ramp(b.frame+b.hold,b.frame+b.hold+len,f);
 const a=flinch(one,7),b=flinch(two,14);
 const slip=miss?ramp(t1-11,t1-2,f)*(1-ramp(t2+2,t2+13,f)):0;
 const give=travel*ramp(t1+one.hold,t2-5,f),retreat=miss?29*ramp(t1-12,t1-2,f):0;
 const weight=miss?0:block?.26:1;
 const p=shiftBody(base,give+retreat+weight*(1.3*a+3*b),duck*ready+.7*weight*b,
  -weight*(7*a+16*b)-15*slip);
 for(let j=0;j<2;j++){
  const ball=base.soles[j](4,2.3),escape=miss?29:0;
  const dodge=stride(ball,plus(ball,escape,0),f,j?t1-13:t1-6,j?t1-6:t1-1,miss?3:0);
  const from=j?t1+one.hold:t2+two.hold,land=j?t2-5:t2+two.hold+9;
  const foot=stride(dodge,plus(dodge,travel,0),f,from,land,Math.min(4,Math.abs(travel)*.3));
  plant(p,base,j,{x:foot[0],y:foot[1]+Math.max(0,140.3-ball[1])*ready,pitch:solePitch(base,j)},ready);
  guard(p,base,j,.66*ready);
 }
 if(block){
  const wrist=local(p.head,p.d,p.angle)(14*base.size.head,(6+a+2*b)*base.size.head);
  arm(p,base,0,mix(p.hands[0],wrist,ready),shortest(p.fistAngles[0],-73,ready),p.elbows[0]);
 }
 p.hurt=mode==='yield'&&(a>.35||b>.35)?1:0;p.squash=weight*(.036*a+.075*b);
 return p;
}
function stageDoubleJab(base,other,beats,end){
 const [one,two]=beats,armSpan=armLengths(base,0).reduce((x,y)=>x+y)+8.5*base.glove;
 const dy=mark(other,'head')[1]-base.shoulders[0][1];
 const level=clamp(dy*.20,-4,6),duck=clamp(-.66*armSpan-dy+level,0,16);
 const shape={one,two,end,level,duck,step:18*base.size.leg};
 // Put the pair in range for the first full extension. The opponent takes
 // the ground won by the second jab and recovers at that new position.
 const offsetAt=beat=>{
  const {p}=doubleJabStance(base,shape,beat.frame,false),foe=doubleJabRival(other,shape,beat.frame,'yield',0);
  const target=mark(foe,'head'),shoulder=p.shoulders[0],y=target[1]-shoulder[1];
  return shoulder[0]+Math.sqrt(Math.max(1,armSpan*armSpan-y*y))-target[0];
 };
 const start=offsetAt(one);
 shape.other=movePose(other,start);shape.travel=offsetAt(two)-start;
 const aims=mode=>beats.map(beat=>{
  const foe=doubleJabRival(shape.other,shape,beat.frame,mode,shape.travel);
  return mode==='guard'?foe.fists[0]:mark(foe,'head');
 });
 shape.clean=aims('yield');shape.block=aims('guard');
 return shape;
}
function doubleJabExchange(base,shape,f,mode){
 const miss=mode==='evade',{p,first,second,ready,gather,reload}=doubleJabStance(base,shape,f,miss);
 const foe=doubleJabRival(shape.other,shape,f,mode,shape.travel);
 const drive=first+second,face=local(p.head,p.d,p.angle);
 const far=mix(p.hands[1],face(20.5*p.size.head,6.5*p.size.head),ready);
 arm(p,base,1,far,shortest(p.fistAngles[1],-66,ready),p.elbows[1]);
 const between=ramp(shape.one.frame,shape.one.frame+shape.one.hold+5,f);
 const pocket=face((4+3*between)*p.size.head,(10-2*between)*p.size.head);
 const tuck=ramp(shape.one.frame+shape.one.hold,shape.one.frame+shape.one.hold+5,f)*(1-second);
 const home=plus(mix(p.hands[0],pocket,ready),-2*gather-2*reload-(mode==='guard'?7:2)*tuck*ready,1.3*gather+reload);
 // Frame 26 changes the active beat. The returning glove has already
 // reached its forward guard before the second target becomes active.
 const aim=(mode==='guard'?shape.block:shape.clean)[f<=shape.one.frame+shape.one.hold+5?0:1];
 const angle=angleOf(p.shoulders[0],aim),wrist=polar(aim,-8.5*p.glove,angle);
 const goal=mix(home,wrist,drive),align=ramp(.55,1,drive);
 const bearing=shortest(shortest(p.fistAngles[0],-56,ready),angle,drive);
 arm(p,base,0,goal,bearing,p.elbows[0],1,align);
 p.hands[0]=mix(p.hands[0],goal,align);
 p.fists[0]=dotTip(p.hands[0],p.d,bearing,8.5*p.glove);
 p.frontArm=0;p.handDrive=[drive,0];p.drive=drive;p.grip=base.grip*(1-.92*ready);
 if(f>shape.two.frame+shape.two.hold+12){
  const rests=[movePose(base,shape.step),movePose(shape.other,shape.travel+(miss?29:0))];
  if(f===shape.end)return {poses:rests,point:rests[0].fists[0]};
  for(const [i,actor] of [p,foe].entries()){
   for(const key of ['elbows','hands','fists','knees']){
    actor[key]=actor[key].map((pt,j)=>mix(rests[i][key][j],pt,ready));
   }
  }
 }else if(f===0)return {poses:[base,shape.other],point:base.fists[0]};
 return {poses:[p,foe],point:p.fists[0]};
}

// Both fighters keep the ground gained between contacts. Schedule the soles in
// turn so each new punch starts with a planted load, including after a miss.
function ropeSteps(p,base,shape,offsets,f,pitch,ready){
 let from=0;
 const balls=base.soles.map(sole=>sole(4,2.3));
 for(let i=0;i<shape.steps.length;i++){
  const [start,end]=shape.steps[i],to=offsets[i],dx=to-from,mid=(start+end)/2;
  if(dx){
   for(let j=0;j<2;j++){
    const first=dx*base.d>0?j===0:j===1,home=base.soles[j](4,2.3);
    const liftoff=first?start:mid,landing=first?mid:end,t=clamp((f-liftoff)/(landing-liftoff),0,1);
    balls[j]=plus(home,from+dx*smooth(t),-Math.min(3.4,.24*Math.abs(dx))*Math.sin(Math.PI*t));
   }
  }
  if(f<end)break;
  from=to;
 }
 for(const [j,ball] of balls.entries()){
  plant(p,base,j,{x:ball[0],y:ball[1]+Math.max(0,140.3-base.soles[j](4,2.3)[1])*ready,
   pitch:solePitch(base,j)+(j?1:.4)*pitch},ready);
 }
}
function ropePosition(shape,offsets,f){
 let from=0;
 for(const [i,[start,end]] of shape.steps.entries()){
  if(f<end)return from+(offsets[i]-from)*ramp(start,end,f);
  from=offsets[i];
 }
 return from;
}
function ropeStance(base,shape,f,miss){
 const {hits,levels,end,steps}=shape,[jab,body,hook]=hits;
 const ready=ramp(0,15,f)*(1-ramp(hook.frame+hook.hold+12,end-2,f));
 const drives=hits.map((b,i)=>punchPulse(b,f,[6,7,11][i],miss,[1.38,1.40,1.48][i]));
 const loads=hits.map((b,i)=>ramp(steps[i+1][0],b.frame-2,f)*(1-ramp(b.frame-2,b.frame,f)));
 const [a,b,c]=drives,[wa,wb,wc]=loads,back=ramp(0,steps[0][1],f)*(1-ramp(...steps[1],f));
 const level=levels[0]+(levels[1]-levels[0])*ramp(...steps[2],f)+(levels[2]-levels[1])*ramp(...steps[3],f);
 const x=ropePosition(shape,shape.advance,f);
 const p=shiftBody(base,x-2.4*wa-2*wb-4.7*wc+2*a+3*b+4*c,
  level*ready+1.4*back+1.8*wa+3.2*wb+2.8*wc+1.3*b,
  -6*back-6*wa-7*wb-13*wc+9*a+9*b+12*c,-2*wa+3*wb-5*wc+3*a-4*b+5*c);
 p.pelvis+=-4*wa+4*wb-7*wc+4*a-5*b+8*c;p.belt=local(p.hip,p.d,p.pelvis);
 p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 ropeSteps(p,base,shape,shape.advance,f,7*a+10*b+16*c,ready);
 return {p,ready,drives};
}
function ropeRival(base,shape,f,mode){
 const {hits,end}=shape,[jab,body,hook]=hits,block=mode==='guard',miss=mode==='evade';
 const ready=ramp(0,16,f)*(1-ramp(hook.frame+hook.hold+12,end-2,f));
 const [a,b,c]=hits.map((h,i)=>miss||f<h.frame?0:1-ramp(h.frame+h.hold,h.frame+h.hold+[8,11,17][i],f));
 const brace=block?.20:1,dodge=miss?ramp(jab.frame-15,jab.frame-4,f)*(1-ramp(hook.frame+2,hook.frame+15,f)):0;
 const steps=miss?shape.escape:shape.give,x=ropePosition(shape,steps,f);
 const p=shiftBody(base,x+brace*(1.2*a+1.5*b+4.5*c),shape.duck*ready+brace*(4.6*b-.8*c),
  brace*(-8*a+13*b-18*c)-14*dodge,brace*(2*b+5*c));
 p.angle-=brace*(3*a+14*c);p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
 ropeSteps(p,base,shape,steps,f,0,ready);
 for(let j=0;j<2;j++)guard(p,base,j,.66*ready);
 if(block){
  const low=ramp(jab.frame+jab.hold,body.frame-4,f)*(1-ramp(body.frame+body.hold,hook.frame-5,f));
  const face=local(p.head,p.d,p.angle)(15*p.size.head,6*p.size.head);
  const elbow=p.elbows[0];
  arm(p,base,0,mix(p.hands[0],mix(face,torsoPoint(p,15,-18),low),ready),shortest(p.fistAngles[0],-66,ready),elbow);
  p.elbows[0]=mix(elbow,p.elbows[0],ready);
 }else if(!miss)bodyImpactGuard(p,base,{bodyFold:b},arm);
 p.hurt=Number(!block&&Math.max(a,b,c)>.25);p.squash=brace*(.03*a+.068*b+.067*c);
 return p;
}
function stageRopeBreak(base,other,skill){
 const [back,...hits]=skill.beats,[jab,body,hook]=hits;
 const shape={hits,end:skill.count-1,levels:[0,0,0],advance:[0,0,0,0,0],give:[0,0,0,0,0],
  duck:clamp(base.hip[1]-other.hip[1]-4,0,19),
  steps:[[1,back.frame],[back.frame,jab.frame-3],[jab.frame+jab.hold,body.frame-3],
   [body.frame+body.hold,hook.frame-3],[hook.frame+hook.hold+1,hook.frame+hook.hold+18]]};
 const targets=(rival,mode)=>hits.map((b,i)=>{
  const p=ropeRival(rival,shape,b.frame,mode);
  if(mode==='guard')return i===1?mix(p.elbows[0],p.hands[0],.68):p.fists[0];
  return i===1?torsoPoint(p,12,-19):mark(p,'head');
 });
 const marks=targets(other,'yield');
 const gaps=hits.map((b,i)=>{
  const shoulder=()=>ropeStance(base,shape,b.frame,false).p.shoulders[b.hand],goal=marks[i];
  shape.levels[i]=clamp(.45*(goal[1]-shoulder()[1]),-13,Math.min(i===1?8:12,121-base.hip[1]));
  const joint=shoulder(),length=armLengths(base,b.hand).reduce((x,y)=>x+y)*[.96,.82,.76][i]+8.5*(b.hand?.90:base.glove);
  return joint[0]+Math.sqrt(Math.max(1,length*length-(goal[1]-joint[1])**2))-goal[0];
 });
 const scale=base.size.leg;
 shape.advance[0]=-18*scale;shape.advance[1]=10*scale;
 shape.give[0]=shape.give[1]=-7*other.size.leg;
 for(let i=1;i<hits.length;i++){
  const step=Math.max(5*scale,3.5*other.size.leg+gaps[i-1]-gaps[i]);
  shape.advance[i+1]=shape.advance[i]+step;
  shape.give[i+1]=shape.give[i]+step+gaps[i]-gaps[i-1];
 }
 shape.advance[4]=shape.advance[3];shape.give[4]=shape.give[3]+10*other.size.leg;
 shape.escape=shape.give.map((v,i)=>v+(i?32:0));
 shape.other=movePose(other,shape.advance[1]+gaps[0]-shape.give[1]);
 shape.clean=targets(shape.other,'yield');shape.block=targets(shape.other,'guard');
 shape.shoulders=hits.map(b=>ropeStance(base,shape,b.frame,false).p.shoulders[b.hand]);
 return shape;
}
function ropeExchange(base,shape,beat,f,mode){
 const miss=mode==='evade',{p,ready,drives}=ropeStance(base,shape,f,miss);
 const foe=ropeRival(shape.other,shape,f,mode),marks=mode==='guard'?shape.block:shape.clean;
 const face=local(p.head,p.d,p.angle),scale=p.size.arm;
 for(let j=0;j<2;j++){
  const i=j?1:(f<=shape.hits[0].frame+shape.hits[0].hold+6?0:2),hook=i===2;
  const root=p.shoulders[j],drive=drives[i],joint=shape.shoulders[i],goal=marks[i],hit=shape.hits[i];
  const chamber=ramp(shape.steps[i+1][0],hit.frame-2,f)*(1-ramp(hit.frame,hit.frame+(miss?1:hit.hold+1),f));
  const angle=angleOf(joint,goal)+(hook?7:0),tip=8.5*(j?.90:p.glove),end=polar(goal,-tip,angle);
  const cover=mix(p.hands[j],face((j?20:6)*p.size.head,(j?6:10)*p.size.head),ready);
  // Resolve the two links along a shoulder-centred arc. A straight wrist
  // blend through the shoulder makes the rear arm collapse during its load.
  const start=shortest(angleOf(root,cover),hook?-112:j?73:-65,chamber);
  const radius=dist(root,cover)+(15*scale-dist(root,cover))*chamber;
  const wrist=polar(root,radius+(dist(joint,end)-radius)*drive,shortest(start,angleOf(joint,end),drive));
  const [u,v]=armLengths(base,j),hand=limited(root,wrist,u+v-.01);
  p.elbows[j]=bendJoint(root,hand,u,v,base.elbows[j],1,true);p.hands[j]=hand;
  p.fistAngles[j]=shortest(shortest(p.fistAngles[j],j?-60:-53,ready),angle,drive);
  p.fists[j]=dotTip(hand,p.d,p.fistAngles[j],tip);
 }
 p.handDrive=[Math.max(drives[0],drives[2]),drives[1]];p.drive=p.handDrive[0];p.frontArm=0;
 p.grip=base.grip*(1-.92*ready);
 const i=shape.hits.indexOf(beat);
 return {poses:[p,foe],point:p.fists[beat.hand],contactMark:i>=0&&f>=beat.frame&&!miss?marks[i]:undefined};
}

// The four drawings share a stance clock, so the returning hand can load
// the next drawing before the studio switches its active contact marker.
function bellStance(base,shape,f,miss){
 const {hits,steps,levels,end}=shape,last=hits[3];
 const ready=ramp(0,hits[0].frame-5,f)*(1-ramp(last.frame+last.hold+12,end-1,f));
 const drives=hits.map((b,i)=>punchPulse(b,f,[7,8,8,14][i],miss,i===3?1.55:1.35));
 const loads=hits.map((b,i)=>{
  const start=steps[i][0],set=b.frame-(i===3?8:4);
  return (.87*ramp(start,set,f)+.13*ramp(set,b.frame-2,f))*(1-ramp(b.frame-2,b.frame,f));
 });
 const [a,b,c,d]=drives,[wa,wb,wc,wd]=loads;
 const x=ropePosition(shape,shape.advance,f),level=ropePosition(shape,levels,f);
 const p=shiftBody(base,x-2*wa-3*wb-2.5*wc-3.5*wd+2*a+3*b+3*c+4*d,
  level*ready+1.5*wa+2*wb+3.6*wc+7.2*wd-4*d,
  -5*wa-10*wb-8*wc+9*wd+8*a+12*b+8*c-12*d,
  -2*wa+4*wb-3*wc+4*wd+3*a-5*b+4*c-6*d);
 p.pelvis+=-3*wa+5*wb-5*wc+6*wd+4*a-7*b+6*c-8*d;
 p.belt=local(p.hip,p.d,p.pelvis);p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 ropeSteps(p,base,shape,shape.advance,f,5*a+10*b+7*c+17*d,ready);
 return {p,ready,drives};
}
function bellRival(base,shape,f,mode){
 const {hits,end}=shape,[jab,hook,body,upper]=hits,block=mode==='guard',miss=mode==='evade';
 const ready=ramp(0,jab.frame-5,f)*(1-ramp(upper.frame+upper.hold+12,end-1,f));
 const [a,b,c,d]=hits.map((h,i)=>miss||f<h.frame?0:1-ramp(h.frame+h.hold,h.frame+h.hold+[6,7,10,18][i],f));
 const give=block?.17:1,offsets=miss?shape.escape:shape.give;
 const x=ropePosition(shape,offsets,f);
 const p=shiftBody(base,x+give*(a+2*b+1.5*c+5*d),shape.duck*ready+give*(5*c-5*d),
  give*(-6*a-13*b+13*c-22*d)-(miss?13*ready:0),give*(4*b+2*c-4*d));
 p.angle-=give*(4*a+9*b+11*d);p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
 ropeSteps(p,base,shape,offsets,f,0,ready);
 for(let j=0;j<2;j++)guard(p,base,j,.60*ready);
 if(block){
  const low=ramp(hook.frame+hook.hold,body.frame-3,f)*(1-ramp(body.frame+body.hold,upper.frame-8,f));
  const face=local(p.head,p.d,p.angle)(15*p.size.head,7*p.size.head);
  const elbow=p.elbows[0],cover=mix(face,torsoPoint(p,15,-18),low);
  arm(p,base,0,mix(p.hands[0],cover,ready),shortest(p.fistAngles[0],-64,ready),elbow);
  p.elbows[0]=mix(elbow,p.elbows[0],ready);
 }else if(!miss)bodyImpactGuard(p,base,{bodyFold:c},arm);
 p.squash=give*(.025*a+.045*b+.075*c+.052*d);p.hurt=Number(!block&&Math.max(a,b,c,d)>.23);
 return p;
}
function stageLastBell(base,other,skill){
 const hits=skill.beats,end=skill.count-1,upper=hits[3];
 const steps=hits.map((b,i)=>[i?hits[i-1].frame+hits[i-1].hold:1,b.frame-(i===3?8:4)]);
 steps.push([upper.frame+upper.hold+2,upper.frame+upper.hold+19]);
 const shape={hits,steps,end,advance:[0,0,0,0,0],give:[0,0,0,0,0],levels:[0,0,0,0,0],duck:clamp(base.hip[1]-other.hip[1]-4,0,18)};
 const marks=(rival,mode)=>hits.map(b=>{
  const p=bellRival(rival,shape,b.frame,mode);
  if(mode==='guard')return b.kind==='body'?mix(p.elbows[0],p.hands[0],.68):p.fists[0];
  return b.kind==='body'?torsoPoint(p,12,-19):mark(p,b.kind==='upper'?'jaw':'head');
 });
 const goals=marks(other,'yield');
 const gaps=hits.map((b,i)=>{
  const root=()=>bellStance(base,shape,b.frame,false).p.shoulders[b.hand],target=goals[i],dy=target[1]-root()[1];
  shape.levels[i]=clamp(i===3?dy+5:dy*.52,-14,Math.min(16,124-base.hip[1]));
  const shoulder=root(),bearing=i===3?-78:angleOf(shoulder,target);
  const wrist=polar(target,-8.5*(b.hand?.9:base.glove),bearing);
  const reach=armLengths(base,b.hand).reduce((a,b)=>a+b)*[.96,.77,.83,.78][i];
  return shoulder[0]+Math.sqrt(Math.max(1,reach*reach-(wrist[1]-shoulder[1])**2))-wrist[0];
 });
 // The opening three hits share pocket range. A shorter arm can meet a
 // nearer mark by folding; chasing its maximum reach would force both feet
 // through an entire extra stride between the hook and the body drawing.
 const pocket=Math.min(...gaps.slice(0,3));
 for(let i=0;i<3;i++)gaps[i]=Math.min(gaps[i],pocket+4);
 shape.advance[0]=6*base.size.leg;
 for(let i=1;i<4;i++){
  const difference=gaps[i]-gaps[i-1],step=Math.max(2.5*base.size.leg,2.5-difference);
  shape.advance[i]=shape.advance[i-1]+step;shape.give[i]=shape.give[i-1]+step+difference;
 }
 shape.levels[4]=shape.levels[3];shape.advance[4]=shape.advance[3];shape.give[4]=shape.give[3]+10*other.size.leg;
 shape.escape=shape.give.map(v=>v+35*other.size.leg);
 shape.other=movePose(other,shape.advance[0]+gaps[0]);shape.clean=marks(shape.other,'yield');shape.block=marks(shape.other,'guard');
 shape.shoulders=hits.map(b=>bellStance(base,shape,b.frame,false).p.shoulders[b.hand]);
 shape.aim={};
 for(const [mode,marks] of [['yield',shape.clean],['guard',shape.block]]){
  shape.aim[mode]=marks.map((goal,i)=>{
   const j=hits[i].hand,joint=shape.shoulders[i],line=angleOf(joint,goal),tip=8.5*(j?.9:base.glove);
   let bearing=i===3?-78:line+(i===1?6:0);
   // Rotate the knuckles about a close guard without folding the wrist
   // inside the minimum radius of the two arm links.
   const [u,v]=armLengths(base,j),nominal=dist(joint,polar(goal,-tip,bearing));
   const reach=clamp(nominal,Math.abs(u-v)+.03,u+v-.03),gap=dist(joint,goal);
   if(Math.abs(reach-nominal)>.001&&gap>.01){
    const side=Math.sin((bearing-line)*RAD)<0?-1:1;
    bearing=line+side*Math.acos(clamp((gap*gap+tip*tip-reach*reach)/(2*gap*tip),-1,1))/RAD;
   }
   const end=polar(goal,-tip,bearing);
   return {bearing,radius:dist(joint,end),angle:angleOf(joint,end)};
  });
 }
 return shape;
}
function bellExchange(base,shape,beat,f,mode){
 const miss=mode==='evade',{p,ready,drives}=bellStance(base,shape,f,miss);
 const foe=bellRival(shape.other,shape,f,mode),marks=mode==='guard'?shape.block:shape.clean;
 const face=local(p.head,p.d,p.angle);
 for(let j=0;j<2;j++){
  const first=shape.hits[j],i=f<=first.frame+first.hold+8?j:j+2;
  const root=p.shoulders[j],drive=drives[i],aim=shape.aim[mode==='guard'?'guard':'yield'][i];
  const tip=8.5*(j?.9:p.glove),[u,v]=armLengths(base,j);
  const cover=mix(p.hands[j],face((j?21:6)*p.size.head,(j?6:10)*p.size.head),ready);
  const low=i===3?plus(p.hip,17*p.size.arm,0):polar(root,[14,17,13][i]*p.size.arm,[-75,-116,85][i]);
  const h=shape.hits[i],release=h.frame+(miss?0:h.hold);
  const chamber=ramp(shape.steps[i][0],h.frame-(i===3?7:3),f)*(1-ramp(h.frame,release+7,f));
  const angle=shortest(angleOf(root,cover),angleOf(root,low),chamber);
  const radius=dist(root,cover)+(dist(root,low)-dist(root,cover))*chamber;
  const span=clamp(radius+(aim.radius-radius)*drive,Math.abs(u-v)+.02,u+v-.02);
  const hand=polar(root,span,shortest(angle,aim.angle,drive));
  p.elbows[j]=bendJoint(root,hand,u,v,base.elbows[j],1,true);p.hands[j]=hand;
  p.fistAngles[j]=shortest(shortest(p.fistAngles[j],j?-61:-50,ready),aim.bearing,drive);
  p.fists[j]=dotTip(hand,p.d,p.fistAngles[j],tip);
 }
 p.frontArm=0;p.handDrive=[Math.max(drives[0],drives[2]),Math.max(drives[1],drives[3])];
 p.drive=p.handDrive[0];p.grip=base.grip*(1-.94*ready);
 return {poses:[p,foe],point:p.fists[beat.hand],contactMark:f>=beat.frame&&!miss?marks[shape.hits.indexOf(beat)]:undefined};
}

// Both hands run continuously through the cut between beats. Only the tracked contact changes.
function bodyUpperStance(base,shape,f,miss){
 const {body,upper,end,advance}=shape;
 const first=punchPulse(body,f,8,miss,1.35),second=punchPulse(upper,f,12,miss,1.42);
 const release=body.frame+(miss?0:body.hold),loadedAt=upper.frame-2;
 const ready=ramp(0,body.frame-6,f)*(1-ramp(upper.frame+upper.hold+12,end,f));
 const wind=ramp(1,body.frame-2,f),unload=ramp(body.frame-2,body.frame,f);
 const transfer=ramp(release,loadedAt,f),rise=ramp(loadedAt,upper.frame,f);
 const load=wind*(1-unload),dip=(.15*unload+.85*transfer)*(1-rise);
 const entry=advance*ramp(release+1,loadedAt-3,f);
 const level=(shape.bodyDrop+(shape.upperDrop-shape.bodyDrop)*transfer)*ready;
 // The same-side hook rewinds the near shoulder, then swings it across at cheek height.
 const hook=shape.headHook;
 const p=shiftBody(base,entry-3.7*load+3.8*first-(hook?4.5:1.6)*dip+(hook?4.5:2.7)*second,
  level+3.8*load+1.8*first+(hook?1.5:6.4)*dip-(hook?.6:2.5)*second,
  -12*load+8*first+(hook?-13:8)*dip+(hook?9:-10)*second,
  -4*load+4.5*first+(hook?-5:3)*dip+(hook?5.7:-5.2)*second);
 p.pelvis+=-6*load+6.8*first+(hook?-6:5)*dip+(hook?7:-8)*second;
 p.belt=local(p.hip,p.d,p.pelvis);p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 for(let j=0;j<2;j++){
  const ball=base.soles[j](4,2.3);
  const from=j?upper.frame+upper.hold+2:release+1,to=j?upper.frame+upper.hold+13:loadedAt-3;
  const foot=stride(ball,plus(ball,advance,0),f,from,to,Math.min(3.4,Math.abs(advance)*.3));
  plant(p,base,j,{x:foot[0],y:foot[1],pitch:solePitch(base,j)+(j?19*second:6*first)},ready);
 }
 return {p,first,second,wind,load,dip,ready,transfer};
}
function bodyUpperRival(base,shape,f,mode){
 const {body,upper,end,give}=shape,block=mode==='guard',miss=mode==='evade',clean=!block&&!miss;
 const ready=ramp(0,body.frame-7,f)*(1-ramp(upper.frame+upper.hold+10,end,f));
 const flinch=(b,tail)=>f<b.frame?0:1-ramp(b.frame+b.hold,b.frame+b.hold+tail,f);
 const fold=clean?flinch(body,13):0,lift=clean?flinch(upper,14):0;
 const brace=ramp(3,body.frame-3,f)*(1-ramp(upper.frame+4,upper.frame+14,f));
 const high=ramp(body.frame+body.hold+1,upper.frame-4,f);
 const retreat=miss?30:0,late=clean?7:0;
 const x=retreat*ramp(3,body.frame-3,f)+give*ramp(body.frame+body.hold+1,upper.frame-4,f)+late*ramp(upper.frame+upper.hold,end-10,f);
 const cushion=block?.7*flinch(body,7)+1.6*flinch(upper,8):0;
 const hook=shape.headHook;
 const p=shiftBody(base,x+(hook?4.5:2.2)*lift+cushion-(block?4.5*brace*(1-high):0),shape.duck*ready+4.2*fold-(hook?.8:4)*lift+1.4*(block?brace:0),
  12*fold-(hook?13:18)*lift-(miss?14*brace:0)-cushion,2.1*fold+(hook?5*lift:0));
 p.angle-=(hook?19:6)*lift;p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
 for(let j=0;j<2;j++){
  const home=base.soles[j](4,2.3),r=body.frame+body.hold;
  const out=stride(home,plus(home,retreat,0),f,j?3:10,j?12:body.frame-3,miss?3:0);
  const gather=stride(out,plus(out,give,0),f,j?r:r+7,j?r+8:upper.frame-3,Math.min(3,Math.abs(give)*.3));
  const finish=stride(gather,plus(gather,late,0),f,upper.frame+upper.hold+(j?1:7),upper.frame+upper.hold+(j?9:16),late?.3*late:0);
  plant(p,base,j,{x:finish[0],y:finish[1]+Math.max(0,140.3-home[1])*ready,pitch:solePitch(base,j)},ready);
  guard(p,base,j,.58*ready);
 }
 if(block&&brace){
  const rib=torsoPoint(p,15,-18),jaw=local(p.head,p.d,p.angle)(15*p.size.head,9*p.size.head);
  const rest=p.elbows[0];
  arm(p,base,0,mix(p.hands[0],mix(rib,jaw,high),brace),shortest(p.fistAngles[0],-64,brace),rest);
  p.elbows[0]=mix(rest,p.elbows[0],brace);
 }
 bodyImpactGuard(p,base,{bodyFold:fold},arm);
 p.hurt=Number(Math.max(fold,lift)>.24);p.squash=.075*fold+.049*lift;
 return p;
}
function stageBodyUpper(base,other,skill){
 const [body,upper]=skill.beats,shape={body,upper,headHook:upper.kind==='hook',end:skill.count-1,bodyDrop:0,upperDrop:0,
  duck:clamp(base.hip[1]-other.hip[1]-5,0,16),advance:0,give:0};
 const targets=(rival,mode)=>skill.beats.map((beat,j)=>{
  const p=bodyUpperRival(rival,shape,beat.frame,mode);
  return mode==='guard'?(j?p.fists[0]:mix(p.elbows[0],p.hands[0],.68)):(j?mark(p,shape.headHook?'head':'jaw'):torsoPoint(p,12,-19));
 });
 const marks=targets(other,'yield');
 const gaps=skill.beats.map((beat,j)=>{
  const hand=beat.hand,shoulder=()=>bodyUpperStance(base,shape,beat.frame,false).p.shoulders[hand];
  const target=marks[j],dy=target[1]-shoulder()[1];
  shape[j?'upperDrop':'bodyDrop']=clamp(j?dy+4:.45*dy,-12,Math.min(j?16:12,124-base.hip[1]));
  const joint=shoulder(),angle=j&&!shape.headHook?-76:angleOf(joint,target),wrist=polar(target,-8.5*(hand?.9:base.glove),angle);
  const span=armLengths(base,hand).reduce((a,b)=>a+b)*.84;
  const dx=Math.sqrt(Math.max((.35*span)**2,span*span-(wrist[1]-joint[1])**2));
  return joint[0]+dx-wrist[0];
 });
 shape.advance=clamp(7+gaps[0]-gaps[1],6,22)*base.size.leg;
 shape.give=shape.advance+gaps[1]-gaps[0];
 shape.other=movePose(other,gaps[0]);shape.clean=targets(shape.other,'yield');shape.block=targets(shape.other,'guard');
 return shape;
}
// One wrist draws both arcs. Its return from the ribs is also the wind-up for the high hook.
function bodyHeadExchange(base,shape,beat,f,mode){
 const miss=mode==='evade',foe=bodyUpperRival(shape.other,shape,f,mode);
 const {p,first,second,load,ready,transfer}=bodyUpperStance(base,shape,f,miss);
 const targets=mode==='guard'?shape.block:shape.clean,scale=p.size.arm,shoulder=p.shoulders[0];
 const highPocket=transfer*(1-ramp(shape.upper.frame,shape.upper.frame+10,f));
 const face=local(p.head,p.d,p.angle),farElbow=p.elbows[1],rest=p.elbows[0];
 arm(p,base,1,mix(p.hands[1],face(20*p.size.head,6*p.size.head),ready),shortest(p.fistAngles[1],-62,ready),farElbow);
 p.elbows[1]=mix(farElbow,p.elbows[1],ready);
 const cover=mix(p.hands[0],face(6*p.size.head,11*p.size.head),ready);
 const low=plus(shoulder,-8*scale,10*scale);
 const high=[shoulder[0]-10*scale,clamp(targets[1][1]+3*scale,shoulder[1]-16*scale,shoulder[1]+2*scale)];
 const home=mix(mix(cover,low,load),high,highPocket);
 const bodyAngle=angleOf(shoulder,targets[0])-5,headAngle=angleOf(shoulder,targets[1])+7;
 const tip=8.5*p.glove;
 const lowPath=curve(home,polar(targets[0],-tip,bodyAngle),first,[-3*scale,6*scale]);
 const wrist=curve(lowPath,polar(targets[1],-tip,headAngle),second,[0,-11*scale]);
 const tucked=shortest(shortest(p.fistAngles[0],-54,ready),-76,highPocket);
 arm(p,base,0,wrist,shortest(shortest(tucked,bodyAngle,first),headAngle,second),rest,1,0,-16);
 const staged=mix(mix(rest,p.elbows[0],ready),plus(shoulder,-13*scale,4*scale),highPocket*(1-first));
 const chord=relative(shoulder,p.hands[0]),hinge=mix(shoulder,p.hands[0],.40);
 p.elbows[0]=mix(staged,plus(hinge,-.32*chord[1],.32*chord[0]),second);
 const drive=Math.max(first,second);
 p.drive=drive;p.frontArm=0;p.handDrive=[drive,0];p.grip=base.grip*(1-.91*Math.max(load,highPocket,drive));
 const target=beat.kind==='body'?targets[0]:targets[1];
 return {poses:[p,foe],point:p.fists[0],contactMark:f>=beat.frame&&!miss?target:undefined};
}
function bodyUpperExchange(base,shape,beat,f,mode){
 const miss=mode==='evade',foe=bodyUpperRival(shape.other,shape,f,mode);
 const {p,first,second,wind,load,dip,ready,transfer}=bodyUpperStance(base,shape,f,miss);
 const marks=mode==='guard'?shape.block:shape.clean,face=local(p.head,p.d,p.angle);
 for(let j=0;j<2;j++){
  const drive=j?second:first,tip=8.5*(j?.90:p.glove);
  const rest=p.elbows[j],target=marks[j],shoulder=p.shoulders[j];
  const cover=face((j?20:6)*p.size.head,(j?6:11)*p.size.head);
  const chamber=j?plus(p.hip,21*p.size.arm,-4*p.size.torso):plus(shoulder,-7*p.size.arm,9*p.size.arm);
  const pocket=j?(.22*first+.96*transfer)*(1-ramp(shape.upper.frame,shape.upper.frame+4,f)):
   wind*(1-ramp(shape.body.frame,shape.body.frame+4,f));
  const home=mix(mix(p.hands[j],cover,.93*ready),chamber,pocket);
  const bearing=j?-76:angleOf(shoulder,target)-5,wrist=polar(target,-tip,bearing);
  const path=curve(home,wrist,drive,j?[2*p.size.arm,8*p.size.arm]:[-3*p.size.arm,5*p.size.arm]);
  const tucked=shortest(shortest(p.fistAngles[j],j?-60:-52,ready),j?-33:-42,pocket);
  const angle=shortest(tucked,bearing,drive);
  arm(p,base,j,path,angle,rest,1,0,-11);
  p.elbows[j]=mix(rest,p.elbows[j],ready);
  if(j){
   // At the low rear pocket the forearm turns toward the viewer. Keep its
   // outer edge visible beyond the torso without changing the arm's layer.
   const outer=plus(p.hip,15*p.size.arm,-3*p.size.torso);
   p.elbows[j]=mix(p.elbows[j],outer,pocket*(1-drive));
  }
 }
 p.frontArm=0;p.drive=first;p.handDrive=[first,second];p.grip=base.grip*(1-.91*Math.max(first,second,load,dip));
 const target=marks[beat.hand];
 return {poses:[p,foe],point:p.fists[beat.hand],contactMark:f>=beat.frame&&!miss?target:undefined};
}
function bodyShotRival(base,beat,f,mode){
 const h=beat.frame,r=h+beat.hold,end=beat.end;
 const miss=mode==='evade',block=mode==='guard',hit=!miss&&!block;
 const shift=(miss?23:hit?5:0)*base.size.leg;
 if(f===0||f===end)return movePose(base,f===0?0:shift);
 const ready=ramp(0,8,f)*(1-ramp(r+15,end,f));
 const defend=ramp(h-13,h-3,f)*(1-ramp(r+4,r+17,f));
 const clean=hit&&f>=h,flinch=clean?(1-ramp(r+4,r+15,f)):0;
 const fold=flinch*(.27+.73*ramp(r,r+4,f));
 const brace=block?defend:0;
 const sway=miss?defend:0;
 const start=miss?h-18:r+3,mid=miss?h-10:r+9,finish=miss?h-3:r+16;
 const x=shift*ramp(start,finish,f);
 const p=shiftBody(base,x+2*fold,1.3*ready+4.8*fold+.9*brace,18*fold-7*sway+4*brace,1.6*fold);
 for(let j=0;j<2;j++){
  const ball=base.soles[j](4,2.3);
  const step=stride(ball,plus(ball,shift,0),f,j?start:mid,j?mid:finish,shift?Math.min(4.8,.30*shift):0);
  const pitch=solePitch(base,j);
  plant(p,base,j,{x:step[0],y:step[1]+Math.max(0,140.4-ball[1])*ready,pitch:pitch*(1-ready)},ready);
  guard(p,base,j,(j?.65:.38)*ready);
 }
 if(brace){
  // Put the visible forearm across the chest before the strike arrives.
  const j=0,elbow=p.elbows[j],wrist=torsoPoint(p,14,-17);
  arm(p,base,j,mix(p.hands[j],wrist,brace),shortest(p.fistAngles[j],-66,brace),torsoPoint(p,16,-5));
  p.elbows[j]=mix(elbow,p.elbows[j],brace);
 }
 bodyImpactGuard(p,base,{bodyFold:fold},arm);
 p.squash=base.squash+.044*fold;p.hurt=clean&&f<=r+10?1:0;
 return p;
}
function bodyShotTorso(base,ready,coil,drive,drop){
 const p=shiftBody(base,-3.4*coil+4.5*drive,drop*ready+3.6*coil,
  -9*coil+10*drive,-2*coil-3.6*drive);
 const j=1;
 p.shoulders[j]=plus(p.shoulders[j],-4.5*coil+4*drive,1.6*coil);
 p.pelvis+=-5*coil+4*drive;p.belt=local(p.hip,p.d,p.pelvis);
 p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 return p;
}
function bodyShotRange(base,other,q){
 const beat=q.beat,foe=bodyShotRival(other,beat,beat.frame,'yield');
 const target=mark(foe,'rib'),[up,low]=armLengths(base,1),tip=8.5*.90;
 const span=.90*(up+low)+tip;
 const dy=target[1]-bodyShotTorso(base,1,0,1,0).shoulders[1][1];
 const drop=dy-clamp(dy-5,-.69*span,.62*span);
 const actor=bodyShotTorso(base,1,0,1,drop);
 const height=target[1]-actor.shoulders[1][1];
 const gap=actor.shoulders[1][0]+Math.sqrt(Math.max(1,span*span-height*height))-target[0];
 return {actor:movePose(base,-gap/2),rival:movePose(other,gap/2),drop,aim:plus(target,gap/2,0)};
}
function bodyShot(range,beat,f,mode){
 const {actor:base,rival,drop,aim}=range,h=beat.frame,r=h+beat.hold,end=beat.end;
 const foe=bodyShotRival(rival,beat,f,mode),j=1;
 if(f===0||f===end)return {poses:[base,foe],point:base.fists[j]};
 const ready=ramp(0,h-7,f)*(1-ramp(r+13,end,f));
 const snap=ramp(h-2,h,f)**1.65,coil=ramp(3,h-6,f)*(1-snap);
 const drive=snap*(1-ramp(r,r+7,f)),turn=snap*(1-ramp(r+3,r+18,f));
 const p=bodyShotTorso(base,ready,coil,turn,drop);
 for(let k=0;k<2;k++){
  const ball=base.soles[k](4,2.3),homePitch=solePitch(base,k);
  plant(p,base,k,{x:ball[0],y:ball[1]+Math.max(0,140.4-ball[1])*ready,
   pitch:homePitch*(1-ready)+(k?16:4)*turn},ready);
 }
 const cover=p.elbows[0],cheek=local(p.head,p.d,p.angle)(17*p.size.head,7*p.size.head);
 arm(p,base,0,mix(p.hands[0],cheek,.90*ready),shortest(p.fistAngles[0],-55,ready),cover);
 p.elbows[0]=mix(cover,p.elbows[0],ready);
 const goal=mode==='guard'?mix(foe.elbows[0],foe.hands[0],.58):aim;
 const shoulder=p.shoulders[j],angle=angleOf(shoulder,goal);
 const wrist=polar(goal,-8.5*.90,angle);
 // The far shoulder stays behind the chest. Stage its glove just beyond the
 // rib silhouette so it remains readable below the near guard during the load.
 const pocket=torsoPoint(p,14,-8);
 const pocketWeight=f<=h?ramp(3,h-6,f):1-ramp(r+7,r+16,f);
 const start=mix(p.hands[j],pocket,pocketWeight);
 const path=curve(start,wrist,drive,[0,4*p.size.arm]);
 const oldElbow=p.elbows[j],bearing=shortest(shortest(p.fistAngles[j],-48,coil),angle,drive);
 arm(p,base,j,path,bearing,plus(shoulder,-5,15),1,0,-10);
 p.elbows[j]=mix(oldElbow,p.elbows[j],ready);
 p.handDrive=[0,drive];p.drive=0;p.grip=base.grip*(1-.84*Math.max(coil,drive));
 p.frontArm=0;
 return {poses:[p,foe],point:p.fists[j]};
}
// A single turn spans the pivot cue and the hook. Its front toe is the fixed point on the mat.
function pivotHookStance(base,shape,f,miss){
 const {pivot,hit,hold,end,level}=shape,release=hit+(miss?0:hold),scale=base.size.leg;
 const ready=ramp(0,pivot,f)*(1-ramp(release+13,end,f));
 const set=ramp(2,pivot,f),snap=ramp(hit-2,hit,f)**1.28;
 const wind=(.36*set+.64*ramp(pivot-2,hit-2,f))*(1-snap);
 const drive=snap*(1-ramp(release,release+11,f));
 const turn=snap*(1-ramp(release+3,release+16,f));
 const finish=ramp(release,release+10,f);
 const p=shiftBody(base,(-3*set-3*wind+3.8*turn-3*finish)*scale,level*ready+4.8*wind+.8*turn,
  -15*wind+13*turn,-5*wind+5.5*turn);
 p.pelvis+=-9*wind+9*turn;
 p.belt=local(p.hip,p.d,p.pelvis);
 p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 const front=base.soles[0](4,2.3),back=base.soles[1](4,2.3);
 const follow=ramp(hit-3,release+5,f),orbit=.48*set+.52*follow;
 const rear=plus(back,-12*scale*orbit,-2.7*Math.sin(Math.PI*set)-3.8*Math.sin(Math.PI*follow));
 const exit=ramp(release+10,end-5,f);
 // The trailing foot has found the new angle before the lead foot follows.
 const leadBall=plus(front,-6*scale*exit,-1.8*cycle(exit));
 const yaw=.30*set-.18*wind+.70*turn;
 footPose(p,base,0,leadBall,yaw,(solePitch(base,0)+5*wind+12*turn)*RAD,Math.cos(yaw),bendJoint,ready);
 p.footDepth=[Math.abs(Math.sin(yaw))*p.size.foot,0];
 plant(p,base,1,{x:rear[0],y:rear[1],pitch:solePitch(base,1)+10*wind+17*turn},ready);
 return {p,ready,wind,drive,turn,release};
}
function pivotHookRival(base,shape,f,mode){
 const {pivot,hit,hold,end,duck}=shape,block=mode==='guard',miss=mode==='evade';
 const r=hit+(miss?0:hold),entry=ramp(1,pivot+9,f),read=ramp(pivot,hit-2,f)*(1-ramp(r+3,r+16,f));
 const recoil=miss||f<hit?0:(block?.17:1)*(1-ramp(r+2,r+16,f));
 const rise=miss?read:0,travel=miss?26:block?2:9,start=miss?hit-12:r+1;
 const away=ramp(start,miss?hit-1:r+15,f),lean=miss?-17*rise:-16*recoil;
 const p=shiftBody(base,-13*entry+travel*away+2.3*recoil+(block?4*read:0),
  duck*entry*(1-ramp(r+10,end,f))+(block?4:1.5)*read,lean,1.4*read);
 const settled=ramp(0,12,f)*(1-ramp(r+14,end,f));
 for(let j=0;j<2;j++){
  const ball=base.soles[j](4,2.3);
  const incoming=stride(ball,plus(ball,-13,0),f,j?pivot-5:1,j?pivot+8:pivot-5,3.2);
  const foot=stride(incoming,plus(incoming,travel,0),f,start+(j?0:6),start+(j?8:14),Math.min(3.5,travel*.3));
  plant(p,base,j,{x:foot[0],y:foot[1]+Math.max(0,140.3-ball[1])*settled,pitch:solePitch(base,j)},settled);
  guard(p,base,j,.52*settled);
 }
 if(block&&read){
  const target=local(p.head,p.d,p.angle)(14*p.size.head,5*p.size.head);
  arm(p,base,0,mix(p.hands[0],target,read),shortest(p.fistAngles[0],-67,read),p.elbows[0]);
 }
 p.hurt=!block&&recoil>.25?1:0;p.squash=.075*recoil;
 return p;
}
function stagePivotHook(base,other,skill){
 const hit=skill.hit,span=armLengths(base,0).reduce((sum,n)=>sum+n);
 const shape={pivot:skill.beats[0].frame,hit,hold:skill.hold,end:skill.count-1,level:0,duck:0};
 const shoulder=pivotHookStance(base,shape,hit,false).p.shoulders[0];
 const dy=mark(pivotHookRival(other,shape,hit,'yield'),'head')[1]-shoulder[1];
 shape.level=clamp(dy*.48,-8,13);
 shape.duck=clamp(-span*.35-dy+shape.level,0,24);
 const actor=pivotHookStance(base,shape,hit,false).p,foe=pivotHookRival(other,shape,hit,'yield');
 const chin=mark(foe,'head'),joint=actor.shoulders[0],height=chin[1]-joint[1];
 const radius=.76*span+8.5*base.glove;
 const offset=joint[0]+Math.sqrt(Math.max(1,radius*radius-height*height))-chin[0];
 shape.shoulderAtHit=joint;
 shape.other=movePose(other,offset);shape.clean=plus(chin,offset,0);
 shape.block=pivotHookRival(shape.other,shape,hit,'guard').fists[0];
 return shape;
}
function pivotHookExchange(base,shape,f,mode){
 const {p,ready,wind,drive,turn,release}=pivotHookStance(base,shape,f,mode==='evade');
 const foe=pivotHookRival(shape.other,shape,f,mode),scale=p.size.arm;
 const shoulder=p.shoulders[0],aim=mode==='guard'?shape.block:shape.clean;
 const bearing=angleOf(shape.shoulderAtHit,aim)+8,target=polar(aim,-8.5*p.glove,bearing);
 // Sweep around the shoulder. Interpolating wrist positions across it
 // would collapse the upper arm and flip the elbow halfway through the swing.
 const chamber=(.36*ramp(2,shape.pivot,f)+.64*ramp(shape.pivot-2,shape.hit-2,f))*(1-ramp(shape.hit,release+1,f));
 const restAngle=angleOf(shoulder,p.hands[0]),restRadius=dist(shoulder,p.hands[0]);
 const startAngle=shortest(restAngle,-112,chamber),startRadius=restRadius+(15*scale-restRadius)*chamber;
 const sweepAngle=shortest(startAngle,angleOf(shape.shoulderAtHit,target),drive);
 const strikeRadius=dist(shape.shoulderAtHit,target);
 const wrist=polar(shoulder,startRadius+(strikeRadius-startRadius)*drive,sweepAngle);
 const far=local(p.head,p.d,p.angle)(20*p.size.head,6*p.size.head);
 const wrists=[wrist,mix(p.hands[1],far,ready)];
 const angles=[shortest(shortest(p.fistAngles[0],-78,wind),bearing,drive),shortest(p.fistAngles[1],-62,ready)];
 for(let j=0;j<2;j++){
  const [upper,lower]=armLengths(base,j),root=p.shoulders[j];
  const end=limited(root,wrists[j],upper+lower-.01);
  p.elbows[j]=bendJoint(root,end,upper,lower,base.elbows[j],1);
  p.hands[j]=end;p.fistAngles[j]=angles[j];
  p.fists[j]=dotTip(end,p.d,angles[j],8.5*(j?.90:p.glove));
 }
 p.frontArm=0;p.handDrive=[drive,0];p.drive=drive;p.grip=base.grip*(1-.92*Math.max(wind,turn));
 return {poses:[p,foe],point:p.fists[0],contactMark:f>=shape.hit&&mode!=='evade'?aim:undefined};
}
function snapHook(plan,base,other,q,f,end){
 const hit=q.beat.frame,release=q.release;
 if(f===0||f===end)return {poses:[base,other],point:base.fists[0]};
 // Set both feet before the held wind-up. The camera can then read the
 // two swing drawings against an unchanged mat and opponent silhouette.
 const stanceFrame=f<hit?Math.min(hit,f*hit/(hit-6)):f;
 const feet=plan.at(stanceFrame);
 const swing=ramp(hit-2,hit,f),turn=swing*(1.52-.52*swing),coil=ramp(3,hit-6,f)*(1-turn);
 const reach=turn*(1-ramp(release+2,release+21,f));
 const through=ramp(release,release+4,f)*(1-ramp(release+5,release+15,f));
 const headBeat=ramp(release,release+3,f)*(1-ramp(release+4,release+18,f));
 const weightBeat=ramp(release+1,release+6,f)*(1-ramp(release+7,end-3,f));
 const react={...feet,tilt:-14*headBeat,oppositeX:feet.oppositeX+4*weightBeat,sink:2*weightBeat};
 const clock=phase(stanceFrame,q.beat);
 const foe=receiver(other,q,{...clock,recoil:headBeat,impact:f>=hit&&f<=release+11},base,feet.engaged,react);
 foe.squash=f<hit?0:.055*(1-ramp(release,release+4,f));
 const p=shiftBody(base,feet.x-4*coil+1.5*through,q.level*reach+4.5*coil+1.5*through,
  q.tilt*reach-18*coil+6*through,3.4*reach-4*coil);
 p.shoulders[0]=plus(p.shoulders[0],-3*p.size.arm*coil,coil);
 p.pelvis+=-7*coil+4*through;
 p.belt=local(p.hip,p.d,p.pelvis);
 p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 for(let j=0;j<2;j++){
  plant(p,base,j,feet.feet[j],feet.engaged);
  guard(p,base,j,.42*feet.engaged);
 }
 // The far glove stays just beyond the cheek, visible under both arm silhouettes.
 const pocket=local(p.head,p.d,p.angle)(22*p.size.head,9*p.size.head);
 const cover=ramp(0,12,f)*(1-ramp(end-14,end,f));
 const guardElbow=p.elbows[1];
 arm(p,base,1,mix(p.hands[1],pocket,cover),shortest(p.fistAngles[1],-59,cover),guardElbow);
 p.elbows[1]=mix(guardElbow,p.elbows[1],cover);
 const tip=8.5*p.glove,scale=p.size.arm,shoulder=p.shoulders[0],rest=p.elbows[0];
 const loaded=plus(shoulder,-17*scale,-7*scale);
 const angle=shortest(shortest(p.fistAngles[0],-76,coil),q.c.angle,reach);
 const finish=plus(plan.hookTarget,-Math.cos(q.c.angle*RAD)*tip+2*through,-Math.sin(q.c.angle*RAD)*tip-2*through);
 const start=mix(p.hands[0],loaded,f<=hit?ramp(3,hit-6,f):0);
 const wrist=curve(start,finish,reach,[0,(f<=hit?-10:4)*scale]);
 arm(p,base,0,wrist,angle,rest,-1,0,-30);
 const active=ramp(3,hit-6,f)*(1-ramp(release+2,release+21,f));
 p.elbows[0]=mix(rest,p.elbows[0],active);
 p.handDrive=[reach,0];p.drive=reach;p.grip=base.grip*(1-.94*Math.max(coil,reach));p.frontArm=0;
 return {poses:[p,foe],point:p.fists[0]};
}
function defendLowKick(plan,base,attacker,q,f,mode){
 const h=q.beat.frame,r=q.release;
 if(f===0||f===q.beat.end)return base;
 const stageFrame=f<h?Math.min(h,f*h/(h-6)):f;
 const stage=plan.at(stageFrame),s=phase(stageFrame,q.beat);
 const read=ramp(h-18,h-3,f)*(1-ramp(r+3,r+17,f));
 const brace=mode==='guard',front=stage.oppositeFeet[0];
 stage.fixedBase=true;
 // The far foot carries this exchange while the near leg clears the line or meets the kick.
 stage.oppositeFeet[1]={x:0,up:0};
 stage.oppositeX+=(brace?3:12)*base.size.leg*read;
 stage.tilt=(brace?-4:-13)*read;
 stage.cover=.78*read;
 if(!brace){
  front.x+=28*base.size.leg*read;
  front.up+=15*base.size.leg*read;
 }
 const p=receiver(base,q,{...s,impact:false,recoil:0},attacker,stage.engaged,stage);
 p.squash=0;
 if(brace&&read){
  const root=p.roots[0],[thigh,shin]=unfolded(base,0),mark=plan.kickContact;
  const knee=bendJoint(root,mark,thigh,.72*shin,plus(root,-15,-9),1);
  const ankle=plus(knee,(mark[0]-knee[0])/.72,(mark[1]-knee[1])/.72);
  const sole=p.soles[0],pitch=Math.atan2(sole(6,0)[1]-sole(0,0)[1],(sole(6,0)[0]-sole(0,0)[0])*p.d)/RAD;
  p.knees[0]=mix(p.knees[0],knee,read);
  setSole(p,0,mix(p.ankles[0],ankle,read),shortest(pitch,38,read),[-1.45,-4.9]);
  p.frontLeg=0;
 }
 return p;
}
// Sample the dodge and its return to guard on one clock.
function slipMotion(skill,f){
 const pass=skill.beats[0].frame;
 const read=ramp(1,pass-9,f),cut=ramp(pass-8,pass-3,f);
 const turn=cut*(.83+.17*ramp(pass-3,pass+2,f))*(1-.38*ramp(pass+2,pass+13,f));
 const stay=1-ramp(pass+7,skill.count-4,f);
 return {read,turn,stay,
  shift:2.4*read-8*turn,drop:1.3*read+8.5*turn+1.8*cycle(ramp(pass-7,pass+5,f)),
  lean:5*read-38*turn,roll:-4.8*turn,
  incoming:(.20*ramp(4,pass-6,f)+.80*ramp(pass-6,pass,f))*(1-ramp(pass,pass+10,f))};
}
// Trace the roll in screen space. At the bottom the head is still travelling
// sideways; the pelvis only sinks a fraction of the head/shoulder excursion.
function weaveMotion(skill,f){
 const h=skill.beats[0].frame;
 const read=ramp(h-20,h-13,f),arc=Math.PI*ramp(h-14,h+9,f);
 const side=Math.cos(arc)*read,bottom=h-1;
 const depth=f<=bottom?Math.sin(.5*Math.PI*ramp(h-14,bottom,f)):Math.cos(.5*Math.PI*ramp(bottom,h+16,f));
 const stay=1-ramp(h+13,skill.count-4,f);
 return {read,side,depth,stay,turn:depth,
  shift:4.6*side+1.6*read,drop:7.8*depth+1.1*read,
  lean:(side>0?15:22)*side+4*depth,roll:4.4*side};
}
function stageHook(bases,skill,motions){
 const [base,other]=bases,q=motions[0],plan=footwork(base,skill,motions),feet=plan.at(q.beat.frame);
 const struck=receiver(other,q,{pre:1,post:0,recoil:0,impact:true},base,feet.engaged,feet);
 plan.hookTarget=mark(struck,q.c.zone);
 return plan;
}
function stageWeaveJab(data,looks,defender){
 const cast=[looks[1],looks[0]],clip=data.clips.jab,meta=data.moves.jab;
 const tracks=cast.map(look=>clip[BASE_IDS[look.base]]);
 const attackerAt=t=>pairPoses([tracks[0][t][0],tracks[1][t][1]],cast,'jab')[0];
 const extended=attackerAt(meta.hit),tip=extended.fists[0];
 // Set the distance once, to the space occupied by the head before the roll.
 // Only the defender moves out of that space. The live dodge never feeds the jab rig.
 const reach=extended.hands[0][0]-extended.shoulders[0][0];
 const center=(defender.chin[0]+.32*reach+tip[0])/2;
 const slopeDrop=Math.max(0,extended.hands[0][1]-extended.shoulders[0][1]);
 const frames=[];
 return {height:tip[1]+.74*slopeDrop,at(f){
  const t=clamp(Math.floor(f)+(f>meta.hit?meta.hold:0),0,meta.count-1);
  return frames[t]??=mirrorRole(attackerAt(t),center);
 }};
}
function dodgeExchange(plan,[base,other],skill,q,f){
 const h=q.beat.frame,end=skill.count-1,weave=Boolean(plan.weaveJab);
 const swinging=weave?plan.weaveJab.at(f):other;
 if(f===0||f===end)return {poses:[base,swinging],point:weave?swinging.fists[0]:base.fists[0]};
 const motion=weave?weaveMotion(skill,f):slipMotion(skill,f);
 const {stay,read,turn}=motion,stage=plan.at(f);
 const foe=weave?swinging:
  receiver(other,q,{...phase(f,q.beat),incomingCast:motion.incoming,recoil:0},base,stage.engaged,stage);
 const coil=turn*stay,extra=weave?q.weaveDepth*coil:0,hipDrop=weave?4.5*coil+.48*extra:0;
 // Roll from the inside to the outside of the committed glove. This lets
 // the boxer rise beside its return path without steering the attack.
 const exit=ramp(h-3,h+8,f)*(1-ramp(h+16,end-1,f));
 const crossing=ramp(h-10,h-1,f)*(1-ramp(h+4,h+16,f));
 const room=weave?(3+.45*q.weaveDepth)*exit+q.weaveClearance*crossing:0;
 let drop=motion.drop*base.size.leg*stay+hipDrop,shift=motion.shift*base.size.leg*stay-room;
 if(weave){
  const standingHeight=Math.max(...base.feet.map(foot=>foot[1]))-base.hip[1];
  drop=Math.min(drop,standingHeight*.54);
  const feet=base.feet.map(foot=>foot[0]-base.hip[0]);
  shift=clamp(shift,Math.min(...feet)+2,Math.max(...feet)-2);
 }
 const p=shiftBody(base,shift,drop,motion.lean*stay,motion.roll*stay);
 if(weave){
  const side=motion.side*stay,fold=coil*p.size.torso;
  p.angle+=13*coil-8*side;p.head=plus(p.head,2.4*side,7*fold+.38*extra);
  const shoulders=-3*fold+.18*extra;
  p.shoulders[0]=plus(p.shoulders[0],3.5*side,7*fold-3*side+shoulders);
  p.shoulders[1]=plus(p.shoulders[1],-3*side,6*fold+3*side+shoulders);
  p.pelvis+=6*side;
 }else{
  p.angle+=17*coil;p.head=plus(p.head,-1.6*coil,1.6*coil);
  p.shoulders[0]=plus(p.shoulders[0],2.8*coil,-4.6*coil);
  p.shoulders[1]=plus(p.shoulders[1],-2.5*coil,2.1*coil);
  p.pelvis-=6*coil;
 }
 if(f>=h-9&&f<=h+(weave?13:7))p.expression='stare';
 const face=local(p.head,p.d,p.angle);
 p.chin=face(13*p.size.head,5*p.size.head);
 p.belt=local(p.hip,p.d,p.pelvis);p.roots=[p.belt(2.8*p.size.hip,1),p.belt(-3.6*p.size.hip,1)];
 const cover=read*stay;
 for(let k=0;k<2;k++){
  const anchor=base.soles[k](4,2.3);
  plant(p,base,k,{x:anchor[0],y:anchor[1],pitch:solePitch(base,k)+coil*(k?9:4)},stage.engaged);
  const pocket=face((k?21:4)*p.size.head,10*p.size.head),rest=p.elbows[k];
  arm(p,base,k,mix(p.hands[k],pocket,cover),shortest(p.fistAngles[k],k?-61:-47,cover),rest);
  p.elbows[k]=mix(rest,p.elbows[k],cover);
 }
 p.frontArm=0;p.drive=0;p.handDrive=[0,0];
 return {poses:[p,foe],point:weave?foe.fists[0]:p.fists[0]};
}
// The kicking foot describes an orbit from its actual contact position. The other
// sole remains on its footprint until the airborne foot takes the weight.
function carryKickFoot(p,base,q,k,ball,f){
 const {pose,leg,landing}=q.kickLink,{start,plant}=q.beat.turn;
 const u=clamp((f-start)/(plant-start),0,1),spin=p.hipYaw;
 let toe=[ball.x,ball.y];
 let pitch=Math.atan(.24*Math.sin(spin))+ball.pitch*RAD;
 if(k===leg&&f<=plant){
  const from=pose.soles[leg](4,2.3),theta=spin-pose.hipYaw;
  const radius=(from[0]-pose.hip[0])*(1-.42*ramp(0,.8,u));
  const orbit=p.hip[0]+radius*Math.cos(theta)+4*base.size.leg*Math.sin(theta);
  const settle=ramp(.63,1,u);
  toe=[orbit+(landing.x-orbit)*settle,from[1]+(landing.y-from[1])*smooth(u)-12*base.size.leg*cycle(u)];
  pitch+=.36*cycle(u);
 }
 const unfold=1-ramp(plant,q.beat.frame,f);
 footPose(p,base,k,toe,spin,pitch,Math.cos(spin),bendJoint,unfold,p.knees[k]);
}
function choreograph(plan,bases,skill,q,f){
 const [base,other]=bases,{beat:b,c}=q,j=b.hand,opp=1-j;
 const route=b.routeInk!==undefined;
 if(f===0||(!route&&f===skill.count-1)){
  const actor=movePose(base,0),rival=movePose(other,0);
  const point=q.knee||c===defenses.check?actor.knees[j]:q.leg?actor.soles[j](8,.3):c===hands.elbow?actor.elbows[j]:actor.fists[j];
  return {poses:[actor,rival],point};
 }
 // Settle the support foot before the held drawing, then release the torso and kicking leg together.
 const stageFrame=q.snapKick&&f<b.frame?Math.min(b.frame,f*b.frame/(b.frame-6)):f;
 const feet=plan.at(stageFrame);
 const staged=b.turn?routeTurn(b,f,q.kickLink?.pose):null;
 const s=phase(stageFrame,b);
 if(q.snapKick){
  const leg=legTime(q,f);
  s.ext=f<b.frame?leg.extend:s.ext;
  s.wind=f<b.frame?(leg.coil??leg.chamber*(1-leg.extend)):s.wind;
  s.impact=f>=b.frame&&s.impact;
 }
 polishStandingBeat(skill,q,f,s,feet);
 if(b.routeInk){
  const t=routeTiming(q,f);s.ext=t.extension;s.fistExt=t.extension;
  s.wind=t.wind;s.recoil=Math.max(s.recoil,.78*cycle(ramp(q.release,q.release+10,f)));
  if(b.turn){
   s.wind=staged.load;
   const open=b.turn.pivot??b.turn.start;
   s.turnOpen=ramp(open-1,open+6,f)*(1-ramp(q.release,q.release+9,f));
  }
 }
 const flight=signal(q,s,f),foe=receiver(other,q,s,base,feet.engaged,feet);
 if(q.snapKick&&f<b.frame)foe.squash=0;
 const impact=s.ext,load=s.wind,rhythm=Math.sin((stageFrame+.5)*.26)*.45*feet.engaged*(1-impact);
 const rearLow=q.snapKick&&c===legs.low&&j===1;
 let lean=(q.tilt??c.lean)*impact-(q.hand?7:rearLow?8:3)*load;
 let dy=(q.zone?q.level:c.y)*impact+(c===hands.upper?5.7:2.2)*load-flight.lift+flight.load+flight.landing;
 // At an inter-beat cut the same compact stance and guard carry the next accent.
 lean+=feet.engaged*(1-impact)*1.7;
 dy+=feet.engaged*(1-impact)*(1.5+rhythm);
 if(b.routeInk){
  const compression=q.knee?4:c===hands.body?4.5:q.leg?2.8:2;
  dy+=compression*load*base.size.torso;
  lean-=(q.hand?10:6)*load*b.routeInk;
 }
 if(q.kickLink){
  const land=b.turn.plant;
  dy+=3.1*base.size.leg*ramp(land-3,land,f)*(1-ramp(land,b.frame,f));
 }
 if(b.turn){
  dy+=4.6*base.size.leg*load;
  lean-=4.2*load;
 }
 if(skill.id==='level-feint'){
  const [fake,shot]=skill.beats;
  const dip=ramp(fake.start+3,fake.frame,f)*(1-ramp(fake.frame,shot.frame,f));
  dy+=5.4*base.size.leg*dip;
 }
 if(b.elbowArc){
  dy+=(b.elbowArc.accent<0?3:-1)*load*base.size.torso;
  lean-=5.5*load;
 }
 const punchLoad=b.routeInk&&q.hand;
 const hipX=feet.x+(q.zone?(punchLoad?-6.4:route?-3.1:-1.25):0)*load+(q.zone ? 0.84:0)*s.recoil;
 const roll=q.hand?(j?-1:1)*(3.4*impact-2*load):0;
 if(feet.link){
  const bridge=feet.link;
  lean+=bridge.strength*(bridge.previous.leg?-9:4.5);
  dy+=bridge.strength*(bridge.next.leg?2.8:1.5);
 }
 const fitWeight=q.rangeFit?ramp(b.start,b.frame-2,f)*(1-ramp(q.release,b.end,f)):0;
 const p=shiftBody(base,hipX+(q.rangeFit?.[0]??0)*fitWeight,dy+(q.rangeFit?.[1]??0)*fitWeight,lean,roll);
 if(q.leg)turnHip(p,q,legTime(q,f).extend);
 const sweeping=route&&[legs.calf,legs.low,legs.round,legs.high].includes(c);
 const elbowTurn=route&&c===hands.elbow;
 const yaw=(sweeping?(j?.88:-.69):elbowTurn?(j?.96:-.80):0)*(impact-(elbowTurn?.86:.35)*load);
 if(yaw){
  p.shoulders=p.shoulders.map((v,k)=>orbitPoint(v,p.hip,yaw,(k?-1:1)*6*p.size.chest));
  p.roots=p.roots.map((v,k)=>orbitPoint(v,p.hip,.64*yaw,(k?-1:1)*3.4*p.size.hip));
  const belt=p.belt;p.belt=(x,y)=>belt(x*Math.cos(.64*yaw),y);
 }
 if(q.knee||c===hands.elbow){
  p.head=plus(p.head,-3.3*impact,-.6*impact);
  p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
 }
 if(q===plan.actions[0]&&plan.actions[1]?.beat.turn?.plant){
  p.hipYaw=.64*yaw;p.chestYaw=yaw;p.turnAngle=.48*yaw;
 }
 if(b.elbowArc){
  p.chestYaw=yaw;p.hipYaw=yaw*.64;
  if(j)p.shoulders[j]=plus(p.shoulders[j],-9*base.size.arm*load,0);
 }
 p.frontLeg=0;p.frontArm=0;p.shinOverShorts=false;p.handDrive=[0,0];p.drive=0;
 if(c.spin){
  p.turnAngle=staged?staged.head:ramp(.06,.95,s.pre)*2*Math.PI;
  // The torso folds in screen space as the far shoulder circles the spine.
  const yaw=Math.cos(p.turnAngle);
  const center=p.hip[0];
  if(staged){
   p.chestYaw=staged.chest;p.hipYaw=staged.hip;
   const shoeWidth=Math.abs(Math.sin(p.hipYaw))*p.size.foot;
   p.footDepth=[shoeWidth,shoeWidth];
   p.head=orbitPoint(p.head,p.hip,p.turnAngle,0);
   p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
   p.shoulders=p.shoulders.map((v,k)=>orbitPoint(v,p.hip,p.chestYaw,(k?-1:1)*6.5*p.size.chest));
   p.roots=p.roots.map((v,k)=>orbitPoint(v,p.hip,p.hipYaw,(k?-1:1)*4*p.size.hip));
   const belt=p.belt;p.belt=(x,y)=>belt(x*(.80+.20*Math.abs(yaw))*(yaw<0?-1:1),y);
   p.frontArm=yaw<0?1:0;p.frontLeg=yaw<0?1:0;
  }else p.shoulders=p.shoulders.map(pt=>[center+(pt[0]-center)*(.32+.68*yaw),pt[1]]);
 }
 for(let k=0;k<2;k++){
  const ball=feet.feet[k],trailing=q.air&&k===opp;
  const flightRatio=q.jump?flight.lift/q.jump:0;
  plant(p,base,k,{x:ball.x-(trailing?5*flightRatio:0),y:ball.y-flight.lift-(trailing?6*flightRatio:0),pitch:ball.pitch+(trailing?30*flightRatio:0)},feet.engaged);
  if(sweeping&&k===opp&&Math.abs(yaw)>.001){
   footPose(p,base,k,[ball.x,ball.y],yaw*1.35,ball.pitch*RAD,1,bendJoint,Math.abs(Math.sin(yaw)));
  }
  if(q.kickLink&&f<=b.frame){
   carryKickFoot(p,base,q,k,ball,f);
  }else if(b.turn&&!q.kickLink&&Math.abs(p.hipYaw)>.001&&p.hipYaw<2*Math.PI-.001){
   const spin=p.hipYaw,weight=cycle(spin/(2*Math.PI));
   const toe=[ball.x+(k===j?9*Math.sin(spin):0),ball.y-(k===j?7:0)*weight];
   footPose(p,base,k,toe,spin,ball.pitch*RAD,Math.cos(spin),bendJoint,weight);
  }
  guard(p,base,k,clamp(.49*feet.engaged+.30*impact+.18*load,0,.94));
 }
 if(feet.link){
  const {previous,next,strength}=feet.link;
  const old=previous.beat.hand,inside=local(p.head,p.d,p.angle)(old?10:5,old?9:15);
  const waiter=plus(p.shoulders[1-old],-4*p.d,18);
  const away=previous.leg?plus(p.shoulders[old],-10*p.d,12):inside;
  const w=strength*(previous.leg ? 0.62:.48);
  arm(p,base,old,mix(p.hands[old],away,w),shortest(p.fistAngles[old],previous.leg?14:-62,w),waiter);
  const newHand=next.beat.hand;
  if(next.hand&&newHand!==old){
   const coil=plus(p.shoulders[newHand],6*p.d,-2);
   arm(p,base,newHand,mix(p.hands[newHand],coil,.46*strength),p.fistAngles[newHand],waiter);
  }
 }
 p.grip=base.grip*(1-.92*Math.max(impact,load));
 const target=q.zone?mark(foe,c.zone):null;
 let point;
 if(q.hand){
  const handPhase=s.fistExt==null?s:{...s,ext:s.fistExt};
  p.handDrive[j]=handPhase.ext;p.drive=p.handDrive[0];
  if(!route&&j&&impact>.54)p.frontArm=1;
  point=drawHand(p,base,q,handPhase,target);
 }else if(q.leg||c===defenses.check){
  const leg=legTime(q,f),counter=p.shoulders[j],balance=leg.chamber*(q.knee ? 0.34:.75);
  const swing=plus(counter,-14*base.size.arm,10*base.size.arm),idleElbow=p.elbows[j];
  arm(p,base,j,mix(p.hands[j],swing,balance),shortest(p.fistAngles[j],19,balance),plus(counter,-6,17));
  if(!route)p.elbows[j]=mix(idleElbow,p.elbows[j],balance);
  if(j&&leg.chamber>(c.spin ? 0.41:.62))p.frontLeg=1;
  p.shinOverShorts=q.knee&&leg.extend>.35;
  if(route&&q.knee)p.kneeDrive=leg.extend;
  point=legGesture(p,base,q,f,target);
  if(c===defenses.check){
   point=mix(p.knees[j],p.ankles[j],.65);
   incomingKick(foe,other,point,s);
  }
 }else{
  if(c===defenses.parry||c===defenses.feint){
   const parry=c===defenses.parry,feintReach=skill.id==='level-feint'?12:24;
   const w=local(p.head,p.d,p.angle)(parry?20:feintReach,parry?-3:8);
   arm(p,base,j,mix(p.hands[j],w,impact),shortest(p.fistAngles[j],parry?-63:-13,impact),plus(p.shoulders[j],-6,15));
  }
  point=p.fists[j];
 }
 if(b.turn){
  const wrap=clamp(staged.load+cycle(staged.progress),0,1)*(1-ramp(b.frame-3,b.frame,f));
  for(let k=0;k<2;k++){
   if(q.hand&&k===j)continue;
   const root=p.shoulders[k],size=p.size.arm,spread=k===j?-14:13;
   const glove=orbitPoint(plus(root,spread*size,(k===j?6:-8)*size),root,p.chestYaw,(k?-1:1)*7*size);
   const wrist=mix(p.hands[k],glove,wrap),elbow=p.elbows[k];
   const guide=orbitPoint(plus(root,(k===j?-15:4)*size,12*size),root,p.chestYaw,(k?-1:1)*6*size);
   arm(p,base,k,wrist,shortest(p.fistAngles[k],-59,wrap),guide,undefined,0,-36);
   p.elbows[k]=mix(elbow,mix(p.elbows[k],guide,.48),wrap);
  }
 }
 if(q.kickLink&&f<b.turn.start+6){
  const from=q.kickLink.pose,w=ramp(b.turn.start,b.turn.start+6,f);
  for(const key of ['hip','head','chin'])p[key]=mix(from[key],p[key],w);
  const footWeight=ramp(b.turn.start,b.turn.start+3,f);
  for(const key of ['roots','shoulders','elbows','hands','fists'])p[key]=p[key].map((pt,k)=>mix(from[key][k],pt,w));
  for(const key of ['knees','ankles','feet'])p[key]=p[key].map((pt,k)=>mix(from[key][k],pt,footWeight));
  p.fistAngles=p.fistAngles.map((a,k)=>shortest(from.fistAngles[k],a,w));
  p.soles=p.soles.map((sole,k)=>(x,y)=>mix(from.soles[k](x,y),sole(x,y),footWeight));
  const belt=p.belt;p.belt=(x,y)=>mix(from.belt(x,y),belt(x,y),w);
  for(const key of ['angle','lean','pelvis'])p[key]=from[key]+(p[key]-from[key])*w;
  point=p.fists[j];
 }
 return {poses:[p,foe],point};
}
function routeDefense(plan,bases,q,t,response,scene){
 const b=q.beat,read=ramp(b.start,b.frame-2,t)*(1-ramp(q.release+1,b.end,t));
 const stage=plan.at(t),s=phase(t,b),low=q.c===legs.low||q.c===legs.calf;
 const [actor,other]=bases,miss=response==='evade';
 stage.fixedBase=true;stage.cover=.82*read;
 if(!miss&&b.elbowArc){
  const absorb=ramp(b.frame,b.frame+2,t)*(1-ramp(b.frame+2,q.release+6,t));
  stage.tilt=(stage.tilt??0)-7*absorb;
  stage.sink=(stage.sink??0)+(1.7+b.elbowArc.accent)*absorb;
 }
 // A miss keeps the attacker's full clean path. The opponent's rear foot
 // travels first, then the near foot follows onto a separate footprint.
 if(miss){
  const first=plan.actions.find(a=>a.zone).beat,start=first.start,end=first.frame-1,mid=(start+end)*.5;
  const approach=stage.oppositeX-stage.stagger,travel=27*Math.min(1.18,other.size.leg);
  stage.oppositeX=approach+travel*ramp(start,end,t);stage.tilt=-12*read;
  for(let j=0;j<2;j++){
   const phase=clamp((t-(j?start:mid))/Math.max(1,j?mid-start:end-mid),0,1);
   const step=stage.oppositeFeet[j];
   stage.oppositeFeet[j]={x:approach+travel*smooth(phase)+(step.retreatX??0)-(stage.retreatX??0),
    up:4.5*cycle(phase)+(step.retreatUp??0)};
  }
  stage.oppositeSettle=1;
 }
 const p=receiver(other,q,{...s,impact:false,recoil:0},actor,stage.engaged,stage);
 p.squash=0;p.hurt=0;
 const contact=q.contact;
 if(!miss&&read&&contact){
  if(low){
   const support=other.soles[1](4,2.3);
   plant(p,other,1,{x:support[0]+stage.oppositeFeet[1].x,y:Math.max(140.45,support[1]),pitch:solePitch(other,1)},1);
   const root=p.roots[0],[u,v]=unfolded(other,0),ratio=.72;
   const knee=bendJoint(root,contact,u,v*ratio,plus(root,-12,-8),1);
   const ankle=plus(knee,(contact[0]-knee[0])/ratio,(contact[1]-knee[1])/ratio);
   p.knees[0]=mix(p.knees[0],knee,read);
   setSole(p,0,mix(p.ankles[0],ankle,read),shortest(solePitch(other,0),40,read),[-1.45,-4.9]);
   p.frontLeg=0;
  }else{
   const j=0,tip=8.5*p.glove,angle=-56;
   const offset=local([0,0],p.d,angle)(tip,0);
   const wrist=plus(contact,-offset[0],-offset[1]);
   arm(p,other,j,mix(p.hands[j],wrist,read),shortest(p.fistAngles[j],angle,read),p.elbows[j],p.d,0,-7);
  }
 }
 scene.poses[1]=p;
}
// A planted shoe only travels while its own step is in the air.
function boxingStep(p,base,j,travel,start,end,f,pivot=0){
 const ball=base.soles[j](4,2.3),t=clamp((f-start)/(end-start),0,1);
 const lift=Math.sin(Math.PI*t)*Math.min(4,Math.abs(travel)*.22);
 plant(p,base,j,{x:ball[0]+travel*smooth(t),y:ball[1]-lift,pitch:solePitch(base,j)+pivot},1);
}

function duckExchange(base,rival,f){
 if(f<=0)return {poses:[base,rival],point:rival.fists[0],response:'evade'};
 const load=ramp(2,11,f),drop=ramp(11,17,f),exit=ramp(21,33,f);
 const length=base.size.leg,advance=(14*drop+2*exit)*length;
 const p=shiftBody(base,advance-3*load*(1-drop),(2*load+14*drop-5*exit)*length,
  -7*load*(1-drop)+34*drop-18*exit,-3*load+6*drop);
 boxingStep(p,base,0,17*length,10,18,f);
 boxingStep(p,base,1,14*length,21,31,f,7*drop*(1-exit));
 for(let j=0;j<2;j++)guard(p,base,j,.9*load);
 // The visitor punches through the vacated silhouette. Fit the jab line to both rigs.
 const reach=armLengths(rival,0).reduce((a,b)=>a+b)*.92;
 const crown=shiftBody(base,15*length,16*length,34,3).head;
 const goal=[crown[0]-14,Math.min(base.head[1]-3,crown[1]-27*base.size.head)];
 const glove=8.5*rival.glove,wrist=plus(goal,glove,1);
 const level=clamp(wrist[1]+8-rival.shoulders[0][1],-9,10);
 const dx=Math.min(0,wrist[0]+Math.sqrt(Math.max(36,reach**2-(wrist[1]-rival.shoulders[0][1]-level)**2))-rival.shoulders[0][0]);
 const approach=ramp(3,17,f),drive=ramp(15,18,f)*(1-ramp(21,31,f));
 const other=shiftBody(rival,dx*approach+2*(1-drive)*approach,level*approach,9*drive,2*drive);
 boxingStep(other,rival,0,dx,3,16,f);
 boxingStep(other,rival,1,dx*.72,17,29,f);
 guard(other,rival,1,.74*approach);
 arm(other,rival,0,mix(other.hands[0],wrist,drive),shortest(other.fistAngles[0],-5,drive),other.elbows[0],other.d,.35*drive);
 other.frontArm=0;other.handDrive=[drive,0];
 return {poses:[p,other],point:other.fists[0],response:'evade'};
}

function rollResponse(ring,beat){
 const result=ring?.missedFrames?(ring.missedFrames.includes(beat.frame)?(ring.evadedFrames?.includes(beat.frame)?'evade':'guard'):'yield'):
  ring?.response==='guard'||ring?.response==='evade'?ring.response:'yield';
 return result==='evade'&&againstFence(rollPosition(ring?.rollStart??0,0,beat.frame),1)?'yield':result;
}
// Upper arm and upright forearm form a single loaded drawing. Sweep the wrist
// around the shoulder, keeping the elbow on the same side of that arc through release.
const rollLoads=[
 [147,-93,7,-3],[153,-86,-12,1],[143,-100,12,-5],
 [151,-90,-17,3],[156,-96,4,-4],[160,-84,-13,-1]
];
function rollHand(p,base,rival,skill,index,f,ring,retreat,level,ready,block){
 const beat=skill.beats[index],j=beat.hand,h=beat.frame,mode=rollResponse(ring,beat);
 const hold=mode==='evade'?0:beat.hold,release=h+hold,heavy=index===5;
 const chamber=ramp(h-(heavy?20:14),h-(heavy?7:5),f)*(1-ramp(release+1,release+8,f));
 const swing=ramp(h-2,h,f)*(1-ramp(release,release+(heavy?10:7),f));
 if(chamber<=0&&swing<=0)return 0;
 const [upperAngle,foreAngle,bearing,dy]=rollLoads[index];
 const [u,v]=armLengths(base,j),restElbow=p.elbows[j],restWrist=p.hands[j];
 const wind=chamber*(1-swing);
 const root=plus(p.shoulders[j],-(j?15:6)*base.size.arm*wind,1.4*wind);
 p.shoulders[j]=root;
 const aimPose=shiftBody(rival.base,retreat,level*ready,0);
 const aim=block?rival.pose.fists[0]:plus(mark(aimPose,'head'),1,dy);
 const tip=8.5*(j?.9:p.glove),end=polar(aim,-tip,bearing);
 const wanted=dist(root,end),reach=Math.min(wanted,(u+v)*1.12);
 const tipAt=polar(root,reach,angleOf(root,end));
 const stretch=Math.max(1,reach/(u+v)*1.025);
 const contactElbow=bendJoint(root,tipAt,u*stretch,v*stretch,plus(root,0,u),1,true);
 // Send the elbow ahead of the upright forearm on the passing cel. Interpolating the
 // wrist around the skull instead would make a horizontal swing read as an overhead chop.
 const elbowAngle=shortest(upperAngle,angleOf(root,contactElbow),1-(1-swing)**1.8);
 const wristAngle=shortest(foreAngle,angleOf(contactElbow,tipAt),swing**1.25);
 const length=1+(stretch-1)*swing;
 const elbow=polar(root,u*length,elbowAngle),wrist=polar(elbow,v*length,wristAngle);
 // The alternate hand winds while the previous one recoils. Keep its wrist above
 // its elbow on the way back through guard and expose its glove behind the head.
 const weight=Math.max(chamber,swing);
 p.elbows[j]=mix(restElbow,elbow,weight);
 p.hands[j]=mix(restWrist,wrist,weight);
 p.fistAngles[j]=shortest(p.fistAngles[j],shortest(foreAngle,bearing,swing),weight);
 p.fists[j]=dotTip(p.hands[j],p.d,p.fistAngles[j],tip);
 p.handDrive[j]=swing;
 return weight;
}
// At an occupied fence, absorb the recoil in the hips and shoulders. Resolve
// both shoes against the mat after applying the editable drawing.
export function plantRollDefender(p,{base,offset,weight}){
 const pose={...p,feet:p.feet.slice(),knees:p.knees.slice(),ankles:p.ankles.slice(),soles:p.soles.slice()};
 for(let j=0;j<2;j++){
  const floor=base.soles[j](4,2.3),goal=[floor[0]+offset,Math.min(141,floor[1])];
  const [x,y]=mix(p.soles[j](4,2.3),goal,weight);
  plant(pose,base,j,{x,y,pitch:shortest(solePitch(p,j),solePitch(base,j),weight)});
 }
 return pose;
}
function rollExchange(base,rival,skill,beat,f,ring){
 const hits=skill.beats,last=hits.at(-1),i=hits.indexOf(beat),j=beat.hand,side=j?-1:1;
 const response=rollResponse(ring,beat),clean=response==='yield',miss=response==='evade';
 const from=fenceShift([base,rival],ring?.rollStart??0),to=fenceShift([base,rival],1),span=to-from;
 const carry=clamp(ring?.rollStart??0,0,1);
 if(f<=0&&!carry)return {poses:[base,rival].map(p=>movePose(p,from)),point:plus(base.fists[j],from,0),response};
 const stop=miss?0:beat.hold,age=f-beat.frame;
 // Both cels lock on impact. The figure eight resumes from that exact exposure.
 const prev=hits[i-1],next=hits[i+1];
 const start=prev?prev.frame+(rollResponse(ring,prev)==='evade'?0:prev.hold):5;
 const finish=next?.frame??last.frame+last.hold+20;
 const turn=age<0&&!prev?-2.4*(1-clamp((f-1)/(beat.frame-1),0,1)):age<0?(i-1)+clamp((f-start)/(beat.frame-start),0,1):
  i+clamp((age-stop)/(finish-beat.frame-stop),0,1);
 const phase=turn*Math.PI,roll=Math.cos(phase),dip=Math.sin(phase)**2,cross=Math.sin(2*phase);
 const ready=ramp(0,16,f)*(1-ramp(last.frame+last.hold+6,skill.count-1,f));
 const pressure=carry+(1-carry)*ramp(0,24,f),advance=rollRigTravel(f),retreat=from+to*advance+(span-to)*rollTravel(f);
 const drive=ramp(beat.frame-2,beat.frame,f)*(1-ramp(beat.frame+stop,beat.frame+stop+7,f));
 const load=ramp(beat.frame-(i===5?14:10),beat.frame-3,f)*(1-ramp(beat.frame-2,beat.frame,f));
 const pulse=age>=0&&!miss?1-ramp(beat.frame+stop,beat.frame+stop+(i===5?15:8),f):0;
 const give=clean?pulse*(.62+.38*ramp(beat.frame+stop,beat.frame+stop+2,f)):0,cover=response==='guard'?ramp(beat.frame-7,beat.frame-2,f)*(1-ramp(beat.frame+stop,beat.frame+stop+5,f)):0;
 const dodge=miss?ramp(beat.frame-7,beat.frame-1,f)*(1-ramp(beat.frame+1,beat.frame+8,f)):0;
 const targetHeight=mark(rival,'head')[1],difference=targetHeight-base.shoulders[0][1]+6;
 const level=clamp(difference,-8,10),rivalLevel=clamp(-difference*.50,-4,13);
 const pocket=mark(rival,'head')[0]-base.shoulders[0][0]-27*base.size.arm;
 const travel=clamp(pocket-29,-23,13);
 // The waistband stays level while shoulders and head trace two lobes over the planted legs.
 const x=retreat+travel*(carry+(1-carry)*clamp(advance/.28,0,1))+ready*(1.8*roll-3.8*load+2.5*drive);
 const lean=ready*(15+15*roll-5*load+3*drive),twist=ready*(7*roll+side*drive*3);
 const p=shiftBody(base,x,ready*clamp(2+.11*level+1.5*dip,1,4),lean,twist);
 p.head=plus(p.head,ready*(8*roll-4+(j?7:1)*load),ready*(3+6*dip+4*cross+1.5*load+.3*level));
 p.angle+=ready*(4-3*roll);
 p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
 const recoilRoom=Math.max(0,to-retreat);
 const other=shiftBody(rival,retreat+Math.min(recoilRoom,give*(i===5?7:4)+12*dodge),rivalLevel*ready+give*(j?-2:2)+3*dodge,
  -(i===5?16:10)*give-18*dodge+2*cover,side*3*give);
 other.head=plus(other.head,give*(i===5?3:1.5),give*(j?-1.8:.7));
 other.angle+=give*(j?-13:6);other.chin=local(other.head,other.d,other.angle)(13*other.size.head,5*other.size.head);
 other.squash=(i===5?.09:.055)*give;other.hurt=Number(give>.2);
 for(let leg=0;leg<2;leg++){
  // Gather the rear shoe, then replace the lead. Short alternating plants keep the hips between the shoes.
  const step=rollRigTravel(f,1-leg);
  const ownTravel=to*step+(span-to)*rollTravel(f,leg),awayTravel=to*step+(span-to)*rollTravel(f,leg,true);
  const pocketStep=carry+(1-carry)*clamp(step/.28,0,1);
  const lift=Math.min(3.2,Math.abs(rollRigTravel(f+1,1-leg)-rollRigTravel(f-1,1-leg))*(to+travel)*.32);
  const awayLift=Math.min(3.2,Math.abs(rollRigTravel(f+1,1-leg)-rollRigTravel(f-1,1-leg))*to*.48);
  const foot=base.soles[leg](4,2.3),back=rival.soles[leg](4,2.3);
  plant(p,base,leg,{x:foot[0]+from+ownTravel+(travel+(leg?1.5:-1.5))*pocketStep,
   y:foot[1]-lift,pitch:solePitch(base,leg)+(leg?4:1)*ready*dip},1);
  plant(other,rival,leg,{x:back[0]+from+awayTravel,y:back[1]-awayLift,pitch:solePitch(rival,leg)},1);
  guard(other,rival,leg,(.60+.38*cover)*pressure);
  guard(p,base,leg,.86*ready);
 }
 p.handDrive=[0,0];p.frontArm=0;let strongest=0;
 for(const [index,h] of hits.entries()){
  if(f<h.frame-20||f>h.frame+h.hold+10)continue;
  const weight=rollHand(p,base,{base:rival,pose:other},skill,index,f,ring,retreat,rivalLevel,ready,index===i&&cover);
  if(weight>strongest||weight===strongest&&index===i){p.frontArm=h.hand;strongest=weight;}
 }
 p.drive=p.handDrive[0];p.grip=base.grip*(1-.84*ready);
 const fenceFooting=carry>.82?{base:rival,offset:from+span*rollTravel(f),weight:ramp(.82,1,carry)}:null;
 return {poses:[p,other],point:p.fists[j],response,contactMark:age>=0&&!miss?p.fists[j]:undefined,fenceFooting};
}

const cache=new WeakMap();
function prepared(data,looks,skill){
 let state=cache.get(data);
 const shape=looks.map(o=>[o.base,o.height,o.weight,o.muscle].join('/')).join(':');
 if(!state||state.shape!==shape){
  state={shape,bases:looks.map((l,i)=>restPose(data,l,i)),plans:new WeakMap()};cache.set(data,state);
 }
 let plan=state.plans.get(skill);
 if(!plan&&(skill.id==='ducking'||skill.id==='dempsey-roll')){
  plan={};state.plans.set(skill,plan);
 }
 if(!plan){
  const motions=skill.beats.map(b=>action(...state.bases,b));
  if(skill.id==='rope-break'){
   for(const q of motions)q.release=q.beat.frame+q.beat.hold;
   plan={actions:motions,rope:stageRopeBreak(...state.bases,skill)};
  }else if(skill.id==='midnight-bell'){
   for(const q of motions)q.release=q.beat.frame+q.beat.hold;
   plan={actions:motions,bell:stageLastBell(...state.bases,skill)};
  }else if(skill.id==='double-jab'){
   for(const q of motions)q.release=q.beat.frame+q.beat.hold;
   plan={actions:motions,doubleJab:stageDoubleJab(...state.bases,skill.beats,skill.count-1)};
  }else if(skill.id==='shovel-hook'||skill.id==='double-level'){
   for(const q of motions)q.release=q.beat.frame+q.beat.hold;
   plan={actions:motions,bodyUpper:stageBodyUpper(...state.bases,skill)};
  }else if(skill.id==='check-hook'){
   motions[1].release=skill.hit+skill.hold;
   plan={actions:motions,pivotHook:stagePivotHook(...state.bases,skill)};
  }else if(skill.id==='body-shot'){
   const q=motions[0];q.release=skill.hit+skill.hold;
   plan={actions:motions,bodyShot:bodyShotRange(...state.bases,q)};
  }else if(skill.id==='short-hook'){
   plan=stageHook(state.bases,skill,motions);
  }else if(skill.id==='uppercut'){
   const q=motions[0];q.release=skill.hit+skill.hold;
   plan={actions:motions,upper:Object.fromEntries(['yield','guard','tackle'].map(mode=>[mode,upperRange(...state.bases,q,skill.count-1,mode)]))};
  }else if(skill.id==='knee-strike'){
   motions[0].release=skill.hit+skill.hold;
   plan={actions:motions,kneeShapes:Object.fromEntries(['yield','guard','tackle'].map(mode=>[mode,kneeImpactShape(...state.bases,mode)]))};
  }else if(skill.id==='spinning-backfist'){
   motions[0].release=skill.hit+skill.hold;
   plan={actions:motions};
  }else if(skill.id==='comet-heel'){
   for(const q of motions)q.release=q.beat.frame+q.beat.hold;
   plan={actions:motions,comet:stageCometHeel(...state.bases,skill)};
  }else if(skill.id==='calf-kick'||skill.id==='low-kick'){
   motions[0].release=skill.hit+skill.hold;
   plan={actions:motions,lowKick:lowKickRange(...state.bases,motions[0],skill.count-1)};
  }else{
   if(motions[0].beat.routeInk===undefined&&motions.length===1&&['low','oblique','front'].includes(motions[0].beat.kind))motions[0].snapKick=true;
   plan=footwork(state.bases[0],skill,motions,state.bases[1]);
   if(motions[0].snapKick&&['low','oblique'].includes(motions[0].beat.kind)){
    const q=motions[0];
    plan.kickContact=choreograph(plan,state.bases,skill,q,q.beat.frame).point;
   }
   if(motions[0].beat.routeInk!==undefined){
    plan.route=true;
    for(const q of motions)if(q.zone){
     let shot=choreograph(plan,state.bases,skill,q,q.beat.frame);
     const target=mark(shot.poses[1],q.zone);
     q.rangeFit=relative(shot.point,target).map(v=>clamp(v,-10,10));
     shot=choreograph(plan,state.bases,skill,q,q.beat.frame);
     q.contact=shot.point;
     const next=motions[1];
     if(q===motions[0]&&next?.beat.turn?.plant){
      next.kickLink={pose:shot.poses[0],leg:q.active,landing:plan.at(next.beat.turn.plant).feet[q.active]};
     }
    }
   }
   if(skill.id==='one-two')stageOneTwo(plan,...state.bases);
   if(skill.id==='weave-counter'){
    const defender=state.bases[0];
    plan.weaveJab=stageWeaveJab(data,looks,defender);
    motions[0].weaveDepth=clamp(plan.weaveJab.height-defender.head[1]+19,7,29);
    motions[0].weaveClearance=4*defender.size.head+.24*motions[0].weaveDepth;
   }
  }
  state.plans.set(skill,plan);
 }
 return {bases:state.bases,plan};
}
export function sampleStrike(data,looks,skill,f,beat,ring){
 if(skill.beats[0].kind==='splash')return splashScene(looks,skill,f,beat,ring);
 const preparedSkill=prepared(data,looks,skill),plan=preparedSkill.plan;
 if(skill.id==='ducking'||skill.id==='dempsey-roll'){
  const [base,rival]=preparedSkill.bases;
  const at=t=>skill.id==='ducking'?duckExchange(base,rival,t):rollExchange(base,rival,skill,beat,t,ring);
  const scene=at(f);
  scene.trail=f>=beat.frame-3&&f<=beat.frame+2?[2,1.5,1,.5].map(dt=>at(Math.max(beat.start,f-dt)).point):[];
  scene.trail.push(scene.point);
  return scene;
 }
 let bases=preparedSkill.bases,q=plan.actions[skill.beats.indexOf(beat)],kickEntry;
 const from=ring?.fromKick;
 if(skill.id==='spinning-backfist'&&from?.skill?.beats[0]?.kickTiming){
  plan.kickEntries??=new WeakMap();
  kickEntry=plan.kickEntries.get(from);
  if(!kickEntry){
   const old=prepared(data,looks,from.skill).plan,k=old.actions[0],end=from.skill.count-1;
   const at=clamp(from.frame,k.release,end),response=from.response??'yield';
   const clock=f=>response==='evade'?k.release+(f-k.beat.frame)*(end-k.release)/(end-k.beat.frame):f;
   const pair=roundKickPose(old.lowKick,k,clock(at),end,response).poses;
   const receiverAt=f=>lowKickReceiver(old.lowKick.rival,k,clock(clamp(at+f,at,end)),end,response,old.lowKick.block);
   const recovered=receiverAt(beat.frame),spin=action(pair[0],recovered,beat);
   spin.release=beat.frame+beat.hold;
   // Finish rising out of a crouched landing as the opponent regains height.
   // Fit the shoulder level to the drawn reach of this particular pair.
   const space=pressureExchange(...pair,spin.goal,{fromKick:from});
   const contact=advancingBackfist(pair[0],recovered,spin,beat.frame,skill.count-1,space);
   const dy=mark(contact.poses[1],'head')[1]-contact.point[1];
   spin.level+=clamp(dy,-12*pair[0].size.leg,12*pair[0].size.leg);
   kickEntry={pair,spin,receiverAt};plan.kickEntries.set(from,kickEntry);
  }
  bases=kickEntry.pair;q=kickEntry.spin;
 }
 const exchange=plan.kneeShapes?kneeExchange(...bases,plan.kneeShapes,ring):
  skill.id==='spinning-backfist'?pressureExchange(...bases,q.goal,ring):null;
 const selectable=plan.upper?['guard','evade','tackle']:plan.lowKick||plan.comet||plan.kickContact||plan.bodyShot||plan.rope||plan.bell||plan.doubleJab||plan.bodyUpper||plan.pivotHook?['guard','evade']:[];
 if(plan.route)selectable.push('guard','evade');
 const response=exchange?.response??(selectable.includes(ring?.response)?ring.response:'yield');
 const miss=response==='evade'||response==='backstep';
 const hold=!miss&&!beat.incoming&&(!plan.pivotHook||beat.kind==='hook')&&(!plan.rope||beat.kind!=='stepBack')&&(!plan.comet||beat.kind!=='axe');
 const clock=hold&&(!plan.route||q.zone)&&f>=beat.frame&&f<=q.release?beat.frame:f;
 const pair=exchange?[movePose(bases[0],exchange.a0),movePose(bases[1],exchange.b0)]:bases;
 const at=t=>{
  if(plan.rope)return ropeExchange(pair[0],plan.rope,beat,t,response);
  if(plan.bell)return bellExchange(pair[0],plan.bell,beat,t,response);
  if(beat.incoming)return dodgeExchange(plan,pair,skill,q,t);
  if(plan.upper)return advancingUpper(plan.upper[response]??plan.upper.yield,q,t,skill.count-1,response);
  if(plan.comboAim)return oneTwoExchange(plan,...pair,q,t,skill.count-1);
  if(plan.doubleJab)return doubleJabExchange(pair[0],plan.doubleJab,t,response);
  if(plan.bodyUpper?.headHook)return bodyHeadExchange(pair[0],plan.bodyUpper,beat,t,response);
  if(plan.bodyUpper)return bodyUpperExchange(pair[0],plan.bodyUpper,beat,t,response);
  if(plan.pivotHook)return pivotHookExchange(pair[0],plan.pivotHook,t,response);
  if(plan.hookTarget)return snapHook(plan,...pair,q,t,skill.count-1);
  if(plan.kneeShapes)return advancingKnee(...pair,plan.kneeShapes[response]??plan.kneeShapes.yield,exchange,t,skill.count-1);
  if(miss&&t>beat.frame){
   // Skip the contact hold on a miss; keep the original finishing position and duration.
   t=q.release+(t-beat.frame)*(beat.end-q.release)/(beat.end-beat.frame);
  }
  if(plan.bodyShot)return bodyShot(plan.bodyShot,beat,t,response);
  if(exchange){
   const defender=kickEntry?movePose(kickEntry.receiverAt(ring.settled?skill.count:t),exchange.b0):pair[1];
   return advancingBackfist(pair[0],defender,q,t,skill.count-1,exchange);
  }
  if(plan.comet)return cometHeelExchange(pair[0],plan.comet,beat,t,response);
  if(plan.lowKick)return roundKickPose(plan.lowKick,q,t,skill.count-1,response);
  const scene=choreograph(plan,bases,skill,q,t);
  if(plan.route&&(q.zone||response==='evade'&&t>=plan.actions.find(a=>a.zone).beat.start)&&response!=='yield')routeDefense(plan,bases,q,t,response,scene);
  return scene;
 };
 const scene=at(clock);
 if(plan.route){
  scene.response=response;
  if(q.zone&&!miss)scene.contactMark=q.contact;
 }
 if(plan.weaveJab)scene.response='evade';
 if(plan.doubleJab&&!miss&&f>=beat.frame){
  const marks=response==='guard'?plan.doubleJab.block:plan.doubleJab.clean;
  scene.jabContact=marks[beat===skill.beats[0]?0:1];
 }
 if(plan.kickContact&&response!=='yield'){
  scene.poses[1]=defendLowKick(plan,pair[1],pair[0],q,clock,response);
 }
 if(plan.kneeShapes){
  if(!miss&&response!=='guard'&&f>=beat.frame&&f<=beat.frame+22){
   const target=plus(plan.kneeShapes[response].target,exchange.b0+exchange.early,0);
   const from=at(beat.frame-2).point,span=Math.max(.01,dist(from,target));
   scene.kneeImpact={point:target,axis:[(target[0]-from[0])/span,(target[1]-from[1])/span]};
  }
  const foot=pair[0].soles[0](4,2.3);
  scene.landingMarks=[{f:20,x:foot[0]+Math.min(10*pair[0].size.leg,exchange.toHit*.30)},
   {f:38,x:foot[0]+exchange.travel,landing:true}];
 }
 if(exchange||plan.lowKick||plan.comet||plan.upper||plan.kickContact||plan.bodyShot||plan.rope||plan.bell||plan.doubleJab||plan.bodyUpper||plan.pivotHook)scene.response=response==='tackle'?'yield':response;
 if(plan.upper)scene.outcome=response;
 if(exchange)scene.ring=exchange;
 // Two displayed swing frames still trace a curved path in between drawings.
 const fastRelease=plan.comboAim||plan.rope||plan.bell||plan.doubleJab||plan.bodyUpper||plan.pivotHook||plan.hookTarget||plan.bodyShot||plan.upper||plan.kneeShapes||q.snapKick||plan.lowKick||plan.comet||skill.id==='spinning-backfist';
 const trailTimes=(fastRelease||beat.routeInk)&&clock>=beat.frame-1&&clock<=beat.frame?[2,1.5,1,.67,.33]:[5,3,1];
 scene.trail=trailTimes.map(delta=>{
  let t=Math.max(beat.start,clock-delta);if(hold&&t>=beat.frame&&t<=q.release)t=beat.frame;
  return at(t).point;
 });
 scene.trail.push(scene.point);return scene;
}
