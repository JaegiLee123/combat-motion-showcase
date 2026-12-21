// Coordinates in the same 2x stage space as the longsword rig. Positive Z
// faces the viewer. The sword arm works on the near side of the shield.
import {local,mix} from '../build.js?v=20261221_092647_codex';
import {hinge,track,ramp} from '../ohtani-motion.js?v=20261221_092647_codex';
import {clock} from './knight-motion.js?v=20261221_092647_codex';
import {boardHits,boardStops,strikes} from './knight-score.js?v=20261221_092647_codex';

const R=Math.PI/180;
const blend=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
const perimeter=[[-37,-47],[-20,-48],[0,-51],[22,-48],[37,-47],[37,-9],[34,8],[27,24],[16,40],[0,55],[-16,40],[-27,24],[-34,8],[-37,-9]];
// Shield hand relative to shoulder, pitch of the board and projected width.
// Facing and inclination are independent, including during a hit stop.
const ready=[49,11,8,.75];
// Fall and recovery share the two resting grips. In profile the broad
// end stays by the shoulder, the point follows the turn towards the knees.
const under=[59,14,-81,.54];
const settleBoard=track([
  [18,26,32,39,.51],[24,31,29,32,.56],[30,39,11,3,.6],
  [38,46,9,-23,.6],[47,52,7,-34,.54],[53,55,5,-43,.52],
  [58,58,9,-68,.52],[61,59,15,-84,.55],[65,59,10,-76,.52],
  [73,...under]
]);
const liftBoard=track([
  [0,...under],[13,59,12,-80,.54],[25,55,4,-72,.59],[36,46,1,-52,.62],
  [47,40,7,-32,.63],[58,36,14,-9,.68],[71,34,14,4,.67],
  [85,32,8,10,.65],[102,30,15,12,.72],[118,32,12,8,.75]
]);
// Right hand X from the shoulder, height above floor, pitch, yaw and
// projected quillon width. The point skims down, rebounds and lies flat.
const grounded=[65,14,7,24,.49];
const settleSteel=track([
  [25,55,92,-33,4,1],[32,54,77,-6,13,1],[40,49,54,13,19,1],
  [48,49,33,15,23,1],[53,56,24,9,26,.84],
  [59,64,15,8,25,.5],[63,64,19,2,23,.61],[69,...grounded]
]);
const liftSteel=track([
  [0,...grounded],[12,65,14,7,24,.49],[23,63,17,7,29,.56],
  [34,56,24,11,31,.76],[43,51,34,9,26,1],[56,49,44,-4,21,1],
  [69,51,48,-9,16,1],[84,54,57,5,16,1],[97,55,76,0,9,1]
]);
const patterns={
  catch:track([[-16,43,14,10,.73],[-5,57,6,3,.68],[0,61,5,1,.62],[5,36,14,17,.83],[11,43,13,9,.79],[21,54,7,5,.71]]),
  deflect:track([[-16,39,23,24,.76],[-6,47,16,21,.65],[0,62,0,3,.66],[5,55,-22,-25,.43],[12,39,-1,-19,.42],[18,40,21,-14,.53]]),
  canopy:track([[-24,51,2,-10,.76],[-11,42,-46,-52,.73],[-4,27,-62,-72,.76],[0,24,-63,-73,.8],[5,20,-51,-73,.83],[18,32,-55,-63,.71],[30,50,-5,-8,.73]]),
  lower:track([[-18,47,14,0,.76],[-8,49,26,14,.71],[0,58,32,22,.74],[6,37,36,29,.84],[14,48,31,15,.81],[22,52,15,8,.73]]),
  brace:track([[-22,54,6,5,.75],[-5,64,4,3,.62],[0,63,4,4,.61],[7,38,14,15,.74],[21,40,12,18,.79],[30,49,7,6,.73],[40,64,3,1,.66],[51,53,5,5,.71]]),
  collapse:track([[-21,48,9,4,.7],[-5,60,-16,-21,.76],[0,58,-23,-29,.71],[6,32,7,3,.84],[16,37,24,38,.89],[29,44,21,27,.8],[42,47,7,4,.73]]),
  bash:track([[-18,47,10,11,.76],[-8,28,16,22,.86],[-4,37,10,15,.7],[-1,60,-3,1,.62],[0,69,-6,-4,.57],[4,63,-9,-8,.63],[10,40,12,7,.82],[18,49,9,8,.74]]),
  push:track([[-17,45,9,8,.71],[-8,32,15,15,.79],[-3,50,9,11,.69],[0,64,3,3,.62],[6,69,1,-1,.6],[12,59,1,3,.67],[21,42,15,12,.8]]),
  // Short forearm brace. The shield is already up before push-off.
  ram:track([[-26,32.58,11,8,.75],[-22,39,6,6,.69],[-17,34,-7,2,.74],[-12,32,-12,0,.7],
    [-9,35,-13,2,.64],[-5,36,-13,4,.61],[0,35,-12,5,.61],
    [4,28,-9,9,.66],[9,29,-6,6,.7],[17,34,-3,4,.73],[25,37,6,6,.7]]),
  rim:track([[-19,44,16,9,.75],[-9,35,35,2,.74],[-4,45,19,26,.65],[0,60,-13,31,.58],[5,52,-35,19,.52],[13,44,-13,-7,.69],[21,46,8,4,.72]])
};
const profile={
  high:[56,5,2,.64],low:[48,6,-4,.7],window:[50,14,6,.62],long:[40,23,19,.54],
  rally:[56,2,-7,.84],advance:[55,3,9,.68],withdraw:[60,-2,-5,.68],rush:[46,8,15,.59],
  duck:[35,29,16,.55],slip:[30,26,21,.48],roof:[47,18,14,.65],bind:[33,24,20,.52],
  flinch:[35,30,34,.49],winded:[33,33,25,.74],salute:[39,24,3,.82],triumph:[61,11,-20,.88],
  withdrawal:[55,5,3,.67],march:[54,7,7,.71],wall:[53,5,5,.71],ram:[36,9,12,.61]
};
function guardPath(s,p,f,opt){
  const id=s.action,end=s.count-1;
  const enter=id==='rise'?1:ramp(f,0,Math.min(16,end*.25));
  const exit=id==='fall'?1:1-ramp(f,end-Math.min(18,end*.24),end);
  const phase=enter*exit;
  const breath=s.loop?Math.sin(Math.PI*2*f/240):Math.sin(f*.105)*phase;
  // Burst keys are already authored at the shortened brace distance.
  const neutral=id==='ram'?[12+ready[0]*.42,...ready.slice(1)]:ready;
  let q=blend(neutral,profile[id]||ready,phase);
  let held=0,pull=0,drive=0;
  q[1]+=breath*1.8;q[2]+=breath*1.5;
  for(const e of s.events){
    const k=e.kind,t=f-e.frame;
    if(!strikes.has(k)||boardHits.has(k))continue;
    // Clear the near arm as it accelerates, then close the gap
    // immediately after the tip passes the far side of the shield.
    const clear=pulse(t,-17,-4,6,18);
    const under=['rise','low','heavy','cut'].includes(k);
    q=blend(q,under?[39,-4,-12,.49]:[32,24,17,.49],clear);
    drive=Math.max(drive,clear);
  }
  for(const e of s.events){
    const k=e.kind,t=f-e.frame;
    if(!patterns[k])continue;
    const long=k==='brace'||k==='collapse',high=k==='canopy';
    const u=k==='ram'?1-ramp(t,18,32):pulse(t,high||long?-28:-18,high||long?-15:-8,long?32:high?17:9,long?52:high?33:21)*phase;
    const pose=patterns[k](t);
    if(boardHits.has(k)&&opt.reply==='guard'){
      const stop=pulse(t,0,4,7,16);
      pose[0]-=(k==='ram'?3:15)*stop;pose[2]+=(k==='ram'?4:11)*stop;
    }
    q=blend(q,pose,u);held=Math.max(held,u);
    if(boardHits.has(k))pull=Math.max(pull,u);
  }
  // The board is strapped along a bent forearm. Keep it near the shoulder
  // even when the torso rotates forward. Retain overhead and prone clearance.
  if(id!=='ram'){
    const free=id==='canopy'?pulse(f,13,26,60,75):0;
    q[0]+=(Math.min(43,12+q[0]*.42)-q[0])*(1-free);
  }else pull*=ramp(f,0,12);
  if(id==='fall')q=blend(q,settleBoard(f),ramp(f,5,19));
  if(id==='rise')q=blend(q,liftBoard(f),1-ramp(f,99,end));
  return {q,phase,held,pull,drive};
}

function boardHand(p,control){
  let [dx,dy,angle,scale]=control;
  const a=p.shoulders[1];
  const axis=local([0,0],1,angle),offset=(x,y)=>axis(x*scale+10,y);
  const outline=perimeter.map(([x,y])=>offset(x,y));
  const bottom=Math.max(...outline.map(v=>v[1]));
  dy=Math.min(dy,-3-bottom-a[1]);
  // Reach is bounded even while prone. The shield rotates about its strap,
  // never about the actor's chest or an unattached world-space target.
  const limit=Math.min(1,70/Math.hypot(dx,dy));
  dx*=limit;dy*=limit;
  const hand=[a[0]+dx,a[1]+dy];
  const rel=([x,y])=>[x+hand[0],y+hand[1]];
  const center=rel(offset(0,0));
  const rim=outline.map(rel);
  const top=rel(offset(26,-48)),low=rel(offset(25,26)),face=rel(offset(36,-6));
  const elbow=hinge([...a,0],[...hand,0],34,39,[-dy,dx,-22]);
  elbow[1]=Math.min(-13,elbow[1]);
  return {hand,elbow:elbow.slice(0,2),board:{center,rim,top,low,face,angle,scale,grip:hand,front:true,depth:16}};
}
export function equipShield(p,s,opt){
  const f=s.loop?p.f:clock(s,p.f,opt);
  const {q,phase,held,pull,drive}=guardPath(s,p,f,opt);
  const id=s.action;
  const {hand,elbow,board}=boardHand(p,q);
  const shoulder=p.shoulders[0];
  // For cuts, keep the full arc of the right hand. The one-handed guard is
  // much closer to its knuckles, with no empty second length of binding.
  let reach=phase;
  if(['advance','withdraw','rush','winded','wall','canopy','brace','withdrawal','march','bash','ram','rim','crush'].includes(id))
    reach=0;
  if(id==='idle')reach=0;
  if(id==='fall'||id==='rise')reach=phase;
  if(id==='duck'||id==='slip')reach*=.55;
  if(id!=='shin')reach*=1-held;
  reach=Math.max(reach,drive);
  const step=s.loop?Math.sin(2*Math.PI*f/240):Math.sin(.18*f)*phase;
  const low=[shoulder[0]+42-21*pull+2*step,shoulder[1]+45+9*pull+step];
  if(id==='rush'||id==='ram'){
    low[0]-=phase*(13+6*step);low[1]+=phase*3;
  }
  const target=mix(low,p.hands[0],reach);
  let pitch=19+10*pull+2*step,yaw=8+16*pull;
  if(id==='ram'){
    const tuck=pulse(f,2,15,36,54);
    // Keep the tip clear of the toe. The sword trails out in depth,
    // leaving the board as the forward-most surface on impact.
    pitch+=(5-pitch)*tuck;yaw+=(38-yaw)*tuck;
    target[0]-=8*tuck;target[1]-=16*tuck;
  }
  pitch+=(p.blade.pitch-pitch)*reach;
  if(id==='shin'){
    const aside=pulse(f,12,25,43,59);
    pitch+=24*aside;target[0]+=15*aside;target[1]+=5*aside;
  }
  yaw+=((p.blade.yaw||0)-yaw)*reach;
  let quillons=1;
  if(id==='fall'||id==='rise'){
    const down=id==='fall',w=down?ramp(f,25,34):1-ramp(f,82,101);
    const [x,h,tilt,depth,roll]=(down?settleSteel:liftSteel)(f);
    target[0]+=(shoulder[0]+x-target[0])*w;
    target[1]+=(-h-target[1])*w;
    pitch+=(tilt-pitch)*w;yaw+=(depth-yaw)*w;quillons+=(roll-1)*w;
  }
  if(id==='pommel'){
    // During the turn the point comes toward the viewer, away from the
    // visor. The hilt and blade remain visible on the near side of the rim.
    yaw+=(71-yaw)*pulse(-pitch,70,109,158,191);
  }
  // Turn out toward the open side on recovery. Projecting the full
  // longsword yaw into this shorter arc would cut through the guard.
  if(yaw< -18)yaw=-18-14*Math.tanh((-yaw-18)/14);
  const t=Math.cos(yaw*R);
  const axis=[Math.cos(pitch*R)*t,Math.sin(pitch*R)*t,Math.sin(yaw*R)];
  const along=n=>[target[0]+axis[0]*n,target[1]+axis[1]*n];
  const len=90,front=13,back=27;
  const edgeGap=5-3*ramp(1-quillons,0,.5);
  target[1]=Math.min(target[1],-edgeGap-(len+front)*axis[1],-9+(back+3-front)*axis[1]);
  const dx=target[0]-shoulder[0],dy=target[1]-shoulder[1];
  // The sword has its own elbow plane. Opening the guard must not blend
  // two incompatible elbow solutions or shrink the forearm in mid-flight.
  const m=Math.hypot(dx,dy);
  const load=ramp(-pitch,68,151)*(id==='pommel'?0:1);
  const plane=(1.13+1.34*drive)*(1-.76*load);
  const joint=hinge([...shoulder,0],[...target,0],38,40,[-dy,dx,m*plane]);
  const e=[joint[0],Math.min(-13,joint[1])];
  p.hands=[target,hand];p.fists=p.hands;p.elbows=[e,elbow];p.shield=board;
  p.blade={guard:along(front),point:along(len+front),pommel:along(front-back),
    pitch,yaw,quillons,axis,projection:t,length:len,hilt:back,gripDepth:board.depth+74,behind:false};
  return p;
}
export function shieldContact(board,kind){
  if(kind==='canopy')return board.face;
  if(kind==='rim')return board.top;
  if(kind==='lower')return board.low;
  if(boardHits.has(kind)||boardStops.has(kind))return board.face;
  return null;
}
