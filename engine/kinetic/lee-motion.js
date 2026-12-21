import {arm3,bareArms,dressArms} from '../lee-arms.js?v=20261221_092647_codex'
// Kinetic clips use the core fighter, his wardrobe sheet, and the exact game clock.
import '../../core/canonical-mma-engine.js?v=20261221_092647_codex'
import {getFighterPreset} from '../../core/fighter-registry.js?v=20261221_092647_codex'
import {MYTHIC_RIG as B} from '../mythic-skills.js?v=20261221_092647_codex'
import {BRUCE_SIGNATURE_DEFS as signature,sampleBruceSignatures} from '../fighter-signatures-bruce.js?v=20261221_092647_codex'
import {loadWardrobe} from '../wardrobe.js?v=20261221_092647_codex'
import {fighterRenderer} from '../fighter-pixels.js?v=20261221_092647_codex'
import {pixelAsset} from '../asset-url.js?v=20261221_092647_codex'
import {goldBeat,pickBeat} from '../lee-light.js?v=20261221_092647_codex'
import {rods,empty,programme} from './lee-score.js?v=20261221_092647_codex'
import {drawing,clamp,win,ramp,mix,R} from './average-math.js?v=20261221_092647_codex'
const {hypot,cos,sin,PI,max,min,abs,sqrt,atan2}=Math
export {programme}
const looks=['bruce_lee','dummy'].map(id=>({...getFighterPreset(id).look,bareHands:true}))
export const lee=looks[0]
const bare=empty.map(([id,name,line,index])=>{
 const src=signature[index]
 return {id,name,line,n:src?.count||108,beats:src?.beats||[],kind:'bare',skill:'sig-lee-gold-'+id,src}
})
export const catalog=[...rods,...bare].map(s=>({...s,h:s.beats.filter(goldBeat).at(-1)?.frame??({catch:59,release:36,orbit:53,figure:69,bow:54,pendulum:43,ready:29,stance:31}[s.id]??null)}))
export const byId=Object.fromEntries(catalog.map(s=>[s.id,s]))
let data,base,render
const cache=new Map()
export const ready=(async()=>{
 const [rig,wardrobe]=await Promise.all([fetch(pixelAsset('art/rush-rig.json')).then(r=>r.json()),loadWardrobe(async p=>{const i=new Image();i.src=pixelAsset(p);await i.decode();return i},{progressive:true})])
 data=rig;await wardrobe.prepareHead(lee);base=B.restPair(data,looks)[0]
 render=fighterRenderer(data.drawings,wardrobe)
})()
export function actor(c,p,mask=63){render(c,0,lee,p,p.leeFace,undefined,mask)}
const add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]),sub=(a,b)=>add(a,b,-1),mul=(a,t)=>a.map(v=>v*t)
const between=(a,b,k)=>add(a,sub(b,a),k)
const axis=(angle,lift)=>[cos(angle*R)*cos(lift*R),sin(angle*R)*cos(lift*R),sin(lift*R)]
export const xy=a=>a.slice(0,2)
export function nunch(grip,a,b,c,z){
 // The projected lengths vary. In 3D each handle is 14.4 units and the connector is 5.8.
 const u=axis(a,z*.19),v=axis(b,z*.79),w=axis(c,z)
 const butt=add(grip,u,-4.6),hinge=add(grip,u,9.8),pin=add(hinge,v,5.8),tip=add(pin,w,14.4)
 return {j:1,hand:grip,hinge,butt,pin,tip,hold:add(pin,w,9.8),u,v,w,a,b,c,z}
}
function drill(s,f,reply){
 let [x,h,lean,turn,gx,gy,a,b,c,z]=drawing(s.keys,f)
 // Keep the striking hand connected. On a block, the loose baton
 // reverses before the forearm. Without contact it runs past the line.
 if(reply!=='yield')for(const e of s.beats){
  const t=f-e.frame
  if(t< -2||t>11)continue
  const dir=e.angle< -15?-1:1,hard=e.power/4
  if(reply==='guard'){
   const fold=win(t,-1,3,3,8),check=win(t,-2,2,3,10)
   x-=1.85*check;lean-=5.3*check;turn+=7.5*check
   gx-=4.6*check;gy-=1.12*dir*check
   a-=dir*10*check;b-=dir*26*fold;c-=dir*(39+11*hard)*fold
   z+=16*fold
  }else{
   const coast=win(t,-2,3,3,9),carry=win(t,-2,4,4,11)
   x+=1.7*carry;lean+=4*carry;turn-=5*carry
   gx+=.9*coast;gy+=dir*2.7*carry
   a+=dir*13*coast;b+=dir*22*coast;c+=dir*34*coast;z+=8*carry
  }
 }
 if(s.id==='catch'){
  // Take the loose handle below the face before the receiving hand closes.
  const scoop=win(f,30,38,43,54)
  gx+=3.6*scoop;gy+=5.4*scoop
  a-=19*scoop;b-=12*scoop;c-=15*scoop
  z=mix(z,73,win(f,28,36,40,48))
 }
 if(s.id==='release'){
  // Turn the freed baton towards camera below the chin. The near hand
  // stays on its grip while the free end travels out past the cheek.
  const open=win(f,17,24,29,37)
  gx+=9.3*win(f,15,23,28,37);gy+=5.6*open
  // Start opening the elbow as the off hand lets go. Give the loose end
  // room to travel outside the face before the connector straightens.
  const free=win(f,19,26,27,33)
  a+=61*free;b+=90*free;c+=36*win(f,18,23,26,34)
  z=mix(z,75-38*ramp(f,21,26),win(f,15,20,28,36))
 }
 let phase=2*PI*f/(s.n-1),pulse=sin(phase)
 let push=0,front=20,rear=-15,up=0,lift=0
 const close=s.id==='bow'?win(f,6,32,110,121):0
 const step=(i,dx,full)=>{
  const v=ramp(f,i-14,i-2),w=ramp(f,i+3,i+16),p=ramp(f,full,full+12),q=ramp(f,full+11,full+22)
  front+=dx*(v-q);rear+=dx*(w-p)
  up+=4.1*sin(PI*v)+3.43*sin(PI*q);lift+=3*sin(PI*w)+3.21*sin(PI*p)
  push+=win(f,i-8,i+1,i+3,i+10)
 }
 if(s.step)step(s.step,s.second?5:6,s.second?98:s.id==='double'?70:s.step+18)
 if(s.second)step(s.second,6,89)
 if(s.id==='bow'){const u=ramp(f,6,27);rear+=11*u;lift=3.6*sin(u*PI)}
 if(s.id==='ready')push=.16+.15*sin(phase*2)
 h+=2.2;let p=B.rigBody(base,[151+x,141-h],lean,{yaw:turn*R,headDelta:-lean*.69+(s.id==='bow'?close*14:0)})
 p.frontArm=1;p.frontLeg=0;p.squash=0;p.bareHands=true;p.headTurn=0
 p.shoulders[1][1]+=1.55
 p.shoulders[0][0]-=1.18
 p.head[0]+=.25
 p.head[1]-=.8
 p.leeFace=s.id==='ready'&&f>=50&&f<=53?'lee/closed':s.id==='bow'&&f>=45&&f<=71?'lee/closed':s.spin&&turn< -11?'lee/profile':'lee/guard'
 const e=pickBeat(s.beats,f)
 if(e&&f>=e.frame-2&&f<=e.frame+4)p.leeFace=e.power>=4?'lee/kiai':'lee/breath'
 if(s.id==='draw'&&f<10||s.id==='double'&&f>38&&f<47||s.id==='blitz'&&f>66&&f<75)p.leeFace='lee/front'
 const feet=[[151+front,140.6-up,-7*up/4],[151+rear,140.6-lift,16*push]]
 const [femur,shin]=B.legLens(base)
 for(let j=0;j<2;j++){
  let [fx,fy,pitch]=feet[j]
  B.setSoleClean(p,j,[fx,fy],pitch,fy>140)
  const a=p.roots[j],b=p.ankles[j],r=hypot(b[0]-a[0],b[1]-a[1])
  const q=B.hinge2(a,b,femur,shin,[a[0]+25,a[1]-1])
  const reach=(r*r+femur*femur-shin*shin)/(2*r*r)
  p.knees[j]=j?between(between(a,b,reach),q,.37):between(between(a,b,reach),q,.79)
 }
 // Signed depth is interpolated through the neutral swing plane, not toggled
 // from the projected tip's position. A catch comes in front of the chest.
 const plane=({
  figure:2*win(f,20,29,64,73)-1,catch:2*ramp(f,21,35)-1,release:1-2*ramp(f,43,54),bow:1,
  rising:1-2*ramp(f,25,35),double:2*win(f,29,38,51,56)-1,blitz:2*win(f,28,36,48,53)-1,
  pendulum:1,orbit:-1
 })[s.id]??-1
 z*=plane
 const S=p.shoulders.map(([x,y],j)=>[x,y,j?4.5:-4.5])
 const stretch=clamp((gx-24)/10)
 S[1][0]+=.85*stretch;S[1][1]-=.91*stretch
 // Outward orbit clears the cheek. Inward orbit passes across the near sleeve.
 const outArc=s.id==='figure'?win(f,75,82,92,101):s.id==='orbit'?win(f,34,39,44,49)+win(f,62,66,70,76):0
 const tuck=s.id==='figure'?win(f,31,38,51,61):s.id==='catch'?win(f,31,38,45,53):0
 const end=[p.hip[0]+gx-1.25+5.2*outArc,p.hip[1]+gy+.42+1.45*outArc,7.55+1.4*sin(phase*2)+2.4*tuck]
 const right=arm3(S[1],end,[-.64,1.65,.85])
 let m=nunch(right[2],a,b,c,z)
 for(let i=0;i<14&&max(m.tip[1],m.pin[1])>139.6;i++){
  z=(z<0?-1:1)*min(86,abs(z)+4);m=nunch(right[2],a,b,c,z)
 }
 const closeHand=s.catch?win(f,...s.catch):0
 const protect=[p.hip[0]-3.2+1.56*pulse+lean*.07-7.5*push-6.95*tuck,p.hip[1]-10.54+cos(phase*2)+push*3.8+4*tuck,5.84]
 const left=arm3(S[0],between(protect,m.hold,closeHand),[-1.58,1.65,.48])
 p.leeGrip=m;p.leeCatch=closeHand
 p.leeHands=[closeHand>.89?'grip':closeHand>.1?'fan':tuck>.3?null:push>.33?'fan':'measure','grip']
 dressArms(p,[left,right])
 return p
}
function sample(s,f,reply){
 if(s.kind==='rod')return drill(s,f,reply)
 if(!s.src){
  const n=data.clips.idle[B.BASE_IDS[lee.base]].length
  const p=B.idlePose(data,f%n,lee,0)
  const t=win(f,20,31,36,55)+win(f,66,76,80,95)
  p.leeHands=[null,t>.57?'fan':'measure']
  p.leeFace=f>=52&&f<56?'lee/closed':'lee/guard'
  p.fists[1][0]+=3.6*t;p.fists[1][1]-=1.12*t
  p.elbows[1][0]+=2.1*t;p.elbows[1][1]-=1.95*t
  return bareArms(p)
 }
 const beat=s.beats.find(e=>f<=e.frame+6)||s.beats.at(-1)
 return sampleBruceSignatures(data,looks,s.src,f,beat,reply,B).poses[0]
}
export function book(id,reply='yield'){
 const s=byId[id],key=id+'/'+reply
 if(!s)throw Error('Lee clip '+id)
 if(!cache.has(key)){
  const frames=Array.from({length:s.n},(_,f)=>({p:sample(s,f,reply),f}))
  const get=f=>frames[clamp(f,0,s.n-1)].p
  cache.set(key,{s,reply,get,frames})
 }
 return cache.get(key)
}