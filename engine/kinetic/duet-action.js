// Ground marks [frame, batter station, opponent station] in rush-rig units.
// A station is the midpoint of a planted stance, not the pelvis.
import {clamp,mix,ramp,win,drawing,R} from './average-math.js?v=20261221_092647_codex';
import {boot,body,carry,actor,plus,between,fall,along,sub,unit,heading,ik} from './bat-rig.js?v=20261221_092647_codex';
import {arms,lockArm,daggerGrip,weapon,put,local,world} from './dagger-poses.js?v=20261221_092647_codex';
const {sin,cos,max,min,abs,PI,round,ceil}=Math;
export const routes={
 cross:[[0,0,110],[17,0,103],[42,-12,62],[51,-12,62],[77,1,89],[85,1,89],[107,4,106],[144,5,93]],
 first:[[0,0,134],[22,0,125],[42,2,100],[65,4,59],[78,4,59],[104,-14,68],[126,-8,81],[133,-8,81],[157,7,95],[175,14,96],[183,14,96],[216,48,96],[226,52,96]],
 'fly-knife':[[0,0,121],[31,0,117],[56,-4,107],[69,-4,106],[93,0,86],[106,0,81],[135,12,81]],
 'fly-bat':[[0,0,118],[35,7,117],[57,12,114],[76,13,98],[106,13,66],[123,7,62],[143,4,66],[169,4,83]],
 outside:[[0,0,127],[22,2,116],[54,7,96],[58,7,96],[82,12,116],[106,16,112],[133,18,118]],
 stuff:[[0,0,103],[15,0,98],[40,3,50],[46,3,50],[64,-6,43],[73,-6,43],[91,-18,37],[116,-23,53],[150,-19,68]],
 window:[[0,0,120],[22,0,94],[33,0,100],[52,5,84],[71,7,64],[90,7,62],[105,0,58],[118,-3,50],[142,-14,49],[165,-14,67]],
 hammer:[[0,0,128],[34,19,110],[46,21,103],[76,52,103],[88,59,103]],
 second:[[0,0,120],[17,0,112],[36,2,84],[59,5,59],[73,5,59],[84,2,54],[109,-3,51],[133,-9,43],[150,-16,49],[164,-16,39],[193,-17,36],[217,-23,31],[242,-32,45],[258,-28,27],[285,-26,26],[321,-28,27],[346,-30,24],[360,-34,30],[380,-39,50],[386,-39,50],[416,-26,68],[434,-14,68],[439,-14,68],[471,21,68],[485,24,68],[871,24,68],[894,13,68]],
 alley:[[0,0,93],[28,0,85],[56,0,73],[82,2,101],[92,2,101],[124,2,55],[139,1,53],[155,0,61],[196,0,83]],
 space:[[0,16,111],[17,16,91],[46,-17,60],[56,-17,60],[82,-37,55],[100,-41,41],[108,-41,41],[137,-29,41]],
 read:[[0,0,127],[34,0,99],[53,0,107],[82,0,111],[128,0,81],[141,0,93],[170,0,110]],
 intercept:[[0,0,134],[16,0,126],[41,0,100],[62,0,72]],
 three:[[0,0,113],[26,0,107],[52,0,83],[67,0,56],[81,0,49],[93,0,57],[108,0,67],[125,0,65],[146,0,76],[160,0,70]],
 after:[[0,0,70],[286,0,70]],
 upset:[[0,0,114],[43,0,76],[60,0,97],[90,0,113],[119,0,96],[150,0,54],[164,0,55],[193,0,75],[219,0,54],[234,0,54],[264,0,79],[318,0,104],[374,0,92]]
};
export const seeks=(s,kind)=>s.events.find(e=>e.kind===kind)?.f??Infinity;
export const beat=(s,k,f,a,b,c,d)=>Math.max(0,...s.events.filter(e=>k.split(' ').includes(e.kind)).map(e=>win(f-e.f,a,b,c,d)));
const tide=(t,a,b,c)=>win(t,a,b,b,c);
// Alternate the support foot from one ground mark to the next. Solve the
// ankle from the ball of the foot as the rear heel pivots into the hit.
export function march(s,f,side,pivot=0){
 const k=side+1,dir=side?-1:1,keys=s.route||routes[s.id],i=keys.findIndex(q=>q[0]>=f);
 const a=keys[i>0?i-1:i===0?0:keys.length-1],b=keys[i>0?i: i===0?0:keys.length-1];
 const dx=(b[k]-a[k])*dir,n=max(1,ceil(abs(dx)/44)),u=clamp((f-a[0])/max(1,b[0]-a[0]))*n;
 const stride=dx/n,q=min(n-1,Math.floor(u)),p=u-q;
 const base=a[k]+dir*stride*q,x=stride*(p*.72+.28*ramp(p,0,1));
 const step=[0,1].map(j=>{
  // A running approach crosses the legs. A short adjustment shuffles.
  const run=abs(stride)>=15;
  const lead=j===((stride>0)!==run?1:0),v=lead?ramp(p,0,.5):ramp(p,.5,1);
  const lift=sin(PI*v)**2*clamp(abs(stride)/13);
  const offset=(j?9:-9)+stride*v;
  return boot(j,offset,lift*(3.2+abs(stride)*.145),(!j?pivot:0)+sin(v*PI*2)*lift*13)
 });
 const speed=clamp(abs(dx)*2/max(1,b[0]-a[0]))*clamp(min((f-a[0])/4,(b[0]-f)/4));
 return {base,x,step,speed,pump:sin(2*PI*p)*speed,rise:sin(2*PI*p)**2*speed,at:base+dir*x}
}
const mixRow=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const ready=[0,29.6,4,1,38,31,-3,1,14,-148,.11];
// dx, belt, lean, gaze, rib turn, pelvic turn, grip xyz, projected angle, signed depth.
// Knob precedes the barrel. Priming slides the hands back over the shoulder,
// the rear heel starts first, the thorax unwinds into the planted front leg.
function swing(t,kind){
 const miss=kind==='miss',lift=kind==='lift',short=kind==='jam',block=kind==='block'||kind==='strip';
 const a=miss?-13:lift?-14:block?6:0;
 const finish=short?[3,26,12,2,11,2,14,6,10,24,.57]:
   [5.7,27,17,5,-7,-12,21,miss?-1:lift?0:1,4,a,.08];
 const after=miss?[
  [3,6,27,22,7,-31,-21,17,-2,9,2,.61],
  [8,6,26,26,8,-51,-27,1,-3,15,-24,.82],
  [15,4,26,27,13,-55,-26,-9,-1,12,-133,.4],
  [21,3,25,23,7,-43,-13,-11,4,12,-152,.33],
  [32,2,27,14,8,12,22,6,7,15,-130,.48]
 ]:short?[[5,1,26,7,-4,22,8,9,7,13,15,.64],[15,-3,27,9,1,36,18,4,6,15,-34,.56]]:
 block?[[4,4,26,17,4,-10,-9,19,0,6,-3,.18],[13,1,27,10,3,12,11,14,3,10,-29,.36],[22,-2,28,4,0,34,31,6,5,13,-86,.42]]:
 [[4,6,27,19,11,-22,-19,20,lift?-6:3,7,lift?-32:12,.42],
  [9,5,27,21,9,-39,-27,11,-3,13,lift?-99:-37,.74],
  [15,4,28,17,8,-47,-22,-8,-5,12,-152,.33],
  [23,2,28,14,6,-34,-12,-10,-3,11,-161,.16]];
 return drawing([[-32,...ready],[-20,-2,29,0,2,57,48,-3,-3,14,-126,.18],
  [-10,-5,27,-5,4,69,56,-13,-2,11,-150,.12],
  [-7,-3,26,1,3,66,27,-12,0,13,lift?-201:-157,.25],
  [-4,1,26,6,4,48,5,-3,2,15,lift?-236:-148,.53],
  short?[-2,3,26,8,3,34,13,8,5,12,-44,.83]:[-2,4,26,13,4,23,-6,10,lift?10:1,13,lift?-305:-79,.81],
  short?[-1,3,26,11,3,21,3,12,6,10,3,.77]:[-1,5,27,16,5,5,-11,16,lift?4:0,9,lift?-345:a-23,.46],
  [0,...finish.slice(0,-2),lift?a-360:finish[9],finish[10]],
  ...after.map(q=>q.map((v,j)=>j===10&&lift?v-360:v)),
  [41,...ready.slice(0,-2),ready[9]-(lift?360:0),ready[10]]],t)
}
function overhead(t,i,wear){
 // A descending line can only reach the floor after the pelvis drops. The
 // barrel rebounds first. The rib cage and belt follow at different rates.
 const k=pressure(i,wear),a=-130-11*k;
 const v=[0,-1,.84,-.55,.43,-.74,.61,-.17,.6][i];
 const bend=52+v*8,dx=5+v*2,hip=21-v*1.25,roll=24-v*10;
 return drawing([[-24,...ready],[-14,-2,30,-6,5,44,42,-5,-9,14,a,.14],
  [-8,-3,31,-9*k,7,48,32,-4,-14*k,13,a-5,.08],
  [-5,0,28,2,9,30,12,7,-13,13,-105,.18],
  [-3,3,25,18,13,12,4,14,-8,10,-67,.19],
  [-1,5,22,45,25,-2,-5,19,1,8,0,.14],
  [0,dx,hip,bend,31+v*7,-7-v*8,-7,17+v,5+v,7,roll,.08],
  [3,dx,hip,bend+1,34+v*7,-9-v*8,-6,16+v,6+v,7,roll-1,.08],
  [8,4,22,47+v*5,28,6,4,13,1,11,-1-v*7,.27],
  [15,2,24+v,32-v*7,20,18,11,11,4,13,-34-7*v,.3],
  [26,...ready]],t)
}
function pressure(i,wear){return [.92,.68,1.08,.8,1,.79,1.04,.82,.94][i]-.18*wear}
function batRow(s,f){
 const swings=s.events.filter(e=>'smash block strip jam miss lift down low'.split(' ').includes(e.kind));
 let v=ready;
 for(let j=0;j<swings.length;j++){
  const e=swings[j],t=f-e.f,down=e.kind==='down'||e.kind==='low';
  if(t< -32||t>41)continue;
  const others=swings.filter(x=>x.kind==='down'),wear=s.id==='second'?clamp((f-380)/500):0;
  const key=down?overhead(t,max(0,others.indexOf(e)),wear):swing(t,e.kind);
  const prior=swings[j-1],from=prior?max(prior.f+5,e.f-(down?23:31)):e.f-32;
  v=mixRow(v,key,ramp(f,from,min(e.f-8,from+13)));
 }
 if(s.id==='alley'&&f<65)v=mixRow(v,drawing([[0,...ready],[17,-1,29,-1,3,48,36,-5,-2,13,-132,.12],
  [28,-4,28,-4,2,67,51,-12,-1,11,-157,.14],[32,-1,29,-1,-1,56,40,-7,-3,13,-133,.17],
  [45,0,27,7,4,32,25,5,2,15,-95,.2],[64,...ready]],f),1-ramp(f,32,39));
 if(s.key==='load'){
  const delay=win(f,-122,-66,-26,-9);
  v=mixRow(v,[-3,27,-4+1.1*sin(f*.11),2,66,49,-10,-2+sin(f*.11),13,-148+3*cos(f*.15),.25],delay);
  v=mixRow(v,[4,25,23,16,-12,-4,4,4,13,-132,.42],win(f,70,87,109,140))
 }
 if(s.id==='fly-knife')v=mixRow(v,[1,15,63,38,27,17,4,7,13,-171,.32],win(f,35,50,60,79));
 if(s.id==='fly-bat')v=drawing([[0,...ready],[24,-4,28,-6,4,61,43,-13,-2,11,-147,.1],
  [35,-2,27,3,4,52,33,-6,-3,13,-134,.42],[41,3,28,12,3,10,1,12,-5,11,-86,.48],
  [45,5,28,17,1,-7,-12,21,-4,6,-30,.11],[67,...ready]],f);
 const wound=beat(s,'thrust',f,0,5,8,22),brace=beat(s,'slip',f,-14,0,5,19);
 v=mixRow(v,[-4,28,-16,-8,57,42,-3,1,14,-143,.22],brace);
 if(s.id==='second'){
  const grit=win(f,44,63,347,372),drain=ramp(f,783,866);
  const held=[-1,27,8+sin(f*.16)*4,5,44,32,3,6,15,-120+sin(f*.22)*12,.31];
  v=mixRow(v,held,grit);
  v=mixRow(v,[-2,25,22,20,25,21,14,7,9,29,.19],drain*ramp(f,847,866));
  v=mixRow(v,[-4,21,39,45,23,22,9,12,12,52,.18],win(f,867,877,890,900))
 }
 return mixRow(v,[-4,24,22,22,43,23,0,7,15,-139,.33],wound*.84)
}
export function leftKim(s,f){
 const drop=seeks(s,'fall')-(s.id==='second'?57:s.id==='window'?36:39);
 const release=min(seeks(s,'throw'),drop);
 const pivot=beat(s,'smash strip block lift jam miss down low throw',f,-9,-1,4,19);
 const m=march(s,f,0,30*pivot),t=f-release;
 const [x,h,l,g,turn,pel,hx,hy,hz,a,z]=batRow(s,f),breathe=sin(f*.111);
 const r=body(m.x+x,h+m.rise*.9+breathe*.41,l+m.pump*3,g+breathe*1.4,turn,pel,m.step,
  f>=drop||s.id==='second'&&f>810?'hurt':beat(s,'thrust',f,0,1,10,18)?'hurt':pivot>.07?'grit':m.speed>.4?'normal':'grit');
 const w=Math.sqrt(1-z*z),vector=[cos(a*R)*w,sin(a*R)*w,z];
 carry(r,[hx,hy+.36*breathe,hz,0,0],{vector,solved:true});
 if(t>0){
  const u=ramp(t,0,17),e=s.id==='fly-bat'?tide(t,0,6,23):0;
  const wrists=s.id==='second'?[[0,14,8],[14,17,-4]]:[[10+12*e,12-8*e,8],[14+10*e,-3-3*e,-5]];
  actor(r,r.arms.map((a,j)=>between(a[2],plus(r.chest,wrists[j]),u)));
  delete r.bat;r.attached=[false,false]
 }
 return put(r,m.base,1)
}

// Opponent is authored in his own forward coordinate system. Reach is
// resolved against the other character on this frame, in common stage space.
export function rightKim(s,f,b){
 const m=march(s,f,1),at=m.at;
 const jab=s.events.find(e=>['thrust','slip'].includes(e.kind)&&f-e.f>=-12&&f-e.f<12);
 const impact=beat(s,'strip block jam smash short reverse lift',f,0,5,7,19);
 const parry=beat(s,'strip block jam',f,-14,-1,1,12);
 const evade=beat(s,'miss',f,-17,-3,4,s.id==='three'?14:19);
 const pass=beat(s,'pass',f,-17,-5,6,22)*(s.id==='fly-bat'?1:0);
 const duck=max(pass,evade)*(s.id==='upset'||s.rig&&s.key==='read'?0:1);
 const flinch=beat(s,'low check',f,-12,-1,3,17);
 const dropped=f>min(seeks(s,'strip')+1,seeks(s,'knife'),seeks(s,'smash')+1,seeks(s,'lift')+1);
 const sling=s.id==='fly-knife'?win(f,9,27,29,41):0,cast=s.id==='fly-knife'?win(f,28,41,44,66):0;
 const q=jab?f-jab.f:-15;
 const ext=win(q,-8,0,1,10),wind=tide(q,-12,-7,-2);
 const short=s.id==='second'||s.id==='stuff',order=s.events.indexOf(jab);
 const feint=(s.id==='read'||s.id==='window'?tide(f,6,s.id==='window'?20:34,44):0);
 const delay=beat(s,'thrust',f,1,5,6,17),sweet=beat(s,'smash lift reverse short',f,-14,-1,0,9);
 const tense=sin(f*.15);
 const tuck=beat(s,'jam',f,-12,0,1,18);
 const lunge=ext*(short?14:19)+m.speed*8+feint*9;
 const lean=mix(6+tense+lunge+cast*15-10*sling-6*wind-(s.id==='stuff'||s.id==='upset'?12:26)*impact-16*flinch+4*sweet-8*tuck,s.pro?79:68,duck);
 const look=mix(2+tense+5*ext-29*impact-11*flinch+delay*7,66,duck);
 const height=mix(29.8+tense*.53-(short?3:4)*ext-2*feint-2*delay-2*impact-2*m.speed+m.rise*1.3,17.6,duck);
 const turn=mix(-24+46*ext-13*m.pump-33*impact+21*cast,9,duck);
 const r=put(body(0,height,lean,look,turn,turn*.63,m.step.map((v,j)=>boot(j,
   mix(v.x-m.x,j?11:-20,duck),v.lift*(1-duck),mix(v.pitch,j?0:14,duck))),
  impact>.04?'hurt':dropped?'panic':ext>.2||evade>.05||m.speed>.5?'grit':flinch||sling?'panic':'normal'),at,-1);
 let a=[106+21*m.pump-10*tense,2-13*m.pump,-15+tense*5,28-12*m.pump,-56+18*m.pump];
 a=mixRow(a,[117,-13,-5,59,-37],duck);
 a=mixRow(a,[128,4,-18,21,-44],wind);
 a=mixRow(a,[166,-92,-149,18,-58],sling);
 a=mixRow(a,[24,-25,-17,56,-51],cast);
 a=mixRow(a,[65,-52,-30,7,-43],parry);
 a=mixRow(a,[101,-29,-39,50,-44],sweet);
 a=mixRow(a,[131,7,-6,83,-15],impact);
 if(dropped&&Number.isFinite(min(seeks(s,'strip'),seeks(s,'knife'))))a=mixRow(a,[77,1,4,94,-36],ramp(f,min(seeks(s,'strip'),seeks(s,'knife')+8),min(seeks(s,'strip'),seeks(s,'knife')+8)+19));
 arms(r,a);
 if(duck>0){
  const targets=[[35,3,9],[23,-3,-6]];
  r.legs=r.legs.map(([p,,q],j)=>ik(p,q,j,[1,.04-(j?.69:.06)*duck,(j?-1:1)*(.1+.56*duck)]));
  for(const j of [0,1])lockArm(r,j,between(r.arms[j][2],plus(r.hip,targets[j]),duck),[-.84,.4,j?-1.02:1.06]);
  daggerGrip(r,mix(a[2],-6,duck))
 }
 if(sweet>0&&s.id==='three'){
  // Separate the low steel hand from the line of the incoming barrel.
  // Keep the bare arm high so the opposite silhouette also reads in profile.
  lockArm(r,0,between(r.arms[0][2],plus(r.hip,[-5,-1,8]),sweet),[-.8,.7,.5]);
  lockArm(r,1,between(r.arms[1][2],plus(r.chest,[12,-10,-5]),sweet),[1,1,-1]);
  daggerGrip(r,mix(a[2],12,sweet))
 }
 if(jab){
  const aim=s.key==='cover'&&jab.f===11040-s.origin?b.hands[0]:b.target,dy=short?[.5,-4,3,-1][order%4]:order%2?1:-3;
  const angle=short?[-9,5,-14,-4][order%4]:-8;
  const aimX=jab.kind==='slip'?max(aim[0]+15,at-47):aim[0];
  const goal=local(r,[aimX,aim[1]+(aim===b.target?dy:0),6.4]);
  const frame=along(goal,heading(0,angle),-13.95);
  lockArm(r,0,between(r.arms[0][2],frame,ext),[-.69,1.1,.44]);
  lockArm(r,1,between(r.arms[1][2],plus(r.chest,[12,-3,-8]),win(q,-11,-4,3,11)),[.12,1,-.6]);
  daggerGrip(r,mix(a[2],angle,ext));
  r.aim=world(r,goal)
 }
 if(parry>0&&b.bat){
  const isJam=s.events.some(e=>e.kind==='jam'&&abs(f-e.f)<15);
  const anchor=isJam&&b.cue?b.cue:between(b.bat.mid,b.bat.tip,isJam?.23:.90);
  const hand=local(r,[anchor[0]+1,anchor[1]-2,6]);
  const loc=plus(r.chest,isJam?[17,5,7]:[21,4,7]);
  const to=between(loc,hand,beat(s,'strip block jam',f,-1,0,2,5));
  lockArm(r,0,between(r.arms[0][2],to,parry),[-.42,1,.48]);
  daggerGrip(r,mix(a[2],isJam?-98:-68,parry))
 }
 if(dropped){r.armed=false;delete r.dagger}
 return r
}
// A seat, a shoulder and only then the helmet/bag meet the deck. The shoe
// furthest from the camera remains planted until the hip takes the load.
export function descend(r,station,dir,t){
 if(t<=0)return r;
 const u=ramp(t,0,14),seat=ramp(t,4,17),back=ramp(t,16,30);
 const bounce=tide(t,17,20,24),bounce2=tide(t,30,33,39);
 const x=-13*u-6*back,h=28-19.3*seat+2.5*bounce+1.18*bounce2;
 const lead=win(t,1,14,17,26),kick=win(t,21,29,30,42);
 const boots=[boot(0,7*u-4*back,5*lead+6*kick,-7*lead-13*kick-14*back),boot(1,-6*u+4*back,3.6*kick,-13*kick-8*back)];
 // Blend the actual release frame into the first few frames of the fall.
 const w=ramp(t,0,9),p=q=>[q[0]+(r.at-station)*dir,q[1],q[2]];
 const feet=boots.map((v,j)=>{
   const old=p(r.legs[j][2]);v.ankle=between(old,v.ankle,w);return v
 });
 const lean=mix(r.lean,-15-31*u-34*back+7.5*bounce2,w);
 const look=mix(r.look,-10-28*u-44*back+17*bounce2,w);
 const a=body(mix(p(r.hip)[0],x,w),mix(-r.hip[1]-1.85,h,w),lean,look,mix(r.turn,17,seat),11,feet,t>=30?'unconscious':'hurt');
 // The knees roll up as the pelvis rotates. A fixed forward pole here
 // would put the ankle and most of the calf under the floor.
 const roll=ramp(t,2,17);
 a.legs=a.legs.map(([root,,ankle],j)=>ik(root,ankle,j,[1-.82*roll,.04-1.38*roll,(j?-1:1)*(.14+.45*roll)]));
 a.toe=boots.map(v=>v.pitch);
 const reach=[[18,4],[10,-4]];
 const targets=reach.map(([dx,dy],j)=>{
   const grab=plus(a.chest,[dx,dy,j?-7:10]);
   const rest=plus(a.chest,[j?15:24,j?-4:5,j?-9:12]);
   const dest=between(grab,rest,ramp(t,9,32));
   dest[1]=min(-5.3,dest[1]);
   return between(p(r.arms[j][2]),dest,w)
 });
 actor(a,targets,[[.1,.23,1.75],[.15,-.85,-1.32]]);
 a.open=true;a.grounded=t>16;a.trunk=23.4/18.45;
 if(t>=30){a.expr='unconscious';a.down=true}
 return put(a,station,dir)
}
export function kimInfo(r){
 const at=v=>world(r,v),prop=r.bat||r.dagger,tool=prop?{mid:at(prop.mid),tip:at(prop.tip),butt:at(prop.butt)}:null;
 const shoulder=at(r.chest),hip=at(r.hip),target=between(hip,shoulder,.55);
 target[0]+=7;
 return {r,hip,head:at(r.head),hands:r.arms.map(a=>at(a[2])),shoulder,target,feet:r.legs.map(a=>at(a[2])),
  bat:r.bat?tool:null,dagger:r.dagger?tool:null,ex:r.expr}
}
