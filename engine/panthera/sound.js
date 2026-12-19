// Original Foley for the animation. No field recordings, sampled music or VO.
import {dripSchedule} from './contact.js?v=20261219_224021_gemini';
import {prepare,audibleFrame,clamp,hash,PI,sin,cos,max,min,smooth,power,isMiss,jaw} from './rig.js?v=20261219_224021_gemini';
export const rate=48000;
const tau=2*PI,caches=[new WeakMap(),new WeakMap()];
function resonate(freq,q,r=0){
 const a=2*sin(PI*freq/rate),z=1/q;let lo=0,hi=0,b=0;
 return v=>{lo+=a*b;hi=v-lo-z*b;b+=a*hi;return r?lo:b*z};
}
export function soundtrack(s,warp=true){
 const cache=caches[+!!warp];
 if(cache.has(s))return cache.get(s);
 const {frames,impacts,stamps,lifts}=prepare(s);
 const display=f=>warp?audibleFrame(s,f):f,show=e=>warp?e.show:e.f;
 const azimuth=(f,x)=>{
  const pair=frames[clamp(Math.round(f),0,s.n-1)];
  const m=(pair[0].x+pair[1].x)*.5;
  return clamp((x-m)/490,-.76,.76)
 };
 const samples=s.n*rate/60,L=new Float32Array(samples),R=new Float32Array(samples);
 let seed=48301+s.index*73;
 const noise=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1};
 function layer(f,dur,pan,volume,fn){
  let j0=Math.round(f*rate/60),len=Math.ceil(dur*rate),l=volume*Math.sqrt(.5-.5*pan),r=volume*Math.sqrt(.5+.5*pan);
  for(let j=0;j<len;j++){
   let q=j0+j;if(q<0||q>=samples)continue;
   let u=j/len,x=fn(j/rate,u)*min(1,j/100,(len-j)/300);
   L[q]+=l*x;R[q]+=r*x
  }
 }
 for(let id of [-1,1]){
  const lo=resonate(345,1.2,1),air=resonate(2300,1.2);
  layer(0,s.n/60,id*.79,.06,(t,u)=>lo(noise())*(1+.29*sin(1.7*t+id))+.11*air(noise())+(.031+.022*sin(t*7))*sin(t*26381+sin(t*55)*4));
  for(let n=0;n<4;n++){
   let start=hash(n*34+id+s.index)*s.n;
   layer(start,.18+hash(n*17)*.21,id*.85,.009,(t,u)=>sin(PI*u)**2*sin(t*(11330+1200*sin(7*t))+.93*sin(t*63)))
  }
 }
 function growl(f,id,dur,v,roar){
  let fundamental=0,sub=0;
  const bass=resonate(id?224:251,3.5),chest=resonate(id?468:524,5),nose=resonate(id?927:1150,5),air=resonate(1781,2.6),wind=resonate(630,1.2,1);
  const unstable=resonate(48,.78,1);
  let j=clamp(Math.round(f+dur*22),0,s.n-1);
  layer(f,dur,azimuth(j,frames[j][id].head[0]),v,(t,u)=>{
   const jitter=unstable(noise());
   let pressure=sin(PI*Math.pow(u,.77)),a=pressure**.65;
   const pitch=(id?48:56)*(roar?1.15:.78)*(1+pressure*.39+.06*sin(34*t)+.025*sin(73*t)+jitter*1.6);
   fundamental+=tau*pitch/rate;sub+=tau*(pitch*.52+4*sin(42*t))/rate;
   let wave=sin(fundamental+.55*sin(sub)+.24*sin(3.02*fundamental)),w=wind(noise());
   const src=Math.tanh(3.6*wave+1.12*sin(sub)+3.4*w)+.32*noise()*(roar?1:.59);
   let tone=.57*bass(src)+.84*chest(src)+.86*nose(src)+.73*air(src)+.185*wave+.15*sin(sub);
   return tone*(.75+.2*sin(72*t+sin(t*26))+.19*w)*a
  })
 }
 for(let i=0;i<2;i++){
  // Leave real air between calls. A respiratory envelope is short and
  // asymmetric; one long periodic oscillator sounded like an idling motor.
  for(let f=8+29*i;f<s.n-10;f+=86+(i?19:7)){
   let c=frames[f][i],w=hash(f+i*71);
   let breath=resonate(621+w*403,1.1),huff=resonate(1787,1.3);
   layer(f,.54+.23*w,azimuth(f,c.head[0]),.066+.057*c.running,
     (t,u)=>(breath(noise())+.4*huff(noise()))*sin(PI*Math.pow(u,.69))**1.9);
   if(!s.calls.some(([a,k,d])=>k===i&&f>=a-25&&f<a+d))growl(f+4,i,.54+w*.42,.13+.07*w,false)
  }
  if(s.tired)for(let f=2;f<s.n;f+=43)growl(f+i*9,i,.43,.23,false)
 }
 for(let [f,i,len] of s.calls)growl(display(f)-5,i,len/60+.23,.68,true);
 // Each foot has one attack per load. Spread by source position and weight,
 // keeping soft contacts soft, especially in a crouch and at a standstill.
 const hardGround=s.biome==='crag',sand=s.biome==='plain';
 for(let e of stamps){
  const fixed=hardGround?.88:s.water?.4:.56;
  const step=hash(e.f*127+e.i*7+e.k*13),pan=azimuth(e.f,e.pt[0]);
  const w=clamp(e.w),body=e.k===4;
  const deep=resonate(220+step*238,1.14,1),mid=resonate(840+step*1170,1.13);
  const grit=resonate((s.water?3140:sand?2095:hardGround?1726:1182)+1300*step,1.29);
  const power=(.04+.22*w**1.22+.112*Number(e.hard))*(body?1.37:e.k%2?.87:1);
  const hz=(body?61:hardGround?95:87)*(1.09-.24*w+.134*step);
  const a=body?.38:s.water?.26:.135+.038*step;
  layer(show(e),a,pan,power,(t,u)=>{
   let thud=.47*sin(tau*(hz*t+.34*(1-Math.exp(-110*t))));
   let rush=grit(noise())*(s.water?.78:sand?.43:.26);
   return (thud+deep(noise())*1.45+mid(noise())*fixed)*Math.exp(-7.3*u)
         +rush*Math.exp(-4.31*u)*(.61+.34*sin((104+41*step)*t))
  });
  if(e.w>.63&&!body){
   const shush=resonate(s.water?2750:1400,1.02);
   layer(show(e)+1.3,.14+.13*step,pan,.082*w,(t,u)=>shush(noise())*sin(PI*u)**2)
  }
 }
 for(const e of lifts){
  if(e.w<.69||e.k>3)continue;
  const fibre=resonate(s.water?1980:hardGround?580:sand?2550:1672,.88);
  layer(show(e)-1,.088+hash(e.f)*.04,azimuth(e.f,e.pt[0]),.046*e.w,(t,u)=>sin(PI*u)*fibre(noise()))
 }
 if(s.water){
  // A shake has two sounds: wet fur whipping past the ears, then the drops
  // striking the water at their individual trajectory endpoints.
  const drops=dripSchedule(s,frames);
  for(let i=0;i<2;i++){
   for(let f=1;f<s.n-1;f++){
    const {head,acting:a}=frames[f][i];
    if(a.shake<.25||Math.abs(a.shudder)<Math.max(Math.abs(frames[f-1][i].acting.shudder),Math.abs(frames[f+1][i].acting.shudder)))continue;
    let fur=resonate(863+hash(11*f)*500,1.23),wet=resonate(3290,1.1);
    layer(display(f)-2.2,.116,azimuth(f,head[0]),.21*a.shake,(t,u)=>(.84*fur(noise())+.52*wet(noise()))*sin(PI*u)**2)
   }
  }
  for(const p of drops){
   if(p.mode==='call'||p.sz<1.25||p.t+p.ttl>=s.n-3)continue;
   let f=p.t+p.ttl,r=hash(p.t*3+p.j*13),pan=azimuth(f,p.pt[0]+p.vx*p.ttl);
   const fq=1850-473*p.sz+195*r;
   const bead=resonate(fq*1.5,2.84),gain=.019+.014*r;
   layer(display(f),.051+.037*r,pan,gain,(t,u)=>(.43*sin(tau*fq*t*(.82+.2*u))+.87*bead(noise()))*Math.exp(-6*u))
  }
 }
 for(let e of impacts){
  const w=power[e.type],pan=azimuth(e.f,e.tip[0]);
  const low=resonate(634,1.1),cut=resonate(2360,1.65),hit=resonate(342,1.2,1),breakup=resonate(3540,1.2);
  const fly=['air','swat','rake','kick','ram','hook','bluff'].includes(e.type);
  if(fly)layer(e.f-10,.212,pan,e.type==='ram'?.33:e.type==='bluff'?.12:.255,(t,u)=>(low(noise())+.49*cut(noise()))*sin(PI*u)**2);
  if(isMiss(e))continue;
  if(e.type==='block'||e.type==='wrap')layer(e.f,.14,pan,.19,(t,u)=>(1.15*low(noise())+.42*cut(noise()))*Math.exp(-5*u));
  layer(e.f,.44,pan,w*.95,(t,u)=>{
   let bass=sin(2*PI*(48*t+.61*(1-Math.exp(-132*t))))+sin(2*PI*(75*t+.5*(1-Math.exp(-117*t))))*.49;
   return (.56*bass+1.5*hit(noise()))*Math.exp(-7.7*u)+breakup(noise())*1.25*Math.exp(-32*u)
  });
  if(jaw(e)){
   growl(e.f+1,e.side,e.hold/60+.19,.61,false);
   const cr=resonate(1383,1.2);layer(e.f,.3,pan,.27,(t,u)=>cr(noise())*Math.exp(-4*u)*(.61+.39*sin(t*161)))
  }
 }
 // A single impulse feeds spatially separated layers. The camera and the
 // render use the same world cues. Timing remains independent of display Hz.
 for(let d of [-1,1]){
  const near=resonate(s.water?1180:645,.85,1),drift=resonate(141,.85,1);
  const hiss=resonate(s.water?3830:s.biome==='plain'?2810:1867,1.05);
  const pulse=resonate(23,1,1);
  layer(0,s.n/60,d*.81,s.water?.104:s.biome==='crag'?.089:.062,(t,u)=>{
   const gust=.63+.29*sin(3.4*t+d)*sin(t*1.37)+.21*sin(.88*t+d*3.6);
   const w=drift(noise()),h=hiss(noise());
   if(s.water)return .27*h+.83*near(noise())+.66*w+.21*h*sin(11*t+d);
   if(s.biome==='plain')return (1.63*w+.23*h+.35*near(noise()))*gust*(1+pulse(noise())*5);
   return (w*2+.53*near(noise())+.1*h)*gust
  })
 }
 for(const [who,take,land,peak] of s.jump||[]){
  const vector=frames[take][who].d;
  const start=frames[take][who].x,end=frames[land][who].x;
  const bass=resonate(280,1.3,1),cut=resonate(1062,1.1),air=resonate(2528,1.5);
  layer(take-4,.22,azimuth(take,start),.36,(t,u)=>(.74*bass(noise())+.37*cut(noise())+.35*sin((119-48*u)*tau*t))*Math.exp(-5*u));
  for(let j=0;j<2;j++){
   let f=take+(.30+j*.43)*(land-take);
   layer(f-17,.51,vector*(j?.28:-.28),.144,(t,u)=>(1.15*cut(noise())+.26*air(noise()))*sin(PI*u)**2)
  }
  layer(land-1,.29,azimuth(land,end),.34,(t,u)=>(.57*sin(tau*(68*t+.52*(1-Math.exp(-106*t))))+1.11*bass(noise())+.38*air(noise()))*Math.exp(-6*u))
 }
 for(let [f,kind,x] of s.signals){
  const az=azimuth(f,x);
  const rock=kind==='stone'||kind==='burst',wood=kind==='break'||kind==='bark';
  const debris=kind==='leaves'||kind==='seed',wet=kind==='spray'||kind==='splash';
  if(wet){
   const spray=kind==='spray',d=+spray;
   const foam=resonate(1072,1.46),deep=resonate(340,1.2,1),spritz=resonate(4020,.91);
   layer(f,.47+d*.39,az,.39+.11*d,(t,u)=>{
    let reach=sin(PI*Math.pow(u,.46));
    return (.53*foam(noise())+.48*spritz(noise())+.77*deep(noise()))*reach*(1-u)+.3*sin(tau*(85-31*u)*t)*Math.exp(-21*u)
   });
   for(let j=0;j<21+d*22;j++){
    let q=hash(j*33+f),v=hash(j*8+77),hz=350+q*q*1980;
    const drop=resonate(hz,5);
    layer(f+3+(24+20*d)*v,.021+.066*q,clamp(az+(q-.5)*.57,-.86,.86),.07+.038*q,
      (t,u)=>Math.exp(-5*u)*(.31*sin(t*tau*hz*(1+.24*u))+drop(noise())*.81))
   }
  }else if(rock||wood){
   const split=kind==='break',burst=kind==='burst',d=split||burst;
   const hollow=resonate(wood?475:279,2.4,1),snap=resonate(wood?2182:1644,1.15);
   layer(f,.25+.22*(+d),az,d?.64:.32,(t,u)=>{
    let q=wood?sin(tau*t*287)+.61*sin(tau*t*419):.76*sin(tau*t*(75-24*u));
    return (snap(noise())*1.5+.53*q+1.17*hollow(noise()))*Math.exp(-15*u)+.43*hollow(noise())*Math.exp(-4*u)
   });
   for(let j=0;j<(d?21:9);j++){
    let r=hash(14*j+f),q=hash(45*j+33),k=hash(31*j+f);
    let hz=wood?367+r*837:285+r*r*1248;
    const edge=resonate(hz,3.3);
    const start=f+(wood?20:28)*q**1.8;
    layer(start,.043+.056*k,clamp(az+.63*(r-.5),-.9,.9),.108+.099*k,
     (t,u)=>((wood?.62:.35)*sin(t*tau*hz)+.18*sin(t*tau*hz*1.627)+1.21*edge(noise()))*Math.exp(-9*u))
   }
   if(split&&s.id==='mane'){
    const ring=resonate(416,3);
    layer(f+27,.4,azimuth(f+27,x+120),.39,(t,u)=>(.58*sin(tau*(169-45*u)*t)+1.39*ring(noise()))*Math.exp(-9*u))
   }
  }else if(debris){
   const grain=resonate(3692,.94),twist=resonate(1582,1.43);
   const rush=kind==='seed';
   layer(f-4,rush?.49:.63,az,rush?.178:.19,(t,u)=>(.64*grain(noise())+.42*twist(noise()))*(.74+.19*sin(59*t+9*sin(t*27)))*sin(PI*Math.pow(u,.66))**1.25);
   for(let j=0;j<11;j++){
    let v=hash(f+j*17);
    layer(f+v*25,.045,clamp(az+.53*(v-.5),-.89,.89),.068,(t,u)=>grain(noise())*sin(PI*u))
   }
  }else if(kind==='flock'){
   for(let j=0;j<11;j++){
    let v=hash(j*18+13),flutter=resonate(1084+864*v,1.48);
    for(let k=0;k<4;k++){
     let origin=f+8*v+(8+3*v)*k;
     layer(origin,.09,-.43+.1*k+.47*v,.079,(t,u)=>flutter(noise())*sin(PI*u)**2)
    }
   }
  }
 }
 if(s.shelf){
  const [x,y,f,b]=s.shelf;
  const loose=resonate(610,1.3),rumble=resonate(123,1.7,1),chip=resonate(1585,.96);
  for(let [start,level] of [[f-8,.18],[f-2,.31],[b,.34]])layer(start,.126,azimuth(start,x),level,(t,u)=>(chip(noise())+.91*loose(noise()))*Math.exp(-6*u));
  layer(f-.5,(b-f)/60+.49,azimuth(f,y),.325,(t,u)=>(1.69*rumble(noise())+loose(noise())*.71+.22*sin(tau*(55-19*u)*t))*sin(PI*Math.pow(u,.68))*(1+sin(t*74)*.3))
 }
 for(let v of [L,R]){
  for(let j=0;j<samples;j++){
   let x=v[j]+(j>=3538?.11*v[j-3538]:0)+(j>=7117?.07*v[j-7117]:0);
   v[j]=.9*Math.tanh(1.15*x)*min(1,j/1040,(samples-j)/2600)
  }
 }
 let a=[L,R];cache.set(s,a);return a
}
