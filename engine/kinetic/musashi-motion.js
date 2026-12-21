import {R,clamp,ramp,win,drawing,mix} from './average-math.js?v=20261221_092647_codex'
import {pulsedWorldX,worldLockedCyclicFoot} from './locomotion-physics.js?v=20261221_092647_codex'
const {sin,cos,PI,max,min,hypot,sqrt,abs,atan2}=Math
export const gear=[
 {id:'one',kind:'일도류',name:'일도류 · 장검',color:'#76ddff'},
 {id:'two',kind:'이도류',name:'이도류 · 장검과 소검',color:'#a7bfff'}]
// Key rows: local frame, weight shift, spine pitch, sink, then a palm x,y relative to chest,
// blade pitch, yaw for each sword. Positive Y is down. Pitches are unwrapped, not shortest arcs.
const home=[0,6,0,15,7,-28,16],high=[-5,-7,-1,12,-12,-128,21],low=[-5,23,6,6,14,26,37]
const duo=[0,8,0,-7,14,153,12,21,5,-31,-12],open=[-3,2,-1,6,-8,228,18,22,12,-7,12]
const closed=[4,9,3,18,-1,28,9,25,14,-45,-9],crown=[-4,1,0,12,-10,-120,20,24,11,9,-9]
const one=[
 ['watch','검을 뽑기 전',114,34,'손바닥을 펴서 상대를 재고 입꼬리를 올린다. 그 손이 칼자루로 돌아간다.',[],[[0,0,2,0,0,0,0,0],[31,-2,-3,1,-3,2,7,0],[57,-1,1,0,-3,4,5,0],[79,0,10,2,0,0,0,0],[113,0,2,0,0,0,0,0]],'sheathed'],
 ['walk','달빛 걸음',96,56,'칼끝을 정면에 남기고 발바닥부터 조용히 거리를 좁힌다.',[],[[0,...home],[48,1,10,1,16,9,-23,17],[95,...home]],'walk'],
 ['draw','섬광 발도',104,37,'왼손이 칼집을 끌어당긴다. 칼끝이 빠져나온 순간 허리 높이로 가른다.',[[37,3.7,'draw']],[[0,0,5,0,0,0,169,-14],[22,-6,14,6,0,0,169,-14],[29,-5,16,6,0,0,169,-14],[32,-2,18,4,0,0,169,-14],[34,2,19,3,16,7,103,69],[37,8,25,4,19,5,-8,0],[40,9,26,5,19,4,-16,3],[51,8,23,5,17,4,-19,13],[67,2,9,1,16,4,18,36],[78,0,8,2,16,5,130,69],[83,0,6,1,0,0,169,-14],[103,0,5,0,0,0,169,-14]],'iai'],
 ['moon','달 가르기',88,34,'머리 위로 끌어올린 칼을 앞발이 닿는 순간 크게 내려 벤다.',[[34,4,'cut']],[[0,...home],[17,-4,-5,2,12,-6,-88,21],[25,...high],[29,0,3,-2,15,-12,-80,8],[34,9,26,4,21,3,2,3],[36,9,28,6,18,7,19,2],[44,10,26,6,16,11,24,4],[56,6,17,3,14,9,11,21],[87,...home]],'step'],
 ['rise','거꾸로 오르는 물',85,32,'낮게 웅크렸다가 뒷발과 무릎을 펴며 칼을 비스듬히 치켜올린다.',[[32,3.6,'rise']],[[0,...home],[13,-2,13,4,9,13,12,29],[22,...low],[27,-2,25,7,8,14,29,21],[32,5,11,2,20,5,-12,1],[36,7,-6,-2,16,-7,-67,-4],[41,4,-10,-2,14,-11,-94,0],[50,2,-7,-1,15,-7,-75,9],[84,...home]]],
 ['pierce','수면 일점',80,30,'끝을 한 점에 맞추고 뒷발을 밀어 칼등과 두 손을 한 선에 모은다.',[[30,3.3,'thrust']],[[0,...home],[14,-4,7,1,8,8,-3,43],[22,-7,2,4,5,8,-1,54],[24,-4,8,3,7,6,-2,36],[30,11,35,5,21,-1,-2,0],[34,12,36,5,21,-1,-2,0],[41,9,31,5,19,0,0,9],[50,2,16,3,10,7,-9,29],[79,...home]],'rush'],
 ['flow','흘려 되베기',105,49,'칼등을 비스듬히 세워 첫 힘을 흘린 뒤, 내려간 날을 반대로 튕긴다.',[[21,1.6,'guard'],[49,4.1,'rise']],[[0,...home],[13,-2,3,3,14,3,-62,8],[21,-4,-6,4,16,1,-72,3],[25,-7,-13,5,12,4,-79,12],[34,-5,15,4,9,10,9,42],[41,...low],[49,8,13,0,20,2,-24,5],[54,9,-5,-2,13,-11,-82,12],[65,5,1,-1,16,-4,-62,21],[104,...home]],'step'],
 ['leap','낙월참',112,52,'낮게 눌렀던 몸을 띄우고, 착지와 함께 칼끝으로 바닥을 찍는다.',[[52,4.4,'ground']],[[0,...home],[17,-5,25,8,7,15,19,31],[25,-2,8,0,12,3,-43,23],[34,0,-11,-1,10,-13,-147,25],[42,1,-8,0,11,-13,-137,18],[47,4,11,1,16,-7,-60,7],[52,8,34,8,13,11,51,2],[56,8,33,8,13,11,51,2],[68,7,28,7,13,10,32,7],[82,5,17,4,14,8,4,22],[111,...home]],'leap'],
 ['chain','삼단 파문',131,78,'대각선 베기와 올려베기 사이에 뒷발을 붙이고 마지막 찌르기에서 보폭을 연다.',[[29,2.6,'cut'],[49,3.25,'rise'],[78,4.15,'thrust']],[[0,...home],[18,...high],[24,0,4,0,14,-7,-78,9],[29,6,22,3,19,2,5,1],[33,8,27,6,14,10,24,7],[41,1,21,5,8,14,30,21],[49,7,10,1,18,5,-12,0],[53,6,-3,-1,15,-7,-65,0],[60,2,6,1,12,2,-19,28],[69,-5,10,4,6,7,0,49],[78,9,32,4,21,0,-3,0],[82,9,32,4,21,0,-3,0],[92,6,23,3,17,2,-6,12],[130,...home]],'pursue'],
 ['tiger','달을 삼키는 백호',155,68,'칼을 높이 든 채 박자를 멈춘다. 전신을 던져 내리베면 검기 안에서 백호가 뛰쳐나온다.',[[68,5.25,'tiger']],[[0,...home],[19,-3,21,7,8,15,21,24],[36,-5,-3,1,14,-7,-91,19],[49,-7,-10,0,11,-14,-145,18],[57,-7,-11,1,11,-14,-149,16],[62,-4,-3,-1,14,-13,-107,10],[68,11,33,7,21,3,15,0],[73,12,38,9,16,10,40,0],[85,12,36,8,15,11,40,1],[101,8,20,4,13,13,21,16],[124,3,7,0,13,8,-19,23],[154,...home]],'burst']
]
const two=[
 ['watch','두 하늘',119,36,'장검을 뒤로 낮추고 소검을 먼저 내민다. 시선은 정면에 둔다.',[],[[0,...duo],[32,-2,3,-1,-12,12,161,7,23,3,-43,-11],[56,-2,4,-1,-12,13,153,7,23,5,-38,-14],[78,2,11,2,-3,16,144,22,20,6,-25,-19],[118,...duo]]],
 ['walk','엇걸음',96,47,'두 칼의 높이를 엇갈리게 유지한 채 보폭마다 손목을 풀어 준다.',[],[[0,...duo],[28,1,11,1,-4,16,143,14,22,2,-38,-12],[48,0,7,1,-8,11,169,13,22,6,-23,-11],[72,1,12,1,-4,14,151,15,24,4,-30,-10],[95,...duo]],'walk'],
 ['guard','십자 받기',89,32,'소검을 먼저 세운다. 두 날이 맞물릴 때 팔꿈치와 무릎을 접어 충격을 받는다.',[[32,2,'guard',2]],[[0,...duo],[14,-2,2,0,1,15,122,51,19,10,-54,-12],[24,0,-3,2,13,3,52,28,22,11,-59,1],[32,...closed],[35,-2,4,6,15,0,25,2,22,14,-43,2],[44,-3,5,6,14,0,23,3,21,13,-43,3],[56,3,14,2,18,-1,34,7,25,14,-58,1],[67,1,9,2,5,13,94,56,22,8,-29,-16],[88,...duo]]],
 ['cross','청람 십자참',97,42,'장검은 왼쪽 아래에서 올라가고 소검은 위에서 내려온다. 두 궤적이 한 점을 지난다.',[[42,4.3,'cross',2]],[[0,...duo],[18,-4,-5,3,-11,13,169,14,17,-6,-64,-20],[29,-6,3,6,-12,13,176,21,18,-7,-94,-15],[35,-2,15,5,1,14,106,65,23,-6,-61,-6],[39,3,19,3,13,12,36,22,25,-5,-17,2],[42,8,21,3,18,10,-20,1,26,-4,19,0],[46,9,19,2,15,-2,-54,-7,26,6,47,8],[53,9,15,1,14,-3,-59,-14,24,7,46,12],[67,6,8,3,12,11,17,38,19,2,-13,-20],[80,3,6,2,2,17,103,63,21,4,-29,-11],[96,...duo]],'step'],
 ['echo','잔물결 두 번',101,51,'앞손 소검으로 먼저 끊는다. 몸을 낮춰 뒤에 남겨 둔 장검을 밀어 넣는다.',[[23,2.25,'short',1],[51,3.8,'thrust']],[[0,...duo],[14,-5,7,4,-9,14,154,14,13,6,-5,-31],[23,5,21,3,-12,10,175,10,29,3,-3,-2],[26,5,20,3,-12,10,174,10,29,3,-3,-2],[34,0,12,4,-7,13,131,67,18,5,-45,-21],[43,-3,13,6,2,10,8,59,21,10,-6,-22],[51,10,29,5,21,1,-4,0,18,16,29,-14],[55,10,30,5,21,1,-4,0,18,16,29,-14],[65,4,19,3,14,5,12,24,21,14,31,-12],[78,-1,12,2,3,16,72,60,21,4,-35,-15],[100,...duo]],'rush'],
 ['counter','빈틈의 칼날',108,57,'먼저 소검으로 받아 내고 뒤로 물러선다. 팔이 열리는 순간 장검을 아래에서 올려 벤다.',[[24,1.8,'guard',1],[57,4,'rise']],[[0,...duo],[14,0,8,0,-8,13,166,12,19,8,-52,-9],[24,2,4,2,-10,12,162,14,24,2,-61,0],[30,-8,-12,5,-9,14,153,18,17,1,-72,-8],[40,-6,15,5,-5,15,133,52,16,1,-69,-15],[49,-4,26,7,7,11,34,43,14,8,-47,-35],[57,9,8,0,19,3,-17,0,19,9,15,-9],[62,7,-6,-2,13,-10,-81,-4,16,13,38,-18],[76,4,1,0,9,-7,-128,-24,19,10,15,-13],[89,1,7,0,-7,9,-189,-18,21,4,-17,-9],[107,...duo.slice(0,5),-207,...duo.slice(6)]],'step'],
 ['leap','제비의 귀환',112,54,'소검을 아래로 떨군 뒤 몸을 띄운다. 착지 직전 장검이 크게 내려온다.',[[32,2.4,'short',1],[54,4.5,'ground']],[[0,...duo],[16,-5,23,8,-10,9,169,7,16,-3,-71,-12],[25,1,8,0,-8,4,201,13,23,-1,-39,-9],[32,3,-4,0,-4,-5,223,25,24,10,19,0],[40,2,-10,0,8,-11,245,14,19,12,37,13],[47,2,1,0,14,-10,285,8,14,9,-20,-24],[54,9,33,8,14,11,411,2,18,0,-56,-13],[60,9,32,8,14,11,411,2,18,1,-56,-13],[80,4,16,4,7,16,426,56,23,2,-29,-4],[111,...duo.slice(0,5),513,...duo.slice(6)]],'leap'],
 ['chain','오연 난무',139,96,'소검과 장검을 번갈아 네 번 휘두른 뒤, 두 칼을 한꺼번에 교차한다.',[[22,2.3,'short',1],[38,2.75,'rise'],[55,2.6,'short',1],[73,3.35,'cut'],[96,4.45,'cross',2]],[[0,...duo],[13,-3,6,3,-9,10,158,16,17,-5,-83,-8],[22,4,16,2,-9,11,149,21,28,2,4,0],[28,0,20,5,0,14,71,58,21,12,38,12],[33,1,19,6,9,13,36,26,17,11,27,16],[38,7,7,1,19,4,-13,1,15,9,-12,19],[43,3,0,-1,13,-7,-75,15,18,12,24,21],[49,0,6,2,13,-7,-104,34,21,13,36,1],[55,6,19,4,11,-9,-116,18,27,6,-18,1],[60,4,14,3,9,-12,-123,14,22,0,-66,-26],[66,0,3,0,11,-13,-111,11,16,1,-44,-24],[73,7,26,5,20,6,8,1,15,3,-62,-33],[78,5,22,4,16,9,29,13,15,1,-59,-25],[89,-3,8,4,8,13,57,43,22,-6,-63,-11],[96,10,28,8,18,12,-27,2,25,-4,23,0],[102,11,29,10,15,-5,-57,-9,21,12,46,3],[107,11,28,10,15,-5,-59,-9,21,12,47,3],[120,5,8,2,8,13,51,43,18,4,-32,-14],[138,...duo]],'pursue'],
 ['storm','뇌광 쌍검',132,70,'두 검을 서로 다른 높이로 벌린다. 짧은 칼이 번개를 끌어오고 긴 칼이 수직으로 떨어진다.',[[39,3.6,'spark',1],[70,5,'storm']],[[0,...duo],[22,-6,-7,-2,-13,7,197,14,13,0,-107,-4],[31,-5,-8,1,-11,6,208,13,18,-7,-82,-7],[39,3,12,3,-8,4,220,6,28,0,-20,0],[44,3,12,3,-7,5,219,11,27,6,3,1],[54,-5,-10,0,9,-12,230,14,20,11,9,6],[61,-4,-7,-1,13,-12,239,13,18,7,-23,-16],[65,1,8,1,16,-8,280,10,15,4,-45,-23],[70,10,31,6,18,6,374,1,18,2,-50,-21],[76,10,31,6,16,9,383,1,19,3,-43,-16],[98,5,15,3,11,15,410,35,21,7,-27,-12],[113,2,9,2,1,14,471,62,22,5,-24,-11],[131,...duo.slice(0,5),513,...duo.slice(6)]],'burst'],
 ['ocean','이천일류 · 해일',164,89,'두 검이 엇갈려 파문을 만들고, 마지막 십자 베기에서 수면 전체가 뒤집힌다.',[[38,3,'short',1],[59,3.6,'rise'],[89,5.65,'wave',2]],[[0,...duo],[17,-4,3,2,-14,11,175,12,18,-4,-85,1],[29,-6,6,3,-12,12,169,18,16,-8,-112,7],[38,5,16,3,-10,14,155,15,28,2,1,0],[44,4,14,4,-6,15,136,53,21,12,42,3],[51,-2,25,7,7,14,37,38,18,11,47,-10],[59,5,9,1,19,4,-13,0,15,14,40,-17],[65,0,1,0,10,-7,-83,-4,14,11,46,-9],[73,-5,-4,2,8,-13,-117,22,16,13,44,-11],[80,-6,-6,4,10,-12,-105,20,17,14,48,-10],[85,3,13,3,15,-7,-48,5,22,13,19,-3],[89,9,16,3,19,0,20,2,27,15,-22,0],[93,11,22,5,18,7,33,0,26,5,-53,2],[105,11,22,5,18,7,34,1,25,4,-54,2],[126,6,15,3,10,14,45,37,22,3,-43,-11],[141,3,12,2,0,15,105,62,20,4,-33,-13],[163,...duo]],'surge']
]
export const catalog=[one,two].flatMap((group,i)=>group.map(([slot,name,n,h,line,hits,keys,mode],j)=>{
 const g=gear[i],id=g.id+'-'+slot,beats=hits.map(([frame,power,kind,blade=0])=>({frame,power,kind,blade}))
 return {id,slot,name,n,h,line,beats,g,kind:g.id,i,j,keys,mode,skill:'sig-musashi-'+id}
}))
export const byId=Object.fromEntries(catalog.map(s=>[s.id,s]))
export const programme=catalog.map(s=>s.id)
const dif=(a,b)=>a.map((v,i)=>v-b[i]),add=(p,u,n)=>p.map((v,i)=>v+n*u[i])
const norm=a=>a.map(v=>v/(hypot(...a)||1)),dot=(a,b)=>a.reduce((z,v,i)=>z+v*b[i],0)
const axis=(a,z)=>[cos(a*R)*cos(z*R),sin(a*R)*cos(z*R),sin(z*R)]
export const upper=13.3,fore=13.6
const span=upper+fore-.056
function fit(S,F){
 const d=dif(F,S),r=hypot(...d)
 return add(S,norm(d),clamp(r,6.6,span))
}
function arm(S,F,j){
 const d=dif(F,S),u=norm(d),r=hypot(...d),pole=norm([j?.55:-1.03,1,0])
 // Transport the elbow's resting plane with the forearm. Never change IK branch at vertical.
 const m=dot(u,pole)/(1+u[2])
 const bend=[pole[0]-u[0]*m,pole[1]-u[1]*m,-dot(pole,u)]
 const l=.5*(r+(upper**2-fore**2)/r)
 return [S,add(add(S,u,l),bend,sqrt(max(0,upper**2-l*l))),F]
}
function sword(origin,u,short){
 const reach=short?25:38,stick=short?7.6:12.2,at=t=>add(origin,u,t),angle=atan2(u[1],u[0])
 return {origin,u,short,angle,reach,stick,at,tip:at(reach),guard:at(4),butt:at(-stick),edge:at(reach*.83)}
}
function footwork(s,f,weight,lean,sink,r){
 let feet=[[-16,0],[17,0]],jump=0,scroll=0,stride=0
 if(s.mode==='walk'){
  const world=t=>pulsedWorldX(t,48,39,.21,.57,2)
  stride=sin(f*PI/12);scroll=world(f)
  feet=[0,.5].map((v,j)=>{const l=worldLockedCyclicFoot(f,world,{cx:0,restOffset:j?4:-4,period:48,phaseOffset:v,stanceFrac:.62,liftH:4.1});return [l.x,-l.lift]})
 }else if(s.mode==='leap'){
  const j=clamp((f-20)/(s.h-20))
  jump=4*j*(1-j)
  const push=ramp(f,20,s.h)
  feet=[[-16+16*push-8*jump,-32*jump],[17+16*push+5*jump,-21*jump]]
 }else if(s.mode!=='sheathed'&&s.slot!=='watch'){
  const step=(i,start,end,d,h=4)=>{
   const t=clamp((f-start)/(end-start))
   feet[i][0]+=d*ramp(f,start,end);feet[i][1]-=h*sin(PI*t)**2
  }
  const k=s.h,bur=s.mode==='burst'||s.mode==='surge',rush=s.mode==='rush'||s.mode==='iai'
  if(s.mode==='pursue'||s.mode==='surge'){
   step(1,s.beats[0].frame-13,s.beats[0].frame,12)
   step(0,s.beats[0].frame+2,s.beats[1].frame+1,18,3)
   if(s.i&&s.mode==='pursue'){step(1,46,55,11);step(0,56,72,13)}
  }
  const dist=bur?22:rush?15:s.mode==='pursue'?13:9
  const push=bur||rush
  step(1,k-(push?17:14),k-(push?5:0),dist,bur?6:3.6)
  step(0,k+(push?-5:1),k+(push?8:19),dist,3.7)
  if(s.mode==='pursue'||s.mode==='surge')step(1,k+23,k+36,s.i&&s.mode==='pursue'?8:6,3)
  if(s.mode==='pursue'||s.mode==='surge'||s.id==='one-tiger'){
   // Track the advancing fighter after the finish. Planted soles keep their world X.
   const advance=dist+(s.mode==='surge'?18:s.mode==='pursue'?(s.i?31:18):0)
   scroll=advance*ramp(f,k+6,s.n-1)
   for(const pt of feet)pt[0]-=scroll
  }
 }
 for(const q of feet)if(abs(q[1])<1e-5)q[1]=0
 const moving=s.mode==='walk'
 let x=weight*0.82+(moving?sin(f*PI/24):.5*(feet[0][0]+feet[1][0]-1))
 if(!moving&&!jump)x=clamp(x,feet[1][0]-28.4,feet[0][0]+28.4)
 let y=-33.5+sink+.86*sin(r)-jump*22+(moving?1.4*stride-2.8:0)
 for(let i=0;i<2;i++){
  const dx=feet[i][0]-1-(x+(i?3.25:-3.25))
  y=max(y,feet[i][1]-3.3-sqrt(max(0,35.35**2-dx**2)))
 }
 const legs=feet.map(([fx,fy],j)=>{
  const a=[x+(j?3.25:-3.25),y],b=[fx-1,fy-3.3],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)
  const h=sqrt(max(0,17.8**2-.25*l*l))
  const knee=[(a[0]+b[0])*.5+h*dy/l,(a[1]+b[1])*.5-h*dx/l]
  return [a,knee,b]
 })
 return {x,y,legs,feet,jump,scroll,stride}
}
// Choreograph the hands on a shoulder-centred arc. The steel lags the hands.
// tick / reach angle / projection / pitch of the edge / yaw about the hilt
const downward=[
 [-16,-53,21.6,-136,20],[-11,-54,23.2,-148,17],[-8,-48,24.2,-139,14],
 [-6,-39,24.8,-112,11],[-4,-23,25.4,-81,9],[-2,-2,25.9,-39,6],
 [0,17,26,-2,4],[3,34,25.2,12,4],[7,43,24.6,15,6],[12,46,23,12,9],[20,36,22,4,14]
]
function sweep(s,f){
 for(const e of s.beats){
  if(!['cut','ground','storm','tiger'].includes(e.kind))continue
  const t=f-e.frame,ground=e.kind==='ground',pair=s.slot==='chain'
  const v=win(t,pair?-13:-20,pair?-7:-11,pair?3:8,pair?11:23)
  if(!v)continue
  let [a,reach,angle,yaw]=drawing(downward,clamp(t,-16,20))
  const drop=ramp(t,-6,0),heavy=e.kind==='tiger'
  if(ground){a+=15*ramp(t,-12,-1);angle+=40*drop;yaw*=1-.75*drop}
  if(heavy){a+=5*drop;angle+=8*drop+12*drop*ramp(t,0,5)}
  if(s.i){a+=5*drop;angle+=6*drop}
  return {t,v,reach,a,angle,yaw,ground}
 }
 return null
}
function shouldered(S,F,j,two){
 const d=dif(F,S),r=hypot(...d),u=norm(d),planar=hypot(d[0],d[1])
 // Work on the elbow circle, never choosing a branch from the sign of the sword pitch.
 const phi=atan2(d[1],d[0]),x=cos(phi),y=sin(phi)
 const up=[-y,x,0],side=[-x*u[2],-y*u[2],planar/r]
 const roll=j?(two?.54:.88):.37
 const pole=up.map((q,i)=>q*roll+side[i]*sqrt(1-roll*roll))
 const h=.5*(r+(upper**2-fore**2)/r),radius=sqrt(max(0,upper**2-h*h))
 const weight=two?ramp(d[0],1,12)*(j?.46:1):ramp(d[0],.3,6)
 if(weight<1){
  const old=arm(S,F,j),base=add(S,u,h)
  const home=norm(dif(old[1],base))
  return [S,add(base,norm(home.map((v,i)=>mix(v,pole[i],weight))),radius),F]
 }
 return [S,add(add(S,u,h),pole,radius),F]
}
// Keep the short sword on its own path during a long cut or a change of lead.
function separate(s,f,bx,by){
 switch(s.id){
  case 'two-echo':return [bx,by+6*win(f,36,42,44,51)]
  case 'two-counter':{const k=win(f,38,50,55,65);return [bx-2*k,by+10*k]}
  case 'two-chain':{
   const a=win(f,24,33,39,48),b=win(f,58,68,79,89),c=win(f,106,114,119,130)
   return [bx-4*a+4*b+3*c+3*win(f,92,98,101,107),by+12*a-6*b]
  }
  case 'two-leap':{const k=win(f,37,45,59,73);return [bx+3.4*k,by-4*k]}
  case 'two-storm':{const k=win(f,54,65,82,95);return [bx+2.5*k,by-6*k]}
  case 'two-ocean':{const k=win(f,43,53,58,66),z=win(f,83,92,107,117);return [bx-2*k+2.5*z,by+12*k]}
  case 'two-cross':return [bx+2.8*win(f,51,59,64,76),by]
  default:return [bx,by]
 }
}
export function pose(s,f){
 let [w,lean,sink,hx,hy,A,Z,bx,by,B,V]=drawing(s.keys,f)
 const r=PI*2*f/(s.n-1),{x,y,legs,feet,jump,scroll,stride}=footwork(s,f,w,lean,sink,r)
 let energy=0,force=0,pace=0,focus=0
 for(const e of s.beats){
  const t=f-e.frame
  energy=max(energy,win(t,e.power>=5?-34:-15,-6,2,15))
  force=max(force,win(t,-4,-1,4,11))
  pace=max(pace,win(t,-11,-3,1,10))
  focus=max(focus,win(t,-18,-9,7,20))
 }
 const tilt=(lean+stride*1.4)*R
 const point=(u,v,z=0)=>[x+u*cos(tilt)-v*sin(tilt),y+u*sin(tilt)+v*cos(tilt),z]
 const hip=point(0,0),chest=point(0,-18.6),head=point(1.25,-32.2+.36*sin(2*r),4.85)
 const should=[point(-5.35+3*pace,-18.8,4),point(5.35-1.5*pace,-18.6,-4)]
 const rel=(u,v,z)=>[chest[0]+u,chest[1]+v+.55*stride,z]
 const cut=sweep(s,f),dual=!!s.i,scabbard=s.mode==='iai'||s.mode==='sheathed'
 // The long hand leads the shoulder, while the support arm reaches out from behind.
 if(!scabbard){
  if(dual){
   if(s.id==='two-storm'){
    hy+=5*win(f,3,15,32,43)
    hx+=4.6*win(f,25,36,44,53)
   }
   const short=separate(s,f,bx,by)
   bx=short[0];by=short[1]
   if(cut&&!cut.ground){
    // Present the short sword low as the long arm strikes overhead.
    const brace=win(cut.t,-14,-7,3,11)
    bx=mix(bx,15.8-4.5*ramp(cut.t,0,6),brace);by=mix(by,13,brace)
    B=mix(B,8+39*ramp(cut.t,-4,2),brace)
   }
  }else{
   should[0]=rel(1+3*pace,-1.6,5)
   should[1]=rel(-4.6,-1.3,-1.6)
   hx+=3+3.5*pace
  }
  if(cut){
   const {t,reach,a,angle,yaw,v}=cut,load=1-ramp(t,-8,-2)
   const sx=5.7-5*load,sy=-1.45-4*load
   const turn=(j,Q)=>{should[j]=should[j].map((x,i)=>mix(x,Q[i],v))}
   turn(0,rel(sx,sy,5.2))
   if(!dual)turn(1,rel(-.85+5*load,2.1-6.8*load,-.6))
   hx=mix(hx,sx+reach*cos(a*R),v)
   hy=mix(hy,sy+reach*sin(a*R),v)
   A=mix(A,angle+360*Math.round((A-angle)/360),v)
   Z=mix(Z,yaw,v)
  }
 }
 // Match the tip to the floor only on landing. Do not drag the hands to the knee.
 function edgeAt(F){
  const a=A+(dual?.95:1.33)*stride
  if(cut?.ground&&cut.t>=0&&cut.t<=22){
   const line=Math.asin(clamp((-.08-F[1])/(38*cos(Z*R)),-.99,.99))/R
   const local=a-360*Math.round(a/360)
   return axis(mix(line,min(line,local),ramp(cut.t,5,14)),Z)
  }
  return axis(a,Z)
 }
 let grips=[],swords=[],open=0,hold=1,sheathed=false
 let saya={start:[x+5,y-3,-6],u:axis(164+sin(r)*2,-9),size:35}
 if(s.i===1){
  const F=fit(should[0],rel(hx,hy,10.1)),G=fit(should[1],rel(bx,by,1.5))
  let long=edgeAt(F),short=axis(B-stride,V)
  swords=[sword(F,long,false),sword(G,short,true)]
  grips=[F,G]
 }else if(s.mode==='iai'||s.mode==='sheathed'){
  // Draw and return along the same line as the scabbard. The right wrist clears it before the arc.
  const ceremonial=s.mode==='sheathed',extract=ceremonial?0:win(f,23,32,83,99)
  open=ceremonial?win(f,8,26,53,77):0
  const u=axis(169,-14)
  const right=[x+9+.74*extract+extract*14,y-5-2*extract,9+2*extract]
  const track=add(right,u,4+34.65*extract)
  saya={start:track,u,size:35}
  let freed=ceremonial?0:win(f,32,35,74,83)
  sheathed=freed===0
  const v=axis(A,Z)
  const rightGrip=right.map((x,i)=>mix(x,rel(hx,hy,10)[i],freed))
  rightGrip[0]-=7*open;rightGrip[1]+=9*open;rightGrip[2]+=6*open
  let F=fit(should[0],rightGrip)
  let G=fit(should[1],add(track,u,1.7))
  if(sheathed){
   // Preserve the contact constraints even while the torso compresses.
   const bridge=4+34.65*extract+1.7
   let fixed=F
   for(let k=0;k<9;k++){
    const L=fit(should[1],add(fixed,u,bridge))
    fixed=fit(should[0],add(L,u,-bridge))
   }
   G=add(fixed,u,bridge);saya.start=add(fixed,u,bridge-1.7)
   swords=[sword(fixed,u,false)]
   F=open?fit(should[0],rightGrip):fixed
   if(open)swords=[sword(right,u,false)],saya.start=track,G=add(track,u,1.7)
  }else{
   swords=[sword(F,norm(u.map((a,i)=>mix(a,v[i],Math.min(1,freed*1.62)))),false)]
   saya.start=add(G,u,-1.7)
  }
  hold=1-open;grips=[F,G]
 }else{
  let F=rel(hx,hy,9.1),u=edgeAt(F)
  for(let k=0;k<9;k++){
   F=fit(should[0],F)
   u=edgeAt(F)
   F=add(fit(should[1],add(F,u,-8.55)),u,8.55)
  }
  grips=[F,add(F,u,-8.55)]
  swords=[sword(F,u,false)]
 }
 saya.end=add(saya.start,saya.u,saya.size)
 const arms=grips.map((v,j)=>scabbard?arm(should[j],v,j):shouldered(should[j],v,j,dual))
 const roll=arms.map(([,e,h])=>atan2(h[1]-e[1],h[0]-e[0]))
 const wrists=arms.map(([,e,h])=>add(h,dif(e,h),.257))
 const face=force>.5&&s.h>37&&s.slot!=='guard'?2:pace>.64||jump>.61?3:focus>.12||s.j>1&&f>12&&f<s.n-16?1:0
 return {s,f,hip,chest,head,feet,legs,arms,wrists,roll,grips,swords,saya,open,hold,sheathed,jump,scroll,face,energy,pace,
  tilt:tilt*.36+stride*.037+.039*sin(r)-.045*force,bodyAngle:tilt,wind:pace+.45*jump+.1*sin(r)}
}
const books=new Map()
export function book(id){
 if(books.has(id))return books.get(id)
 const s=byId[id]
 if(!s)throw Error('Unknown form '+id)
 const frames=Array.from({length:s.n},(_,f)=>({p:pose(s,f),f}))
 const a={s,frames,get:f=>frames[clamp(Math.floor(f),0,s.n-1)].p}
 books.set(id,a);return a
}
