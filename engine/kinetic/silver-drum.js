// Chest display. Timing extrapolated from mountain gorilla observations.
// Alternate the proximal and distal hand at 60 Hz. The hands travel on
// separate arcs and the upper ribs absorb the impulse before the neck.
import {pulse} from './silver-index.js?v=20261219_224021_gemini';
const {sin,exp,max,min}=Math;
const ramp=(f,a,b)=>{const u=min(1,max(0,(f-a)/(b-a)));return u*u*(3-2*u)};
const win=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const strength=[1,.84,.92,.80,.89,.88,.99,.81,.87,.96];
export function drumming(f){
 const up=win(f,26,44,101,119);
 const angles=[0,0],press=[0,0],lag=[0,0];
 let recoil=0,sway=0,nod=0;
 for(let i=0;i<pulse.length;i++){
   const d=f-pulse[i],j=i%2,w=strength[i];
   if(d< -6||d>10)continue;
   // Close the open palm a fraction after the forearm. Short deceleration
   // on contact, then a rounder release over the next half cycle.
   press[j]+=win(d,-3.9,-.05,.2,4.17);
   lag[j]+=win(d,-3.6,.3,.6,4.25);
   angles[j]+=w*win(d,-4,0,.1,3.4);
   const shock=(t)=>t<0?0:sin(t*1.26)*exp(-t*.61);
   recoil+=w*shock(d+.46);
   sway+=(j?-1:1)*w*shock(d+.2);
   nod+=w*shock(d-.8);
 }
 const roll=win(f,24,50,59,75)-.7*win(f,63,85,89,106);
 const lift=win(f,30,47,51,62)+.55*win(f,81,92,96,107);
 const cup=win(f,23,44,98,118);
 return {up,press,lag,angles,recoil,sway,nod,roll,lift,cup};
}
export function drumArm(d,j,hip,s,p,baseAngle,f){
 const {up,press,lag,angles,roll,lift,sway,recoil}=d;
 const k=press[j],z=j?1:-1,crest=Math.sin((f-32)*.17+2.4*j);
 // Make room on the far side of the thorax without swinging the elbow
 // across the torso. The near hand drops on release to reveal the far palm.
 s[0]+=up*((j?-3.5-1.74*k:-4+2.2*k)+roll*1.4+1.36*sway);
 s[1]+=up*((j?15.3+3.4*k:-1)-1.24*lift+z*.87*roll+1.86*recoil-.73*k);
 const x=j?47+2.4*crest:31+2.15*crest;
 const y=j?-31.5-2.8*lift-1.4*crest:-4-lift+1.5*crest;
 const a=j?25.4:5.1,b=j?-26.8:-19;
 const drive=k*(1-k)*4;
 // As he rises, the near arm scoops up late. After the last distal
 // contact the near hand is already sinking under its own weight.
 const wind=win(f,25,37,39,51),fall=win(f,92,103,105,118);
 const loop=win(f,42,47,48,53);
 const dx=x+(a-x)*k+1.1*roll+drive*(j?1.2:-.5)
     +(j?4.6:-8)*wind+(j?4.2:-5.2)*fall+(j?3.8:2.8)*loop;
 const dy=y+(b-y)*k-(j?1.6:2.8)*drive+1.5*recoil-.95*lift
     +(j?8:12)*wind+(j?3.8:12)*fall-(j?2.4:2.2)*loop;
 p[0]+=(dx-p[0])*up;
 p[1]+=(hip[1]+dy-p[1])*up;
 const turn=(j?-69:-39)+(j?-50:-63)*lag[j]+2.1*crest-angles[j]*1.6+(j?9:14)*wind+(j?12:29)*fall;
 return baseAngle+(turn-baseAngle)*up;
}
// Synthetic cupped-palm percussion. Drive a short air resonance with a
// noisy palm transient and let the lower chest response decay underneath.
// No field recording or assumed measured voice for this particular animal.
export function drumSample(rate,i){
 const samples=new Float32Array(Math.ceil(.103*rate));
 const far=i%2,w=strength[i];
 const air=[564,652,592,661,578,636,557,645,599,627][i];
 let state=(i+37)*3767,noise=0,peak=0;
 const resonator=(hz,decay)=>{
   const r=exp(-1/(rate*decay)),a=2*r*Math.cos(2*Math.PI*hz/rate);
   const b=r*r,k=sin(2*Math.PI*hz/rate);
   let y=0,z=0;
   return x=>{const v=a*y-b*z+k*x;z=y;y=v;return v};
 };
 const cup=resonator(air,.0102),hollow=resonator(air*.64,.006);
 const skin=resonator(air*2.6,.0035),chest=resonator(159+far*17+6*w,.017);
 for(let k=0;k<samples.length;k++){
    const t=k/rate;
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    noise=.58*noise+.42*(state/2147483648-1);
    const push=t<.00086?1-t/.00086:0;
    const palm=push+.87*noise*exp(-t/.0043);
    const body=chest(.4*push+.36*noise*exp(-t/.002));
    const clap=cup(palm)+.4*hollow(palm)+.29*skin(palm);
    const value=clap+.97*body+1.06*noise*exp(-t/.0057);
    samples[k]=value*(1-ramp(t,.078,.102));
    peak=max(peak,Math.abs(value));
 }
 const trim=.49*w/(peak||1);
 for(let k=0;k<samples.length;k++)samples[k]*=trim;
 return samples;
}

