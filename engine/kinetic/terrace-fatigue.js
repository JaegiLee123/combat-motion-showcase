// Project the action bank's tired performance onto an already timed
// exchange. The external path, ground pins, arc of flight and blow positions
// are constraints. Breathing and recovery are secondary motion, not new work.
import {take} from './silver-motion.js?v=20261219_224021_gemini';
import {rowsFor} from './silver-wear.js?v=20261219_224021_gemini';
import {blend,clamp,mix,ramp,win,chain,length,add} from './average-math.js?v=20261219_224021_gemini';
const {abs,min,max,round}=Math;
export function perform(film,stats){
 const {roster,marks,N}=film;
 const protect=new Float32Array(N);
 for(const m of marks)if(['counter','hit','parry','guard','miss','drum','collision','snatch','cast','release','snag','grip'].includes(m.kind)){
   for(let t=max(0,m.f-13);t<=min(N-1,m.f+13);t++)protect[t]=max(protect[t],1-ramp(abs(t-m.f),4,13))
 }
 let weight=0;
 const play=roster[0].map((v,f)=>{
   const g=v.g,a=stats[f],target=max(ramp(95-a.maxST,16,53),.93*ramp(34-a.st,0,24));
   weight+=clamp(target-weight,-.014,.024);
   if(g.wear)return {...v,tired:1};
   if(weight<.01||v.cable||v.line||g.other||g.id==='spin')return v;
   const spec=take(g.id==='hoist'?'scoop':g.id);
   if(!spec)return v;
   const idx=g.id==='hoist'?round(clamp(g.f/179)*(spec.n-1)):clamp(round(g.f),0,spec.n-1);
   const u=rowsFor(spec,false)[idx],w=rowsFor(spec,true)[idx];
   const h=weight*(1-protect[f])*(v.mode==='air'?.18:v.mode==='winded'?.3:v.mode==='hoist'?.41:1);
   const displaced=(a,p,q,d=1)=>add(a,(q[0]-p[0])*h*d,(q[1]-p[1])*h*d);
   const head=displaced(g.head,u.head,w.head);
   const hip=g.air||v.mode==='air'||roster[0][f-1]?.mode==='air'||roster[0][f+1]?.mode==='air'?g.hip:displaced(g.hip,u.hip,w.hip,.65);
   const limbs=(name,sgn)=>g[name].map(([a,b,p],j)=>{
      if(!h)return [a,b,p];
      const moved=displaced(a,u[name][j][0],w[name][j][0],.69);
      const l=length(a,b),r=length(b,p);
      const re=chain(moved,p,l,r,sgn,151);
      if(length(re[2],p)>.02||re[1][1]>-15||length(re[1],b)>8)return [a,b,p];
      return re
   });
   const arms=limbs('arms',-1),legs=limbs('legs',1);
   const wear={...w.wear};
   for(const k of ['raise','vent','lid','sag'])wear[k]*=weight;
   return {...v,tired:weight,g:{...g,wear,head,hip,arms,legs,shoulders:arms.map(a=>a[0]),roots:legs.map(a=>a[0]),
      chest:displaced(g.chest,u.chest,w.chest,.66),yaw:mix(g.yaw,g.yaw+w.yaw-u.yaw,h),tilt:g.tilt+h*(w.tilt-u.tilt)}}
 });
 return {...film,stats,physical:film,roster:[play,...roster.slice(1)]}
}
