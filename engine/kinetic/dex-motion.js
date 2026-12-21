// Standalone animation in stage units. Timings and proportions are drawn for a game.
import {clamp,ramp,win,drawing,mix,R} from './average-math.js?v=20261221_092647_codex'
import {arm3,upper,lower} from '../lee-arms.js?v=20261221_092647_codex'
export {upper,lower}
const {cos,sin,PI,max,min,hypot,abs,exp,sqrt}=Math
export const gear=[
 {id:'g17',kind:'권총',name:'GLOCK 17',color:'#70d8ff',tip:8.25,fore:1.6,weight:.68,kick:13,push:1.84,rest:46},
 {id:'870',kind:'샷건',name:'Remington 870',color:'#ffc17a',tip:33.8,fore:15.3,weight:1.15,kick:10.6,push:2.86,rest:24},
 {id:'ak',kind:'소총',name:'AK-47',color:'#ff8b65',tip:31.05,fore:14,weight:.84,kick:5.6,push:1.47,rest:21},
 {id:'awm',kind:'저격총',name:'AWM',color:'#c2e590',tip:42.2,fore:16.25,weight:1.24,kick:5.12,push:3.12,rest:16}
]
const scores=[
 [['눈인사',89,23,'웃으며 고개를 끄덕이고 시선을 돌린다.'],['짧은 보폭',78,38,'목표 지점에서 한 걸음 더 짧게 디딘다.'],['시선 따라 올리기',78,39,'턱이 먼저 돌고 두 손이 시선을 따라 올라온다.'],['두 발의 간격',92,[27,44],'첫 반동이 가라앉는 순간 두 번째 섬광이 튄다.'],['탄창 교체',96,49,'빈 탄창이 떨어지고 새 탄창을 쥔 손이 올라온다.'],['몸을 낮춰 세 발',110,[42,55,76],'몸이 먼저 가라앉고 손목이 세 번 짧게 튄다.']],
 [['어깨 풀기',87,32,'어깨를 내리며 무게를 반대쪽 다리로 옮긴다.'],['무게를 실은 걸음',88,42,'양팔 사이에 총을 받친 채 보폭을 줄인다.'],['손잡이를 당겼다 놓기',83,36,'앞손과 나무 손잡이가 함께 움직인다.'],['한 발과 반동',105,[34],'주황빛이 터지고 몸통이 밀린 뒤 붉은 탄피가 떨어진다.'],['허리 높이에서 한 발',85,[30],'무릎을 굽히고 낮게 든 총이 위로 튄다.'],['두 번의 굉음',135,[39,88],'반동을 받아낸 몸이 수평으로 돌아온 뒤 두 번째 섬광이 번진다.']],
 [['어깨 너머 시선',85,31,'총을 내린 채 옆을 돌아보고 옅게 웃는다.'],['전진 보행',78,45,'몸이 앞으로 기울고 총은 뒤늦게 흔들린다.'],['빠르게 들어 올리기',73,32,'시선에 맞춰 총이 수평으로 멈춘다.'],['짧은 연사',88,[28,35,42,49],'짧은 간격의 네 발에 어깨가 조금씩 밀린다.'],['탄창을 바꿔 쥐기',105,59,'굽은 탄창을 쥔 손이 몸을 가로질러 돌아온다.'],['낮은 자세로 두 번 연사',124,[39,46,53,73,80,87],'발을 벌려 낮게 앉고 두 차례 연사한다.']],
 [['무게 옮기기',93,26,'총열이 늦게 따라오며 가볍게 흔들린다.'],['천천히 이동',97,48,'긴 총열이 흔들리며 두 발이 차례로 자리를 잡는다.'],['호흡과 시선',111,61,'어깨가 올라가고 눈매가 좁아지며 호흡이 잠깐 멎는다.'],['긴 정적 뒤 한 발',122,[51],'잠시 멈춘 뒤 한 발의 충격이 어깨부터 뒤로 흐른다.'],['볼트와 탄피',90,41,'오른손이 총 옆으로 올라가고 탄피 한 개가 떨어진다.'],['한쪽 무릎을 낮춰 한 발',143,[68],'무릎을 낮추고 한동안 시선을 고정한 뒤 유난히 긴 연기가 남는다.']]
]
export const slots=['idle','walk','raise','fire','cycle','low']
export const catalog=gear.flatMap((g,i)=>scores[i].map(([name,n,h,line],j)=>{
 const id=g.id+'-'+slots[j],shots=Array.isArray(h)?h:[]
 const beats=shots.map((frame,k)=>({frame,kind:'flash',power:g.weight*(k===shots.length-1?1.04:1)}))
 const rack=i===1?(j===2?[36]:shots.map(f=>f+19)):i===3?(j===4?[41]:j===3?[84]:j===5?[98]:[]):[]
 return {name,line,kind:g.id,g,i,j,n,h:shots[0]??h,beats,rack,id,skill:'sig-dex-'+id}
}))
export const byId=Object.fromEntries(catalog.map(s=>[s.id,s]))
export const programme=gear.flatMap(g=>['idle','walk','raise','fire','cycle','low'].map(k=>g.id+'-'+k))
const add=(a,b)=>a.map((v,i)=>v+b[i]),blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const move=([x,y],a,b)=>[x+a,y+b]
export const xy=a=>a.slice(0,2)
export function local(origin,degrees){
 const c=cos(degrees*R),s=sin(degrees*R)
 return (x,y,z=0)=>[origin[0]+x*c-y*s,origin[1]+x*s+y*c,z]
}
function leg(A,C,near,tuck){
 const x=C[0]-A[0],y=C[1]-A[1],l=hypot(x,y)||1
 const bend=sqrt(max(0,16.65**2-l*l/4))*(near?mix(.43,1,tuck):.86)
 return [A,[A[0]+x*.5+y/l*bend,min(136.55,A[1]+y*.5-x/l*bend)],C]
}
function kick(s,f){
 let rise=0,back=0,drag=0,bump=0,peak=0,slide=0,cloth=0
 for(const e of s.beats){
  const t=f-e.frame
  if(t<0||t>38)continue
  // Anticipation stays identical. The trailing beat travels wrist -> shoulder -> fabric.
  const last=s.j===3&&e===s.beats.at(-1)
  const pistol=last&&s.i===0,burst=last&&s.i===2,heavy=last&&s.i===3
  const n=pistol?1.24:burst?1.1:heavy?1.57:s.i===0?1:s.i===2?.81:1.32
  const k=t/n
  const imp=(1-exp(-k*1.6))*exp(-k*.29)
  rise+=imp*1.56-.107*win(k,5,8,9,14)
  back+=1.54*(1-exp(-k*1.5))*exp(-k*.25)
  drag+=win(k,.5,4.3,5,16)
  bump+=imp*.81
  if(pistol){
   rise+=.31*win(t,0,2,4,10)-.10*win(t,10,13,14,18)
   drag+=.28*win(t,1,5,7,15)
  }
  if(burst||heavy){
   rise+=(heavy?.57:.29)*win(t,0,2,3,heavy?12:9)
   back+=(heavy?.21:.15)*win(t,0,3,4,12)
   drag+=(heavy?.63:.55)*win(t,1,5,8,heavy?27:21)
   cloth+=(heavy?1:.67)*(win(t,3,8,9,20)-.49*win(t,15,21,22,30))
  }
  peak=max(peak,exp(-t*.54));slide+=win(t,-.6,1,1.5,4.4)
 }
 return {rise,back,drag,bump,peak,slide,cloth}
}
function pose(s,f,reply){
 const {i,j,g,n}=s,gun=i===0,ak=i===2,pump=i===1,scope=i===3
 const idle=j===0,walk=j===1,raise=j===2,change=j===4&&!pump,hipfire=j===4&&pump,low=j===5
 const loop=walk&&reply!=='advance',t=f/(loop?n:n-1),phase=2*PI*t,b=sin(phase),h=s.h
 const live=reply!=='quiet',K=kick(s,live?f:-100)
 const recoil=K.back*g.push,lag=(K.drag+K.bump*.4)*g.weight
 const settle=low?win(f,4,scope?37:29,n-34,n-4):0,kneel=scope?settle:0
 let aim=idle||walk||hipfire?0:change?.26:raise?win(f,7,[29,33,21,41][i],n-23,n-3):win(f,3,h-[7,11,6,18][i],n-23,n-4)
 const scan=raise&&!pump?win(f,5,h-7,h+3,n-11):0
 let rack=0,bolt=0
 for(const q of s.rack){
  rack+=win(f,q-6,q,q+1,q+8)
  bolt+=win(f,q-14,q-8,q+8,q+18)
 }
 let x=150,front=165,rear=138,fy=0,ry=0,hipDrop=0,heel=0,walkSway=0
 const scroll=loop?28*t:0
 if(loop){
  // Two cycles with 4 weight transfers. World-space support stays fixed for
  // each stance. The omitted closing sample is exactly one stride from F0.
  const step=(q)=>{
   const a=(q+1)%1,w=ramp(a,0,.41)
   return [14*(w-a-.295),sin(PI*w)]
  }
  const [a,fa]=step(t*2),[c,ra]=step(t*2-.5)
  front+=a;rear+=c;fy=fa*4.18;ry=ra*3.76
  walkSway=sin(phase*2-.38)
  x+=.84*sin(phase*2-.36)
  hipDrop=1.12-1.12*cos(phase*4+.33)
 }else if(walk){
  const r=(a,b)=>ramp(t,a,b),step=(a,b)=>sin(PI*r(a,b))
  x+=-14+28*r(0,1)+1.2*sin(phase*2)
  front+=-14+16*r(.02,.29)+12*r(.49,.75)
  rear+=-14+16*r(.24,.53)+12*r(.69,.985)
  fy=(step(.02,.29)+step(.49,.75))*4.18;ry=(step(.24,.53)+step(.69,.985))*3.76
  walkSway=sin(phase*2)
  hipDrop=1.2-1.2*cos(phase*4)
 }
 if(idle){x+=1.62*b;hipDrop=.79*(1-cos(phase))}
 if(low){
  const lead=ramp(f,1,18)-ramp(f,n-18,n-1)
  front+=lead*3.75;fy=3.1*sin(PI*lead)
  x+=settle*(scope?2:4.1)
  rear-=3.2*kneel
  ry+=1.7*kneel;heel=24*kneel
 }
 const lean=2.6+aim*(scope?8.9:7.55)+settle*3.45+(walk?6.4:0)+(change?4.3:0)+3*scan-3.02*lag
 x+=aim*2.18-lag*1.22
 hipDrop+=low?settle*(scope?14.1:gun?8.6:ak?10.3:6):0
 if(hipfire){hipDrop+=win(f,3,23,61,n-2)*5.1;x+=2.4*win(f,8,25,50,n-2)}
 // A small anticipatory dip, a visible check and a softer return.
 const cycling=scope&&change
 // Clear the cheek during the two post-shot cycles too. Keep both
 // hands on the same moving receiver as the dedicated cycle drawing.
 const afterShot=scope&&!change?bolt:0
 const unseat=cycling?win(f,15,31,50,69):afterShot
 const drawBack=cycling?win(f,33,41,43,54):scope?rack:0
 if(cycling){
  x+=1.02*win(f,6,14,18,28)-1.44*drawBack
  hipDrop+=1.6*unseat+.8*drawBack
 }
 const hip=[x,109.5+hipDrop+lag*.9+.36*b],body=local(hip,lean)
 const chest=body(0,-18.4),shoulders=[body(-4.85,-18.3,5.2),body(5.6,-18.3,-4.8)]
 const feet=[[rear,141-ry,heel+walkSway*ry],[front,141-fy,-fy*2.12]]
 const legs=feet.map(([x,y,a],k)=>leg(xy(body(k?3.35:-3.55,.1)),xy(local([x,y],a)(-1.35,-4.45)),!k,kneel))
 const nod=idle?win(f,9,22+i*2,24+i*2,40+i*2):0
 const mag=change&&!scope,swap=mag?win(f,9,29,56,80):0
 const check=mag?win(f,2,23,65,n-3):0
 const head=move(chest,1.06+aim*(scope?2.66:2.0)+.65*nod-.33*lag-unseat*2.95-.75*drawBack,-11.42-1.1*unseat+.86*nod+1.6*aim+.6*check-.36*lag)
 const tilt=-2.9+5.55*aim+4.55*nod+6.4*check+1.96*walkSway-2.2*lag+unseat*6.33-drawBack*2.7
 let face=idle?(f<16?6:f<39?0:f<63?7:1):walk?1:aim>=.7?(scope?3:2):1
 if((idle&&f>=42&&f<=45)||(walk&&f>=19+i*4&&f<22+i*4)||change&&f>=23&&f<=25)face=4
 if(change&&check>.62)face=3
 if(K.peak>.105||lag>.53)face=5
 if(raise&&t>.72&&t<.89)face=7
 let pitch=mix(g.rest,0,aim)+1.4*b*(1-aim)+.57*sin(phase*2)+walkSway*(scope?3.3:4.4)+3.3*nod-K.rise*g.kick
 pitch+=raise&&!pump?drawing([[0,0],[h-8,-5.4],[h,0],[h+11,3.8],[n-1,0]],f)[0]:0
 pitch+=pump?2.94*rack:0
 if(loop&&!gun)pitch+=1.75*sin(phase*4-[0,1.38,.84,1.69][i])-1.21*walkSway
 if(change)pitch-=scope?9:check*(gun?48:25)
 let grip
 if(gun){
  const hx=mix(10.91,17.46,aim)-recoil+2.7*check-2.21*walkSway
  grip=move(chest,hx,mix(9.4,-5.04,aim)-K.rise*2.35-1.78*check+walkSway)
 }else{
  const butt=move(shoulders[0],mix(-1.4,.36,aim)-recoil*.52-1.65*check,
   mix(3.33,.54,aim)+walkSway+2.4*check+2.16*bolt*(1-aim))
  if(cycling){
   const lift=win(f,3,11,12,25),settleBack=win(f,52,63,65,81)
   butt[0]+=1.41*unseat-.88*drawBack
   butt[1]+=3.68*unseat-.72*lift
   pitch+=-4.4*lift+10.12*unseat-7.7*drawBack-6.4*settleBack
  }
  if(afterShot){
   butt[1]+=6.8*afterShot
   pitch+=5.65*afterShot-1.67*drawBack
  }
  if(hipfire){
   const press=win(f,1,20,56,81)
   pitch=mix(pitch,-1.24-K.rise*g.kick,press)
   butt[1]+=9.56*press;butt[0]-=2.22*press
  }
  grip=xy(local(butt,pitch)(12.5,2.22))
 }
 const palmSpread=gun&&j===3?aim:0
 const G=local(grip,pitch),main=G(0,0,5.65),support=G(g.fore-(pump?4.8*rack:0)+.61*palmSpread,gun?.48+.94*palmSpread:-1.48,gun?2.25:.4)
 // Support targets are attached to the animated drawing. A hand can leave
 // its anchor only during the weapon-specific utility clip.
 let right=main,left=support
 if(scope&&bolt>0){
  const knob=G(1.99-3.38*rack,-2.38-2.52*bolt,7.15)
  right=blend(main,knob,bolt)
  right[0]+=2.15*sin(PI*bolt)
 }
 let magPos=null,pick=0,drop=0
 if(mag){
  const swapAt=ak?59:49,belt=body(gun?10.32:7.26,-.6,2.5)
  const grasp=G(ak?6.4:0,gun?3.76:4.7,2.64)
  const lift=ramp(f,swapAt-18,swapAt)
  const carry=blend(belt,grasp,lift)
  carry[0]+=(gun?8.85:4.9)*sin(lift*PI);carry[1]+=(gun?2.4:1.25)*sin(lift*PI)
  pick=win(f,9,swapAt-22,swapAt+2,swapAt+18)
  drop=ramp(f,13,32)
  if(f>=swapAt-18&&f<swapAt)magPos=carry
  left=blend(support,carry,pick)
 }
 const loose=gun&&(idle||walk)
 if(loose)left=body(10.6-3.45*walkSway,3.8+1.32*b,-3.25)
 let frontPole=gun?[-.54,1.65,.84]:[-1.2,1.82,.93]
 if(unseat)frontPole=blend(frontPole,[-2.7,1.27,.61],unseat)
 const arms=[arm3(shoulders[0],right,frontPole),arm3(shoulders[1],left,[-.32,1.77,-.85])]
 return {hip,chest,head,body,feet,legs,arms,shoulders,lean,face,tilt,aim,walkSway,settle,grip,grips:[main,support],
  lock:[!(scope&&bolt>0),!(loose||pick>0)],loose,pick,magPos,drop,mag,magged:!mag||f<13||f>=(ak?59:49),
  pitch,G,scroll,tip:G(g.tip,-4),port:G(gun?1.9:3.8,-4),rack,bolt,K,g,f,i,j}
}
const cache=new Map()
export function book(id,reply='live'){
 const s=byId[id],key=id+'/'+reply
 if(!s)throw Error('unknown clip '+id)
 if(!cache.has(key)){
  const frames=Array.from({length:s.n},(_,f)=>({f,p:pose(s,f,reply)}))
  cache.set(key,{s,reply,frames,get:f=>frames[clamp(f,0,s.n-1)].p})
 }
 return cache.get(key)
}