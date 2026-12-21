import {actionKeys} from './knight-keys.js?v=20261221_092647_codex';
import {local,dist,clamp,joint} from '../build.js?v=20261221_092647_codex';
import {hinge,ramp,track} from '../ohtani-motion.js?v=20261221_092647_codex';
import {strikes,blocks} from './knight-score.js?v=20261221_092647_codex';
const R=Math.PI/180;
// Shoulder-centred paths. First three columns after time are upper-body
// reach direction, projected reach and blade angle. The last is yaw. The
// hands continue through the target down to the belt before the point settles.
const descending=track([
  [-12,-43,63,-150,25],[-9,-38,67,-142,19],[-6,-21,70,-112,13],
  [-4,1,72,-85,7],[-2,26,74,-53,3],[0,52,73,-17,1],
  [3,69,68,-5,-3],[7,74,65,-2,-7],[12,70,62,-3,-12],[21,53,60,-12,-21]
]);
const ascending=track([
  [-14,72,62,-2,-17],[-9,73,66,2,-24],[-5,67,71,4,-17],
  [-2,54,74,4,-9],[0,35,75,-10,0],[3,4,73,-61,16],
  [7,-23,68,-106,33],[12,-30,62,-126,38],[17,-18,59,-99,23]
]);
// Sweep in depth, with the far edge lifting on entry and dropping on
// exit. A profile view still shows an ellipse instead of a second thrust.
const across=track([
  [-10,6,51,-46,66],[-6,9,56,-39,63],[-3,13,65,-21,47],
  [0,26,74,-2,1],[3,38,69,13,-43],[7,47,55,24,-64],[13,52,51,20,-57]
]);
function edgeArc(s,f){
  for(const e of s.events){
    if(e.kind==='sweep'){
      const t=f-e.frame,w=ramp(t,-10,-5)*(1-ramp(t,6,14));
      if(w){
        const [a,r,tilt,z]=across(t);
        return {a,r,tilt,z,w,t,up:true};
      }
    }
    const up=e.kind==='rise';
    if(!up&&e.kind!=='heavy'&&e.kind!=='cut')continue;
    const t=f-e.frame;
    const pair=s.id==='cross'||s.id==='surge';
    const w=up?(pair&&t>=-12?1:ramp(t,-14,-6))*(1-ramp(t,8,17)):
      ramp(t,-12,-7)*(pair?Number(t<(s.id==='surge'?17:12)):1-ramp(t,14,27));
    if(w<=0)continue;
    let [a,r,tilt,z]=(up?ascending:descending)(t);
    if(s.id==='diagonal'){
      z+=-33+73*ramp(t,-7,8);
      a-=7;tilt+=6;
    }else if(s.id==='counter'){
      a-=6;tilt-=4;
    }else if(s.id==='breaker'&&!up){
      a+=2;z*=-1;
    }
    return {w,a,r,tilt,z,t,up};
  }
  return null;
}
export const fallAngle=(id,f)=>id==='fall'?ramp(f,42,59):id==='rise'?1-ramp(f,14,51):0;
// During contact the hips brace, then the hands yield and the point changes course.
export function clock(s,frame,{reply='yield',boost=true,fx=true}={}){
  if(!boost||!fx||reply==='evade')return frame;
  for(const e of s.events){
    const a=frame-e.frame;
    if(a>0&&a<10&&e.kind!=='avoid'&&e.kind!=='ground'){
      const strength=e.kind==='ram'?3.35:e.kind==='heavy'?3:reply==='guard'||blocks.has(e.kind)?1.4:2;
      return frame-strength*ramp(a,0,strength*1.58)*(1-ramp(a,strength*1.58,10));
    }
  }
  return frame;
}
export function swordPose(s,frame,face,options={}){
  const f=clock(s,clamp(frame,0,s.count-1),options);
  const {keys,feet}=actionKeys(s.id,f);
  let [x,h,lean,gx,gy,pitch,yaw,turn,tilt]=keys;
  const prone=fallAngle(s.id,f);
  const arc=edgeArc(s,f);
  if(arc){
    if(!arc.up)lean-=Math.max(0,lean-25)*arc.w*ramp(arc.t,-4,2);
    pitch+=(arc.tilt-pitch)*arc.w;
    yaw+=(arc.z-yaw)*arc.w;
  }
  // The knight turns a shoulder up to clear the helmet. The pommel strike
  // alone folds next to the ribs rather than travelling over the crown.
  const high=ramp(-pitch,77,135)*(s.id==='pommel'?0:1);
  gy+=high*Math.max(0,119-gy);
  gx+=high*(31-gx);
  if(s.id==='pommel')gy-=ramp(-pitch,116,156)*13;
  const breathe=Math.sin(f*.047)*Math.sin(Math.PI*f/(s.count-1));
  const anchors=feet.map(([x,y])=>[x,y-11]);
  const rootOffset=[local([0,0],1,lean)(-10,1),local([0,0],1,lean)(11,0)];
  // Feet constrain pelvis elevation; never lengthen a leg to finish a stride.
  for(let i=0;i<2;i++){
    const [u,v]=rootOffset[i],dx=anchors[i][0]-x-u;
    h=Math.min(h,Math.sqrt(Math.max(0,80.3**2-dx*dx))-anchors[i][1]+v);
  }
  for(let pass=0;pass<4;pass++){
    const knee=joint([x+rootOffset[0][0],rootOffset[0][1]-h],anchors[0],[0,0],[43,0],[43,41],1);
    if(knee[1]<=-13.1)break;
    h+=Math.min(5,knee[1]+13.2);
  }
  const hip=[x,-h],body=local(hip,1,lean);
  const roots=rootOffset.map(([u,v])=>[x+u,v-h]);
  const knees=roots.map((a,i)=>joint(a,anchors[i],[0,0],[43,0],[43,41],1));
  // Open the lead shoulder a little before the hilt leaves the guard.
  // Keep reaching while the tip passes the target. The weapon can turn
  // through the third axis without winding the wrist around the handle.
  const reachAt=(e,b,c,d,g)=>ramp(f,e.frame+b,e.frame+c)*(1-ramp(f,e.frame+d,e.frame+g));
  let extend=0,follow=0,turnIn=0;
  for(const e of s.events){
    if(!strikes.has(e.kind)||e.kind==='pommel')continue;
    const push=e.kind==='draw'?.64:1;
    extend=Math.max(extend,push*reachAt(e,-12,-2,4,15));
    turnIn=Math.max(turnIn,push*reachAt(e,-15,-5,3,13));
    if(['heavy','cut','sweep','low','rise'].includes(e.kind))
      follow=Math.max(follow,reachAt(e,-5,1,7,17));
  }
  const lift=s.id==='pommel'?0:ramp(-pitch,51,114);
  const shoulders=[body(-17+turn*.58*(1-high)+11*high+4*turnIn,-47+turn*.13-breathe-9*lift),
    body(23+turn*.18-8*lift,-49-turn*.12-breathe-9*lift)];
  const head=body(4,-79-breathe*.9);
  const impact=s.events.find(e=>f>=e.frame-9&&f<e.frame+9);
  const drive=Math.max(extend,follow*.93);
  const active=(s.id==='rise'?1:ramp(f,0,10))*(s.id==='fall'?1:1-ramp(f,s.count-11,s.count-1));
  const present=active*ramp(pitch,-89,-19);
  const spread=Math.max(lift,drive,active*.68,prone,arc?.w||0);
  // Lead with the shoulder line, then straighten through the cut. The
  // trailing hand must travel past the breastplate even on a low return.
  const load=ramp(-pitch,62,150)*(s.id==='pommel'?0:1);
  gx+=10*lift*(1-high)-high*8+(extend*22+follow*13)*(1-load);
  // Let the elbows lead the hands past the face in the high guards.
  if(s.id==='window'){
    const hang=ramp(f,22,43)*(1-ramp(f,68,90));
    pitch-=20*hang;gy-=7*hang;
  }
  if(prone){
    gy-=8*prone;pitch-=5*prone;
  }
  const release=Math.max(active,follow,extend)*(1-load);
  const rearX=shoulders[0][0]-x+31*Math.cos(pitch*R)*Math.cos(yaw*R);
  const clearance=rearX+46+10*present+12*drive;
  gx+=release*Math.max(0,clearance-gx);
  const clash=s.events.find(e=>strikes.has(e.kind)&&frame>=e.frame&&frame<=e.frame+16);
  let recoil=0;
  if(clash&&options.reply==='guard'){
    const t=frame-clash.frame;
    const absorb=ramp(t,0,4)*(1-ramp(t,6,16));
    recoil=absorb;
    gx-=12*absorb;pitch-=absorb*(clash.kind==='rise'?-18:18);yaw+=12*absorb;
  }
  // The blade and hilt are one spatial line. A horizontal cut goes through Z;
  // the silhouette contracts but steel length and finger spacing never change.
  const projection=Math.cos(yaw*R);
  const axis=[Math.cos(pitch*R)*projection,Math.sin(pitch*R)*projection,Math.sin(yaw*R)];
  let guard=[x+gx,-h-gy];
  const plus=(q,t)=>[q[0]+t*axis[0],q[1]+t*axis[1]];
  const grips=[-31,-11];
  if(arc){
    const theta=(arc.a+recoil*(clash?.kind==='rise'?13:-13))*R;
    const span=arc.r-recoil*9;
    const target=plus([shoulders[0][0]+Math.cos(theta)*span,
      shoulders[0][1]+Math.sin(theta)*span],31);
    for(let j=0;j<2;j++)guard[j]+=(target[j]-guard[j])*arc.w;
  }
  // Alternate projections onto the two reach discs, anchored to the same rigid hilt.
  for(let pass=0;pass<5;pass++){
    shoulders.forEach((a,i)=>{
      const b=plus(guard,grips[i]),span=dist(a,b),reach=i?49.4+21*spread:75.4;
      if(span>reach){
        guard[0]+=(a[0]-b[0])*(1-reach/span);
        guard[1]+=(a[1]-b[1])*(1-reach/span);
      }
    });
    guard[1]=Math.min(guard[1],-5-111*axis[1],-9+49*axis[1]);
  }
  const hands=grips.map(t=>plus(guard,t));
  const elbows=hands.map((end,i)=>{
    const a=shoulders[i],dx=end[0]-a[0],dy=end[1]-a[1],m=Math.max(.01,Math.hypot(dx,dy));
    // As the hand travels above the shoulder, roll the elbow out of the
    // screen plane rather than flipping to the other planar IK solution.
    const fold=1-ramp(m,6,37);
    // A two-hand grip uses different elbow planes. Rotate out of the
    // picture at the end of the cut, so the lower arm is behind the fist
    // instead of pointing up through the underside of the gauntlet.
    const open=Math.max(drive,.66*lift,.86*present,arc?.w||0)*(1-load*.76);
    const plane=11*fold+14*(1-ramp(dx,-10,27))*ramp(-dy,-6,22);
    const pole=[-dy,Math.max(dx,16*fold),(i?-1:1)*(plane+m*open*(i?1.16:2.65))];
    // The leading wrist can be directly in front of the far shoulder. Keep
    // the depth of the grip so that the hinge does not see a zero-length chord.
    const q=hinge([...a,0],[...end,(i?21:-29)*fold],i?23+11*spread:38,i?28+11*spread:40,pole);
    q[1]=Math.min(-13,q[1]);
    return q.slice(0,2);
  });
  const below=impact?.kind==='chest'||impact?.kind==='break'||prone>.3;
  const strain=impact&&strikes.has(impact.kind)&&Math.abs(f-impact.frame)<4;
  const mood=below?'hurt':strain?'roar':impact?'grit':s.id==='winded'?'breath':'focus';
  const blink=s.count>99&&f>s.count-20&&f<s.count-15;
  return {f:frame,hip,lean,turn,prone,head,tilt,roots,knees,feet,ankles:anchors,shoulders,elbows,hands,fists:hands,
    blade:{guard,point:plus(guard,111),pommel:plus(guard,-44),pitch,axis,yaw,projection,behind:pitch< -95&&(s.id!=='pommel'||pitch> -152)},
    frontArm:0,face:face||(blink?'blink':mood),lung:.42+.32*breathe,brace:turn/25,look:0,
    hem:[11,13,15].map(d=>Math.sin((f-d)*.16)*1.25+.5*Math.sin((f-d)*.35))};
}
