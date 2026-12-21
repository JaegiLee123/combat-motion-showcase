import {R,clamp,ramp,win,drawing,blend,mix,add} from './average-math.js?v=20261221_092647_codex'
import {mountedUnit} from './lubu-layout.js?v=20261221_092647_codex'
import {GROUND_Y} from './redhare-rig.js?v=20261221_092647_codex'
import {sampleRedHarePose,SHEETS} from './redhare-motion.js?v=20261221_092647_codex'
import {pulsedWorldX,worldLockedCyclicFoot} from './locomotion-physics.js?v=20261221_092647_codex'
const {cos,sin,PI,min,max,abs,hypot,sqrt,atan2}=Math
export const gear=[
 {id:'foot',kind:'보병',name:'방천화극',color:'#ff8461'},
 {id:'ride',kind:'기마',name:'적토마 기승',color:'#ffc978'},
 {id:'horse',kind:'단독',name:'적토마',color:'#ed997b'}]
// Main keys. frame / shaft angle / twist out of the plane / weight / torso pitch / hand extension / drop
const guard=[-27,6,0,4,4,0],upright=[-56,3,-1,-4,4,0],lower=[-8,-9,1,13,7,-3]
const onFoot=[
 ['watch','호로관의 장수',108,48,'바람에 관모의 긴 깃이 먼저 꺾이고, 여포가 턱을 든다.',[],[[0,...guard],[38,...upright],[65,-54,0,1,-2,3,1],[107,...guard]]],
 ['walk','진군',96,45,'체중이 앞발에 닿고 갑주와 망토가 뒤따른다.',[],[[0,-41,8,0,6,5,1],[95,-41,8,0,6,5,1]],'march'],
 ['pierce','섬광 찌르기',77,32,'창끝을 한 번 거둔 뒤 뒷발을 밀어 한 점을 꿰뚫는다.',[[32,3,'thrust']],[[0,...guard],[17,-3,31,-7,-8,-4,1],[19,-6,34,-8,-10,-4,0],[32,-4,0,10,28,11,5],[36,-3,-1,11,27,11,5],[47,1,-13,7,18,5,4],[76,...guard]]],
 ['moon','반월 가르기',86,34,'몸 뒤에서부터 끌어 올린 날이 붉은 반달을 그리며 내려온다.',[[34,4,'arc']],[[0,...guard],[17,-85,29,-4,-6,4,-2],[23,-115,22,-6,-9,3,-4],[27,-85,8,-4,0,6,-6],[34,1,-5,7,25,9,2],[38,26,0,8,28,6,4],[46,24,0,7,23,6,3],[85,...guard]]],
 ['rise','비룡 올려베기',84,35,'낮아진 무릎을 펴면서 지면의 불꽃을 위로 쓸어 올린다.',[[35,3.7,'rise']],[[0,...guard],[17,16,37,-6,16,0,5],[26,22,25,-6,21,1,5],[31,21,6,2,15,8,2],[35,-17,0,7,4,9,-2],[40,-81,-8,5,-13,6,-5],[47,-90,-7,3,-12,6,-4],[83,...guard]]],
 ['split','낙뢰 찍기',99,47,'전신이 떠오른 뒤 착지와 동시에 극날이 바닥을 찍는다.',[[47,4.5,'ground']],[[0,...guard],[15,-10,35,-4,18,2,6],[29,-108,22,-1,-12,1,-3],[35,-102,28,2,-14,3,-5],[38,-72,18,3,-2,6,-5],[47,26,0,7,29,7,3],[52,26,0,8,29,7,3],[68,13,14,5,14,4,3],[98,...guard]],'jump'],
 ['storm','무쌍 삼연격',124,68,'사선 베기, 치켜올리기, 내지르기를 서로 다른 발디딤으로 잇는다.',[[27,2.6,'arc'],[47,3.1,'rise'],[68,4.3,'thrust']],[[0,...guard],[17,-91,-13,-4,-10,4,-1],[27,5,0,6,22,7,3],[31,20,8,7,20,7,3],[41,23,21,-2,16,3,2],[47,-16,-9,5,6,8,-1],[51,-58,-10,5,-4,6,-3],[56.5,-7,26,-3,4,1,0],[58.5,-3,32,-4,2,-1,0],[68,0,1,9,25,11,3],[74,0,1,9,26,11,3],[94,-11,11,3,11,6,1],[123,...guard]],'advance'],
 ['dragon','적룡천파',138,61,'창끝의 불씨가 용의 형상으로 뻗고, 충격이 지나간 뒤 붉은 재가 가라앉는다.',[[61,5,'dragon']],[[0,...guard],[21,-61,-6,-4,-3,4,-1],[41,-13,47,-6,11,-4,0],[48,-4,45,-7,5,-5,-2],[61,-3,0,10,24,11,4],[68,-3,2,11,23,11,4],[90,-1,6,7,16,8,3],[137,...guard]]]
]
const riding=[
 ['watch','출진',100,41,'고삐에 긴장이 걸리고, 적토마가 땅을 두 번 긁는다.',[],[[0,...guard],[38,...upright],[60,-52,7,-1,0,3,-2],[99,...guard]],'paw'],
 ['walk','기마 행군',128,41,'네 발의 착지에 맞춰 안장과 골반이 함께 움직인다.',[],[[0,...guard],[127,...guard]],'walk'],
 ['gallop','적토질주',96,23,'상체는 낮게, 두 깃과 망토는 말의 가속을 따라 뒤로 흐른다.',[],[[0,...lower],[95,...lower]],'gallop'],
 ['rear','천하호령',104,39,'앞발을 치켜드는 순간 여포가 상체를 세우고 방천화극을 든다.',[[72,3.1,'hooves']],[[0,...guard],[15,-11,18,0,16,4,0],[38,-76,6,1,-11,4,-4],[48,-68,7,0,-8,4,-4],[72,-21,7,0,22,8,5],[84,-13,3,0,15,8,3],[103,...guard]],'rear'],
 ['pierce','기마 관통',96,42,'질주하는 보폭에 맞춰 긴 찌르기를 싣고 창을 거둔다.',[[42,3.85,'thrust']],[[0,...lower],[26,-27,36,0,2,1,0],[35,17,27,0,9,-1,7],[42,14,0,0,34,10,8],[48,15,0,0,32,10,8],[59,14,-5,0,26,8,7],[67,7,-11,0,18,6,3],[95,...lower]],'rush'],
 ['moon','언월 횡단',96,44,'안장에서 몸을 비틀어 크게 휘두른 뒤 바깥쪽으로 날을 뺀다.',[[44,4.3,'arc']],[[0,...lower],[23,-64,36,0,3,2,-2],[35,-95,33,0,-2,3,-4],[40,-53,20,0,7,6,-4],[44,9,1,0,22,9,1],[50,37,-4,0,25,7,4],[59,27,-13,0,17,4,4],[95,...lower]],'gallop'],
 ['leap','비마 낙성',96,54,'적토마가 솟을 때 극을 넘긴다. 앞발이 닿는 찰나 극 끝이 바닥을 찍는다.',[[54,4.6,'ground']],[[0,...lower],[14,-21,34,0,18,6,0],[34,-88,18,0,-6,4,-2],[42,-109,23,0,-6,3,-3],[46,-76,16,0,8,5,-5],[50,-8,3,0,22,8,1],[54,67,0,0,32,8,5],[56,65,0,0,32,8,5],[66,24,4,0,19,6,4],[95,...lower]],'leap'],
 ['dragon','홍련 무쌍',144,75,'두 번의 연속 베기 뒤에 적토마와 붉은 용이 나란히 질주한다.',[[30,3,'arc'],[51,3.25,'rise'],[75,5.4,'dragon']],[[0,...lower],[21,-87,23,0,-10,6,-1],[30,9,0,1,22,9,1],[36,31,-8,0,19,4,4],[43,30,16,0,18,2,4],[51,-28,2,0,7,7,-3],[56,-55,21,0,1,5,-4],[68,18,28,0,8,-1,7],[75,13,0,0,34,10,8],[84,15,1,0,33,10,8],[97,10,7,0,26,8,7],[102,2,11,0,19,7,4],[143,...lower]],'gallop']
]
const stable=SHEETS.map(s=>[s.id,s.name,s.n,s.hit??Math.floor(s.n*.42),s.id==='snap_turn'?'반 바퀴 돌아 반대 방향으로 선다. 단독 반복 때마다 출발 방향이 바뀐다.':'적토마 단독 동작 · '+s.name,s.hit?[[s.hit,2.35,'hooves']]:[],[],s.id])
export const catalog=[onFoot,riding,stable].flatMap((group,i)=>group.map(([slot,name,n,h,line,hits,keys,mode],j)=>{
 const g=gear[i],id=g.id+'-'+slot,beats=hits.map(([frame,power,kind])=>({frame,power,kind}))
 return {id,slot,name,n,h,line,beats,g,kind:g.id,i,j,keys,mode,skill:'sig-lubu-'+id}
}))
export const byId=Object.fromEntries(catalog.map(s=>[s.id,s]))
export const programme=[0,2,1].flatMap(i=>catalog.filter(s=>s.i===i).map(s=>s.id))
const vec=(a,b)=>a.map((v,j)=>v-b[j])
const move=(a,b,f)=>a.map((v,j)=>v+b[j]*f)
const dot=(a,b)=>a.reduce((k,v,j)=>k+v*b[j],0)
const unit=a=>a.map(x=>x/(hypot(...a)||1))
export const upper=12.4,lowerArm=13.1
// Additional travel of the shared grip midpoint. Load above the shoulder,
// lead with the elbows, and let the blade overtake the two hands at contact.
// Each key is [frame, forward, down]. The two grips never trade ends.
const leverPath={
 'foot-moon':[[0,0,0],[12,5,-4],[22,9,-9],[25,10,-10],[30,12,-6],[34,11,-1],[40,13,0],[46,13,0],[63,4,1],[85,0,0]],
 'foot-split':[[0,0,0],[15,2,-2],[27,11,-10],[33,12,-11],[35,11,-10],[40,12,-4],[47,13.5,0],[55,13.5,0],[69,6,0],[98,0,0]],
 'foot-storm':[[0,0,0],[16,9,-9],[20,10,-9],[27,11,-1],[33,12,0],[41,4,-1],[49,7,-5],[51,7,-7],[57,1,0],[68,5.3,-1],[75,5,-1],[94,2,0],[123,0,0]],
 'foot-rise':[[0,0,0],[17,3,-1],[26,6,0],[32,10,-2],[36,11,-4],[42,9,-9],[48,9,-8],[64,4,-3],[83,0,0]],
 'foot-dragon':[[0,0,0],[21,5,-4],[45,0,0],[48,0,0],[61,5.5,-1],[70,5.5,-1],[95,2,0],[137,0,0]],
 'foot-pierce':[[0,0,0],[19,0,0],[32,5.6,-1],[39,5.6,-1],[52,2,0],[76,0,0]],
 'ride-moon':[[0,0,0],[16,5,-3],[26,9,-9],[35,11,-10],[39,12,-8],[44,11,-2],[50,13,-1],[59,13,0],[76,4,0],[95,0,0]],
 'ride-leap':[[0,0,0],[14,4,-1],[31,9,-9],[39,11,-10],[43,11,-10],[46,12,-7],[50,12,-3],[54,13,-2.5],[58,13,-2.5],[66,12,0],[80,3,0],[95,0,0]],
 'ride-dragon':[[0,0,0],[15,6,-6],[21,10,-9],[26,12,-5],[30,11,-1],[36,13,0],[43,6,0],[51,10,-3],[56,7,-5],[66,2,0],[68,2,0],[75,5,0],[85,5,0],[103,2,0],[143,0,0]],
 'ride-pierce':[[0,0,0],[25,3,-2],[35,2,0],[42,5,0],[49,5,0],[63,2,0],[95,0,0]],
 'ride-rear':[[0,0,0],[16,2,0],[38,8,-7],[48,8,-7],[72,5,0],[84,4,0],[103,0,0]]
}
function arm(S,F,j){
 const delta=vec(F,S),u=unit(delta),d=hypot(...delta)
 // Transport a rest-plane elbow toward the palm without flipping at a pole.
 const pole=unit([j?-.78:-1.19,1,0]),q=dot(u,pole)/(1+u[2])
 const bend=[pole[0]-u[0]*q,pole[1]-u[1]*q,-dot(pole,u)],l=(d*d+upper**2-lowerArm**2)/(2*d)
 return [S,move(move(S,u,l),bend,sqrt(max(0,upper**2-l*l))),F]
}
export function pose(s,f){
 const mounted=s.i===1,horse=s.i?sampleRedHarePose(s.i===2?SHEETS[s.j]:s,f,{cx:0}):null
 if(s.i===2)return {horse,hip:horse.saddle,f}
 const [A,Z,weight,lean,extend,drop]=drawing(s.keys,f)
 const r=2*PI*f/(s.n-1),wind=horse?.gallop?1:s.mode==='jump'?.76:.32
 const stride=horse?.gallop?sin(horse.phase-.48):horse?.walk?sin(horse.phase*2):s.mode==='march'?sin(f*PI/12):0
 const jump=s.mode==='jump'?win(f,16,30,32,47):0
 let x=weight,y=-32+1.22*sin(r)-jump*16+max(0,lean-12)*.14+.67*stride
 let feet=[[-15,0],[16,0]],scroll=0
 if(s.mode==='march'){
  let world=k=>pulsedWorldX(k,48,43,.16,.63,2)
  scroll=world(f);feet=[0,.5].map((u,j)=>{const v=worldLockedCyclicFoot(f,world,{cx:0,restOffset:j?4:-4,period:48,phaseOffset:u,stanceFrac:.61,liftH:5});return [v.x,-v.lift]})
 }else if(s.mode==='advance'){
  const step=(a,b,w)=>[w*ramp(f,a,b),f<=a||f>=b?0:sin(PI*ramp(f,a,b))*5]
  let a=step(13,27,10),b=step(31,45,14),c=step(54,68,11)
  // Close the stance with the rear foot, then let the camera catch up.
  // A planted boot stays at the same world X (rendered X + scroll).
  const d=step(80,98,7)
  scroll=21*ramp(f,77,s.n-1)
  feet=[[b[0]+d[0]-15-scroll,-b[1]-d[1]],[16+a[0]+c[0]-scroll,-a[1]-c[1]]]
  x+=(a[0]+b[0]+c[0]+d[0])*.5-scroll
 }else if(jump){feet=[[-15-4*jump,-21*jump],[16+7*jump,-15*jump]]}
 if(mounted){x=0;y=-2.7;feet=[[-2.18,25.6],[3.8,25.7]]}
 if(!mounted)y=max(y,...feet.map((a,j)=>a[1]-4.25-sqrt(max(4,34.85**2-(a[0]-1-x-(j?3:-3))**2))))
 const bodyAngle=(lean+1.75*stride)*R,hip=[x,y]
 const point=(x1,y1,z=0)=>[x+x1*cos(bodyAngle)-y1*sin(bodyAngle),y+x1*sin(bodyAngle)+y1*cos(bodyAngle),z]
 const chest=point(0,-19),head=point(1.35,-31.75+.42*sin(r*2),3.9)
 // Draw the chin clear of the returning butt while loading the landing.
 if(s.id==='ride-leap')head[0]-=5.3*win(f,50,53,60,66)
 let [push,lift]=leverPath[s.id]?drawing(leverPath[s.id],f):[0,0]
 // Clear the bridle before the point drops through the horse's eye line.
 // The recovery above the withers stays distinct from the final thrust.
 const reach=s.id==='ride-pierce'?win(f,22,29,32,37):s.id==='ride-dragon'?win(f,55,63,65,71):0
 push+=7.5*reach
 const open=ramp(push,0,9)
 const shoulders=[point(-6.4,-18,5.1),point(6.6+3.1*open,-18,-4.8+3.5*open)]
 const grip=[chest[0]+extend+push,chest[1]+7.3+drop+lift+stride*.58,8.75-.8*open]
 let angle=(A+1.35*stride+(s.beats.length?0:1.6*sin(r)))*R
 const depth=Z*R*(1-.94*reach)
 if(s.id==='foot-split'){
  const contact=Math.asin(clamp(-grip[1]/(77*cos(depth)),-1,1))
  angle=min(contact,mix(angle,contact,win(f,s.h-3,s.h,s.h+3,s.h+9)))
 }
 if(s.id==='ride-leap'){
  // The saddle heaves for two frames as the foreleg loads. Pivot about the
  // palms until the free end of the 77-unit shaft rests on the arena plane.
  const floor=((GROUND_Y-horse.saddle[1])/mountedUnit-grip[1])/(77*cos(depth))
  const contact=Math.asin(clamp(floor,-1,1))
  angle=min(contact,mix(angle,contact,win(f,s.h-2,s.h,s.h+2,s.h+6)))
 }
 const axis=[cos(angle)*cos(depth),sin(angle)*cos(depth),-sin(depth)]
 const shaft=v=>move(grip,axis,v)
 const grips=[shaft(-8.7),shaft(8.7)]
 const arms=grips.map((F,j)=>arm(shoulders[j],F,j))
 // The metacarpal plate runs out of the forearm. Finger lames track the
 // pole separately. The wrist joint is always 3.7 units from the palm.
 const wrists=arms.map(([,e,h])=>move(h,vec(e,h),3.7/lowerArm))
 const legs=feet.map((v,j)=>{
  const a=[x+(j?3:-3),y],b=[v[0]-1,v[1]-4.25],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)
  const h=sqrt(max(0,17.5**2-l*l*.25))
  const knee=mounted?[x+(j?13:11),y+10]:[(a[0]+b[0])*.5+h*dy/l*(j?.94:.68),(a[1]+b[1])*.5-h*dx/l*(j?.94:.68)]
  return [a,knee,b]
 })
 let en=0,hurt=0
 for(const e of s.beats){const t=f-e.frame;en=max(en,win(t,-19,-6,2,18));hurt=max(hurt,win(t,-5,-2,5,10))}
 let face=hurt>.5||horse?.rear>.73?2:en>.41||horse?.gallop?1:(s.j===0&&f>=29&&f<=59)?3:0
 const plume=point(.32,-43,5)
 return {s,f,hip,chest,head,face,bodyAngle,tilt:bodyAngle*.42+(.04*sin(r)+.053*stride)-.08*(face===3),
  shoulders,grips,grip,arms,wrists,legs,feet,tip:shaft(77),butt:shaft(-33),axis,angle,shaft,plume,wind,energy:en,horse,scroll,jump}
}
const books=new Map()
export function book(id){
 if(books.has(id))return books.get(id)
 const s=byId[id]
 if(!s)throw Error('Unknown pose '+id)
 const frames=Array.from({length:s.n},(_,f)=>({p:pose(s,f),f}))
 const a={s,reply:'live',frames,get:f=>frames[clamp(Math.floor(f),0,s.n-1)].p}
 books.set(id,a);return a
}