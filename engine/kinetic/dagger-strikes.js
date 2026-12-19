import {arms,guard,reverse,planted,step,boot,put,locomotion,limb,lockArm,
 world,local,along,plus,sub,between,win,ramp,mix,drawing,clamp} from './dagger-poses.js?v=20261219_224021_gemini';
const {sin,cos,min,max,PI}=Math;
const base=[0,30,4,-42,...guard],coil=[-3,27,1,-62,121,5,-15,25,-51];
const reach=[9,28,19,45,19,-13,-8,96,-59];
const tucked=[2,27,10,-53,119,-8,-26,50,-56];
const high=[7,28,13,32,23,-21,-37,92,-43];
const revStart=[0,30,5,-34,...reverse];
const pressF=[26,39,52,65];
export function contacts(s){
 switch(s.kind){
 case 'press':return pressF;
 case 'double':return [s.h,45];
 case 'chase':return [s.h,57];
 default:return [s.h]
 }
}
function close(t){
 const seq=[[0,...base],[12,3,27,7,-32,100,2,-12,33,-42],
  [19,6,26,12,-34,127,-13,-32,39,-28]];
 for(const [i,h]of pressF.entries()){
  const d=i%2?1:-1;
  seq.push([h-3,5,26,10,-42,124+4*d,-8,-20,38,-29],
   [h,8,26,13+d,8,72+d*5,-16+6*d,-7+d*6,37,-26],
   [h+2,8,26,13+d,8,72+d*5,-16+6*d,-7+d*6,37,-26],
   [h+7,6,25,10,-37,120,-6,-22,38,-29])
 }
 seq.push([79,1,25,-4,-14,90,1,-12,29,-50],[88,-6,28,-5,-36,100,4,-11,30,-48],[97,-8,28,1,-43,...guard]);
 return drawing(seq,t)
}
export function strike(s,t,mode){
 const {kind:k,h:H}=s,q=t-H;
 const rev=k==='over',rush=k==='rush',reach2=k==='double'||k==='chase',low=k==='low';
 const cut=k==='cut',rise=k==='rise',jam=['bind','strip'].includes(k),late=k==='late',drop=k==='drop';
 const miss=mode==='evade'||k==='chase',block=mode==='guard';
 const end=rev?revStart:base;
 let load=coil,hit=reach,prep,pre=[H-3,4,25,12,-3,76,-16,-29,74,-61];
 if(low){load=[-2,22,19,-56,124,10,-4,31,-43];hit=[11,23,25,39,23,-12,-1,103,-35];pre=[H-3,6,22,22,-6,66,2,-7,80,-50]}
 if(cut){load=[-3,28,-5,-54,57,-56,-78,22,-39];hit=[7,28,17,41,21,-12,-15,99,-53];pre=[H-3,2,28,9,-17,28,-46,-51,80,-46]}
 if(rise){load=[-2,24,14,-53,115,15,5,40,-54];hit=high;pre=[H-3,3,25,19,1,61,-6,-12,65,-45]}
 if(rev){load=[-2,29,-6,13,-20,-78,53,44,-54];hit=[7,28,17,26,16,-28,97,78,-47];pre=[H-3,3,27,5,-4,-10,-57,64,55,-46]}
 if(jam)hit=[6,27,14,20,36,-26,7,88,-50];
 if(drop)hit=[8,26,21,38,22,-11,-6,91,-49];
 if(rush&&t<74){
  const u=t%34,x=-222+91*Math.floor(t/34);
  return put(locomotion('run',u),x)
 }
 if(rush)prep=[[74,-40+6*91/34,31,13,-39,102,6,-9,29,-50],
  [H-6,-7,26,15,-57,119,3,-19,38,-46],pre,[H,...hit]];
 else prep=[[0,...end],[H-(rev?6:9),...load],pre,[H,...hit]];
 if(cut)prep.splice(1,0,[H-19,-2,28,1,-52,119,3,-14,16,-49]);
 let after;
 if(rev)after=[[5,9,24,26,41,48,-7,122,101,-39],
  [12,7,25,19,29,51,-11,122,95,-55],[23,2,26,6,-12,48,-45,96,71,-49],
  [43,0,29,3,-32,...reverse],[62,...revStart]];
 else if(cut)after=[[4,9,26,25,60,44,12,-3,113,-47],
  [11,8,25,25,53,75,11,-17,110,-26],[24,4,27,11,6,101,-19,-39,81,-54],[47,...base]];
 else if(rise)after=[[5,10,30,9,43,-3,-31,-56,108,-52],
  [13,7,29,2,27,16,-39,-69,100,-47],[25,2,26,9,-26,71,-37,-59,100,-46],[46,...base]];
 else if(jam)after=[[12,5,26,15,24,46,-30,12,87,-40],[27,8,23,24,33,63,-28,2,72,-43],
  [43,-2,26,-4,18,52,-11,-25,74,-56],[56,-7,23,29,26,72,9,-19,64,-45],[73,-14,26,7,-14,82,-9,-33,51,-54],[86,-15,27,3,-37,...guard]];
 else if(drop)after=[[3,5,26,12,25,37,-33,-41,76,-54],[9,3,28,3,4,54,-43,-53,48,-56],
  [22,-3,25,-7,-6,74,-32,-45,53,-65],[36,-8,25,14,-12,100,-9,-34,69,-44],
  [64,-12,23,19,-26,105,18,-9,70,-11],[87,-12,25,9,-26,86,-29,-34,52,-47]];
 else if(late)after=[[6,10,26,24,46,28,-10,-5,101,-54],
  [14,8,26,18,4,78,-15,-31,65,-56],[20,7,27,12,-12,116,7,-5,88,-32]];
 else if(reach2){
  const second=k==='double'?24:34,dx=k==='double'?8:19;
  after=[[4,11,26,24,53,28,-7,-7,99,-47],
   [12,10,25,18,-9,91,2,-12,36,-50],
   [second-8,8+dx*.46,26,6,-52,121,4,-12,29,-54],
   [second-3,dx+5,25,13,-11,69,-19,-26,86,-49],
   [second,9+dx,28,17,39,19,-16,-14,96,-48],
   [second+4,dx+11,26,22,47,block?38:25,-9,-6,89,-38],
   [second+14,dx+6,26,10,-21,97,-17,-35,52,-58],
   [second+35,dx,30,4,-42,...guard]]
 }else if(miss)after=[[5,13,24,33,56,25,-4,-8,110,-32],[12,14,23,36,51,53,3,-21,104,-42],
  [23,8,24,21,-5,95,-11,-35,70,-46],[40,2,28,7,-32,103,3,-11,33,-53],[52,...base]];
 else after=[[3,10,low?23:27,low?27:22,44,25,-9,-7,95,-46],
  [12,6,26,12,-28,92,-18,-33,69,-56],[21,2,26,8,-49,104,2,-15,30,-56],
  [36,...base],[50,0,30,3,-39,100,4,-15,25,-56]];
 if(block&&!reach2&&!rev)after=[[4,6,low?23:26,low?18:10,14,49,-38,-48,81,-58],
  [10,0,26,-5,-25,77,-47,-65,58,-48],[19,-3,25,3,-57,119,0,-16,27,-52],[38,...base]];
 if(block&&rev)after=[[4,5,25,13,22,22,-34,91,62,-48],[15,4,25,12,19,23,-36,89,58,-46],
  [28,0,25,2,2,34,-53,82,46,-38],[47,-2,28,-6,-26,38,-75,79,49,-39],[59,...revStart]];
 const [x,h,l,z,...angles]=k==='press'?close(t):q<=0?drawing(prep,t):drawing([[0,...hit],...after],q);
 const shift=k==='chase'?19:8;
 let lead=step(1,9,9,t,H-16,H-2,3.4),rear=boot(0,-10,0,36*win(q,-7,1,8,24));
 if(rush){
  rear=step(0,-29,20,t,74,84,6);
  if(t>=84)rear=boot(0,-9,0,35*win(q,-6,1,7,24));
  lead=boot(1,-26+44*clamp((t-74)/15),8*(1-ramp(t,74,89)))
 }
 if(reach2){
  const second=k==='double'?24:34;
  rear=step(0,-10,shift,q,3,second-13,4);lead=step(1,18,shift,q,second-13,second-1,4);
  if(q>=second+14)lead=step(1,18+shift,-9,q,second+14,second+30)
 }else if(jam||drop||k==='press'){
  const D=k==='press'?44:jam?27:8;
  if(q>=D){
   rear=step(0,-10,k==='press'?-9:jam?-14:-12,q,D,D+13);
   lead=step(1,18,k==='press'?-14:jam?-22:-18,q,D+(k==='press'?5:10),D+(k==='press'?21:27))
  }
 }else if(q>10&&!late)lead=step(1,18,-9,q,11,31,2.2);
 const r=planted(x,h,l,l*.42,z,[rear,lead],(jam||drop)&&q>3?'panic':miss&&q>3&&q<20?'panic':'grit');
 return arms(r,angles,rev)
}
export function opponent(x,h=30,tilt=4,look=1,yaw=-28,expr='normal',feet){
 const b=put(planted(0,h,tilt,look,yaw,feet,expr),x,-1);
 limb(b,0,69,-62);limb(b,1,51,-41);return b
}
// Both soles have their own world-space tracks during displacement.
export function resist(x,delta,phase,tilt=2,look=0,h=30,expr='grit'){
 return opponent(x+delta*phase,h,tilt,look,-28,expr,trackingFeet(delta,phase))
}
function trackingFeet(delta,phase){
 return [0,1].map(j=>{
  const u=ramp(phase,j?.43:0,j?1:.54);
  return boot(j,(j?9:-9)+delta*(phase-u),3.6*sin(PI*u)**2,j?-6*sin(2*PI*u):6*sin(2*PI*u))
 });
}
export function twoHands(b,p,squeeze,overhead=false){
 const wrist=world(p,p.wrists[0]),socket=local(b,wrist);
 for(const j of [0,1]){
  const q=plus(socket,overhead?[j?-1.3:3.85,j?-3.6:2.1,0]:[j?3.25:-3.25,j?-2.4:2.4,0]);
  q[2]=j?-1.8:6.3;
  lockArm(b,j,between(b.arms[j][2],q,squeeze),[j?.68:-.28,1.6,j?-.74:.54])
 }
 b.hold=squeeze;p.bound=squeeze>=.99
}
export function foe(s,t,mode,p,base){
 const k=s.kind,q=t-s.h,guard=mode==='guard',dodge=mode==='evade';
 const jam=k==='bind'||k==='strip',press=k==='press',double=k==='double',chase=k==='chase';
 const H=chase?57:double?45:s.h,u=t-H;
 const retreat=dodge?23:guard?10:14;
 const shift=chase?19:double?8:0;
 const shiftPhase=ramp(q,chase?-13:3,chase?0:17);
 const react=(dodge?0:win(u,0,6,8,29))+(double&&!dodge?.53*win(q,0,4,5,15):0);
 const deflect=guard||k==='rise'||k==='over'||k==='cut';
 const recoil=react*(deflect?-23:21);
 const moving=shift&&shiftPhase<1;
 const stepAway=double&&dodge;
 let b=resist(stepAway||moving?base:base+shift,stepAway?retreat+shift:moving?shift:retreat,
  stepAway?ramp(q,-20,2):moving?shiftPhase:ramp(u,dodge?-18:3,dodge?0:22),
  3+recoil-5*(dodge?win(u,-10,1,4,22):0),2-26*react,30-5*react+.45*sin(.11*t),
  react>.2?'hurt':u<0?'normal':'grit');
 const raise=guard&&!dodge?win(q,-16,-5,H-s.h+2,H-s.h+17):0;
 limb(b,0,69-12*raise+32*react,-62-14*raise+33*react);
 limb(b,1,55+47*react,-51+21*react);
 if(mode==='yield'||k==='late'){
  const open=win(u,-14,-3,3,18)+(double?win(q,-13,-2,3,10):0);
  limb(b,0,69+67*open+25*react,-62+83*open+14*react);
  limb(b,1,55+24*open+40*react,-51+53*open+19*react)
 }
 if(dodge||chase&&q<1){
  const c=win(u,-16,-3,4,19);
  limb(b,0,69+21*c,-62+12*c);limb(b,1,57+28*c,-54+14*c)
 }
 if(press){
  const w=pressF.reduce((a,g)=>a+win(t,g,g+4,g+5,g+11),0),shove=win(t,63,77,81,97);
  b=opponent(46-shove,28-2*w,4+5*w+5*shove,5+8*w,-18,w>.29?'hurt':'grit');
  limb(b,0,74-40*shove,-56+44*shove);limb(b,1,90,-31);
  const target=local(p,world(b,plus(b.chest,[6,5,0])));target[2]=-3;
  const hold=win(t,3,18,68,79);
  lockArm(p,1,between(p.arms[1][2],target,hold),[.24,1,-.55]);p.collar=hold
 }
 if(jam||k==='over'&&guard){
  const hold=jam?win(q,-11,0,k==='strip'?35:46,k==='strip'?49:64):win(q,-5,0,14,26);
  const x=jam?67-7*ramp(q,-20,0)-16*ramp(q,25,55):63-8*ramp(q,-14,0)+10*ramp(q,19,37);
  const feet=jam?(q<25?trackingFeet(-7,ramp(q,-20,0)):trackingFeet(-16,ramp(q,25,55))):
   q<19?trackingFeet(-8,ramp(q,-14,0)):trackingFeet(10,ramp(q,19,37));
  b=opponent(x,28-4*hold,6+12*hold,6+6*hold,-14,hold>.3?'grit':'normal',feet);
  twoHands(b,p,hold,!jam)
 }
 return b
}
