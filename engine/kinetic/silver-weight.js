// All lengths are those of the fitted Silverback, in projected scene units.
// Translate the girdle before solving. A planted wrist / held ankle has priority.
import {R,add,blend,chain,clamp} from './silver-motion.js?v=20261219_224021_gemini';
const {sin,cos,sqrt,hypot,abs,min,max}=Math;
export const ray=(p,a,d)=>add(p,d*cos(a*R),d*sin(a*R));
const sizes=[[39,37.5],[33.5,34],[31,27],[31,27]];
function solve(origin,end,i){
 const [a,b]=sizes[i],leg=i>=2,limit=leg?131:134;
 const lo=sqrt(a*a+b*b+2*a*b*cos(limit*R))+.02,hi=a+b-.05;
 let r=origin,links;
 for(let n=0;n<14;n++){
   const x=r[0]-end[0],y=r[1]-end[1],l=hypot(x,y)||1;
   const d=clamp(l,lo,hi);
   if(abs(d-l)>.000001)r=add(end,x*d/l,y*d/l);
   links=chain(r,end,a,b,leg?1:-1,limit);
   const excess=links[1][1]+(leg?15:14);
   if(excess<.02)break;
   r=add(r,0,-min(3,excess));
 }
 return links
}
export function loadRig(src,changes){
 const g={...src,...changes};
 g.legs=g.feet.map((p,j)=>solve(g.roots[j],p,j+2));
 g.arms=g.hands.map((p,j)=>solve(g.shoulders[j],p,j));
 g.roots=g.legs.map(a=>a[0]);g.shoulders=g.arms.map(a=>a[0]);
 g.hands=g.arms.map(a=>a[2]);g.feet=g.legs.map(a=>a[2]);
 g.chest=blend(...g.shoulders,.5);
 g.pads=g.hands.map((p,j)=>ray(p,g.wrists[j],13));
 g.support=[...g.hands.map(p=>abs(p[1]+16)<.35),...g.feet.map(p=>abs(p[1]+8)<.35)];
 return g
}
// The last running stride replaces the stationary wind-up of the long jump.
// Only the take-off and landing poses are shared. Keep both first derivatives
// through the flight. Move the entire rig through the arc, never stretch legs.
import {curve,drawing,mix,ramp,win} from './silver-motion.js?v=20261219_224021_gemini';
export function vault(f,charge,leap){
 const id='vault',a=104,b=136;
 if(f<=88){
   if(f>=11)return {...charge[f],id,f};
   // A planted opening uses exactly the end pose of the landing.
   const a=leap.at(-1),b=charge[f],u=ramp(f,0,11);
   return loadRig(b,{id,f,head:blend(a.head,b.head,u),hip:blend(a.hip,b.hip,u),
      tilt:mix(a.tilt,b.tilt,u),roots:b.roots.map((p,j)=>blend(a.roots[j],p,u)),
      shoulders:b.shoulders.map((p,j)=>blend(a.shoulders[j],p,u))})
 }
 if(f<a){
   const x=curve(f,[[88,289,5.1],[104,370,6.4375]]);
   const start=charge[88],p=charge[f],end=leap[32],u=ramp(f,89,104);
   const h=curve(f,[[88,-start.hip[1],-1],[98,36],[101,38,1.5],[104,47,5.4]]);
   const root=[0,-h];
   const body=(from,to)=>blend(add(from,0,-h-p.hip[1]),add(to,0,-h-end.hip[1]),u);
   const path=keys=>drawing(keys,f);
   const feet=[0,1].map(j=>{
     const plant=j?348:320,land=j?96:99;
     const startX=start.feet[j][0]+289;
     const step=ramp(f,88,land);
     return [mix(startX,plant,step)-x,-8-(-8-start.feet[j][1])*(1-step)-6*ramp(f,103,104)*j]
   });
   const hands=[0,1].map(j=>{
     const lift=j?92:97,anchor=start.hands[j][0]+289,finish=370+end.hands[j][0];
     const wh=path([[88,anchor,16],[lift,anchor,16],[lift+3,anchor+(j?22:19),j?33:31],
       [104,finish,-end.hands[j][1]],[107,finish+23,-end.hands[j][1]+12]]);
     return [wh[0]-x,-wh[1]]
   });
   return loadRig(p,{id,f,x,hip:root,feet,hands,head:body(p.head,end.head),
     tilt:mix(p.tilt,end.tilt,u),yaw:mix(p.yaw,end.yaw,u),turn:0,
     roots:p.roots.map((v,j)=>body(v,end.roots[j])),
     shoulders:p.shoulders.map((v,j)=>body(v,end.shoulders[j])),
     toe:p.toe.map((_,j)=>mix(start.toe[j],0,ramp(f,88,j?96:99))),
     wrists:[0,1].map(j=>mix(67,end.wrists[j],ramp(f,j?92:97,104)))
   })
 }
 const p=leap[f-72],t=clamp((f-a)/(b-a)),arc=4*t*(1-t),dy=-12*arc;
 const x=p.x+351+36*t,lift=pt=>add(pt,0,dy);
 const g={...p,id,f,x,hip:lift(p.hip),head:lift(p.head),air:{...p.air,a,b,height:-p.hip[1]-dy}};
 if(!arc)return g;
 for(const k of ['hands','feet','shoulders','roots','pads'])g[k]=p[k].map(lift);
 for(const k of ['arms','legs'])g[k]=p[k].map(l=>l.map(lift));
 g.chest=lift(p.chest);
 // Reach over the gap and then fold the near knee while spotting the landing.
 const tuck=win(f,114,126,129,136),lead=win(f,104,112,115,125);
 return loadRig(g,{
    feet:[add(g.feet[0],21*tuck,-8*tuck),add(g.feet[1],-12*lead,-3*tuck)],
    hands:[add(g.hands[0],-8*lead,-9*lead+8*tuck),add(g.hands[1],5*lead,-5*lead)],
    toe:[g.toe[0]+18*tuck,g.toe[1]+12*lead],yaw:g.yaw+.085*tuck-.045*lead
 })
}
