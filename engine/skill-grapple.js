import {clamp, dist, fit, KNUCKLE, local, MAT_Y, mirrorRole, mix, pairPoses, torsoPoint} from './build.js?v=20261219_224021_gemini';
import {BASE_IDS} from './wardrobe.js?v=20261219_224021_gemini';
import {poleElbow,seated} from './mat-posing.js?v=20261219_224021_gemini';
import {spiralGroundEntry} from './spiral-motion.js?v=20261219_224021_gemini';
import {suplexScene} from './suplex-motion.js?v=20261219_224021_gemini';
import {movePose} from './skill-backspin.js?v=20261219_224021_gemini';
import {armTrianglePair} from './arm-triangle-motion.js?v=20261219_224021_gemini';
import {backTakeSeat,jiujitsuSubmission} from './skill-mat-jiujitsu.js?v=20261219_224021_gemini';
import {armbarApproach,armbarRejected} from './armbar-counter-motion.js?v=20261219_224021_gemini';
import {rearEntry} from './rear-entry.js?v=20261219_224021_gemini';
import {triangleEntry} from './triangle-motion.js?v=20261219_224021_gemini';

import {kneeEntry,kneePass,passLayers} from './side-pass.js?v=20261219_224021_gemini';
import {contactEntry} from './mat-contact-motion.js?v=20261219_224021_gemini';
import {contactLayers} from './mat-contact-exposures.js?v=20261219_224021_gemini';
import {isMythicCustom,MYTHIC_RIG,sampleMythic} from './mythic-skills.js?v=20261219_224021_gemini';

const submissionDrawings={
  'arm-triangle':(looks,skill,f)=>armTrianglePair(looks,skill,f,descend),
  'rear-naked-choke':jiujitsuSubmission,'triangle-choke':jiujitsuSubmission,armbar:jiujitsuSubmission
};

// All key poses use the same tackle drawing rig. Offsets are in native stage pixels.
// Angles are local to each fighter. Feet retain their own tracks when the hips move.
const key = (source, a = {}, b = {}, hands = 'rig') => ({source, a, b, hands});
const keys = {
  ready: key(0),
  entryStep: key(33),
  // The front sole has settled before the weight shift. The rear sole stays at
  // that same mark through the first passing drawing of the shot.
  shotPlant: key(30),
  shotLoad: key(30,{x:-4,y:3,lean:-5,head:-4}),
  shotSet: key(31,{x:-5.5,y:4.7,lean:-7,head:-5}),
  shotPush: key(32,{x:-4.5,y:4,lean:-4,head:-3}),
  shotPass: key(39,{x:1,y:2,lean:5,head:4}),
  shotCatch: key(46,{x:10,y:2,lean:12,head:6},{x:6,y:4,lean:-15,head:-9},'wrap'),
  shotCarry: key(54,{x:7,y:1,lean:3},{x:6,y:1,lean:-9,fold:.20},'carry'),
  descent: key(79,{x:2,lean:4},{x:2,y:-4,fold:.50},'carry'),
  slamCrest: key(73,{y:-3,lean:-8},{y:-10,lean:-17,fold:.88},'carry'),
  matPass: key(82.65,{x:2,lean:4},{x:2,y:-3,fold:.30},'carry'),
  slamPass: key(83.05,{x:2,lean:4},{x:2,y:-3,fold:.30},'carry'),
  matCatch: key(84.2,{x:1,lean:2},{x:1,y:-1,fold:.12},'carry'),
  matSettle: key(105,{x:8,y:1,frontX:6,backX:3},{lean:2},'control'),
  shoot: key(44),
  clinch: key(49, {x:9, y:-4, lean:-28, head:-10}, {lean:14, head:8}, 'clinch'),
  waistTie: key(49,{x:5,y:-2,lean:-33,head:-15},{x:2,lean:10,head:5},'waist'),
  bridgeTie: key(44,{x:3,lean:-22,head:-10},{x:1,lean:7},'waist'),
  tripTie: key(53,{x:6,lean:-24,frontX:23,frontY:-13},{lean:-21,frontX:4,frontY:-11},'waist'),
  lowTie: key(44,{x:4,y:5,lean:8,frontX:13,backX:-5},{lean:9},'waist'),
  trip: key(53, {x:5, lean:-14, frontX:18, frontY:-10}, {lean:-26, frontX:-9, frontY:-13}, 'clinch'),
  load: key(48,{x:5,y:3,lean:7},{lean:8},'carry'),
  lift: key(70, {y:-2, lean:-12}, {y:-5, lean:-12,fold:.86},'carry'),
  throw: key(76, {x:5, lean:-9}, {x:10, y:-12, lean:-35, pelvis:-32, head:-20,fold:1},'carry'),
  bridgeTurn: key(73.4,{x:2,y:-4,lean:-14,head:-5},{x:4,y:-13,lean:-31,pelvis:-25,head:-18,fold:.96},'carry'),
  bridgeCrest: key(75.3,{x:3,lean:-4},{x:6,y:-10,lean:-25,pelvis:-16,head:-12,fold:.82},'carry'),
  fall: key(82,{x:3},{x:3,fold:.42},'carry'),
  slam: key(87),
  land: key(105, {x:7}),
  control: key(127, {x:23, y:-1, lean:-4, feetX:14}, {lean:3}, 'control'),
  pass: key(116, {x:25, lean:-30, y:-5, frontX:34, frontY:-7, backX:5}, {lean:11, frontX:12, frontY:-12}, 'pass'),
  sweep: key(109, {x:12, lean:-6, pelvis:4, frontX:24, backX:3}, {x:7, lean:21, pelvis:25, frontX:22, frontY:-19, backY:-3}, 'sweep'),
  roll: key(110, {x:22, y:-4, lean:25, pelvis:21, frontX:17, frontY:-9, backY:-18}, {lean:19, pelvis:32, frontX:28, frontY:-25, backX:16, backY:-18}, 'roll'),
  mount: key(122,{x:31,y:-6,lean:-38,pelvis:-10,head:-32,frontX:23,backX:13},{lean:4},'mount'),
  gather: key(123,{x:29,y:-3,lean:-26,pelvis:-8,head:-23,frontX:27,backX:10},{lean:12,head:8},'gather'),
  chamber: key(125,{x:30,y:-9,lean:-54,pelvis:-14,head:-39,nearLift:4,frontX:24,backX:14},{lean:8,head:2},'chamber'),
  farChamber: key(125,{x:35,y:-10,lean:-61,pelvis:-16,head:-42,farLift:4,frontX:25,backX:14},{lean:9,head:2},'chamber'),
  heavyChamber: key(125,{x:27,y:-15,lean:-70,pelvis:-23,head:-49,nearLift:5,farLift:5,frontX:29,backX:10},{lean:12,head:8},'chamber'),
  arc: key(125,{x:33,y:-8,lean:-42,pelvis:-13,head:-33,frontX:26,backX:13},{lean:8},'arc'),
  nearCoil: key(125,{x:28,y:-11,lean:-59,pelvis:-15,head:-43,nearLift:4,frontX:24,backX:14},{lean:9,head:3},'chamber'),
  farCoil: key(125,{x:33,y:-12,lean:-64,pelvis:-18,head:-43,farLift:5,frontX:25,backX:14},{lean:10,head:3},'chamber'),
  finalCoil: key(125,{x:25,y:-17,lean:-76,pelvis:-25,head:-52,nearLift:6,frontX:28,backX:11},{lean:13,head:9},'chamber'),
  passingFist: key(125,{x:32,y:-8,lean:-44,pelvis:-13,head:-32,frontX:25,backX:14},{lean:9,head:3},'arc'),
  matPunch: key(117,{x:32,y:-2,lean:-25,pelvis:-8,head:-21,frontX:24,backX:14},{x:4,lean:-5,head:-12},'pound'),
  matFinisher: key(117,{x:35,y:-1,lean:-17,pelvis:-4,head:-13,frontX:28,backX:11},{x:7,lean:-8,head:-17},'pound'),
  matPost: key(123,{x:25,y:-6,lean:-41,pelvis:-10,head:-34,frontX:21,backX:9},{lean:7,head:3},'mount'),
  matUpright: key(125,{x:21,y:-15,lean:-73,pelvis:-20,head:-52,frontX:22,backX:8},{lean:11,head:6},'gather'),
  matHighCoil: key(125,{x:22,y:-15,lean:-73,pelvis:-22,head:-48,frontX:25,backX:9},{lean:12,head:8},'chamber'),
  pound: key(117,{x:31,y:-4,lean:-28,pelvis:-9,head:-24,frontX:23,backX:14},{x:1,lean:-3,head:-7},'pound'),
  press: key(117,{x:32,y:-2,lean:-20,pelvis:-6,head:-18,frontX:23,backX:14},{x:2,lean:-4,head:-10},'press'),
  heavyDown: key(117,{x:33,y:-3,lean:-20,pelvis:-4,head:-16,frontX:28,backX:11},{x:3,lean:-7,head:-14},'pound'),
  heavyPress: key(117,{x:36,y:1,lean:-13,pelvis:-2,head:-12,frontX:29,backX:12},{x:5,lean:-10,head:-18},'press'),
  recoil: key(130,{x:30,y:-7,lean:-45,pelvis:-12,head:-32,frontX:24,backX:14},{lean:4,head:4},'recoil'),
  relay: key(130,{x:31,y:-6,lean:-38,pelvis:-11,head:-29,frontX:24,backX:14},{lean:4,head:4},'relay'),
  defendedEntry: key(43, {x:2}, {y:2, lean:13, frontX:3, backX:6}, 'meet'),
  sprawl: key(49, {x:2, y:8, lean:12, pelvis:6, frontX:1, backX:-4}, {x:3, y:9, lean:58, pelvis:24, head:33, frontX:18, backX:25}, 'sprawl'),
  pushOff: key(39, {x:3, y:5, lean:8, backX:-3}, {x:5, y:4, lean:25, frontX:8, backX:13}, 'meet'),
  rise: key(38, {x:15, y:5, lean:10, frontX:17}, {x:10, y:12, lean:29, backX:15}, 'meet'),
  escape: key(5, {x:-6, feetX:-6}, {x:9, feetX:9}),
  backRide: key(126, {x:33, lean:-10, feetX:18, backX:10}, {lean:16, pelvis:12, head:10, frontY:-7}, 'control'),
  matTrip: key(87,{x:-4,lean:-8,frontX:11,backX:-5},{x:3,frontX:9,frontY:-8,backX:-6},'pass'),
  hookLeg: key(53,{x:8,lean:-22,frontX:23,frontY:-13},{lean:-24,frontX:4,frontY:-11},'clinch'),
  reshoot: key(44,{x:6,y:3,lean:11,frontX:13,backX:-5},{lean:12},'clinch'),
  kneelDown: key(85,{x:-3,lean:-7},{lean:11,frontY:-5},'pass'),
  wideRide: key(123,{x:24,y:-7,lean:-34,frontX:32,backX:3},{lean:5,frontX:3,frontY:-8},'pass'),
  lateralPass: key(119,{x:10,y:-6,lean:-13,frontX:35,backX:0},{lean:17,frontY:-15,frontX:15},'pass'),
  spiralLoad: key(119,{x:22,lean:-17,frontX:18},{lean:20,pelvis:21,frontX:23,frontY:-14,backX:9,backY:-5},'pass'),
  wedge: key(123,{x:9,y:-4,lean:-22,frontX:8,backX:-2},{lean:15,frontX:20,frontY:-14,backX:11},'pass'),
  scramblePost: key(116,{x:10,y:-6,lean:-26,frontX:29,backX:-9},{lean:17,frontY:-8,backX:13},'roll'),
  spiralPost: key(120,{x:17,y:-5,lean:-25,frontX:32,backX:-8},{lean:14,frontX:19,frontY:-12},'pass'),
  slidePlant: key(123,{x:12,y:-3,lean:-18,frontX:15,frontY:-6,backX:-8},{lean:13,frontY:-13},'pass'),
  collarTurn: key(46,{x:1,y:4,lean:6,pelvis:8,frontX:9,backX:-7},{lean:4,frontX:6},'clinch'),
  kneeAcross: key(123,{x:19,y:-7,lean:-28,frontX:29,frontY:-10,backX:-3},{lean:11,frontX:12,frontY:-8},'pass'),
};

const grounded = new Set(['control','pound','pass','roll','sweep']);
const plans = new WeakMap();
const rad = Math.PI / 180;
const ease = t => t*t*(3-2*t);
const poundSegment = 17.2;
const scalar = (a,b,t) => a+(b-a)*t;

function choreography(skill) {
  if (plans.has(skill)) return plans.get(skill);
  const beats = skill.beats;
  const onMat = grounded.has(beats[0]?.kind) && skill.id !== 'ground-pound';
  const shared = skill.id === 'ground-pound' || skill.id === 'tackle-defense';
  const frames = [];
  const wrestling=skill.base==='wrestling';
  const bridge=skill.id==='sky-bridge',fault=skill.id==='fault-line';
  function pose(frame, name, hand=0, power=1, handsOnly=false) {
    if(wrestling){
      if(name==='clinch')name=bridge?'bridgeTie':'waistTie';
      if(bridge&&name==='throw')name='bridgeTurn';
      if(name==='hookLeg')name='tripTie';
      if(name==='reshoot')name='lowTie';
    }
    frames.push({frame, name, hand, power, handsOnly});
  }
  if(skill.id==='mat-strikes'){
    const [post,...strikes]=beats;
    pose(0,'matPost');pose(post.frame,'matUpright');
    for(const [i,strike] of strikes.entries()){
      const {frame,hold,hand,power}=strike,last=i===strikes.length-1;
      const coil=last?'matHighCoil':hand?'farCoil':'nearCoil';
      pose(frame-10,coil,hand,power);
      pose(frame-2,coil,hand,power);
      pose(frame-1,'passingFist',hand,power);
      pose(frame,last?'matFinisher':'matPunch',hand,power);
      pose(frame+hold,last?'matFinisher':'matPunch',hand,power);
      pose(frame+hold+4,last?'recoil':'relay',last?hand:strikes[i+1].hand,power);
    }
    pose(skill.count-1,'matPost');plans.set(skill,frames);return frames;
  }
  pose(0, onMat ? 'land' : 'ready');
  if(shared){
    pose(21,'shotPlant');
    pose(28,'shotLoad');
    pose(32,'shotSet');
    pose(33,'shotPush');
    pose(34,'shotPass');
  }
  let previous = onMat ? 'land' : 'ready';
  for (const [index,beat] of beats.entries()) {
    const {frame,hand=0,power=1,kind,hold=0} = beat;
    const last = frames.at(-1).frame;
    const before = (lead,name,minGap=1,handsOnly=false) => {
      if (frame-lead-last>=minGap) pose(frame-lead,name,hand,power,handsOnly);
    };
    if (kind==='pound') {
      if(skill.id==='ground-pound' && previous==='slam')before(18,'matSettle');
      if (previous!=='pound') before(power>=4?21:15,'mount',skill.base==='wrestling'?6:1);
      if(power>=4)before(16,'gather');
      before(power>=4?11:8, power>=4?'heavyChamber':hand?'farChamber':'chamber');
      if(skill.id==='ground-pound'||wrestling){
        const coil=power>=4?'finalCoil':hand?'farCoil':'nearCoil';
        // The torso starts its descent while the glove is still drawn back.
        if(wrestling)before(power>=4?8:6,coil);
        before(2,coil,1,wrestling);
        before(1,'passingFist',1,wrestling);
      }else before(5,'arc');
    } else if(kind==='lift' && previous!=='land' && previous!=='roll'){
      before(wrestling && previous!=='ready'?14:10,'load');
    } else if(kind==='trip'){
      before(wrestling?13:8,'hookLeg');
    } else if (kind==='slam' && !grounded.has(previous)) {
      if(skill.id==='ground-pound' && previous==='shoot'){
        before(27,'shotCarry');
        before(14,'lift');
        before(2,'descent');
        before(1,'matPass');
      }else{
        if (previous==='shoot' || previous==='clinch') before(14,'lift');
        if(bridge||fault){
          if(!bridge)before(12,'slamCrest');
          before(7,'descent');
          before(3,'slamPass');before(1,'matCatch');
        }else if(skill.base==='wrestling'){
          before(8,'slamCrest');before(5,'descent');before(2,'slamPass');before(1,'matCatch');
        }else before(6,'fall');
      }
    } else if (kind==='sprawl') {
      before(6,'defendedEntry');
    } else if (kind==='escape') {
      before(13,previous==='sprawl' ? 'pushOff' : 'rise');
    } else if(kind==='control' && skill.id==='level-change'){
      before(6,'kneelDown');
    } else if(kind==='pass' && skill.id==='knee-slide'){
      before(9,'kneeAcross');
    } else if (kind==='roll' || kind==='sweep') {
      if (previous==='land') before(8,'control');
    }
    if(kind==='sweep'){
      const pivot={'scramble-rise':'scramblePost','spiral-pass':'spiralPost'}[skill.id];
      if(pivot)before(5,pivot);
    }
    if(kind==='clinch'&&['guard-pull','back-take'].includes(skill.id))before(6,'collarTurn');
    if(kind==='pass'&&skill.id==='knee-slide')before(4,'slidePlant');
    let poseName=kind;
    if(kind==='pound' && power>=4) poseName='heavyDown';
    if(kind==='pound' && (skill.id==='ground-pound'||skill.base==='wrestling'))poseName=power>=4?'matFinisher':'matPunch';
    if(kind==='trip') poseName='matTrip';
    if(kind==='shoot' && skill.id==='ground-pound')poseName='shotCatch';
    if(kind==='shoot' && skill.id==='reshoot' && index>0) poseName='reshoot';
    if (skill.id==='back-take' && kind==='control') poseName='backRide';
    if (skill.id==='knee-slide' && kind==='control') poseName='wedge';
    if (skill.id==='spiral-pass' && kind==='control') poseName='wideRide';
    if (skill.id==='spiral-pass' && kind==='pass') poseName='lateralPass';
    if(kind==='roll' && skill.id==='spiral-pass')poseName='spiralLoad';
    pose(frame,poseName,hand,power);
    if (hold>0) pose(frame+hold,bridge&&kind==='throw'?'bridgeCrest':poseName,hand,power);
    const nextBeat = beats[index+1];
    const nextFrame = nextBeat?.frame ?? skill.count;
    if (kind==='pound'){
      if(frame+hold+2<nextFrame-8) pose(frame+hold+2,power>=4?'heavyPress':'press',hand,power);
      let recoilAt=frame+hold+(power>=4?10:6);
      if(recoilAt<nextFrame-8){
        const alternates=nextBeat?.kind==='pound' && nextBeat.hand!==hand;
        if(alternates)recoilAt=Math.min(recoilAt,nextFrame-(nextBeat.power>=4?16:8)-4);
        if(recoilAt>=frame+hold+5)pose(recoilAt,alternates?'relay':'recoil',alternates?nextBeat.hand:hand,power);
      }
    }
    if (kind==='slam' && nextBeat?.kind!=='pound' && frame+hold+7<nextFrame-7) pose(frame+hold+7,'land',hand,power);
    previous = kind;
  }
  let last = frames.at(-1);
  if (last?.name==='lift') {
    pose(Math.min(skill.count-1,last.frame+15),'clinch',last.hand,last.power);
    last=frames.at(-1);
  } else if (last && ['trip','throw'].includes(last.name)) {
    const end=Math.min(skill.count-2,last.frame+(last.name==='trip'?13:12));
    pose(end,'slam',last.hand,last.power);
    last=frames.at(-1);
  }
  if (last && skill.count-1 > last.frame && ['pound','recoil','press','pass','roll','sweep','slam','land','matTrip'].includes(last.name)) {
    pose(Math.min(skill.count-1,last.frame+10),previous==='pound'?'mount':'control',last.hand,last.power);
  }
  frames.sort((a,b)=>a.frame-b.frame);
  if(wrestling && frames[0].name==='ready'){
    // Give the travelling part of the entry room after the first foot plants.
    frames.splice(1,0,{frame:Math.round(frames[1].frame*.33),name:'entryStep',hand:0,power:1});
  }
  plans.set(skill,frames);
  return frames;
}

function enclosing(frames,f,bodyOnly=false) {
  let i=0;
  while(i+1<frames.length && frames[i+1].frame<=f) i++;
  let j=i+1;
  if(bodyOnly){
    while(frames[i].handsOnly)i--;
    while(frames[j]?.handsOnly)j++;
  }
  const a=frames[i], b=frames[j] ?? a;
  const u=clamp((f-a.frame)/Math.max(1,b.frame-a.frame),0,1);
  // The rig starts settling the receiver as soon as it blends in mat contact.
  // Accelerate the last few drawings so the visible fall carries into the hit.
  if(a.name==='matPass' && b.frame-a.frame>1)return [a,b,u**1.65];
  if(a.name==='entryStep'||(a.name==='descent' && b.frame-a.frame>1))return [a,b,u];
  const timing=b.name==='descent'?u*(.60+.40*u):b.name==='shotPlant'&&a.name==='ready'?u:ease(u);
  return [a,b,timing];
}

function blendRow(a,b,t) {
  // hurt is an atlas cell, while all other numeric primitives can interpolate.
  return a.map((v,i) => {
    const w=b[i];
    if (v==null || w==null || i===14) return t<.5 ? v : w;
    if (!Array.isArray(v)) return scalar(v,w,t);
    if (Array.isArray(v[0])) return v.map((pt,j)=>mix(pt,w[j],t));
    return mix(v,w,t);
  });
}

function rowAt(track,time,who) {
  const lo=Math.floor(time), frac=time-lo;
  return frac<.0001 ? track[lo][who] : blendRow(track[lo][who],track[Math.min(lo+1,track.length-1)][who],frac);
}

function styled(row,from,to,t,who) {
  const amt = k => scalar(from[k] ?? 0,to[k] ?? 0,t);
  const dx=amt('x'), dy=amt('y'), lean=amt('lean'), d=who ? -1 : 1;
  const hip=[row[0][0]+dx,row[0][1]+dy];
  const c=Math.cos(d*lean*rad), s=Math.sin(d*lean*rad);
  const upper = ([x,y]) => {
    x-=row[0][0]; y-=row[0][1];
    return [hip[0]+c*x-s*y,hip[1]+s*x+c*y];
  };
  const out=[...row];
  out[0]=hip;
  out[1]=upper(row[1]);
  for(const i of [2,3,4]) out[i]=row[i].map(upper);
  out[2][0][1]-=amt('nearLift');
  out[2][1][1]-=amt('farLift');
  out[16]=upper(row[16]);
  out[7]+=lean;
  out[8]+=amt('pelvis');
  out[9]+=amt('head');
  const footDx=[amt('feetX')+amt('frontX'),amt('feetX')+amt('backX')];
  const footDy=[amt('frontY'),amt('backY')];
  out[6]=row[6].map(([x,y],j)=>[x+footDx[j],Math.min(139,y+footDy[j])]);
  out[5]=row[5].map(([x,y],j)=>[x+(dx+footDx[j])/2,y+(dy+footDy[j])/2]);
  out[18]=row[18].map((angle,j)=>angle-footDy[j]*.6);
  const fold=amt('fold');
  if (fold>0){
    const body=local(hip,d,out[8]*.52);
    const knees=[body(7,11),body(-11,11)], feet=[body(-7,20),body(-21,23)];
    out[5]=out[5].map((pt,j)=>mix(pt,knees[j],fold));
    out[6]=out[6].map((pt,j)=>mix(pt,feet[j],fold));
    out[18]=out[18].map((angle,j)=>scalar(angle,j?26:18,fold));
  }
  return out;
}

function poseRows(data,looks,a,b,t) {
  const ka=keys[a.name],kb=keys[b.name];
  return looks.map((look,i)=>{
    const track=data.clips.tackle[BASE_IDS[look.base] ?? 'boxing'];
    // When standing back up, interpolate the two supports directly. Rewinding a
    // slam track here would lift the downed fighter back into the air.
    const rise=ka.source>=84 && kb.source<72;
    const settle=ka.source<=56 && kb.source>=84;
    const matShift=ka.source>=85 && kb.source>=100;
    const landing=a.name==='matPass' && b.name==='slam' && b.frame-a.frame>1;
    const direct=rise || settle || matShift || landing || b.name==='entryStep';
    const row=direct ? blendRow(rowAt(track,ka.source,i),rowAt(track,kb.source,i),t)
                     : rowAt(track,scalar(ka.source,kb.source,t),i);
    if(a.name==='tripTie' && b.name==='matTrip'){
      // The near shoe turns first. The trailing shoe follows the hip down.
      const start=track[ka.source][i],end=track[kb.source][i];
      for(const j of [0,1]){
        const leg=t+(j?-.48:.28)*t*(1-t);
        for(const part of [5,6])row[part][j]=mix(start[part][j],end[part][j],leg);
        row[18][j]=scalar(start[18][j],end[18][j],leg);
      }
    }
    const out=styled(row,i?ka.b:ka.a,i?kb.b:kb.a,t,i);
    if (i===0 && row[20]<1) {
      const ground=clamp(138-Math.max(out[6][0][1],out[6][1][1]),0,8);
      out[6]=out[6].map(([x,y])=>[x,y+ground]);
    }
    return out;
  });
}

const offset = (p,x,y)=>[p[0]+x,p[1]+y];
function limited(origin,p,max) {
  const len=dist(origin,p);
  return len>max ? mix(origin,p,max/len) : p;
}
function contact(b) {
  // A guarded contact on the near side of the head, scaled with the receiver.
  return [b.head[0]-12*b.size.head,b.head[1]+1.5*b.size.head];
}
function handLayout(pair,k) {
  const [a,b]=pair, mode=keys[k.name].hands, h=k.hand;
  const hands=[a.hands.slice(),b.hands.slice()];
  let grip=[a.grip,b.grip], raised=0, bearing=0;
  if (mode==='rig') return {hands,grip,raised,bearing};
  if (mode==='sprawl' || mode==='meet') {
    const full=mode==='sprawl';
    hands[1]=b.shoulders.map((s,j)=>limited(s,offset(a.shoulders[j],full?-2:4,full?-4:-1),31*b.size.arm));
    hands[0]=a.shoulders.map((s,j)=>limited(s,full?offset(s,12+j*2,17-j*3):offset(b.hip,-7-j*4,4-j*4),31*a.size.arm));
    grip=[full?.55:.8,.82];
  } else if (mode==='waist') {
    // Both wrists meet opposite sides of the belt. The near elbow remains
    // below the shoulder while the far forearm disappears behind the trunk.
    hands[0]=[torsoPoint(b,4,-7),torsoPoint(b,-4,-9)];
    hands[1]=[torsoPoint(a,4,-19),offset(a.shoulders[1],3,4)];
    hands.forEach((wrists,i)=>wrists.forEach((w,j)=>{
      wrists[j]=limited(pair[i].shoulders[j],w,32*pair[i].size.arm);
    }));
    grip=[.96,.72];
  } else if (mode==='clinch') {
    hands[0]=a.shoulders.map((s,j)=>limited(s,offset(b.shoulders[1-j],-2,j?2:-2),30*a.size.arm));
    hands[1]=b.shoulders.map((s,j)=>limited(s,offset(a.shoulders[1-j],2,j?-3:5),30*b.size.arm));
    grip=[.85,.82];
  } else if(mode==='wrap'){
    hands[0]=[torsoPoint(b,5,2),torsoPoint(b,-3,-5)];
    hands[1]=[offset(a.shoulders[0],5,-3),offset(b.head,-10,3)];
    for(let i=0;i<2;i++)hands[i]=hands[i].map((w,j)=>limited(pair[i].shoulders[j],w,32*pair[i].size.arm));
    grip=[.96,.55];
  } else if(mode==='carry'){
    // Keep the two moving silhouettes linked at the same waist and shoulder.
    hands[0]=[torsoPoint(b,5,-6),torsoPoint(b,-4,-4)];
    hands[1]=[offset(a.shoulders[0],3,-2),offset(a.shoulders[1],3,2)];
    for(let i=0;i<2;i++) hands[i]=hands[i].map((p,j)=>limited(pair[i].shoulders[j],p,32*pair[i].size.arm));
    grip=[.95,.72];
  } else {
    const target=contact(b), upper=torsoPoint(b,3,-18), mid=torsoPoint(b,3,-9);
    hands[1]=[offset(b.head,-13*b.size.head,1),offset(b.head,-9*b.size.head,-7*b.size.head)];
    hands[0]=[offset(upper,-4,1),offset(mid,-3,1)];
    grip=[.5,.22];
    if (mode==='pass') hands[0]=[offset(b.hip,-7,-8),offset(upper,-4,0)];
    if (mode==='sweep') {
      const knee=b.knees[1];
      hands[0]=[offset(b.hip,2,-6),[knee[0]+5,Math.min(knee[1],kneeFloor(b,1))-4]];
    }
    if (mode==='roll') hands[0]=[offset(mid,0,-7),offset(b.hip,-5,-6)];
    if (['mount','gather','chamber','arc','pound','press','recoil','relay'].includes(mode)) {
      const scale=a.size.arm, s=a.shoulders[h];
      hands[0][1-h]=offset(mid,-5,-3);
      const r=(h?.9:a.glove)*KNUCKLE;
      if(mode==='chamber'){
        hands[0][h]=offset(s,(k.power>=4?(h?10:-8):(h?17:-15))*scale,(k.power>=4?-33:-28)*scale);
        bearing=k.power>=4?-91:h?-71:-106;
      } else if(mode==='arc'){
        hands[0][h]=offset(s,(h?28:25)*scale,(h?-13:-16)*scale);
        bearing=h?-24:-44;
      } else if(mode==='pound'||mode==='press'){
        bearing=h?76:59;
        hands[0][h]=offset(target,-r*Math.cos(bearing*rad),-r*Math.sin(bearing*rad));
      } else if(mode==='recoil'){
        hands[0][h]=offset(s,(h?19:-6)*scale,-11*scale);
        bearing=h?-30:-65;
      } else if(mode==='relay'){
        // The posted hand is already travelling before the previous glove has
        // finished its recoil, even when the next beat is only twenty frames away.
        hands[0][h]=offset(s,(h?12:-4)*scale,-5*scale);
        bearing=h?-17:-30;
      } else if(mode==='gather'){
        hands[0][h]=offset(s,(h?10:-6)*scale,-10*scale);
        bearing=-61;
      } else {
        hands[0][h]=offset(s,h?14:0,-10*scale);
        bearing=h?-33:-46;
      }
      raised=1;
      hands[1][0]=offset(b.head,-13*b.size.head,-5*b.size.head);
      hands[1][1]=offset(b.head,1*b.size.head,-10*b.size.head);
      if(k.power>=4){
        const shell=mode==='pound'?[[-7,3],[4,-5]]:mode==='press'?[[-2,7],[6,-1]]:
                    mode==='chamber'||mode==='arc'?[[-17,-7],[-7,-13]]:null;
        if(shell) hands[1]=shell.map(([x,y])=>offset(b.head,x*b.size.head,y*b.size.head));
      }
      grip=[0,.17];
    }
    for(let i=0;i<2;i++) hands[i]=hands[i].map((p,j)=>limited(pair[i].shoulders[j],p,33*pair[i].size.arm));
  }
  return {hands,grip,raised,bearing};
}

// Resolve the two segments at each key, then rotate them through the swing.
function poundArm(shoulder,wrist,side,arm) {
  const x=wrist[0]-shoulder[0],y=wrist[1]-shoulder[1],span=Math.max(.001,Math.hypot(x,y));
  const half=span*.5,height=Math.sqrt(Math.max(0,(poundSegment*arm)**2-half**2));
  const ex=x*.5-side*y/span*height,ey=y*.5+side*x/span*height;
  return [Math.atan2(ey,ex),Math.atan2(y-ey,x-ex)];
}
function swingAngle(from,to,t) {
  return from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*t;
}

function projectElbow(shoulder,wrist,guide,upper,lower) {
  const a=dist(shoulder,guide),b=dist(wrist,guide);
  if(a<=upper && b<=lower)return guide;
  const x=wrist[0]-shoulder[0],y=wrist[1]-shoulder[1],span=Math.hypot(x,y);
  if(span<.001)return limited(shoulder,guide,Math.min(upper,lower));
  const u=Math.min(a,upper),v=Math.min(b,lower);
  // Shorten the overlong projection by turning the hinge around the wrist.
  // Sliding it towards the shoulder would fold the other segment into the glove.
  const along=clamp((u*u-v*v+span*span)/(2*span),span-lower,upper);
  const height=Math.sqrt(Math.max(0,Math.min(u*u-along*along,v*v-(span-along)**2)));
  const side=Math.sign(x*(guide[1]-shoulder[1])-y*(guide[0]-shoulder[0]));
  return offset(shoulder,(x*along-side*y*height)/span,(y*along+side*x*height)/span);
}

// Author the mounted swings at the knuckles. Solve an upper arm and a forearm
// plus glove to that single point, with a fixed bend side through each handoff.
function mountedArms(pair,a,b,from,to,t){
  const [p,other]=pair,weight=scalar(from.raised,to.raised,t);
  for(let j=0;j<2;j++){
    const arm=p.size.arm,tip=KNUCKLE*(j?.9:p.glove);
    const post=torsoPoint(other,12,-20),s=p.shoulders[j];
    const posted=scalar(from.raised&&j!==a.hand?1:0,to.raised&&j!==b.hand?1:0,t);
    // Let the posted shoulder follow the rib cage by the last few pixels
    // on a high windup, keeping the glove in contact through the weight shift.
    const postSpan=dist(s,post),reachToPost=(2*poundSegment-.30)*arm+tip;
    if(postSpan>reachToPost){
      const reach=posted*(postSpan-reachToPost)/postSpan;
      p.shoulders[j]=mix(s,post,reach);
    }
    const shoulder=p.shoulders[j];
    function knuckle(k,layout){
      if(!layout.raised)return p.fists[j];
      const mode=keys[k.name].hands;
      if(j!==k.hand)return post;
      if(mode==='pound'||mode==='press')return contact(other);
      const heavy=k.power>=4,far=j===1;
      let x,y;
      switch(mode){
        case 'chamber':
          x=far?19:26;y=heavy?-30:-25;
          if(['nearCoil','farCoil','finalCoil'].includes(k.name)){x-=2;y-=2;}
          if(k.name==='matHighCoil'){x=-12;y=-35;}
          break;
        case 'arc': x=far?34:heavy?22:20;y=heavy?-20:-15;break;
        case 'relay': x=far?15:9;y=-6;break;
        case 'gather': x=8;y=-12;break;
        case 'recoil': x=far?21:13;y=-10;break;
        default: x=far?11:7;y=-10;
      }
      return offset(s,x*arm,y*arm);
    }
    // Swing around the shoulder instead of taking a chord through the joint.
    const goal=turnAboutHip(shoulder,knuckle(a,from),knuckle(b,to),shoulder,shoulder,t);
    const dx=goal[0]-shoulder[0],dy=goal[1]-shoulder[1],span=Math.hypot(dx,dy);
    // On contact the fist travels away from camera. Shorten the two projected
    // segments together so the elbow opens along the stroke without flipping.
    const extension=k=>{
      if(k.hand!==j)return 0;
      const mode=keys[k.name].hands;
      return mode==='pound'||mode==='press'?1:mode==='arc'?.28:0;
    };
    const straightness=scalar(extension(a),extension(b),t);
    const contactBend=32*rad;
    const product=Math.max(0,(span*span-tip*tip)/(2*(1+Math.cos(contactBend))));
    const projected=(Math.sqrt(tip*tip+4*product)-tip)*.5;
    const extended=scalar(poundSegment*arm,clamp(projected,10.8*arm,poundSegment*arm),straightness);
    const upper=scalar(extended,clamp(span*.80,10.8*arm,extended),posted);
    const lower=upper+tip;
    // Leave a visible bend even when a short fighter reaches a tall partner.
    const reach=clamp(span,Math.hypot(upper*.65,lower*.55),upper+lower-.30*arm);
    const along=(upper*upper-lower*lower+reach*reach)/(2*reach);
    const height=Math.sqrt(Math.max(0,upper*upper-along*along));
    const ux=dx/Math.max(.001,span),uy=dy/Math.max(.001,span);
    // In a three-quarter side view both elbows fold toward the ribs.
    // Mirroring the near elbow alone puts the support forearm across the face.
    const elbow=offset(shoulder,ux*along-uy*height,uy*along+ux*height);
    const end=offset(shoulder,ux*reach,uy*reach);
    const wrist=mix(elbow,end,upper/lower);
    p.elbows[j]=mix(p.elbows[j],elbow,weight);
    p.hands[j]=mix(p.hands[j],wrist,weight);
    const bearing=Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0]);
    p.fistAngles[j]=swingAngle(p.fistAngles[j]*rad,bearing,weight)/rad;
    p.fists[j]=local(p.hands[j],p.d,p.fistAngles[j])(tip,0);
  }
}

// Solve in the shoulder's frame so the same fold follows the body onto the
// mat. The glove follows the *final* forearm, including its foreshortening.
function wrestlingArm(p,j){
  const s=p.shoulders[j],arm=p.size.arm,body=local(s,p.d,p.lean);
  const forward=body(1,0),fx=forward[0]-s[0],fy=forward[1]-s[1];
  let dx=p.hands[j][0]-s[0],dy=p.hands[j][1]-s[1];
  const across=dx*fx+dy*fy;
  if(across<6*arm){
    dx+=(6*arm-across)*fx;dy+=(6*arm-across)*fy;
  }
  const span=Math.hypot(dx,dy),ux=dx/span,uy=dy/span;
  const reach=clamp(span,12*arm,32*arm);
  const wrist=offset(s,ux*reach,uy*reach);
  const half=reach*.49,length=clamp(reach*.75,11*arm,16.8*arm);
  let bend=Math.sqrt(Math.max(0,length*length-half*half));
  const ex=-p.d*uy,ey=p.d*ux,mid=offset(s,ux*half,uy*half);
  if(p.matContact && ey>0){
    const room=Math.max(0,MAT_Y-4.3*p.size.upperarm-mid[1]);
    bend=scalar(bend,Math.min(bend,room/ey),p.matContact);
  }
  const elbow=offset(mid,ex*bend,ey*bend);
  p.elbows[j]=elbow;p.hands[j]=wrist;
  const angle=Math.atan2(wrist[1]-elbow[1],p.d*(wrist[0]-elbow[0]))/rad;
  p.fistAngles[j]=angle;
  p.fists[j]=local(wrist,p.d,angle)(KNUCKLE*(j?.9:p.glove),0);
}

// Use the mat return's landing and ride poses for the support under the
// finishing punch. The torso can wind up while each foot takes its own step.
function rideStep(age,j){
  return clamp((age-(j?3:13))/10,0,1);
}
const returnsToRide=skill=>skill.id==='fault-line'||skill.id==='sky-bridge';
function rideLift(skill,slam,f,j,leg){
  if(!returnsToRide(skill))return 0;
  const phase=rideStep(f-slam.frame-slam.hold,j);
  return phase>0&&phase<1?Math.sin(Math.PI*phase)**2*3.6*leg:0;
}
function returnFootwork(data,look,row,age,followHip){
  if(age<=0)return;
  const land={name:'land'},control={name:'control'},slam={name:'slam'};
  const weight=ease(clamp((age-7)/10,0,1));
  const support=age<7?poseRows(data,[look],slam,land,ease(age/7))[0]:
    poseRows(data,[look],land,control,weight)[0];
  if(followHip){
    const dx=(support[0][0]-row[0][0])*.85;
    for(const i of [0,1,16])row[i]=offset(row[i],dx,0);
    for(const i of [2,3,4])row[i]=row[i].map(pt=>offset(pt,dx,0));
  }
  row[5]=support[5];
  row[6]=support[6];
  row[18]=support[18];
  const base=data.clips.tackle[BASE_IDS[look.base]??'boxing'];
  const from=base[keys.land.source][0],to=base[keys.control.source][0];
  for(const j of [0,1]){
    const travel=ease(clamp((rideStep(age,j)-.12)/.76,0,1));
    const endX=to[6][j][0]+keys.control.a.feetX;
    const delta=scalar(from[6][j][0],endX,travel)-row[6][j][0];
    row[6][j]=offset(row[6][j],delta,0);
    row[5][j]=offset(row[5][j],delta*.5,0);
  }
}

function fittedPair(data,looks,frames,f,skill) {
  const mounted=skill.base==='wrestling'||skill.id==='ground-pound'||skill.id==='mat-strikes';
  const useWrestlingArms=mounted||skill.id==='tackle-defense';
  const [a,b,t]=enclosing(frames,f);
  const body=a.handsOnly||b.handsOnly?enclosing(frames,f,true):[a,b,t];
  const rows=poseRows(data,looks,...body);
  if(returnsToRide(skill)){
    const slam=skill.beats.find(beat=>beat.kind==='slam');
    returnFootwork(data,looks[0],rows[0],f-slam.frame-slam.hold,skill.id==='fault-line');
  }
  const pair=pairPoses(rows,looks,'tackle');
  const hit=k=>keys[k.name].hands==='pound'||keys[k.name].hands==='press';
  const touching=scalar(hit(a)?1:0,hit(b)?1:0,t);
  if(touching>0){
    const j=hit(a)?a.hand:b.hand,p=pair[0],s=p.shoulders[j],target=contact(pair[1]);
    const r=KNUCKLE*(j?.9:p.glove),angle=(j?76:59)*rad, w=offset(target,-r*Math.cos(angle),-r*Math.sin(angle));
    const goal=mounted?target:w,span=dist(s,goal);
    const reach=mounted?(2*poundSegment-.30)*p.size.arm+r:33*p.size.arm;
    if(span>reach){
      const n=(span-reach+.06)*touching/span;
      pair[0]=fit(rows[0],looks[0],0,[(goal[0]-s[0])*n,(goal[1]-s[1])*n]);
      pair[0].finish();
    }
  }
  const from=handLayout(pair,a), to=handLayout(pair,b);
  pair.forEach((p,i)=>{
    p.hands=from.hands[i].map((pt,j)=>mix(pt,to.hands[i][j],t));
    if(i===1 && p.matContact>0) p.hands=p.hands.map(([x,y])=>[x,y-p.matContact*Math.max(0,y-(MAT_Y-8))]);
    p.grip=scalar(from.grip[i],to.grip[i],t);
    p.finish();
    if(useWrestlingArms){
      for(let j=0;j<2;j++)wrestlingArm(p,j);
      return;
    }
    const carry=scalar(keys[a.name].hands==='carry'?1:0,keys[b.name].hands==='carry'?1:0,t);
    const bend=Math.max(p.matContact,carry);
    if(bend>0) p.elbows=p.elbows.map((elbow,j)=>mix(elbow,poleElbow(p.shoulders[j],p.hands[j],p.d*(j?1:-1),p.size.arm),bend));
    if(i===1 && p.matContact>0) p.elbows=p.elbows.map(([x,y])=>[x,y-p.matContact*Math.max(0,y-(MAT_Y-4.3*p.size.upperarm))]);
  });
  const mountedSwing=mounted&&(from.raised||to.raised);
  if(mountedSwing)mountedArms(pair,a,b,from,to,t);
  else for(let j=0;j<2;j++){
    const p=pair[0],strength=scalar(from.raised,to.raised,t);
    if(!strength)continue;
    const side=k=>k.hand===j && !hit(k) ? (j?1:-1) : (j?-1:1);
    const shoulder=p.shoulders[j],arm=p.size.arm;
    const wrist=p.hands[j],elbow=p.elbows[j];
    const native=[Math.atan2(elbow[1]-shoulder[1],elbow[0]-shoulder[0]),
      Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0])];
    const keyA=from.raised?poundArm(shoulder,from.hands[0][j],side(a),arm):native;
    const keyB=to.raised?poundArm(shoulder,to.hands[0][j],side(b),arm):native;
    const upper=swingAngle(keyA[0],keyB[0],t),lower=swingAngle(keyA[1],keyB[1],t);
    const upperLength=scalar(dist(shoulder,elbow),poundSegment*arm,strength);
    const lowerLength=scalar(dist(elbow,wrist),poundSegment*arm,strength);
    const freeElbow=offset(shoulder,upperLength*Math.cos(upper),upperLength*Math.sin(upper));
    const freeWrist=offset(freeElbow,lowerLength*Math.cos(lower),lowerLength*Math.sin(lower));
    // Keep the drawn glove on its authored arc. Share the projected correction
    // between segments as the arm turns towards the camera.
    const guided=offset(freeElbow,(wrist[0]-freeWrist[0])*.43,(wrist[1]-freeWrist[1])*.43);
    p.elbows[j]=projectElbow(shoulder,wrist,guided,upperLength,lowerLength);
    const angleA=a.hand===j?from.bearing:58,angleB=b.hand===j?to.bearing:58;
    const angle=from.raised&&to.raised?scalar(angleA,angleB,t):from.raised?angleA:angleB;
    p.fistAngles[j]=scalar(p.fistAngles[j],angle,strength);
    p.fists[j]=local(p.hands[j],p.d,p.fistAngles[j])(KNUCKLE*(j?.9:p.glove),0);
  }
  if(from.raised || to.raised){
    const extension=k=>keys[k.name].hands==='arc' ? .25 : hit(k) ? .9 : 0;
    pair[0].handDrive=[0,1].map(j=>scalar(a.hand===j?extension(a):0,b.hand===j?extension(b):0,t));
    if(!mountedSwing&&pair[0].handDrive[1]>.21)pair[0].frontArm=1;
  }
  return pair;
}

const fromGuard = new Set(['scramble-rise','spiral-pass']);
function bottomWeight(skill,f) {
  if (skill.id==='hip-escape') return 1;
  const guardPull=skill.id==='guard-pull';
  if (!guardPull && !fromGuard.has(skill.id)) return 0;
  const first=skill.beats[0], turn=skill.beats.find(b=>b.kind===(guardPull?'roll':'sweep'));
  const begin=first.frame+first.hold, end=turn.frame;
  let span=end-begin, elapsed=f-begin;
  for(const beat of skill.beats){
    if (beat.frame<=begin || beat.frame>=end) continue;
    span-=beat.hold;
    elapsed-=clamp(f-beat.frame,0,beat.hold);
  }
  const across=clamp(elapsed/Math.max(1,span),0,1);
  // turnOver already eases each fighter on its own interval. Easing the
  // carrier again concentrated the entire rear-foot crossing into three cels.
  if(skill.id==='spiral-pass')return 1-across;
  const gathering=skill.id==='scramble-rise'?.26:.32;
  const progress=across<gathering?.18*ease(across/gathering):.18+.82*ease((across-gathering)/(1-gathering));
  return guardPull ? across : 1-progress;
}



function turnAboutHip(hip,start,end,a,b,t) {
  const ax=start[0]-a[0], ay=start[1]-a[1], bx=end[0]-b[0], by=end[1]-b[1];
  const startAngle=Math.atan2(ay,ax), endAngle=Math.atan2(by,bx);
  const turn=Math.atan2(Math.sin(endAngle-startAngle),Math.cos(endAngle-startAngle));
  const angle=startAngle+turn*t, radius=scalar(Math.hypot(ax,ay),Math.hypot(bx,by),t);
  return offset(hip,Math.cos(angle)*radius,Math.sin(angle)*radius);
}

function turnOver(bottom,top,across,who) {
  // The lower fighter turns first. The partner drops into the vacated space
  // a beat later, keeping two distinct silhouettes throughout the reversal.
  const t=who ? ease(clamp((across-.23)/.77,0,1)) : ease(clamp(across/.80,0,1));
  const hip=mix(bottom.hip,top.hip,t), arc=4*t*(1-t);
  hip[0]+=(who?9:-4)*arc;
  hip[1]-=(who?4.5:9)*arc;
  const p={...top,hip};
  const around=(a,b)=>turnAboutHip(hip,a,b,bottom.hip,top.hip,t);
  for(const name of ['head','chin','home']) p[name]=around(bottom[name],top[name]);
  for(const name of ['shoulders','elbows','hands','fists','roots','knees','feet','ankles']){
    p[name]=bottom[name].map((v,j)=>around(v,top[name][j]));
  }
  // The weight-bearing foot skims the canvas while the outside leg crosses above it.
  const stepTime=[clamp(t/.90,0,1),clamp((t-.10)/.90,0,1)];
  p.feet=bottom.feet.map((foot,j)=>offset(mix(foot,top.feet[j],stepTime[j]),0,j?-9*arc:0));
  p.soles=bottom.soles.map((sole,j)=>(x,y)=>{
    const from=sole(x,y), to=top.soles[j](x,y);
    return offset(mix(from,to,stepTime[j]),0,j?-9*arc:0);
  });
  p.ankles=p.soles.map(s=>s(-1.45,-4.9));
  p.knees=p.knees.map((k,j)=>[k[0],Math.min(MAT_Y-3-j,k[1])]);
  for(const name of ['lean','pelvis','angle','squash','drive','grip','glove','matContact']) {
    p[name]=scalar(bottom[name],top[name],t);
  }
  p.hurt=t<.5?bottom.hurt:top.hurt;
  p.belt=local(hip,p.d,p.pelvis);
  p.fistAngles=bottom.fistAngles.map((angle,j)=>scalar(angle,top.fistAngles[j],t));
  return p;
}

function holdThroughTurn(pair,progress) {
  const strength=4*progress*(1-progress);
  for(const [i,p] of pair.entries()){
    const other=pair[1-i];
    for(let j=0;j<2;j++){
      const shoulder=p.shoulders[j];
      const grip=j ? offset(other.shoulders[0],-2*p.d,0) : offset(other.hip,2*p.d,-13);
      const hand=limited(shoulder,mix(p.hands[j],grip,strength),32*p.size.arm);
      const dx=hand[0]-shoulder[0], dy=hand[1]-shoulder[1], length=Math.max(1,Math.hypot(dx,dy));
      const pole=p.elbows[j], sign=p.d*(j?1:-1);
      const bend=Math.sqrt(Math.max(0,(16*p.size.arm)**2-(length/2)**2));
      const elbow=offset(mix(shoulder,hand,.5),-sign*dy/length*bend,sign*dx/length*bend);
      p.elbows[j]=mix(pole,elbow,strength);
      p.hands[j]=hand;
      p.fists[j]=local(hand,p.d,p.fistAngles[j])(KNUCKLE*(j?.90:p.glove),0);
    }
  }
  return pair;
}

function genericPair(data,looks,skill,frames,f) {
  const weight=bottomWeight(skill,f);
  if (weight===0) return fittedPair(data,looks,frames,f,skill);
  // Re-fit with exchanged body measurements before reflecting. A smaller
  // athlete in the lower position retains their own limb lengths and mat support.
  const swapped=fittedPair(data,[looks[1],looks[0]],frames,f,skill);
  const center=(swapped[0].hip[0]+swapped[1].hip[0])/2;
  const bottom=[mirrorRole(swapped[1],center),mirrorRole(swapped[0],center)];
  if (weight===1) return bottom;
  const top=fittedPair(data,looks,frames,f,skill);
  return holdThroughTurn(bottom.map((p,i)=>turnOver(p,top[i],1-weight,i)),1-weight);
}

function seatedPair(looks,mode,f){
  const [lookA,lookB]=looks;
  let a,b;
  if(mode==='back-take'){
    [a,b]=backTakeSeat(looks,f);
  } else {
    const open=mode==='hip-escape';
    a=seated(lookA,1,[open?173:191,133],open?-32:-49,[[14,-16],[23,-8]],[[38,-6],[open?40:37,-17]],[[12,-26],[14,-18]]);
    b=seated(lookB,-1,[open?233:220,123],open?17:26,[[-9,12],[10,13]],[[7,15],[29,14]],[[-18,-11],[-20,-18]]);
    a.hands=[offset(a.shoulders[0],17,-4),offset(a.shoulders[1],13,-8)];
    b.hands=[offset(a.knees[0],4,0),open?offset(b.shoulders[1],-10,-5):offset(a.shoulders[1],5,-2)];
  }
  for(const p of [a,b]){
    p.hands=p.hands.map((w,j)=>limited(p.shoulders[j],w,32*p.size.arm));
    p.finish();
    p.elbows=p.hands.map((w,j)=>poleElbow(p.shoulders[j],w,p.d*(j?1:-1),p.size.arm));
  }
  return [a,b];
}

// Turn the shoe around its heel. Blending opposite facing drawings point by
// point cancels heel-to-toe length halfway through the seated back take.
function pivotSole(from,to,t,lift,shortest=false){
  if(t===0)return from;
  if(t===1)return to;
  const heelA=from(-3,0),heelB=to(-3,0);
  const toeA=from(8,0),toeB=to(8,0);
  const start=Math.atan2(toeA[1]-heelA[1],toeA[0]-heelA[0]);
  const end=Math.atan2(toeB[1]-heelB[1],toeB[0]-heelB[0]);
  let turn=(end-start+Math.PI*2)%(Math.PI*2);
  if(shortest&&Math.abs(turn-Math.PI)>.25)turn=Math.atan2(Math.sin(turn),Math.cos(turn));
  else if(Math.sin(start+turn/2)>0)turn-=Math.PI*2;
  const scale=scalar(dist(heelA,toeA),dist(heelB,toeB),t)/11;
  const heel=mix(heelA,heelB,t),cs=Math.cos(start+turn*t),sn=Math.sin(start+turn*t);
  return (x,y)=>{
    const length=(x+3)*scale;
    const sideA=from(x,y),axisA=from(x,0),sideB=to(x,y),axisB=to(x,0);
    return [heel[0]+length*cs+scalar(sideA[0]-axisA[0],sideB[0]-axisB[0],t),
      heel[1]-lift+length*sn+scalar(sideA[1]-axisA[1],sideB[1]-axisB[1],t)];
  };
}

export function descend(a,b,t){
  if(t<=0)return a;
  if(t>=1)return b;
  const p={...a,d:t<.52?a.d:b.d},hip=mix(a.hip,b.hip,t);
  p.hip=hip;
  const rotate=(x,y)=>turnAboutHip(hip,x,y,a.hip,b.hip,t);
  for(const prop of ['head','chin','home']) p[prop]=rotate(a[prop],b[prop]);
  for(const prop of ['shoulders','hands','roots','knees','feet','ankles']){
    p[prop]=a[prop].map((v,j)=>prop==='shoulders'?rotate(v,b[prop][j]):mix(v,b[prop][j],t));
  }
  for(const prop of ['lean','pelvis','angle'])p[prop]=scalar(a.d*a[prop],b.d*b[prop],t)*p.d;
  for(const prop of ['drive','grip','glove','squash','matContact'])p[prop]=scalar(a[prop],b[prop],t);
  p.belt=local(hip,p.d,p.pelvis);
  p.soles=a.soles.map((sole,j)=>(x,y)=>mix(sole(x,y),b.soles[j](x,y),t));
  if(a.d!==b.d){
    // The nape bridges the two profiles while the shoulders turn. The feet
    // pivot in succession, with the second heel lifted during its crossing.
    p.turnAngle=Math.PI*(p.d===a.d?t:1-t);
    p.soles=a.soles.map((sole,j)=>{
      const phase=ease(clamp(j?(t-.14)/.86:t/.86,0,1));
      const lift=(j?5:1.5)*Math.sin(Math.PI*phase);
      const turned=pivotSole(sole,b.soles[j],phase,lift);
      const origin=turned(0,0),original=mix(sole(0,0),b.soles[j](0,0),phase);
      p.feet[j]=offset(mix(a.feet[j],b.feet[j],phase),origin[0]-original[0],origin[1]-original[1]);
      return turned;
    });
  }
  p.ankles=p.soles.map(s=>s(-1.45,-4.9));
  p.elbows=p.hands.map((w,j)=>mix(a.elbows[j],b.elbows[j],t));
  p.fistAngles=p.hands.map((w,j)=>scalar(a.fistAngles[j],b.fistAngles[j],t));
  p.fists=p.hands.map((w,j)=>local(w,p.d,p.fistAngles[j])(KNUCKLE*(j?.9:p.glove),0));
  return p;
}

// A profile has two possible elbow bends. Carry the entire folded blue arm
// around the shoulder through the back view instead of switching that bend
// on the frame where the head drawing changes facing.
function turnBackArms(p,from,to,t){
  const folded=source=>{
    const q={...source,hands:[...source.hands],elbows:[...source.elbows],
      fists:[...source.fists],fistAngles:[...source.fistAngles]};
    for(const j of [0,1])wrestlingArm(q,j);
    return q;
  };
  const a=folded(from),b=folded(to);
  const segment=(origin,startA,endA,startB,endB)=>{
    const bearing=(u,v)=>Math.atan2(v[1]-u[1],v[0]-u[0]);
    const angle=swingAngle(bearing(startA,endA),bearing(startB,endB),t);
    const length=scalar(dist(startA,endA),dist(startB,endB),t);
    return offset(origin,Math.cos(angle)*length,Math.sin(angle)*length);
  };
  for(const j of [0,1]){
    const elbow=segment(p.shoulders[j],a.shoulders[j],a.elbows[j],b.shoulders[j],b.elbows[j]);
    const hand=segment(elbow,a.elbows[j],a.hands[j],b.elbows[j],b.hands[j]);
    p.elbows[j]=elbow;p.hands[j]=hand;
    const angle=Math.atan2(hand[1]-elbow[1],p.d*(hand[0]-elbow[0]))/rad;
    p.fistAngles[j]=angle;
    p.fists[j]=local(hand,p.d,angle)(KNUCKLE*(j?.9:p.glove),0);
  }
  p.turnedArms=true;
}

// Keep the standing silhouettes on their own foot tracks. The tackle clip's
// later drawings send the demonstrator diving underneath the other fighter.
function guillotinePair(data,looks,skill,f){
  const [entry,hold]=skill.beats,end=hold.frame+hold.hold,last=skill.count-1;
  const phase=(start,stop)=>ease(clamp((f-start)/(stop-start),0,1));
  const release=1-phase(end,last),close=phase(2,entry.frame)*release;
  const clasp=phase(entry.frame-9,entry.frame+4)*(1-phase(end+2,last-6));
  const leanBack=phase(entry.frame,hold.frame),settle=phase(hold.frame,end);
  const feet=[
    [phase(2,16)*(1-phase(end+8,last)),0],
    [phase(0,15)*(1-phase(end+12,last)),phase(12,27)*(1-phase(end,end+15))]
  ];
  const rows=looks.map((look,i)=>{
    const row=data.clips.tackle[BASE_IDS[look.base]??'boxing'][0][i];
    const [front,back]=feet[i];
    const lean=i?60+16*leanBack+5*settle:18-24*leanBack-5*settle;
    const delta={
      x:((i?183:134)-row[0][0])*close,
      y:((i?114:109)-row[0][1])*close,
      lean:(lean-row[7])*close,head:((i?38+10*leanBack:9-11*leanBack)-row[9])*close,
      pelvis:((i?23:0)-row[8])*close,
      frontX:((i?162:149)-row[6][0][0])*front,
      backX:i?(201-row[6][1][0])*back:0,
      frontY:-3.5*Math.sin(Math.PI*front),backY:-3*Math.sin(Math.PI*back)
    };
    return styled(row,delta,delta,0,i);
  });
  const heightShift=clamp((looks[0].height-looks[1].height)*.16,-3,9)*close;
  const a=fit(rows[0],looks[0],0,[0,heightShift]);
  let b=fit(rows[1],looks[1],1);
  // Register the two drawings after fitting each physique. Feet stay on the mat.
  const profile=torsoPoint(a,12,-10);
  b=fit(rows[1],looks[1],1,[(profile[0]-b.head[0])*clasp,(profile[1]-b.head[1])*clasp]);
  a.finish();b.finish();
  if(clasp===0)return [a,b];
  const face=(x,y)=>offset(b.head,x*b.size.head,y*b.size.head);
  function arm(p,j,wrist,elbow){
    p.hands[j]=mix(p.hands[j],wrist,clasp);
    p.elbows[j]=mix(p.elbows[j],elbow,clasp);
    const angle=Math.atan2(wrist[1]-elbow[1],p.d*(wrist[0]-elbow[0]));
    p.fistAngles[j]=swingAngle(p.fistAngles[j]*rad,angle,clasp)/rad;
    p.fists[j]=local(p.hands[j],p.d,p.fistAngles[j])(KNUCKLE*(j?.9:p.glove),0);
  }
  a.shoulders[0]=mix(a.shoulders[0],torsoPoint(a,3,-22),clasp);
  arm(a,0,face(-2,10),face(13,-7));
  arm(a,1,face(-10,10),torsoPoint(a,-7,-6));
  arm(b,0,face(12,12),offset(b.shoulders[0],3,18*b.size.arm));
  arm(b,1,face(-7,15),offset(b.shoulders[1],-6,14*b.size.arm));
  a.grip=scalar(a.grip,.9,clasp);b.grip=scalar(b.grip,.72,clasp);
  return [a,b];
}

function stagedPair(data,looks,skill,frames,f) {
  if(skill.id==='guillotine')return guillotinePair(data,looks,skill,f);
  if(['guard-pull','hip-escape','back-take'].includes(skill.id)){
    const last=skill.beats.at(-1),previous=skill.beats.at(-2);
    const start=previous.frame+previous.hold;
    if(f>start){
      const from=genericPair(data,looks,skill,frames,start);
      const finish=seatedPair(looks,skill.id,f);
      const travel=clamp((f-start)/(last.frame-start),0,1);
      // During a guard recovery the seated hips move before the kneeling partner.
      const follow=skill.id==='hip-escape'?.24:skill.id==='back-take'?.14:.09;
      return from.map((p,i)=>{
        const phase=ease(i?clamp((travel-follow)/(1-follow),0,1):travel);
        const body=descend(p,finish[i],phase);
        if(skill.id==='back-take'&&p.d!==finish[i].d&&phase>0&&phase<1){
          turnBackArms(body,p,finish[i],phase);
        }
        if(skill.id==='hip-escape'&&!i){
          const heel=descend(p,finish[i],ease(clamp((travel-.12)/.88,0,1)));
          body.soles=[heel.soles[0],body.soles[1]];body.ankles=body.soles.map(s=>s(-1.45,-4.9));
          body.feet=[heel.feet[0],body.feet[1]];
        }
        return body;
      });
    }
  }
  return genericPair(data,looks,skill,frames,f);
}

function landingRebound(skill,frame) {
  for(let i=0;i<skill.beats.length;i++){
    const beat=skill.beats[i];
    if(beat.kind!=='slam' && beat.kind!=='trip')continue;
    const release=beat.frame+beat.hold;
    const duration=Math.min(17,(skill.beats[i+1]?.frame ?? skill.count)-release-5);
    if(frame<=release || frame>=release+duration || duration<3)continue;
    const t=(frame-release)/duration;
    return (5+beat.power*1.3)*Math.sin(Math.PI*t)**2*(1.3-t);
  }
  return 0;
}

function shiftShoe(p,j,dx,dy){
  if(!dx && !dy)return;
  const sole=p.soles[j];
  p.soles[j]=(x,y)=>offset(sole(x,y),dx,dy);
  p.ankles[j]=p.soles[j](-1.45,-4.9);
  p.feet[j]=offset(p.feet[j],dx,dy);
}

function kneeFloor(p,j){
  return MAT_Y-Math.max(3.1*p.size.thigh,3.7*p.size.calf)-j;
}

function supportLegs(p,rebound) {
  // The weight-bearing limbs can settle immediately. The free heel follows
  // through and returns to its own track without moving the other foot.
  p.feet=p.feet.slice();
  for(let j=0;j<2;j++){
    const foot=p.feet[j],free=ease(clamp((138-foot[1])/7,0,1));
    const pulse=rebound*free*(j?.32:1);
    shiftShoe(p,j,p.d*pulse*.30,-pulse);
    const ankle=p.ankles[j],root=p.roots[j],size=p.size;
    const floor=kneeFloor(p,j);
    let knee=offset(p.knees[j],p.d*pulse*.12,-pulse*.32);
    knee[1]=Math.min(knee[1],floor);
    // In profile a folded shin may shorten, but a coincident knee and ankle
    // makes the lower leg disappear. Open that projection above the surface.
    const span=dist(ankle,knee),minShin=6*size.leg;
    if(span<minShin){
      const bend=Math.atan2(-.8,(root[0]<ankle[0]?-1:1)*.6);
      const authored=Math.atan2(knee[1]-ankle[1],knee[0]-ankle[0]);
      const angle=swingAngle(bend,authored,ease(span/minShin));
      knee=offset(ankle,minShin*Math.cos(angle),minShin*Math.sin(angle));
      if(knee[1]>floor){
        const dy=floor-ankle[1],dx=Math.sqrt(Math.max(0,minShin*minShin-dy*dy));
        knee=[ankle[0]+(knee[0]<ankle[0]?-dx:dx),floor];
      }
    }
    p.knees[j]=knee;
    // Short fighters retain a compact rear shin even when a lifted foot is
    // crossing the mat. A supporting shoe stays at its authored floor point.
    const end=p.ankles[j],length=dist(knee,end),maxShin=28*size.leg;
    if(free && length>maxShin){
      const shorten=free*(length-maxShin)/length;
      shiftShoe(p,j,(knee[0]-end[0])*shorten,Math.min(139-p.feet[j][1],(knee[1]-end[1])*shorten));
    }
  }
}

// Settle the upper body over a fixed mat contact. The outside hand and hips
// arrive later than the bearing knee, with a different finish for each position.
const matFinishes={
 'guard-pull':[-.8,2.4], 'hip-escape':[-1.7,-2.2], 'back-take':[1.1,2.2],
 'knee-slide':[2.1,2.7],
 'scramble-rise':[1.6,-3.7], 'spiral-pass':[2.4,-3.5]
};
function matSettle(p,shift,tilt,weight){
  const body=local([0,0],1,tilt*weight);
  const old=p.hip,hip=offset(old,shift*weight,weight*.65);
  const transform=v=>{const rotated=body(v[0]-old[0],v[1]-old[1]);return offset(hip,...rotated);};
  p.hip=hip;p.pelvis+=tilt*weight*.24;p.lean+=tilt*weight*p.d;p.angle+=tilt*weight*.60*p.d;
  p.head=transform(p.head);p.chin=transform(p.chin);p.shoulders=p.shoulders.map(transform);
  p.roots=p.roots.map(v=>offset(v,shift*weight,weight*.65));p.belt=local(hip,p.d,p.pelvis);
  p.hurt=0;
}
// World-space drawings, sampled on the 60 Hz clock (including the old contact hold).
// Only the back and shoulders pass the mat. The planted knee and the impact mark stay put.
const slamTravel=[.28,1,.31,-.55,-.93,-1,-.83,-.56,-.30,-.11,0,.068,.052,.019,0];
const slamCompression=[.28,1,.26,0];
const compressionAt=age=>age<0||age>=3?0:scalar(slamCompression[Math.floor(age)],slamCompression[Math.floor(age)+1],age%1);
function driveIntoMat(pair,age,power){
  if(age<0||age>=slamTravel.length-1)return;
  const i=Math.floor(age),s=scalar(slamTravel[i],slamTravel[i+1],age-i);
  const crush=compressionAt(age);
  const depth=(power===3?10.5:14)*s,anchor=pair[1].hip[0];
  const deform=(v,w)=>[v[0]+(v[0]-anchor)*.105*crush*w,
    v[1]+(depth+(MAT_Y-v[1])*.21*crush)*w];
  for(const [slot,p] of pair.entries()){
    const w=slot?1:.48,pelvis=slot?1:.15;
    const belt=p.belt;
    p.belt=(x,y)=>deform(belt(x,y),pelvis);
    p.hip=deform(p.hip,pelvis);p.roots=p.roots.map(v=>deform(v,pelvis));
    for(const k of ['head','chin','home'])p[k]=deform(p[k],w);
    p.shoulders=p.shoulders.map(v=>deform(v,w));
    p.elbows=p.elbows.map(v=>deform(v,slot?1:.76));
    for(const k of ['hands','fists'])p[k]=p[k].map(v=>deform(v,1));
    // The head atlas rotates with its owner. Flatten a sideways head along
    // the stage vertical rather than stretching it down through the viewport.
    p.squash+=crush*(slot?.21:.10)*Math.cos(2*p.angle*rad);
    if(slot){
      p.hurt=age<4?1:p.hurt;
      // The feet snap up as the back hits and lag on the way down. Keep the
      // whole shoe attached, even for the short fighter with the folded knee.
      const kick=age<7?Math.sin(Math.PI*age/7)*(power===3?7:10):0;
      p.knees=p.knees.map(v=>[v[0],v[1]+Math.min(0,depth)*.68-kick*.52]);
      for(let j=0;j<2;j++)shiftShoe(p,j,0,Math.min(0,depth)*.7-kick*(j?.72:1));
    }else{
      // Let the knees take the last few pixels of hip compression with the
      // foot already planted. The cap accounts for the drawn kneecap radius.
      p.knees=p.knees.map(([x,y],j)=>[x,Math.min(kneeFloor(p,j),y+Math.max(0,depth)*.10)]);
    }
  }
}
// Preserve the contact patch while a folded leg rolls from the ball to its heel.
// The hip-local downward axis keeps both thigh panels inside the shorts.
function settleSlamLeg(p,j,thighProjection=.55){
  const root=p.roots[j],knee=p.knees[j],sole=p.soles[j];
  const origin=p.belt(0,0),down=p.belt(0,1);
  const dx=down[0]-origin[0],dy=down[1]-origin[1],len=Math.hypot(dx,dy);
  const along=((knee[0]-root[0])*dx+(knee[1]-root[1])*dy)/len;
  const room=Math.max(0,dist(root,knee)*thighProjection-along);
  p.knees[j]=offset(knee,room*dx/len,room*dy/len);
  const bearing=(a,b)=>Math.atan2(b[1]-a[1],(b[0]-a[0])*p.d)/rad;
  const pitch=bearing(sole(-3,1.5),sole(8,.3));
  const deviation=(shoe,angle)=>((angle-bearing(p.knees[j],shoe(-1.45,-4.9))+630)%360)-180;
  const desired=clamp(deviation(sole,pitch),-42,54);
  if(Math.abs(desired-deviation(sole,pitch))<.01)return;
  const ankle=p.ankles[j],scale=p.size.foot*(j?.93:1);
  const shoeAngle=bearing(p.knees[j],ankle)-90+desired+Math.atan2(1.2,11*scale)/rad;
  const turn=local(ankle,p.d,shoeAngle);
  const at=(x,y)=>turn((x+1.45)*scale,y+4.9);
  const plant=sole(4,2.3),dxPlant=plant[0]-at(4,2.3)[0];
  const dyPlant=Math.min(plant[1]-at(4,2.3)[1],MAT_Y-Math.max(at(-5,1.7)[1],at(4,2.3)[1],at(9,1)[1]));
  const shoe=(x,y)=>offset(at(x,y),dxPlant,dyPlant);
  p.knees[j]=offset(p.knees[j],dxPlant,dyPlant);
  p.soles[j]=shoe;p.ankles[j]=shoe(-1.45,-4.9);p.feet[j]=shoe(0,0);
}
// For the thrower the authored sole is the support, not an extension of the
// knee. Roll it around its footprint and fold the shin above the same ankle.
function braceSlamLeg(p,j,lift=0){
  const sole=p.soles[j],scale=p.size.foot*(j?.93:1),ball=sole(4,2.3);
  const heel=sole(-3,-9),toe=sole(7,-9);
  const pitch=Math.atan2(toe[1]-heel[1],p.d*(toe[0]-heel[0]))/rad;
  const rollAngle=clamp(pitch+34*p.matContact,-12,70);
  const roll=local(ball,p.d,rollAngle);
  const rotated=(x,y)=>roll((x-4)*scale,y-2.3);
  const bottom=Math.max(rotated(-5,1.7)[1],rotated(9,1)[1],ball[1]);
  const space=p.roots[j][1]+12*p.size.leg-rotated(-1.45,-4.9)[1];
  const shift=Math.min(MAT_Y-bottom,Math.max(0,space)*(1-p.matContact));
  const shoe=(x,y)=>offset(rotated(x,y),0,shift);
  const ankle=shoe(-1.45,-4.9),root=p.roots[j],guided=p.knees[j];
  const ground=p.matContact,leg=p.size.leg;
  const thighY=Math.max(guided[1],root[1]+5*leg);
  const supportY=Math.min(thighY,ankle[1]+3*leg);
  const kneeY=Math.min(kneeFloor(p,j),Math.max(root[1]+3.5*leg,scalar(Math.min(thighY,ankle[1]-6*leg),supportY,ground)));
  const dy=kneeY-root[1];
  const forward=p.d*(guided[0]-root[0]);
  // Keep the thigh emerging through the leg opening in a deep crouch.
  const limit=dy*Math.tan((64-p.pelvis)*rad);
  const kneeX=root[0]+p.d*Math.min(forward,limit);
  const shin=Math.atan2(ankle[1]-kneeY,p.d*(ankle[0]-kneeX))/rad;
  // Keep a forward-pointing shin on the same branch as it crosses horizontal.
  const neutral=(shin+450)%360-180+Math.atan2(1.2,11*scale)/rad;
  const flex=scalar(44,64,ease(clamp((shoe(4,2.3)[1]-lift-135)/3,0,1)));
  const supported=local(ankle,p.d,clamp(rollAngle,neutral-flex,neutral+58));
  const final=(x,y)=>supported((x+1.45)*scale,y+4.9);
  const dx=ball[0]-final(4,2.3)[0];
  const dyFinal=Math.min(0,MAT_Y-Math.max(final(-5,1.7)[1],final(4,2.3)[1],final(9,1)[1]));
  const planted=(x,y)=>offset(final(x,y),dx,dyFinal-lift);
  p.knees[j]=[kneeX+dx,kneeY+dyFinal-lift];
  p.soles[j]=planted;p.ankles[j]=planted(-1.45,-4.9);p.feet[j]=planted(0,0);
}
// Lock each footprint from touchdown to liftoff. Carry the small correction
// through the neighbouring swing so scrubbing in reverse produces the same shoe.
const slamPlants=new WeakMap();
function plantOffsets(data,looks,skill,frames,slam){
  let cache=slamPlants.get(data);
  if(!cache)slamPlants.set(data,cache=new Map());
  const key=skill.id+looks.map(v=>[v.base,v.height,v.weight,v.muscle].join('/')).join('|');
  if(cache.has(key))return cache.get(key);
  const balls=Array.from({length:skill.count},(_,f)=>{
    const [a]=stagedPair(data,looks,skill,frames,f);
    supportLegs(a,0);
    return [0,1].map(j=>{braceSlamLeg(a,j,rideLift(skill,slam,f,j,a.size.leg));return a.soles[j](4,2.3);});
  });
  const offsets=[0,1].map(j=>{
    const curve=Array(skill.count).fill(0);
    for(let start=0;start<balls.length;start++){
      if(balls[start][j][1]<139.9)continue;
      let end=start;
      while(end+1<balls.length&&balls[end+1][j][1]>=139.9)end++;
      const plant=(balls[start][j][0]+balls[end][j][0])/2;
      for(let f=start;f<=end;f++)curve[f]=plant-balls[f][j][0];
      for(let n=1;n<=3;n++){
        const w=1-ease(n/4);
        if(start>=n&&balls[start-n][j][1]<139.9)curve[start-n]+=curve[start]*w;
        if(end+n<balls.length&&balls[end+n][j][1]<139.9)curve[end+n]+=curve[end]*w;
      }
      start=end;
    }
    return curve;
  });
  if(cache.size>=24)cache.delete(cache.keys().next().value);
  cache.set(key,offsets);return offsets;
}
function perform(data,looks,skill,frames,f,slam,denied){
  let pair=stagedPair(data,looks,skill,frames,f);
  if(denied){
    // On a rejected grip the receiver braces or steps clear on the approach.
    // Sample the standing tie before either fighter has left their feet.
    const catchAt=frames.find(k=>k.name==='load'||k.name==='shoot'||k.name==='waistTie'||k.name==='bridgeTie').frame;
    const stop=Math.min(f,catchAt),release=ease(clamp((f-catchAt)/12,0,1));
    pair=stagedPair(data,looks,skill,frames,stop).map((p,i)=>{
      const ready=fit(data.clips.tackle[BASE_IDS[looks[i].base]][0][i],looks[i],i);
      ready.finish();
      const travel=i?(denied==='evade'?23:6):-4;
      const goal=movePose(ready,p.hip[0]-ready.hip[0]+travel);
      const pose=release?descend(p,goal,release):p;
      pose.hurt=0;return pose;
    });
  }
  if(f<=28 && (skill.id==='tackle-defense'||skill.id==='ground-pound'))return pair;
  const rebound=slam?0:landingRebound(skill,f);
  supportLegs(pair[0],0);
  supportLegs(pair[1],rebound);
  if(slam){
    const end=skill.count-1,last=skill.beats.at(-1),[a,b]=pair;
    const recover=ease(clamp((f-last.frame-last.hold)/(end-last.frame-last.hold),0,1));
    const sitBack=denied?0:recover*Math.max(0,29-(b.head[0]-a.head[0]));
    if(sitBack){
      const seated=movePose(a,-sitBack);
      for(const k of ['knees','ankles','feet','soles'])seated[k]=a[k];
      pair[0]=seated;
    }
    for(const j of [0,1])braceSlamLeg(pair[0],j,denied?0:rideLift(skill,slam,f,j,pair[0].size.leg));
    // The receiver and the thrower's upper body take the rebound. The load
    // passing through the planted leg must not steer its heel on the hit.
    if(!denied)driveIntoMat(pair,f-slam.frame,slam.power);
    for(const j of [0,1])settleSlamLeg(pair[1],j);
    if(!denied){
      const marks=plantOffsets(data,looks,skill,frames,slam);
      const sample=clamp(f,0,end),first=Math.floor(sample);
      for(const j of [0,1]){
        const dx=scalar(marks[j][first],marks[j][Math.min(first+1,end)],sample-first);
        shiftShoe(pair[0],j,dx,0);pair[0].knees[j]=offset(pair[0].knees[j],dx,0);
      }
    }
  }
  if(skill.base==='jiujitsu'||skill.id==='scramble-rise'){
    // Fit the folded arm to the final body after role exchange and seating.
    const last=skill.beats.at(-1),release=last.frame+last.hold;
    const t=clamp((f-release)/Math.max(1,skill.count-1-release),0,1),[shift,turn]=matFinishes[skill.id];
    for(const [i,p] of pair.entries()){
      const settle=Math.sin(Math.PI*Math.min(1,t*(i?1.28:1.55)))+.32*ease(t);
      matSettle(p,i?-shift*.48:shift,i?-turn*.64:turn,settle);
      if(!p.turnedArms)for(let j=0;j<2;j++)wrestlingArm(p,j);
    }
  }
  return pair;
}

function landmark(pair,beat) {
  const [a,b]=pair, j=beat.hand ?? 0;
  switch(beat.kind) {
    case 'pound': return a.fists[j];
    case 'slam': return [b.hip[0],MAT_Y-1];
    case 'sprawl': return b.hands[j];
    case 'escape': return mix(a.shoulders[j],b.shoulders[j],.5);
    case 'lift': case 'throw': case 'roll': case 'sweep': return b.hip;
    case 'trip': return a.ankles[0];
    default: return a.hands[j];
  }
}

// Walk the two separate silhouettes into the mat composition. Stage marks follow
// the first authored cel, including a moved or mirrored pose from the editor.
function entryFigure(look,goal,mid,side,kind,delay,frame){
  const progress=(a,b)=>ease(clamp((frame-a)/(b-a),0,1));
  const d=-side, start=mid+side*41;
  const closing=progress(1+delay,18+delay), lowering=progress(20+delay,44+delay);
  const plant=progress(2+delay,12+delay),follow=progress(11+delay,21+delay);
  const sit=kind==='seat',turn=kind==='back';
  const contact=goal.hip[0]+side*(turn?6:4);
  // First close to glove distance, including when the finished pose has
  // the hips spread wide. Knees can open out after the shoulders have met.
  const gather=mid+side*(turn?15:17);
  const x=scalar(scalar(start,gather,closing),contact,lowering);
  const y=103+2*closing+(sit||turn?24:15)*lowering-1.6*Math.sin(Math.PI*plant);
  const lean=5+12*closing+(sit?-37:turn?-18:19)*lowering;
  function drawing(facing){
    const leg=goal.size.leg,step=gather-start;
    // The lead sole steps, plants, then carries the hips while the other
    // shoe catches up. A seated fighter leaves one heel extended.
    const feet=[0,1].map(j=>[
      start+(j?-14:15)*facing*leg+step*(j?follow:plant)+(sit&&!j?5:0)*facing*lowering,
      (j?138:137)-Math.sin(Math.PI*(j?follow:plant))*(j?3:5)
    ]);
    const knees=feet.map((foot,j)=>[
      scalar((x+foot[0])/2+facing*(j?2:7)*leg,x+facing*(sit?(j?17:22):j?-5:16)*leg,lowering),
      scalar(j?125:122,sit?(j?123:112):j?128:134,lowering)
    ]);
    const hip=[x,y], relative=pts=>pts.map(v=>[v[0]-x,v[1]-y]);
    const hands=[[facing*(16+8*closing),-24+3*closing],
      [facing*(10+7*closing),-29+5*closing]];
    const post=sit?[-7,1]:turn?[6,-9]:[19,3];
    hands[0]=mix(hands[0],[facing*post[0],post[1]],lowering);
    hands[1]=mix(hands[1],[facing*(turn?13:19),sit?-19:-10],lowering);
    const p=seated(look,facing,hip,lean,relative(knees),relative(feet),hands);
    // This passing drawing foreshortens the far thigh as the fighter sits.
    // Carry the drawn bend through the straight-on view for every body size.
    p.knees=knees.map(([kx,ky])=>[kx,Math.min(MAT_Y-4,ky+(p.hip[1]-y)*.5)]);
    p.grip=.2+.32*closing;p.matContact=.55*lowering;
    // Keep the lead glove distinct from the far glove during the level change.
    for(let j=0;j<2;j++)wrestlingArm(p,j);
    return p;
  }
  const turnWeight=d===goal.d?0:progress(18+delay,41+delay);
  const body=turnWeight===1?drawing(goal.d):drawing(d);
  if(turnWeight<=0||turnWeight>=1)return body;
  const next=drawing(goal.d),turned=descend(body,next,turnWeight);
  for(let j=0;j<2;j++)entryCuff(turned,body,next,j,turnWeight);
  return turned;
}

function entryCuff(p,a,b,j,t){
  const tip=turnAboutHip(p.hands[j],a.fists[j],b.fists[j],a.hands[j],b.hands[j],t);
  p.fists[j]=tip;
  p.fistAngles[j]=Math.atan2(tip[1]-p.hands[j][1],p.d*(tip[0]-p.hands[j][0]))/rad;
}

function entryReach(p,j,to,t,axis){
  if(t<=0)return;
  const shoulder=p.shoulders[j],arm=p.size.arm;
  const end=limited(shoulder,to,32*arm),bend=poleElbow(shoulder,end,axis,arm);
  const angle=Math.atan2(end[1]-bend[1],axis*(end[0]-bend[0]))/rad;
  // The passing sleeve may point straight at the camera. Turn the glove
  // from its two readable drawings instead of taking a bearing on that
  // momentarily foreshortened sleeve.
  const start=p.d===axis?p.fistAngles[j]:
    Math.atan2(p.fists[j][1]-p.hands[j][1],axis*(p.fists[j][0]-p.hands[j][0]))/rad;
  p.hands[j]=mix(p.hands[j],end,t);p.elbows[j]=mix(p.elbows[j],bend,t);
  const aim=scalar(start,angle,t);
  p.fists[j]=local(p.hands[j],axis,aim)(KNUCKLE*(j?.9:p.glove),0);
  p.fistAngles[j]=p.d===axis?aim:Math.atan2(p.fists[j][1]-p.hands[j][1],p.d*(p.fists[j][0]-p.hands[j][0]))/rad;
}

function entryLanding(from,to,t,feetTiming,axis){
  const p=descend(from,to,t);
  if(t===1)return p;
  // The front and back shoe arrive on different exposures; even a reversed
  // shoe drawing turns about its heel instead of collapsing through its ankle.
  p.soles=from.soles.map((sole,j)=>{
    const w=feetTiming[j],finish=to.soles[j],lift=(j?4:2)*Math.sin(Math.PI*w);
    const landed=pivotSole(sole,finish,w,lift,true);
    const origin=landed(0,0),line=mix(sole(0,0),finish(0,0),w);
    p.feet[j]=offset(mix(from.feet[j],to.feet[j],w),origin[0]-line[0],origin[1]-line[1]);
    return landed;
  });
  p.ankles=p.soles.map(sole=>sole(-1.45,-4.9));
  for(let j=0;j<2;j++){
    // The wrist turns with its sleeve along the shorter arc even if the
    // authored cuff angle crosses the -180 / +180 boundary.
    if(to.mirrored){
      // Artist-flipped poses can finish facing away from the approaching
      // fighter. Carry the cuff in stage space across the profile change.
      const bearing=pose=>Math.atan2(pose.fists[j][1]-pose.hands[j][1],axis*(pose.fists[j][0]-pose.hands[j][0]));
      const ref=(j?-65:60)*rad;
      const aim=scalar(swingAngle(ref,bearing(from),1),swingAngle(ref,bearing(to),1),t);
      const reach=scalar(dist(from.hands[j],from.fists[j]),dist(to.hands[j],to.fists[j]),t);
      p.fists[j]=offset(p.hands[j],axis*Math.cos(aim)*reach,Math.sin(aim)*reach);
      p.fistAngles[j]=Math.atan2(Math.sin(aim),p.d*axis*Math.cos(aim))/rad;
    }else if(from.d===to.d){
      // Use a fixed reference for the resting cuff. Recomputing the
      // shortest turn every frame flips direction if the moving glove
      // passes exactly opposite the resting one.
      const reference=j?0:55;
      const rest=swingAngle(reference*rad,to.fistAngles[j]*rad,1)/rad;
      p.fistAngles[j]=scalar(from.fistAngles[j],rest,t);
      const radius=scalar(dist(from.hands[j],from.fists[j]),dist(to.hands[j],to.fists[j]),t);
      p.fists[j]=local(p.hands[j],p.d,p.fistAngles[j])(radius,0);
    }else entryCuff(p,from,to,j,t);
  }
  if(to.partScales){
    p.partScales={};
    for(const [part,scale] of Object.entries(to.partScales))p.partScales[part]=scalar(1,scale,t);
    p.size={...from.size};
    for(const part of Object.keys(p.size))p.size[part]=scalar(from.size[part],to.size[part],t);
  }
  if(t>.5){
    p.frontArm=to.frontArm;p.frontLeg=to.frontLeg;
    p.farArmBehindLegs=to.farArmBehindLegs;p.shinOverShorts=to.shinOverShorts;
  }
  if(to.floorContacts)p.floorContacts=to.floorContacts.map(([x,width])=>[x,width*t]);
  return p;
}

export function matEntryScene(data,looks,skill,f,target,ring={}) {
  const frame=60*(1+f/skill.entryFrames);
  const spiral=skill.id==='spiral-pass';
  if(spiral&&ring?.spiralGround)return spiralGroundEntry(target,frame);
  if(skill.id==='knee-slide')return kneeEntry(looks,skill.entryFrames+f,target,descend);
  if(skill.id==='arm-triangle')return contactEntry(looks,skill,skill.entryFrames+f,target,descend);
  if(skill.id==='triangle-choke'){
    if(frame>=59&&ring?.response!=='guard')return target;
    return triangleEntry({...target,looks},skill.entryFrames+f,ring?.triangleGround,ring?.response==='guard',descend);
  }
  if(skill.id==='armbar'){
    if(ring?.armbarGround)return target;
    return armbarApproach(looks,frame,target,ring?.response==='guard',entryLanding);
  }
  if(skill.id==='rear-naked-choke')return rearEntry({...target,looks},frame,ring?.rearGround,ring?.response==='guard',descend);
  if(frame>=59)return target;
  const goals=target.poses,mid=(goals[0].hip[0]+goals[1].hip[0])/2;
  const left=goals[0].hip[0]<=goals[1].hip[0]?0:1;
  const bottom=skill.id==='armbar'||skill.id==='mat-strikes'||skill.id==='knee-slide'?1:0;
  const drawn=goals.map((goal,i)=>{
    const first=i===bottom;
    const kind=first?'seat':'kneel';
    const rush=spiral?(first?4:-3)*Math.sin(Math.PI*clamp((frame-4)/31,0,1)):0;
    return entryFigure(looks[i],goal,mid,i===left?-1:1,kind,first?0:4,frame+rush);
  });
  const progress=(a,b)=>ease(clamp((frame-a)/(b-a),0,1));
  // A visible glove catches the partner before either silhouette sits or
  // turns away. Its mark follows the other shoulder throughout the descent.
  const reach=progress(5,18),post=progress(22,40);
  for(const [i,p] of drawn.entries()){
    const partner=drawn[1-i],side=i===left?1:-1;
    const seated=i===bottom;
    const cuff=seated?1:0;
    entryReach(p,cuff,offset(partner.shoulders[cuff],-side*4,2),reach,side);
    if(seated)entryReach(p,0,[p.hip[0]-side*17,MAT_Y-6],post,side);
  }
  const poses=goals.map((goal,i)=>{
    const first=i===bottom,delay=first?0:4;
    const weight=spiral?(first?.76*progress(25,43)+.24*progress(44,58):
      .78*progress(32,48)+.22*progress(48,59)):progress(24+delay,59);
    const feet=[progress(28+delay,54),progress(32+delay,59)];
    return entryLanding(drawn[i],goal,weight,feet,i===left?1:-1);
  });
  const point=poses[0].hands[0];
  return {...target,poses,point,trail:[point,point,point],
    ...(spiral?{landingMarks:[{f:-12,x:poses[1].knees[0][0],landing:true}]}:{})};
}

export function releaseArmbarScene(scene,looks,age) {
  if(!(age>0))return scene;
  const mid=(scene.poses[0].hip[0]+scene.poses[1].hip[0])/2;
  const recover=armbarRejected(looks,mid,true);
  const poses=scene.poses.map((p,i)=>{
    const weight=ease(clamp((age-(i?0:2))/(i?15:20),0,1));
    return weight===0?p:entryLanding(p,recover[i],weight,[weight,weight],p.d);
  });
  const point=poses[0].hands[0];
  return {...scene,poses,point,trail:[point,point,point],layers:age<14?scene.layers:[[0,63],[1,63]]};
}

export function sampleGrapple(data,looks,skill,f,beat,ring={}) {
  if(isMythicCustom(skill.id))return sampleMythic(data,looks,skill,f,beat,ring);
  if(skill.beats[0].kind==='suplex')return suplexScene(looks,skill,f,beat,ring);
  if(skill.id==='armbar'&&ring?.response==='guard'){
    const poses=armbarRejected(looks,160,Boolean(ring.armbarGround),f);
    const point=poses[0].hands[0];
    return {poses,point,trail:[point,point,point],order:[0,1],layers:[[0,63],[1,63]]};
  }
  const submission=skill.id==='knee-slide'?(pair,_skill,at)=>kneePass(pair,at,descend):submissionDrawings[skill.id];
  const frames=submission||skill.id==='guillotine'?null:choreography(skill);
  const slam=skill.base==='wrestling'&&skill.beats.find(b=>b.kind==='slam');
  const denied=slam&&(ring.response==='evade'?'evade':ring.response==='guard'||ring.missedFrames?.includes(slam.frame)?'guard':null);
  const at=frame=>submission?submission(looks,skill,frame):perform(data,looks,skill,frames,frame,slam,denied);
  const poses=at(f);
  const event=beat ?? skill.beats[0] ?? {kind:'control',hand:0};
  const isKneeSlide=skill.id==='knee-slide';
  const point=isKneeSlide?poses[0].knees[0]:landmark(poses,event);
  const driving=slam&&event===slam&&!denied;
  const trailOffsets=isKneeSlide?[-3,-2,-1,-.5]:driving?[-3,-1]:[-5,-2];
  const trail=trailOffsets.map(delta=>{
   const sampled=at(Math.max(0,f+delta));
   if(driving)return torsoPoint(sampled[1],-9,-13);
   return isKneeSlide?sampled[0].knees[0]:landmark(sampled,event);
  });
  trail.push(driving&&f<event.frame?torsoPoint(poses[1],-9,-13):point);
  const defenderOnTop=bottomWeight(skill,f)>.5 || (skill.id==='tackle-defense' && f>28);
  let pushOff;
  if(skill.id==='ground-pound'&&event.kind==='shoot'&&f>=event.frame-1&&f<=event.frame+15){
    const foot=perform(data,looks,skill,frames,event.frame-2)[0].soles[1];
    pushOff=foot(4,2.3);
  }
  if(isKneeSlide&&f>=50&&f<=60){
    pushOff=at(49)[0].soles[1](4,2.3);
  }
  let wrestlingDepth;
  if(skill.id==='guillotine'&&f>=skill.beats[0].frame-5&&f<=skill.beats[1].frame+skill.beats[1].hold+11)wrestlingDepth='frontHold';
  if(skill.base==='wrestling'){
    const landing=skill.beats.find(b=>b.kind==='trip'||b.kind==='slam'||b.kind==='control'||b.kind==='pass');
    wrestlingDepth=landing&&f>=landing.frame?'mat':'tie';
  }
  if(skill.base==='jiujitsu'||skill.id==='scramble-rise'){
    const seatedBack=skill.id==='back-take'&&f>=skill.beats.at(-1).frame-4;
    wrestlingDepth=seatedBack?'backRide':poses.some(p=>p.matContact>.38)?'mat':'tie';
  }
  return {poses,point,trail,pushOff,wrestlingDepth,...(slam?{response:denied?(ring.response==='evade'?'evade':'guard'):'yield'}:{}),layers:skill.id==='knee-slide'?passLayers(f):contactLayers(skill.id,f),order:defenderOnTop ? [0,1] : [1,0]};
}
MYTHIC_RIG.sampleGrapple = sampleGrapple;
MYTHIC_RIG.matEntryScene = matEntryScene;
