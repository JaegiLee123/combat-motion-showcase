// One 60 Hz tick is exactly 800 samples. No recorded speech or soundtrack.
import {goldBeat} from '../lee-light.js?v=20261221_092647_codex'
export const rate=48000
const {hypot,sin,cos,PI,exp,tanh,max,min,abs,round}=Math
const tau=2*PI
export function cueList(clip){
 const {s,get,reply}=clip,out=[]
 const add=(f,type,g,p=1)=>out.push({f,type,g,p})
 for(const e of s.beats.filter(goldBeat)){
  const kick=['side','leapKick','high','oblique'].includes(e.kind)
  const rod=e.kind==='rod',k=e.power*.17+.31
  if(!rod)add(e.frame-8,'air',.54*k,kick?.78:1.33)
  if(reply!=='evade')add(e.frame,reply==='guard'?'block':rod?'wood':kick?'kick':'fist',k*(reply==='guard'?.7:1),1.19-.066*e.power+.1*sin(e.frame*7+s.n))
 }
 if(s.kind==='rod'){
  const velocity=f=>{let a=get(f).leeGrip.tip,b=get(f-1).leeGrip.tip;return hypot(a[0]-b[0],a[1]-b[1])}
  let prev=-9
  for(let f=2;f<s.n-2;f++){
   const v=velocity(f)
   if(v>2.8&&f-prev>=7&&v>=max(velocity(f-1),velocity(f+1),velocity(f+2))){
    add(f-4,'swivel',min(.97,v*.055+.07),min(1.57,1.01+v*.022));prev=f
   }
  }
  if(s.id==='catch')add(57,'catch',.74)
  if(s.id==='release')add(16,'chain',.61)
  if(s.step)add(s.step-2,'shoe',.44)
  if(s.second)add(s.second-2,'shoe',.59)
  if(['ready','bow','pendulum'].includes(s.id))add(17,'chain',.26,.86)
 }else{
  if(s.id==='nose')add(9,'cloth',.5)
  if(s.id==='flying'){add(40,'shoe',.59);add(69,'shoe',.87,.82)}
  if(s.id==='intercept')add(26,'block',.38)
  if(s.id!=='stance')add(6,'shoe',.36,1.15)
  else add(26,'cloth',.29)
 }
 add(s.id==='bow'?25:4,'cloth',.21,.75)
 return out.sort((a,b)=>a.f-b.f)
}
export function sound(clip,opt={}){
 const {s}=clip
 let seed=19319+s.n
 const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 const raw=new Float32Array(800*s.n),out=new Float32Array(raw.length)
 function pulse(f,len,fn){
  const start=round(f*800)
  let slow=0,fast=0
  for(let i=0;i<rate*len&&i+start<raw.length;i++){
   const t=i/rate,u=t/len,x=noise()
   fast+=.49*(x-fast);slow+=.082*(x-slow)
   if(i+start>=0)raw[i+start]+=fn(t,u,slow,fast-slow,x-fast)
  }
 }
 function chain(f,g,p){
  for(let j=0;j<3;j++){
   const w=tau*(2320+184*j+noise()*108)*p
   pulse(f+j*.73,.115,(t,u,l,h,x)=>g/(1+j)*(.22*(x+h)*exp(-218*t)+.087*(sin(w*t)+sin(w*t*1.53)+.4*sin(w*t*2.44))*exp(-36*t)))
  }
 }
 for(let {f,type,g,p} of cueList(clip)){
  if(type==='cloth'||type==='air'||type==='swivel'){
   const sw=type==='swivel',small=type==='cloth'
   const l=small?.24:sw?.136:.176,rate=small?240:sw?1030:465
   pulse(f,l,(t,u,lo,hi)=>g*(sin(PI*u)**2.3)*(.41*lo+.12*hi+.033*sin(tau*rate*p*t*(1.32-.57*u))*(sw?1:.36)))
   if(sw)chain(f+3,.53*g,p)
   continue
  }
  if(type==='chain'){chain(f,g,p);continue}
  const foot=type==='shoe',block=type==='block'||type==='catch',wood=type==='wood',kick=type==='kick'
  const freq=(kick?46:foot?79:block?131:wood?74:59)*p
  const K=g*(foot?.62:block?.72:1)
  if(wood||type==='catch')chain(f+.43,g*1.19,p)
  if(foot)pulse(f-2,.106,(t,u,l,h)=>g*sin(PI*u)*(.2*h+.34*l))
  pulse(f,.43,(t,u,lo,hi,air)=>{
   const bass=sin(tau*(freq*t+1.86*(1-exp(-73*t))))*exp(-(kick?14:wood?22:block?35:19)*t)
   const box=sin(tau*(freq*(wood?6.9:3.28)*t+.72*(1-exp(-125*t))))*exp(-(wood?46:62)*t)
   const snap=(.61*hi+.22*air)*exp(-146*t)+.47*hi*exp(-57*t)
   const mass=1.1*lo*exp(-24*t)
   return K*(snap*(wood?1.28:foot?.46:.91)+mass+.56*bass+box*(wood?.45:.24))
  })
  if(wood){
   const tone=2*PI*(s.id==='diagonal'?394:s.id==='blitz'?461:558)*p
   pulse(f+.25,.285,(t,u,l,h,x)=>K*(.26*sin(tone*t)*exp(-32*t)+.16*sin(tone*2.43*t)*exp(-48*t)+.24*x*exp(-138*t)))
   pulse(f+1.6,.3,t=>K*(.067*sin(18560*p*t)+.046*sin(20191*p*t))*exp(-15*t))
   if(g>1)pulse(f+1.2,.49,(t,u,l)=>.39*(l+sin(tau*(46*t+.73*(1-exp(-33*t)))))*exp(-9*t))
  }
  if(kick){
   pulse(f+.55,.37,(t,u,l,h)=>K*(.41*l+.086*h+.15*sin(tau*(98*t+.39*(1-exp(-62*t)))))*exp(-12*t))
   pulse(f-3,.093,(t,u,l,h)=>K*.23*sin(PI*u)**2*(l+h))
  }
  if(type==='fist'){
   pulse(f+.44,.163,(t,u,l,h,x)=>K*(.56*l+.45*h+.15*x)*exp(-52*t))
   if(s.id==='inch')pulse(f+.65,.4,(t,u,l)=>.43*(l+sin(tau*(48*t+.94*(1-exp(-34*t)))))*exp(-10*t))
  }
  if(wood||block)pulse(f,.19,t=>K*.17*(sin(10927*p*t)+.66*sin(19332*p*t))*exp(-59*t))
 }
 for(let i=0;i<raw.length;i++){
  const echo=opt.dry?0:.137*(raw[i-1681]||0)+.097*(raw[i-2911]||0)+.068*(raw[i-4997]||0)+.035*(raw[i-6974]||0)
  out[i]=.915*tanh(1.38*(raw[i]+echo))*min(1,i/170,(raw.length-1-i)/760)
 }
 return out
}