// Equipment rig • official civilian proportions. Body, shoe and finger cels are shared with bat and dagger.
// All values below are animation-space units, not ballistics or simulated outcomes.
import {body,boot,stride,actor,fall,sub,plus,times,norm,unit,between,along} from './bat-rig.js?v=20261221_092647_codex'
import {clamp,mix,ramp,win,R,drawing} from './average-math.js?v=20261221_092647_codex'
import {catalog,script} from './saw-book.js?v=20261221_092647_codex'
export {catalog}
const {sin,cos,PI,min,max,hypot,abs}=Math
const tau=PI*2, rest=[0,28,7,-1,4,6,9,-9,0], low=[0,27,12,8,6,4,13,9,0]
const woodPose=[4,25,18,13,-22,8,7,15,0]
const keys={
 start:[[0,0,18,39,33,-16,4,12,0,0],[19,-1,17,45,32,-19,4,12,0,0],[27,-2,17,43,30,-19,4,12,0,0],[39,-5,21,26,19,-11,4,12,0,0],[47,-5,21,28,22,-14,4,12,0,0],[71,0,17,44,34,-21,4,12,0,0],[81,1,17,42,28,-20,3,15,0,0],[93,2,20,34,15,-18,3,15,6,0],[111,0,28,8,-5,2,5,9,2,0],[121,-1,29,3,-3,5,6,7,-13,0],[142,...rest]],
 cold:[[0,1,18,39,30,-15,4,13,0,0],[18,0,17,44,34,-21,4,13,0,0],[30,-4,21,28,15,-12,4,13,0,0],[38,-4,20,30,20,-13,4,13,0,0],[54,0,17,44,33,-20,4,12,0,0],[66,1,16,46,36,-20,4,12,0,0],[78,-5,21,26,18,-9,3,13,0,0],[85,-4,20,30,22,-14,3,13,0,0],[101,0,17,44,22,-17,4,12,0,0],[109,0,18,38,3,-17,4,12,0,0],[133,1,18,39,10,-15,4,13,0,0]],
 rev:[[0,...low],[17,2,26,16,15,-5,3,14,13,0],[25,2,24,17,8,-8,2,13,12,0],[34,-2,29,1,-4,15,7,9,-12,0],[43,-3,29,-3,-7,18,7,7,-17,0],[56,0,27,10,3,2,4,11,-2,0],[68,-2,29,-2,-6,21,6,7,-19,0],[81,-2,28,2,-1,17,7,8,-13,0],[103,...rest]],
 check:[[0,...low],[14,0,27,10,5,5,4,12,12,0],[20,0,26,8,-18,14,4,12,14,0],[27,-3,23,-7,-14,30,3,10,-7,31],[39,-4,23,-2,-15,42,2,9,-14,47],[55,-3,24,1,-1,27,3,10,-6,29],[63,0,25,10,5,4,6,9,-2,4],[81,...rest]],
 stop:[[0,-9,28,19,2,8,4,11,2,4],[12,-3,30,18,3,4,5,9,-6,0],[21,4,25,13,6,1,6,10,-2,0],[26,6,21,23,18,-17,8,12,13,0],[32,6,22,19,17,-20,9,12,19,0],[43,4,25,13,7,-18,7,11,12,0],[61,0,28,4,-4,5,4,10,-9,0],[78,...rest]],
 rush:[[0,...rest],[12,0,26,7,-7,2,6,9,-12,0],[23,-3,24,1,-5,29,3,11,-15,20],[34,-4,22,4,2,35,2,12,-19,36],[39,-1,23,10,2,11,4,11,-14,12],[41,4,24,14,1,-12,7,8,-6,3],[42,7,24,15,4,-24,10,6,-4,0],[45,7,23,17,5,-23,9,7,-2,0],[53,1,21,7,-3,4,4,10,-14,0],[63,-4,22,-6,-8,19,3,11,-20,8],[78,-6,25,-3,-6,22,4,10,-11,5],[93,-3,24,8,0,9,6,10,1,0],[113,...rest]],
 roar:[[0,...rest],[19,-1,26,7,-1,4,6,10,-4,0],[31,-2,26,4,-12,6,4,11,-6,4],[52,-6,24,-8,-24,12,3,10,-12,0],[63,-9,22,-12,-25,21,2,8,-19,0],[70,-11,21,-10,-22,13,3,8,-17,0],[88,-15,24,-5,-19,12,4,11,-9,0],[106,-17,24,1,-18,8,4,12,-5,0],[130,-17,23,8,1,-6,6,11,1,0],[146,-17,24,6,-2,2,5,9,-8,0]],
 probe:[[0,...rest],[12,-3,26,8,1,12,4,11,-6,14],[21,-3,23,4,0,24,2,12,-12,17],[24,3,24,14,3,-12,7,9,-7,0],[25,5,25,18,5,-24,10,6,-6,0],[29,6,24,17,5,-20,10,6,-5,0],[38,4,23,13,7,-16,6,10,4,0],[50,-1,26,3,-6,9,4,11,-15,10],[70,...rest]],
 slash:[[0,...low],[13,-3,26,9,6,19,4,11,-2,19],[23,-5,24,1,-4,39,3,7,-35,37],[27,-3,23,4,0,43,4,5,-41,43],[29,1,24,13,2,17,5,6,-28,16],[31,6,25,20,9,-22,9,6,5,0],[34,8,21,27,19,-27,9,10,20,8],[39,8,21,30,25,-29,6,14,25,12],[47,6,23,23,14,-13,3,16,20,8],[61,2,26,15,6,5,3,13,15,0],[74,-1,28,3,-4,5,5,10,-13,0],[84,...rest]],
 swing:[[0,...rest],[14,-3,25,6,3,27,4,9,-9,41],[24,-5,22,1,1,48,1,8,-17,69],[29,-2,24,9,1,44,3,7,-15,67],[32,1,24,14,3,21,6,8,-7,39],[34,6,25,19,4,-22,9,7,-4,-2],[38,9,22,25,8,-28,7,12,4,-52],[46,12,22,20,12,-23,5,14,9,-68],[56,13,25,20,8,-16,4,15,14,-44],[69,10,27,11,2,5,3,13,11,-10],[91,8,...rest.slice(1)]],
 wood:[[0,...rest],[12,-1,25,6,12,15,4,10,-15,13],[23,-4,25,1,6,28,4,7,-29,22],[29,-2,26,7,3,16,4,8,-26,10],[33,1,26,14,8,-8,6,6,-6,0],[35,...woodPose],[38,4,24,19,12,-22,8,7,14,0],[52,5,23,23,16,-23,7,8,21,0],[64,6,22,24,17,-24,7,9,22,0],[72,4,24,19,10,-14,5,9,17,0],[86,1,27,10,6,4,5,11,2,0],[104,...rest]],
 bind:[[0,...rest],[11,0,27,8,9,5,5,8,-11,5],[24,3,25,13,9,-9,7,9,5,0],[28,...woodPose],[43,5,23,23,16,-17,7,8,18,0],[55,6,22,27,19,-23,5,9,19,0],[70,1,25,19,14,-17,6,8,15,0],[78,-1,26,16,8,-11,7,8,14,0],[85,4,24,21,13,-14,5,9,15,0],[94,-3,27,5,-9,6,5,10,-5,5],[99,-5,25,-8,-9,16,4,12,-18,0],[112,...low]],
 buck:[[0,...rest],[15,1,25,10,11,-4,6,11,4,0],[24,3,25,14,13,-13,7,7,10,0],[27,...woodPose],[29,4,24,13,4,-8,6,8,1,0],[33,-2,25,-9,-16,16,6,8,-31,12],[38,-4,23,-17,-18,21,5,7,-38,16],[45,-5,22,-13,-9,17,3,10,-22,9],[61,-3,24,-4,3,14,4,12,3,4],[77,...rest]],
 evade:[[0,...rest],[16,-1,26,10,-3,4,6,10,-8,0],[22,-2,24,6,2,6,5,10,-6,0],[29,-8,20,-13,-9,30,2,11,-18,52],[35,-16,21,-19,-11,38,3,9,-28,66],[43,-20,23,-6,-4,26,1,12,-19,60],[57,-22,24,7,5,23,2,13,8,33],[75,-22,25,9,6,12,4,11,4,1],[102,-22,...rest.slice(1)]],
 lock:[[0,...rest],[18,-1,26,12,1,16,5,11,-8,2],[28,2,25,18,2,-14,9,7,-11,4],[32,4,24,18,1,-23,9,7,-9,7],[36,3,23,13,9,-18,6,9,1,10],[48,0,20,23,11,-11,4,9,6,16],[61,-2,19,25,12,-10,4,8,5,18],[72,-3,18,24,13,3,4,10,3,18],[82,0,24,15,2,-18,8,7,-9,7],[90,2,24,14,0,-21,9,7,-7,3],[115,...rest]],
 drop:[[0,...rest],[17,-1,24,9,-2,5,6,10,-12,0],[27,2,25,17,5,-14,9,8,-1,0],[30,3,24,18,4,-23,9,7,2,2],[34,2,21,10,14,-12,6,11,14,0],[40,-3,21,-7,11,13,5,16,21,6],[54,-6,25,-13,6,20,4,15,16,0],[75,-5,25,-3,15,9,4,14,0,0],[101,...rest]],
 tired:[[0,...rest],[23,1,25,19,16,2,3,14,8,0],[43,2,23,25,24,-11,2,17,16,0],[55,1,23,23,23,-9,2,16,18,0],[65,1,22,28,22,-11,3,15,16,0],[81,0,25,20,11,-6,4,14,16,0],[104,-1,28,8,-3,8,5,11,-8,0],[120,...rest]]
}


// One rigid tool frame. Horizontal yaw foreshortens the bar, not the vertical handle.
export function machine(base,tilt,yaw=0){
 const a=R*tilt,d=R*yaw
 const u=[cos(a)*cos(d),sin(a)*cos(d),sin(d)],v=[-sin(a),cos(a),0]
 const at=(x,y)=>along(along(base,u,x),v,y)
 return {base,tilt,yaw,u,v,at,grip:[base,at(12.3,-6.5)],tip:at(46.5,2.4),nub:at(10,0)}
}
export function floorGap(m){
 return -max(...[[-4,3],[6,7.4],[20,7.4],[44,5],[47.1,3.4],[47.1,1.4],[6,-4.7],[17,-8]].map(([x,y])=>m.at(x,y)[1]))
}
function solve(r,base,a,y,locks=[true,true],clearance=0){
 let m=machine(base,a,y)
 for(let n=0;n<18;n++){
  let b=m.base
  for(const j of [0,1]){
   if(!locks[j])continue
   const v=sub(m.grip[j],r.shoulders[j]),d=norm(v)
   b=along(b,unit(v),clamp(d,8.88,27.69)-d)
   m=machine(b,a,y)
  }
  const g=floorGap(m)-clearance
  if(g<0)m=machine(plus(b,[0,g,0]),a,y)
  if(norm(sub(m.base,base))<.0001)break
  base=m.base
 }
 return m
}
function motor(s,f,on) {
 if(!on)return 0
 let v=.235,up=(a,b,c,d,g=.725)=>v+=g*win(f,a,b,c,d)
 if(s.kind==='start'){
  const at=s.h
  v*=ramp(f,at-2,at+2)
  up(at-2,at+3,at+7,at+24,.445)
  if(s.id==='cold')up(24,30,32,39,.19)
  else up(96,111,116,135,.52)
 }else if(s.id==='rev'){up(18,30,42,59);up(54,65,75,97)}
 else if(s.id==='roar')up(69,78,92,118)
 else if(s.id==='tired')v*=1-ramp(f,15,50)
 else if(s.id==='run'||s.id==='walk'||s.id==='ready'||s.id==='back'||s.id==='fall'){}
 else if(s.id==='check'){up(17,23,30,43,.43)}
 else if(s.id==='stop')up(-18,-3,14,35,.6)
 else if(s.id==='evade')up(2,16,24,41,.39)
 else {
  up(s.h-24,s.h-6,s.h+13,s.h+39)
  if(s.kind==='load')v*=1-.30*win(f,s.h-1,s.h+3,61,71)
  if(s.id==='bind')v*=1-ramp(f,34,51)
  if(s.id==='lock')v*=1-.45*win(f,32,39,70,86)
  if(s.id==='drop')v*=1-ramp(f,31,53)
 }
 return v
}
function legs(s,f,x){
 const id=s.id, toe=(u)=>sin(PI*u)
 let rear=-10,front=10,lift=0,rise=0,p=0,q=0
 if(id==='stop'){
  let v=ramp(f,-1,21)
  rear=-14;front=-9+24*v;rise=8*toe(v);q=-17*toe(v)
  let g=ramp(f,28,51);rear+=7*g;lift=4.9*toe(g)
 }else if(id==='roar'||id==='evade'){
  const evade=id==='evade',d=evade?22:17
  const v=evade?ramp(f,16,28):ramp(f,23,58),g=evade?ramp(f,28,43):ramp(f,56,90)
  rear-=d*v;front-=d*g;lift=5*toe(v);rise=4*toe(g);q=-11*toe(g)
 }else if(id==='swing'||id==='slash'||id==='rush'||id==='probe'){
  const at=s.h,v=ramp(f,at-15,at-1),w=ramp(f,at+13,at+40)
  const dx=id==='swing'?8:0
  front+=7*v-(7-dx)*w;rise=4.7*toe(v)+2.9*toe(w);q=-8*toe(v)
  const z=ramp(f,at+2,at+18)
  rear+=dx*z;lift=5*toe(z)*(dx?1:0)
  p=19*win(f,at-7,at+2,at+6,at+21)
 }else if(s.kind==='start'){rear=-6;front=13}
 else if(s.kind==='load')p=11*win(f,s.h-8,s.h+1,s.h+5,s.h+18)
 return [boot(0,rear,lift,p),boot(1,front,rise,q)]
}
// Independent angular momentum after release. Bound contact resolution to the lowest point.
function airborne(base,f,angle,dx=16){
 const u=clamp(f/18),b=clamp((f-18)/11),c=clamp((f-29)/7)
 const a=angle*(1-u)+4*sin(u*PI)-9*sin(b*PI)+2.5*sin(c*PI)
 const x=base[0]+dx*(1-(1-u)**1.6)+4*b+1.3*c
 const ground=floorGap(machine([x,0,0],a))
 const height=mix(base[1],ground,u*u)-3*sin(PI*u)-4.2*sin(PI*b)-1.4*sin(PI*c)
 return machine([x,min(ground,height),base[2]],a)
}
function sample(s,f,on,prev) {
 const {id,n,h,kind}=s,ph=f/n*tau,br=sin(ph-.65),rpm=motor(s,f,on)
 const vib=rpm*(sin(2.64*f)*.43+sin(1.44*f)*.23)
 let r,m,pose,flow=[0,0],draw=inF=>drawing(keys[id],inF)
 let rearFree=0,frontFree=0,cord=0
 if(id==='fall'){
  // Shorten the held seated pose only. Preserve the original hip, palm
  // and shoulder landings at full detail and let the last breath settle.
  const down=f+Math.round(36*win(f,56,85,121,178))
  r=fall(down);r.grounded=true;r.attached=[false,false];m=machine([36,-7.4,2],0)
 }else{
  if(id==='walk'||id==='run'||id==='back'){
   const fast=id==='run',w=fast?ph*2:ph
   r=stride(fast?'run2':id==='back'?'back':'walk1',f,-7+12*sin(w))
   const k=cos(2*w-.8)
   pose=[0,0,0,0,0,fast?3+.95*k:5+1.3*sin(w),fast?8+1.4*k:12+1.1*k,
     (fast?-11:id==='back'?-18:3)+(fast?7:4)*sin(2*w-1.4),8+5*sin(w)]
  }else{
   pose=id==='ready'?[.38*sin(ph),28.7+.42*br,6+.96*br,1.6*sin(ph+.4),6+2*sin(ph),7.35+.3*sin(ph),11.3+.62*cos(ph),-7+1.4*br,0]:draw(f)
   // Load transfer is part of the body pose. Both hands are solved on the
   // same rigid frame afterwards, including on the second compression.
   if(id==='lock'){
    const plant=win(f,31,38,39,46),sink=win(f,39,45,47,57)
    const yieldBack=win(f,43,53,59,79),recover=win(f,48,58,60,69)
    const press=win(f,57,66,69,81),slack=on?0:win(f,34,47,65,83)
    pose[0]+=1.9*plant-3.4*yieldBack+1.1*press
    pose[1]+=1.4*plant-3.2*sink+3.15*recover-1.1*press-1.25*slack
    pose[2]+=3.4*plant+9*sink-13*recover+5*press
    pose[3]+=12*sink-10*recover+5*slack
    pose[4]+=17*yieldBack-6*press
    pose[5]+=2*plant-3*sink+1.4*recover
    pose[6]+=2.1*sink-3.1*recover+2.6*slack
    pose[7]+=10*sink-13*recover+7*press+10*slack
    pose[8]-=14*yieldBack
   }
   if(id==='rev'&&!on){
    const tug=win(f,22,30,32,48)+win(f,58,65,67,84)
    pose[1]-=1.85*tug;pose[2]+=7*tug;pose[7]+=16*tug;pose[3]+=9*tug
   }
   if(id==='roar'){
    const brace=win(f,82,90,91,102)
    pose[1]-=2.3*brace;pose[7]+=7.2*win(f,87,94,95,106);pose[3]-=4*brace
   }
   if(id==='probe'){
    // The shoulder peels away before the tool is drawn back.
    const peel=win(f,29,36,37,46),recoil=win(f,34,42,45,55)
    pose[0]-=2.2*peel;pose[2]-=10*peel;pose[4]+=12*peel
    pose[5]+=4.9*peel-1.8*recoil;pose[6]-=2*recoil;pose[7]-=9*recoil
   }
   if(id==='slash'){
    const inertia=win(f,31,40,43,64),brake=win(f,31,35,40,57)
    const kick=win(f,35,38,39,44)
    if(on){
     pose[7]-=12*brake-4*kick;pose[2]-=4.5*brake;pose[1]+=1.8*kick
     pose[6]-=2.7*brake;pose[5]+=1.6*brake
    }else{
     pose[7]+=11*inertia;pose[1]-=1.7*inertia;pose[3]+=10*inertia
     pose[2]+=4*inertia;pose[4]-=5*inertia
    }
   }
   if(id==='bind'){
    const tension=win(f,52,69,75,84),free=win(f,84,94,96,107)
    pose[1]+=2.1*tension;pose[2]-=9*tension;pose[3]-=6*tension
    pose[4]+=14*tension;pose[7]-=(on?8:14)*free
    if(!on)pose[7]+=10*win(f,28,39,42,59)
   }
   if(!on&&id==='rush'){
    const d=win(f,43,59,70,99)
    pose[0]-=2.7*d;pose[1]-=1.9*d;pose[2]-=7*d;pose[7]+=14*d
   }
   if(!on&&id==='wood'){
    let k=win(f,35,41,44,79)
    pose[0]-=3*k;pose[2]-=10*k;pose[6]-=2.5*k;pose[7]-=28*k
   }
   if(id==='buck'&&!on){const k=win(f,27,37,43,65);pose[7]+=18*k;pose[2]+=7*k}
   let [x,y,lean,look,turn]=pose
   if(kind==='start'){
    const k=1-ramp(f,id==='start'?80:108,id==='start'?102:132)
    x=mix(x,x*.41,k);lean=mix(lean,44+(lean-39)*.27,k);y=mix(y,17.3+(y-17)*.23,k)
   }
   const expr=id==='tired'?'tired':id==='roar'&&f>28||id==='evade'&&f>19||id==='check'&&f>=20&&f<55||id==='drop'&&f>=30||id==='buck'&&f>28||id==='cold'&&f>40?'panic':id==='ready'||id==='start'&&f>84?'normal':id==='lock'&&f>=37&&f<71?'hurt':'grit'
   r=body(x,y+.13*vib,lean+.24*vib,look,turn,28-lean*.38,legs(s,f,x),expr)
  }
  let [,,,,,rx,ry,a,yaw]=pose
  // Handle separation is solved in saw space. The drive case always sits in front of the belt.
  const lift=kind==='start'?(id==='start'?ramp(f,80,109):0):1
  const anchor=[14,-7.4,3.6],work=plus(r.sternum,[rx,ry-2.2,5.5+max(0,-sin(yaw*R))*3.5])
  let base=between(anchor,work,lift)
  if(kind==='start'){
   cord=id==='cold'?win(f,16,30,33,51)+win(f,64,78,80,98):win(f,22,38,41,65)
   rearFree=id==='cold'?win(f,1,10,97,106):win(f,5,16,64,78)
   base[1]-=abs(.02*vib)*lift
  }
  if(kind==="start")a*=lift; a+=vib*1.34*lift;base[0]+=.28*vib*lift;base[1]+=.33*rpm*cos(f*2.45)*lift
  if(id==='drop'){frontFree=ramp(f,30,39);rearFree=ramp(f,36,48)}
  if(id==='bind'&&f>=43&&f<92){
   const pin=win(f,43,52,79,92)
   const fixed=prev[42].p.m
   const pull=win(f,53,69,75,84)
   // Pivot around the trapped tip. The grips can lift under tension.
   a=mix(a,fixed.tilt+5.5*pull,pin)
   yaw=mix(yaw,fixed.yaw,pin)
   const offset=machine([0,0,0],a,yaw).tip
   base=between(base,sub(fixed.tip,offset),pin)
  }
  m=solve(r,base,a,yaw,[rearFree===0,frontFree===0],id==='slash'||id==='lock'?3.2:0)
  if(id==='drop'&&f>=36){const b=prev[35].p.m;m=airborne(b.base,f-35,b.tilt,18)}
  // Exit the starter line on the near edge of the housing. This leaves
  // the off-hand wrapped around the front rail throughout the pull.
  const cordPoint=m.at(7.4,.44)
  const freeR=kind==='start'?plus(cordPoint,[-31*cord,-.5-30*cord,2+6.5*cord+7.5*sin(PI*cord)]):plus(r.sternum,[9-2*rearFree,10-6*rearFree,13+6*sin(rearFree*PI)])
  const freeL=plus(r.sternum,[17,4-11*frontFree,-5])
  const hands=[between(m.grip[0],freeR,rearFree),between(m.grip[1],freeL,frontFree)]
  actor(r,hands,[kind==='start'?[-2.7,1.4,.32]:[-1.68,1.47,.63],[.04,1.43,-1.45]],true)
  r.attached=[!rearFree,!frontFree]
  if(kind==='start'&&rearFree>0)r.cord={start:cordPoint,amount:cord,hand:rearFree}
 }
 r.m=m;r.rpm=rpm;r.speed=clamp((rpm-.30)*1.58)
 r.scroll=(prev.at(-1)?.p.scroll??0)+r.speed*1.01
 r.vibration=vib
 return {p:r,f}
}
const cache=new Map()
export function book(id,on=true){
 const key=id+':'+Number(!!on)
 if(cache.has(key))return cache.get(key)
 const s=script(id)
 if(!s)throw Error('Unknown clip '+id)
 const frames=[]
 for(let i=0;i<s.n;i++)frames.push(sample(s,i,!!on,frames))
 const k={s,frames,on:!!on}
 cache.set(key,k);return k
}