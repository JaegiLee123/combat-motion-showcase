// 60 Hz. The two hands travel along one staff. Columns: back hand from the
// near shoulder (x,y), pitch and yaw, butt to back hand, hand spacing, roll.
// Angles in degrees. Positive pitch down. The silhouette and all contact
// surfaces use the same longitudinal and transverse axes.
import {track,ramp,hinge} from '../ohtani-motion.js?v=20261221_092647_codex';
import {clock} from './knight-motion.js?v=20261221_092647_codex';
import {strikes} from './knight-score.js?v=20261221_092647_codex';

const R=Math.PI/180;
const mix=(a,b,w)=>a.map((v,i)=>v+(b[i]-v)*w);
const windowAt=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const rest=[24,46,-26,7,54,61,0];
const span=238,edge=186;
const planted=[52,32,-63,8,76,43,0];
const pose={
 high:[61,3,-109,24,67,43,0],low:[18,45,9,8,61,65,0],
 window:[30,22,-5,8,61,57,0],long:[45,28,-10,3,29,54,0],
 rally:[49,28,-78,18,75,54,0],advance:[23,40,-14,8,52,60,0],
 withdraw:[38,34,-13,7,41,56,0],rush:[18,50,-32,25,76,60,0],
 duck:[20,47,-14,29,68,52,8],slip:[12,48,-51,28,78,55,-6],
 short:[24,35,-18,17,94,56,-8],winded:planted,salute:[52,44,-86,18,71,56,0],
 triumph:[52,-2,-52,15,105,61,0],feint:[42,32,-64,17,65,56,0]
};
const chop=track([
 [-20,34,32,-54,23,64,56,0],[-13,57,3,-99,28,71,48,0],
 [-10,67,-4,-112,25,73,43,0],[-7,67,4,-97,16,63,45,0],
 [-4,58,19,-61,11,47,48,0],[-2,50,32,-36,7,39,49,0],
 [0,43,48,-13,3,31,48,0],[3,36,60,0,5,35,51,0],
 [8,31,64,5,10,41,51,0],[15,28,59,5,13,51,54,0],[25,23,46,-20,13,59,59,0]
]);
const upswing=track([
 [-14,27,57,5,14,51,55,0],[-9,23,57,6,13,52,59,68],
 [-5,27,56,9,10,47,60,142],[-2,40,48,4,4,37,53,173],
 [0,51,34,-8,1,34,48,180],[4,57,9,-41,-5,40,48,178],
 [9,51,-1,-65,-16,60,48,146],[17,37,21,-47,-18,65,54,62],[22,26,39,-25,4,56,60,0]
]);
const sweep=track([
 [-18,16,33,-32,20,66,64,5],[-10,4,33,-24,50,61,69,31],
 [-6,5,31,-15,57,51,75,64],[-3,20,30,-10,39,42,63,75],
 [0,44,30,-5,0,34,52,88],[3,51,34,0,-37,35,51,101],
 [8,36,45,2,-55,45,70,125],[14,24,46,2,-38,53,65,58],[21,21,49,-19,4,60,60,0]
]);
const point=track([
 [-18,24,40,-17,14,58,55,0],[-11,6,37,-11,9,68,66,0],
 [-6,5,34,-9,4,67,68,0],[-3,27,31,-8,2,49,58,0],
 [0,54,25,-7,0,22,46,0],[3,58,24,-7,1,19,44,0],
 [9,42,29,-6,5,33,52,0],[15,13,39,-10,8,60,64,0],[22,22,41,-19,10,57,61,0]
]);
const hook=track([
 [-20,20,45,-32,17,64,60,21],[-12,27,27,-39,18,59,58,92],
 [-6,43,18,-25,8,40,50,142],[-2,53,26,-16,1,29,47,170],
 [0,49,32,-10,1,32,49,180],[4,48,37,-8,3,34,48,180],
 [11,23,45,-3,8,48,57,180],[17,4,42,2,13,67,66,168],
 [22,12,40,0,16,72,57,98],[30,25,43,-20,12,58,58,0]
]);
const crossbar=track([
 [-17,25,38,-31,10,66,55,0],[-9,38,52,-62,26,75,67,0],
 [-3,39,53,-72,27,77,67,0],[0,56,38,-69,26,76,68,0],
 [4,58,38,-66,26,76,68,0],[11,44,52,-53,29,76,66,0],[19,24,43,-26,11,64,60,0]
]);
const fend=track([
 [-17,30,42,-39,17,68,65,0],[-7,44,39,-60,24,73,65,0],
 [0,52,33,-56,27,73,68,0],[5,31,50,-51,30,74,65,0],
 [12,34,50,-52,23,69,62,0],[20,27,43,-34,12,63,59,0]
]);
const backStrike=track([
 [-18,27,39,-18,14,76,58,0],[-12,25,25,10,31,93,58,0],
 [-8,44,16,65,47,111,57,0],[-6,63,14,105,45,111,54,0],
 [-3,61,24,151,34,98,50,0],[0,64,23,181,20,98,46,0],
 [5,62,24,180,23,97,46,0],[12,58,25,143,41,103,50,0],
 [17,56,14,84,48,110,54,0],[22,31,27,13,32,86,55,0],[28,26,42,-22,9,62,60,0]
]);
const recoil=track([
 [-10,21,45,-28,9,54,62,0],[0,18,54,-4,8,50,63,0],
 [6,48,29,-54,31,71,51,0],[14,35,43,-38,25,68,52,0],[25,21,45,-22,11,53,59,0]
]);
const tracks={heavy:chop,cut:chop,pick:chop,rise:upswing,low:sweep,sweep,thrust:point,stop:point,
 hook,drag:hook,bar:crossbar,block:fend,bind:fend,parry:fend,break:fend,pommel:backStrike,chest:recoil};
function sequence(s,f,opt){
  const id=s.action,n=s.count-1;
  const active=windowAt(f,0,Math.min(26,n*.29),n-Math.min(29,n*.3),n);
  let q=mix(rest,pose[id]||rest,active);
  if(id==='bind')q=mix(q,[37,40,-54,23,69,65,0],active);
  if(id==='rally')q[2]+=47*windowAt(f,60,81,92,108);
  if(id==='rush'){
    const b=Math.sin((f-6)*Math.PI/8)*active;
    q[1]+=4*b;q[2]+=4*b;
  }
  if(id==='short')q[4]+=14*windowAt(f,24,34,45,59);
  if(s.loop||!s.events.length){
    const w=s.loop?Math.sin(4*Math.PI*f/s.count):active*Math.sin(f*.12);
    q[1]+=1.5*w;q[2]+=1.7*w;
  }
  for(const e of s.events){
    const k=e.kind,T=tracks[k];
    if(!T)continue;
    const u=f-e.frame;
    const weight=k==='pommel'?windowAt(u,-23,-14,22,30):windowAt(u,-23,-11,10,k==='hook'||k==='drag'?29:23);
    if(!weight)continue;
    const a=T(u);
    if(k==='cut'){a[3]+=18-32*ramp(u,-6,5);a[2]+=3}
    if(k==='pick')a[6]=180*windowAt(u,-20,-7,10,23);
    if(k==='low'){a[2]+=14;a[1]+=11}
    if(k==='drag'){a[2]+=17;a[1]+=12}
    if(k==='thrust'&&id==='highpoint')a[2]-=14;
    if(id==='double'&&e.frame===29){a[4]+=22;a[0]-=4}
    if(id==='charge')a[4]+=38;
    if(k==='thrust'){
      a[4]+=({press:80,double:48,bill:28,feint:26,riposte:24,point:24,tempest:25}[id]||0)*windowAt(u,-9,0,5,17);
    }
    if(k==='low')a[1]-=8;
    if(k==='drag'){a[1]-=8;a[2]-=4}
    if(k==='parry'){a[2]+=29-42*ramp(u,-3,6);a[3]+=11}
    if(k==='bind'){a[2]+=6;a[0]+=7}
    if(k==='break'){a[2]-=14*ramp(u,0,8);a[0]+=21*ramp(u,0,8);a[1]+=7*ramp(u,0,9)}
    if(strikes.has(k)&&opt.reply==='guard'){
      const catchAt=windowAt(u,0,5,7,17);
      a[0]-=12*catchAt;a[2]-=14*catchAt;a[3]+=6*catchAt;
    }
    q=mix(q,a,weight);
  }
  if(id==='tempest')q=mix(q,[46,30,-52,15,68,58,0],windowAt(f,84,91,93,99));
  if(id==='set')q=mix(q,[13,40,-39,4,95,65,0],windowAt(f,0,28,60,91));
  return q;
}

const down=[42,-4,0,7,23,32,58];
const drop=track([[24,29,32,-27,11,59,58,0],[34,32,23,-6,9,61,59,4],
 [47,37,20,1,9,49,51,26],[55,44,9,0,7,31,44,54],
 [60,...down],[64,48,1,-4,7,23,40,59],[71,...down]]);
const lift=track([[0,...down],[14,...down],[28,45,12,-5,9,44,48,53],
 [45,37,20,-16,19,69,54,30],[63,23,34,-20,13,61,58,0],
 [82,23,44,-17,10,58,60,0],[99,...rest]]);
function polePose(s,f,p,opt){
  let q=sequence(s,f,opt);
  if(s.action==='fall')q=mix(q,drop(f),ramp(f,24,34));
  if(s.action==='rise')q=mix(q,lift(f),1-ramp(f,86,107));
  if(s.action==='pommel'){
    // Turn the butt toward the viewer in a tight curve before extending.
    const turn=windowAt(q[2],6,32,72,104);
    q[0]+=(47-q[0])*turn;
    q[1]+=(37-q[1])*turn;
    q[3]+=(53-q[3])*turn;q[4]+=(57-q[4])*turn;q[5]+=(79-q[5])*turn;
    const clear=windowAt(q[2],38,65,92,124);
    q[0]+=(68-q[0])*clear;q[5]+=(53-q[5])*clear;
    q[3]+=(55-q[3])*clear;
  }
  if(p.prone)p.shoulders[1][0]+=14*p.prone;
  if(s.action==='winded'){
    const lean=windowAt(f,18,32,113,130);
    p.shoulders[0][0]+=8*lean;p.shoulders[0][1]+=3*lean;
  }
  const [dx,dy,pitch,yaw,butt,gap,roll]=q;
  const [a,b]=p.shoulders;
  const C=Math.cos(pitch*R),S=Math.sin(pitch*R),z=Math.sin(yaw*R),k=Math.cos(yaw*R);
  const rollX=Math.sin(roll*R),rollY=Math.cos(roll*R);
  const axis=[C*k,S*k,z],side=[-S*rollY-C*z*rollX,C*rollY-S*z*rollX,k*rollX];
  let x0=a[0]+dx,y0=a[1]+dy;
  // When planting, the bottom iron stays fixed while the torso yields.
  if(s.action==='set'||s.action==='winded'){
    const wait=s.action==='winded';
    const locked=wait?windowAt(f,16,34,112,131):windowAt(f,12,28,60,74);
    const foot=wait?44:-72;
    x0+=(foot+axis[0]*butt-x0)*locked;
    y0+=(-6+axis[1]*butt-y0)*locked;
  }
  const rel=(x,y=0)=>[(x-butt)*axis[0]+y*side[0],(x-butt)*axis[1]+y*side[1]];
  const spread=rel(butt+gap);
  const vertices=[[0,0],[238,0],[169,26],[183,29],[208,25],[174,-23],[206,0]];
  let high=-310,low=-13;
  for(const [l,w] of vertices){
    const v=rel(l,w)[1];
    high=Math.max(high,-307-v);
    low=Math.min(low,-(w||l===238?3:6)-v);
  }
  const reach=(x,y,cx,cy,r)=>{
    const t=Math.min(1,r/(Math.hypot(x-cx,y-cy)||1));
    return [cx+(x-cx)*t,cy+(y-cy)*t];
  };
  let x=x0,y=y0;
  for(let pass=0;pass<7;pass++){
    [x,y]=reach(x,y,a[0],a[1],74);
    [x,y]=reach(x,y,b[0]-spread[0],b[1]-spread[1],70);
    y=Math.max(high,Math.min(low,-12-spread[1],y));
  }
  const at=(l,v=0)=>{const r=rel(l,v);return [r[0]+x,r[1]+y]};
  const hands=[[x,y],at(butt+gap)];
  const elbows=hands.map(([hx,hy],i)=>{
    const [u,v]=p.shoulders[i],tx=hx-u,ty=hy-v,m=Math.hypot(tx,ty);
    const out=1-ramp(m,7,42),sign=i?-1:1;
    const axis=[-ty*.68,Math.max(tx,15),sign*(.94*m+22*out)];
    const q=hinge([u,v,0],[hx,hy,sign*out*26],i?34:38,i?39:40,axis);
    return [q[0],Math.min(-13,q[1])];
  });
  const pole={butt:at(0),point:at(span),edge:at(edge,29),hook:at(174,-23),
    socket:at(edge),bar:at(butt+gap*.5),block:at(butt+gap+10),heel:at(169,26),toe:at(208,25),
    axis,side,roll,length:span,grips:[butt,butt+gap]};
  return {hands,elbows,pole,blade:{guard:pole.socket,point:pole.point,pommel:pole.butt,
      pitch,yaw,axis,projection:k,behind:false}};
}
export function equipHalberd(p,s,opt){
  const f=s.loop?p.f:clock(s,p.f,opt);
  const {hands,elbows,pole,blade}=polePose(s,f,p,opt);
  p.hands=hands;p.fists=hands;p.elbows=elbows;p.pole=pole;p.blade=blade;
}
export function poleContact(p,k){
  if(['thrust','stop'].includes(k))return p.point;
  if(['hook','drag','pick'].includes(k))return p.hook;
  if(['heavy','cut','rise','sweep','low'].includes(k))return p.edge;
  if(k==='pommel')return p.butt;
  if(k==='bar')return p.bar;
  if(['block','parry','bind','break'].includes(k))return p.block;
  return null;
}
