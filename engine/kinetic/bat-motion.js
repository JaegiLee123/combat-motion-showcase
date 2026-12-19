import {R,mix,clamp,win,ramp,drawing} from './average-math.js?v=20261219_224021_gemini';
import {lookup,catalog,programme} from './bat-book.js?v=20261219_224021_gemini';
import {actor,body,carry,boot,fall,stride,heading,tool,norm,sub,span,along,plus,between} from './bat-rig.js?v=20261219_224021_gemini';
export {lookup,catalog,programme};
const {sin,cos,max,min,abs,PI}=Math, right=[0,1];
const step=(j,f,x,begin,end,dx,up=3)=>{
 const u=clamp((f-begin)/(end-begin)),lift=sin(u*PI);
 return boot(j,x+dx*ramp(u,0,1),up*lift*lift,(dx<0?9:-7)*sin(u*2*PI)*lift)
};
const ready=[0,30,2,0,24,35,15.5,3,5,93,-67];
// x, belt height, spine, gaze, thorax yaw, pelvic yaw, grip x/y/z, bat azimuth and pitch.
// Rim of the big arc is in front of the screen plane. Do not aim at a moving head.
const coil=[-4,28,1,2,65,52,-12.4,-.6,6.5,161,-57];
const fire=[6,28,19,5,-9,-6,19.2,2,2,5,-27];
const sweep=[6,28,16,4,-9,-8,19.4,-1,2,5,-17];
function swing(s,t,reply){
 const id=s.id,whiff=reply==='evade'||s.kind==='miss'||s.kind==='counter';
 const low=['low-miss','wild-casting','fading','follow'].includes(id), reach=id==='reach',short=id==='choke';
 const tired=id==='fading',press=id==='push',jam=s.kind==='jam',wall=s.kind==='wall';
 const H=s.h,slow=tired?1.28:1,at=H-(t<H?(H-t)/slow:0),q=t-H;
 let hit=low?fire:sweep,wind=coil;
 if(short){wind=[-1,27,-5,4,54,36,-5,5,10,135,-48];hit=[4,27,15,4,11,-2,13.5,0,2,8,-29]}
 if(reach)hit=[10,26,30,7,-15,-8,22.4,-2,5,7,-22];
 if(press){wind=[-3,28,-6,1,46,36,3,8,10,22,-17];hit=[8,25,23,6,7,-3,15,3,4,0,-4]}
 if(jam)hit=[3,26,9,1,6,6,13,7,8,25,7];
 if(wall){hit=[0,29,3,-4,4,0,14,-1,4,10,-14];wind=[0,29,-11,-4,52,48,-9,1,8,147,-42]}
 if(reply==='guard'&&!jam)hit=[...hit.slice(0,9),10,press?-8:low?-21:reach?-15:short?-23:-14];
 const pre=press?[[H-6,0,26,5,2,33,24,6,6,11,18,-10],[H-3,4,25,15,4,20,11,9,4,9,8,-7]]:
 [[H-5,0,26,4,0,55,24,-7,3,11,139,low?-56:-32],
  [H-3,2,25,7,4,43,9,2,5,15,111,low?-54:-22],
  [H-2,4,26,12,6,31,2,8,3,14,83,low?-44:-14],
  [H-1,5,27,17,5,16,-4,13,1,10,46,low?-36:-10]];
 // Start opening the pelvis before the barrel comes round. Both hands
 // move across the chest and lead the bat through the powered arc.
 if(!press&&!short&&!jam&&!wall){
  pre[0]=[H-5,0,26,5,0,53,17,-4,.6,12,144,low?-51:-34];
  pre[1]=[H-3,3,26,9,3,34,2,5,.3,15,118,low?-48:-24];
  pre[2]=[H-2,5,26,13,4,22,-3,11,.5,12,91,low?-37:-13];
  pre[3]=[H-1,6,27,17,5,8,-8,16,low?1.5:-.5,7,54,low?-32:-11]
 }
 if(jam){
  pre[1]=[H-3,2,25,7,4,40,9,2,4,12,85,-5];
  pre[2]=[H-2,3,26,9,4,25,3,7,6,12,61,12];
  pre[3]=[H-1,3,26,10,3,15,4,11,7,10,32,4];
 }
 if(wall){
  for(const row of pre)row[1]*=.1;
  pre[1][10]=98;pre[2][7]=8;pre[2][10]=72;pre[2][11]=-16
 }
 const first=tired?[0,29,12,13,30,31,3,10,11,78,5]:ready;
 let prep=[[0,...first],...(!tired&&!press&&!wall&&H>=24?[[4,0,29,-2,0,41,42,10.5,6.2,10,85,-64],[11,-3,28,2,1,61,48,-10,.8,8.6,151,-52]]:[]),[H-8,...wind],...pre,[H,...hit]];
 if(short)prep=[[0,...ready],[10,-2,28,-2,1,41,28,4,5,11,91,-56],[14,...wind],
  [19,1,26,4,1,32,20,4,4,14,90,-30],[21,3,26,12,3,17,5,11,1,10,36,-17],[22,...hit]];
 const end=[...ready];
 let after=[];
 if(whiff){
  after=low?[
   [4,8,24,43,21,-34,-19,10,10,-8,-38,40],
   [11,8,24,45,34,-40,-23,3,8,-11,-64,36],
   [22,5,25,31,17,-24,-9,7,12,-8,-45,45],
   [32,2,27,18,7,7,8,13,9,4,4,8],[42,0,30,5,1,39,39,13,4,9,81,-55]]:
   [[3,7,26,26,8,-25,-14,10,-2,-12,-60,-6],
    [8,8,25,29,14,-40,-20,-6,3,-12,-104,-15],
    [15,7,25,23,8,-39,-20,-13,3,-9,-126,-21],
    [23,6,25,22,7,-24,-8,7,6,-11,-83,-7],
    [33,3,28,11,0,16,15,11,5,6,35,-37],[42,0,29,4,1,38,38,14,4,8,92,-57]]
 }else if(press)after=[
   [6,9,25,26,6,-1,-10,14,3,2,0,-2],[15,6,27,19,4,12,1,11,7,5,13,-12],
   [25,3,29,9,2,30,19,5,9,12,59,-37]];
 else if(jam)after=[
  [4,0,25,6,-6,18,9,8,6,10,23,13],[11,-4,24,-12,-13,32,17,10,7,10,30,7],
  [23,-9,25,-18,-10,28,9,11,8,8,15,3],[35,-10,22,11,18,16,9,6,8,11,49,32],
  [50,-13,25,-12,-10,33,20,9,6,11,33,11],[68,-15,24,6,13,28,20,7,8,12,38,18]];
 else if(reply==='guard')after=[
   [4,4,26,11,0,18,6,14,-3,9,34,-31],[12,3,25,11,4,32,22,15,1.6,8,54,-42],
   [21,2,27,10,4,25,18,12.4,6,9,31,-11],[34,1,28,8,3,37,33,12,5,8,87,-37]];
 else if(wall)after=[
   [8,2,26,12,3,-18,-12,10,4,-10,-57,3],[16,1,25,7,4,-2,1,9,7,2,5,-4],
   [24,0,27,-6,-3,32,21,-1,1,11,104,-57],[29,0,28,-8,-2,55,39,-8,1,8,160,-36],
   [33,1,25,8,5,38,21,-4,6,12,119,-45],[45,0,27,6,4,25,17,7,6,11,71,-28],
   [61,1,28,8,3,35,21,5,8,12,83,-17]];
 else after=[
   [2,8,27,23,6,-25,-16,18.7,low?7:2,3,-11,low?-15:-10],
   [5,10,26,26,9,-46,-29,17,low?14:8,5,-24,low?-3:-4],
   [10,10,25,low?28:25,12,-63,-39,14,low?22:17,5,-24,low?13:5],
   [16,9,25,25,10,-56,-34,12,low?21:16,4,-15,low?12:5],
   [22,6,26,19,6,-25,-12,10,15,7,-3,6],
   [28,3,28,10,1,12,14,10,10,9,40,-24],
   [34,1,29,6,1,31,28,13,5,8,75,-51]];
 if(reach&&reply==='yield')after=[
  [5,10,25,32,10,-20,-14,20,1,-8,-23,5],
  [12,8,25,28,12,-26,-16,17,5,-11,-43,12],
  [19,6,26,19,7,-9,0,14,9,-7,-21,8],
  [26,4,27,10,4,15,11,12,8,6,39,-18],
  [33,1,29,6,1,31,28,13,5,8,75,-51]];
 const recovery=tired?1.32:short?(whiff?0.76:.62):1;
 const controls=q<=0?drawing(prep,at):drawing([[0,...hit],...after,...(wall||jam?[]:[[whiff?56:43,...(tired?first:end)]])],q/recovery);
 const [x,y,a,g,turn,pel,...grip]=controls;
 const back=wall?-19*ramp(t,2,24):0;
 let lead=step(1,at,9,H-18,H-3,reach?12:short?2:7,press?2:4.3);
 let rear=boot(0,-10,0,(reach?47:32)*win(t,H-7,H+1,H+13,H+27));
 if(wall){rear=step(0,t,-10,1,14,-19);lead=step(1,t,9,13,26,-19)}
 if(jam){rear=step(0,t,-10,H+4,H+19,-16);lead=step(1,t,lead.x,H+18,H+33,-18)}
 if(!jam&&!wall&&q>20){
  const u=whiff?36:27;
  lead=step(1,t,lead.x,H+u,H+u+13,9-lead.x,2.1)
 }
 const r=body(x+back,y,a,g,turn,pel,[rear,lead],tired?'hurt':jam&&q>1||wall?'panic':'grit');
 const release=reach?win(t,H-7,H-1,H+12,H+30):0;
 return carry(r,grip,{release,free:[[-6,-2,10],[-11,15,-6]],choke:short?10*win(t,1,13,34,53):press?3:reach?-1.2*release:0,sep:press?6:4.3})
}
function stripped(f){
 const k=ramp(f,4,20),v=win(f,16,34,52,77);
 const r=body(-19*ramp(f,16,46),29-5*k+1.4*v,-8+12*v,5+7*v,39,34,[step(0,f,-10,11,29,-20),step(1,f,9,29,48,-18)],'panic');
 actor(r,[[17-2*k,8-12*k,8],[21-k,6-10*k,-3]].map(a=>plus(a,r.chest)),[[-.35,1.88,.02],[.8,2,-.7]]);
 r.bat=tool([18,-2.4,0],heading(0,0),span/2);r.floor=true;
 return r
}
function bind(s,t){
 const drop=s.kind==='drop';
 const [x,h,a,g,u,y,...grip]=drawing(drop?[
  [0,0,29,10,2,28,28,12,6,6,10,-14],[12,3,25,17,5,12,5,14,5,3,9,-8],
  [19,4,24,20,4,10,3,14,5,3,6,-4],[35,0,27,-3,-5,21,9,13,8,8,17,-5],
  [49,3,24,20,13,11,1,13,9,6,20,12],[58,2,23,19,8,13,9,12,7,6,26,3],
  [64,2,25,20,7,8,4,14,6,4,16,1],[70,-1,25,-5,-12,26,21,15,1,6,19,8],
  [83,-5,26,-13,-10,34,29,11,4,6,32,36],[116,-10,26,6,14,26,30,9,3,5,43,8]]:
  [[0,...ready],[15,3,26,12,3,29,11,11,7,7,14,1],[23,0,25,9,4,19,11,9,7,12,29,8],
   [34,-5,24,-9,-5,30,16,9,6,10,21,6],[47,-1,22,23,8,16,7,9,7,8,30,20],
   [59,-3,24,11,4,19,11,8,6,13,34,6],[75,-10,25,-11,-9,28,21,9,5,10,25,7],[92,-11,23,7,13,31,24,5,8,11,36,19]],t);
 const r=body(x,h,a,g,u,y,[step(0,t,-10,drop?71:47,drop?86:66,-12),step(1,t,12,drop?86:66,drop?102:82,-10)],t>51?'panic':'grit');
 const loose=drop?ramp(t,64,74):0;
 carry(r,grip,{loose,free:[[10,-3,6],[14,3,-3]]});
 if(drop&&t>64){
  const p=bind(s,64).bat,k=t-64,mid=along(p.butt,p.v,span*.5);
  const roll=clamp(k/27),a=1+174*roll+5*ramp(k,27,40);
  const v=between(p.v,heading(16*(1-roll),a),ramp(k,0,5));
  const length=norm(v);for(const n of [0,1,2])v[n]/=length;
  const gap=abs(v[1])*span*.5+2.45;
  const dy=mid[1]-.25*k+.068*k*k;
  const bounce=k<29?0:k<40?3.6*sin(PI*(k-29)/11):k<46?1.1*sin(PI*(k-40)/6):0;
  r.bat=tool([mid[0]+.55*min(29,k)+3*ramp(k,29,45),min(dy,-gap)-bounce,mid[2]*(1-roll)],v,span*.5);
  r.floor=k>=40
 }
 return r
}
// One batting stance for breathing, closing and pursuit. The top hand is
// braced beside the rear shoulder. Solve the lower hand on the same shaft,
// leaving the eyes clear even on the lowest step. Only the barrel lags.
function shoulderCarry(r,w,pace){
 const stride=sin(w-.45),bounce=cos(2*w-.65),breath=sin(w);
 const beat=pace?bounce:breath,lag=pace?cos(2*w-1.24):sin(w-.32);
 const pitch=36-3.4*pace+(1.2+1.7*pace)*lag+pace*1.35*stride;
 const v=heading(209+pace*2*stride,-pitch);
 const rear=sub(r.shoulders[1],r.chest);
 const top=[rear[0]-8.4+.8*pace*stride,
            rear[1]-6.3+(.24+.44*pace)*beat,10.8+.45*pace*stride];
 const mid=along(top,v,-4.3);
 return carry(r,[...mid,0,0],{solved:true,vector:v,choke:1.65,
  poles:[[1.32+.25*pace*stride,1.83+.27*pace*beat,.52],
         [-1.59+.23*pace*stride,1.76-.29*pace*beat,.4]]})
}
function solo(s,t){
 const w=2*PI*t/(s.n-1),a=sin(w),b=cos(2*w);
 if(s.kind==='idle'){
  const r=body(a,30+.51*b,2+1.1*a,1+1.6*a,42+3*a,35,[boot(0,-10),boot(1,9)],'normal');
  return shoulderCarry(r,w,0)
 }
 if(s.kind==='walk'||s.kind==='run'){
  const pace=s.kind==='run'?1:.52;
  const r=stride(s.kind==='run'?'run2':'walk1',t,42+7*pace*sin(w-.27));
  return shoulderCarry(r,w,pace)
 }
 if(s.kind==='back')return carry(stride('back',t),[14+a,4+1.5*b,6,88+5*a,-62+5*b]);
 if(s.kind==='down'){
  const r=fall(t);r.floor=true;r.bat=tool([25,-2.4,0],heading(0,0),span/2);return r
 }
 if(s.kind==='cover')return stripped(t);
 let k=ready,expr='normal';
 if(s.kind==='feint')k=drawing([[0,...ready],[14,-4,26,-8,1,58,45,-11,-3,8,156,-36],
  [20,4,25,13,4,26,15,7,-2,13,76,-49],[28,4,25,16,4,18,12,11,1,10,38,-22],[45,1,28,6,2,37,34,13,4,8,91,-49],[61,...ready]],t);
 const read=s.kind==='read';
 if(read){
  const q=win(t,7,13,14,25)+.8*win(t,29,34,37,50);
  k=[-2*q-15*ramp(t,57,78),29-3*q-3*ramp(t,52,70),3-9*q,1-4*q,43+15*q,38,-8-q,3-5*q,9,140+12*q,-52+20*q];
  expr='panic'
 }
 if(s.kind==='rest'){k=[-1+a,28+.9*b,16+6*b,17+10*b,31,29,5+3*a,10+1.2*b,11,35+a*12,14+12*b];expr='hurt'}
 const [x,h,lean,g,turn,pel,...grip]=k;
 const feet=read?[step(0,t,-10,52,66,-14),step(1,t,10,66,81,-17)]:[boot(0,-10),boot(1,9,s.kind==='feint'?4*win(t,2,12,13,19):0)];
 return carry(body(x,h,lean,g,turn,pel,feet,expr),grip,{choke:s.kind==='rest'?3*win(t,19,31,49,63):0})
}

// Separate response tracks. A change of target behaviour never steers a live swing.
function combo(f,reply){
 if(f<=39)return swing(lookup('whiff-overrotate'),f,'evade');
 if(f<58){
  const [x,h,l,g,rot,...v]=drawing([
   [39,7,25,23,8,-39,-13,3,-9,-126,-21],
   [45,6,26,19,6,-26,7,8,-10,-73,2],
   [50,9,25,10,4,4,10,7,8,37,-17],
   [54,12,27,0,2,48,0,1,12,119,-51],
   [58,12.4,27,-10,0,70,-11,-3,7,161,-37]],f);
  return carry(body(x,h,l,g,rot,26,[step(0,f,-10,42,54,19,4),step(1,f,16,53,65,19,4)]),v)
 }
 const s=lookup('wild-casting'),u=f-42,dx=19*ramp(u,0,22);
 const r=swing(s,u,reply);
 const b=f<=54?step(0,u,-10,0,12,19,4):boot(0,9,0,r.toe[0]);
 const a=step(1,u,16,11,23,19,4);
 const x=r.hip[0]+dx;
 const p=body(x,-r.hip[1],r.lean,r.look,r.turn,31,[b,a],r.expr);
 const d=sub(r.bat.mid,r.chest),v=r.bat.v;
 return carry(p,[...d,0,0],{vector:v,solved:true})
}
function counter(f){
 if(f<=34)return swing(lookup('whiff-overrotate'),f,'evade');
 const [x,h,l,g,y,...v]=drawing([
  [34,8,25,28,12,-40,-7.8,3,-11.1,-110,-16],
  [39,7,25,23,8,-39,-13,3,-9,-126,-21],
  [42,6,24,32,28,-24,-1,1,-12,-96,22],
  [48,-2,21,36,42,1,6,12,-9,-30,28],
  [60,-12,23,32,29,20,8,12,7,19,23],
  [73,-18,22,35,25,20,6,14,8,49,32],[85,-20,21,36,38,20,5,13,10,33,28]],f);
 const r=body(x,h,l,g,y,5,[step(0,f,-10,41,51,-19,5),step(1,f,16,51,67,-24,5)],f>=39?'hurt':'grit');
 // Let the trapped barrel fall behind his back and down, away from the other head.
 if(f>39&&f<48){
  const [a,z]=drawing([[39,-136,-.328],[41,-178,-.37],[43,-255,-.425],[45,-307,-.36],[48,-332,-.196]],f);
  const w=Math.sqrt(1-z*z);
  return carry(r,v,{vector:[cos(a*R)*w,sin(a*R)*w,z]})
 }
 return carry(r,v)
}
function player(s,f,reply){
 if(s.id==='follow')return combo(f,reply);
 if(s.kind==='counter')return counter(f);
 if(s.kind==='drop'||s.kind==='bind')return bind(s,f);
 if(!s.h||s.kind==='down')return solo(s,f);
 return swing(s,f,reply)
}
function opponent(s,f,mode,kim,base){
 const kind=s.kind,H=s.h,t=f-H,guard=mode==='guard',miss=mode==='evade';
 const lunge=kind==='jam'||kind==='bind',drop=kind==='drop',counter=kind==='counter';
 const low=s.id==='low-miss'||s.id==='wild-casting'||s.id==='fading'||kind==='push'||s.id==='choke';
 const dodging=miss||counter,duck=counter?win(f,10,23,28,38):miss&&!low?win(f,10,23,35,55):0;
 const skip=dodging&&!counter&&low?win(f,8,H-1,H+16,H+41):0;
 const first=s.id==='follow'?ramp(f,10,25):1;
 const react=(!dodging&&!lunge&&!drop)?win(t,0,guard?5:4,8,26):0;
 let rise=0,hurt=0,reach=0;
 let x=base,tilt=3+sin(f*.17),h=30.7,look=1,turn=33;
 let drift=0,at=0;
 const kick=guard?12:kind==='push'?17:s.id==='choke'?13:22;
 const migration=s.id==='follow'?-19*(1-first):0;
 const recoil=dodging?0:kick*ramp(t,2,21);
 if(lunge||counter){
  const end=counter?56:kind==='jam'?40:38;
  at=ramp(f,counter?24:4,H+1);reach=ramp(f,H-8,H+1);
  x=mix(counter?76:68,end,at);
  drift=lunge?(kind==='jam'?14:10)*ramp(t,5,43):5*ramp(t,11,34);
  x-=drift;
  tilt=5+8*win(f,H-18,H-5,H,H+10)+4*at-9*win(f,H+12,H+18,H+32,H+40);h=30-4*at+1.4*sin(f*.25);
  look=6*at;turn=29-20*reach;
  if(counter){tilt=5+54*duck+7*win(f,32,38,41,46);h-=duck*16.5;look+=duck*39}
 }else if(drop){
  reach=ramp(f,3,18)*(1-ramp(t,0,7));
  x=88-11*ramp(f,2,16)+10*ramp(t,1,30);h=29-3*reach;
  tilt=6+10*reach-20*win(t,0,8,12,24);turn=32-26*reach;
 }else{
  x+=migration+recoil+22*skip;
  const crunch=kind==='push'?1:0;
  tilt+=duck*56+react*(guard?-16:crunch?20:-32)-7*skip;
  h-=duck*16+5*react+3*skip;look+=duck*41+react*(crunch?24:guard?-14:-38);
  hurt=react;rise=guard?win(f,H-17,H-4,H+2,H+17):0
 }
 // Coordinates of actual shoe prints, independent of the moving pelvis.
 const shoes=[boot(0,-8),boot(1,8)];
 const walk=(start,stop,dx)=>{
  const n=Math.ceil(abs(dx)/21);
  for(let i=0;i<n;i++)for(const j of right){
   const order=dx>0?j:1-j,period=(stop-start)/n;
   const point=start+period*(i+.5*order);
   const u=clamp((f-point)/(.5*period));
   shoes[j].ankle[0]-=dx/n*ramp(u,0,1);
   shoes[j].ankle[1]-=3.3*sin(PI*u)**2;
  }
 };
 const origin=counter?76:lunge?68:drop?88:base-(s.id==='follow'?19:0);
 if(counter||lunge){
  walk(counter?24:4,H+1,(counter?56:kind==='jam'?40:38)-origin);
  walk(H+(counter?11:5),H+(counter?34:43),counter?-5:kind==='jam'?-14:-10)
 }else if(drop){walk(2,16,-11);walk(H+1,H+30,10)}
 else{
  if(s.id==='follow')walk(10,25,19);
  if(dodging&&low){walk(8,H-1,22);walk(H+16,H+41,-22)}
  if(!dodging)walk(H+2,H+21,kick)
 }
 for(const shoe of shoes)shoe.ankle[0]+=x-origin;
 const p=body(0,h,tilt,look,turn,23,shoes,hurt>.1||(!miss&&t>=1&&t<34&&!drop&&!lunge&&!counter)?'hurt':guard&&rise>.6?'panic':'grit');
 p.origin=x;
 const hands=[[10,7,8],[15,11,-5]].map(a=>plus(p.chest,a));
 const local=q=>[x-q[0],q[1],q[2]];
 if(drop||lunge){
  const grip=drop?along(kim.bat.butt,kim.bat.v,span-5):kim.bat.mid;
  const target=local(grip);
  if(lunge){target[0]-=6.3;target[1]-=1.2}
  hands[0]=between(hands[0],target,reach);
  hands[1]=between(hands[1],plus(target,[-4,5,-5]),reach*.78)
 }else if(counter){
  hands[0]=between(hands[0],local(plus(kim.chest,[7,5,3])),win(t,-5,0,3,13));
 }else{
  const fold=guard?win(t,2,15,32,54):0;
  hands[0]=plus(p.chest,[8+6*rise+fold,7-(kind==='push'?9:20)*rise+5*fold+5*duck,6]);
  hands[1]=plus(p.chest,[15-6*fold,11-5*rise+4*duck,-6]);
 }
 actor(p,hands,[[-.75+1.9*rise,1,1-.45*rise],[.6,1,-1.06]]);
 p.knife=!drop&&!lunge;
 return p
}
function defaultMode(s){
 return s.kind==='guard'?'guard':s.kind==='miss'?'evade':s.kind==='hit'||s.kind==='push'?'yield':s.kind
}
const memo=new Map();
export function book(id,branch='auto'){
 const s=lookup(id);if(!s)throw RangeError('Unknown clip '+id);
 const mode=branch==='auto'||!s.choice?defaultMode(s):branch,key=s.id+'/'+mode;
 if(memo.has(key))return memo.get(key);
 const H=s.h,armed=s.h>0&&s.kind!=='down', contact=['yield','guard','wall','counter','jam','bind'].includes(mode);
 const stop=contact?(mode==='guard'?2:mode==='yield'?3:1):0;
 const ref=player(s,H,mode),base=ref.bat.tip[0]+(mode==='guard'?(s.kind==='push'?17.7:19.3):s.kind==='push'?7:10.2);
 const frames=Array.from({length:s.n},(_,f)=>{
  const t=f-clamp(f-H,0,stop),p=player(s,t,mode);
  const b=armed?opponent(s,t,mode,p,base):null;
  const camera=b?(s.kind==='drop'?39:s.kind==='jam'||s.kind==='bind'||s.kind==='counter'?24:s.kind==='wall'?1:base*.44):s.kind==='walk'||s.kind==='run'||s.kind==='back'?p.hip[0]+7:s.kind==='down'?-4:0;
  return {s,f,t,p,b,mode,camera,hit:contact,stop}
 });
 const hit=frames[H].p,marks=[];
 const event=(frame,type,at,power)=>{marks.push({frame,type,at,power})};
 if(contact){
  const pt=mode==='counter'?plus(hit.chest,[7,5,3]):mode==='jam'||mode==='bind'?hit.bat.mid:hit.bat.tip;
  event(H,mode,pt,mode==='guard'?.5:mode==='jam'||mode==='bind'?.27:s.id==='fading'||s.kind==='push'?.62:1)
 }
 if(mode==='wall')event(H+29+stop,'fence',frames[H+29+stop].p.bat.tip,.6);
 if(mode==='drop'){
  const touch=frames.find(r=>r.f>64&&r.p.bat.tip[1]>=-2.46);
  event(touch.f,'metal',touch.p.bat.tip,.75);event(104,'metal',frames[104].p.bat.tip,.28)
 }
 if(mode==='down'){event(42,'ground',frames[42].p.hip,.65);event(127,'ground',frames[127].p.chest,.53)}
 const data={s,frames,mode,marks};memo.set(key,data);return data
}
