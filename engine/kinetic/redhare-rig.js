import {mix,add,blend,clamp,win,ramp,R} from './average-math.js?v=20261221_092647_codex'
import {pulsedWorldX,worldLockedCyclicFoot,pinInPlaceFeet} from './locomotion-physics.js?v=20261221_092647_codex'
export const LOGICAL_W=480,LOGICAL_H=270,GROUND_Y=224
const {hypot,cos,sin,min,max,atan2,acos,abs,PI}=Math,T=PI*2,G=GROUND_Y
const pad=t=>max(0,1-t*t)**3
// Elbow and carpus / stifle and hock bend in opposite directions. The hoof is the constraint.
function solve(root,q,j,dir,fold){
 const front=!!(j%2),far=j<2,sole=[q.x,G-q.lift]
 const [a,b,c]=front?[22,29,26]:[26,28,24]
 const z=(dir<0?-1:1)*(front?1:-1)
 const ankle=add(sole,dir*(-3.7+11*q.toePitch),-10+1.6*q.toePitch)
 // The scapula and pelvis can slide under the muscle layer during extension.
 const reach=hypot(root[0]-ankle[0],root[1]-ankle[1])
 if(reach>a+b+c-1.2)root=blend(ankle,root,(a+b+c-1.2)/reach)
 const aim=(a,b)=>atan2(b[1]-a[1],b[0]-a[0])
 const len=(a,b)=>hypot(b[1]-a[1],b[0]-a[0])||.01
 const angle=(l,h,d)=>acos(clamp((l*l+d*d-h*h)/(2*d*l),-1,1))
 const from=(p,L,t)=>add(p,L*cos(t),L*sin(t))
 const spread=(front?.37:.57)+clamp(q.lift/26)*(front?.5:-.08)
 let knee=from(root,a,aim(root,ankle)+z*min(spread,angle(a,b+c-.02,len(root,ankle))))
 let hock=from(knee,b,aim(knee,ankle)-z*angle(b,c,len(knee,ankle)))
 if(abs(dir)<.999){
  const u=abs(dir)**.73
  knee=blend(blend(root,ankle,.32),knee,u)
  hock=blend(blend(root,ankle,.69),hock,u)
 }
 if(fold){
  const k=front?1:-1
  knee=blend(knee,add(root,-7*k,14),fold)
  hock=blend(hock,[root[0]+18*k,G-9],fold)
 }
 return {...q,root,knee,hock,ankle,sole,front,far,footDir:dir,groundY:G}
}
export function buildRedHareRig(s,f,opt={}){
 const {id,n}=s,u=f/(n-1),mode=s.mode||id,fatigue=clamp(opt.fatigue||0)
 const gallop=['gallop','leap','ride','rush','charge'].includes(mode),walk=mode==='walk',wet=mode==='swim'
 const turn=mode==='snap_turn',rouse=mode==='roar'||mode==='rear',paw=mode==='paw'
 const cycle=walk?64:wet?48:32,phase=T*f/cycle
 const yaw=turn?PI*ramp(u,.218,.463):0,dir=cos(yaw),edge=sin(yaw)
 const travel=walk||gallop||wet,dist=walk?67:wet?45:177
 const world=t=>travel?pulsedWorldX(t,cycle,dist,walk?.078:.13,.126,walk?4:1):0
 const scrollX=world(f)
 const fold=mode==='collapse'?ramp(f,11,55):mode==='prone'?1:mode==='getup'?1-ramp(f,12,57):0
 const leap=mode==='leap'?win(f,15,33,35,54):mode==='charge'?win(f,29,37,39,48):0
 const rear=rouse?win(f,12,40,48,72):0,kick=mode==='kick'?win(f,19,32,34,46):0
 const neigh=rouse?win(f,15,34,46,68):mode==='snort'?win(f,18,31,37,59):0
 const cx=opt.cx??240,rest=[-33,47,-52,31],impacts=[]
 const phases=walk?[.5,.75,0,.25]:gallop?[.145,.556,0,.383]:[0,.5,.5,0]
 let feet=pinInPlaceFeet(cx,rest),sh=0,hi=0
 if(travel)feet=rest.map((v,j)=>{
  const stance=walk?.64:wet?.42:.236
  const a=worldLockedCyclicFoot(f,world,{cx,restOffset:gallop?[-33,45,-44,33][j]:v,period:cycle,phaseOffset:phases[j],stanceFrac:stance,liftH:walk?12:wet?24:32,impactDur:5})
  a.age=((f-phases[j]*cycle)%cycle+cycle)%cycle;a.phase=a.age/cycle
  const sw=clamp((a.phase-stance)/(1-stance))
  if(gallop){
   a.x+=sin(T*sw)*(j%2?-15:11)*sin(PI*sw)+sin(PI*sw)**3*(j%2?-3:3)
   a.lift*=j%2?.99:.81;a.toePitch=sin(sw*PI)*(j%2?1.05:.54)
  }
  if(wet){a.x=cx+v-17*sin(T*a.phase);a.lift=19-14*cos(T*a.phase);a.planted=false}
  return a
 })
 for(let j=0;j<4;j++){
  const q=feet[j],front=!!(j%2),far=j<2
  const dy=travel&&!wet?pad((q.age-3)/4.5)*(gallop?2.8:1.32):0
  if(front)sh+=dy;else hi+=dy
  if(turn){
   const a=win(u,.17,.24,.457,.514)
   q.x=cx+rest[j]*dir+(far?-1:1)*edge*(front?18:14)
   q.lift=a*(2.4+8.8*(.5+.5*sin(f*.54+j*2)))
  }
  const tap=paw&&j===3?win(f,9,24,32,42)+win(f,46,55,58,65):0
  const high=front?rear:0,back=front?0:kick
  q.x+=tap*17+high*(21+(far?-3:8)*sin(f*.21))-back*44
  q.lift+=tap*18+high*(59+(far?7:-6)*sin(f*.21))+back*64+leap*(front?37:32)
  q.toePitch+=high*.9+tap*.6+back*.68
  q.x=mix(q.x,cx+(front?22:-20)+(far?5:-5),fold)
  q.lift=mix(q.lift,far?2:0,fold)
  if(q.lift>.01)q.planted=false
  const contact=(travel&&!wet&&q.age<1&&leap<.04)||(rouse&&front&&f===72)||(paw&&j===3&&(f===42||f===65))||(mode==='leap'&&f===54&&front)
  if(contact&&q.lift<=.01)impacts.push([q.x,G,j])
 }
 const breathe=sin(T*u*(1+fatigue))*(1.37+1.3*fatigue)
 const pulse=gallop?sin(phase-1)*3.9:walk?sin(phase*2)*1.34:wet?sin(phase)*2:breathe
 const stomp=rouse?pad((f-74)/5)*7:mode==='leap'?pad((f-56)/5)*6:0
 const bob=fold*51-rear*8-leap*33+(wet?13:0)+pulse+stomp+fatigue*3.8
 const pelvis=[cx-35*dir,G-86+hi+bob-kick*12-(gallop?cos(phase)*1.45:0)]
 const shoulder=[cx+(36-10*rear)*dir,G-87+sh+bob-rear*36+kick*5+(gallop?cos(phase)*3:0)]
 const chest=add(shoulder,0,2)
 const saddle=add(blend(pelvis,shoulder,.49),-2*dir,-19-1.7*rear)
 const tilt=atan2(shoulder[1]-pelvis[1],72)
 const drop=fold*18+fatigue*16+(paw?win(f,4,21,53,73)*13:0)
 const neckBeat=gallop?3.8*sin(phase-.64):walk?2.64*sin(phase*2-.59):breathe
 const nod=mode==='snort'?win(f,7,20,22,32)-.64*win(f,23,32,36,47)+.53*win(f,38,47,48,69):0
 const headSocket=add(shoulder,(16+(gallop?12:0)-neigh*11+drop*.39+nod*3)*dir,-42+drop+neckBeat-neigh*7+(gallop?9:0)+nod*8)
 const headPitch=(gallop?-10:0)*R+fatigue*.24-neigh*.06+nod*.19+.039*sin(f*.16)+fold*.12
 const legs=feet.map((q,j)=>solve(add(j%2?shoulder:pelvis,dir*(j%2?-.5:1)+(j<2?-1:1)*edge*(j%2?15:14),j%2?2:3),q,j,dir,fold))
 const blink=win(f,12,15,16,19)+win(f,83,85,86,90)
 const expr=opt.expr&&opt.expr!=='auto'?opt.expr:neigh>.55?'roar':fatigue>=.55||fold>.5?'tired':kick||gallop?'fierce':blink>.65?'hurt':'normal'
 return {id,f,n,cx,yaw,turn,dir,edge,blink,headPitch,headSocket,pelvis,shoulder,chest,legs,feet,saddle,tilt,scrollX,impacts,
  mode,fold,wet,walk,gallop,expr,neigh,rear,leap,fatigue,damage:opt.damage,breath:!gallop&&!wet&&!turn&&!kick,
  impactBurst:s.hit&&abs(f-s.hit)<7?1:0,echo:0,phase}
}