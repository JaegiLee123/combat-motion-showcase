import {sample} from './average-cues.js?v=20261219_224021_gemini';
import {paintApe,line,oval} from './silver-art.js?v=20261219_224021_gemini';
import {paintKim,settleOffset} from './average-art.js?v=20261219_224021_gemini';
import {field} from './average-field.js?v=20261219_224021_gemini';
import {reach,splinter} from './silver-fx.js?v=20261219_224021_gemini';
import {rowsFor} from './silver-wear.js?v=20261219_224021_gemini';
import {take} from './silver-motion.js?v=20261219_224021_gemini';
import {width} from './average-crowd.js?v=20261219_224021_gemini';
import {clamp,win,add} from './average-math.js?v=20261219_224021_gemini';
const {abs,round,cos,sin,PI,max,min}=Math;
// Use one orthographic camera. Bound the cast over the entire cut before
// choosing the focal length. Long travel pans without a pulse in scale.
const plans=new Map();
function cameraPlan(s,tired){
 const key=s.id+'-'+tired;
 if(plans.has(key))return plans.get(key);
 const boxes=[];
 let high=0;
 for(let f=0;f<s.n;f++){
   const {g,cast}=sample(s,f,tired);
   let left=Infinity,right=-Infinity;
   const span=(x,side,pt,pad)=>{
     const u=x+side*pt[0];
     left=min(left,u-pad);right=max(right,u+pad);high=max(high,-pt[1]+pad)
   };
   span(g.x,1,g.head,36);span(g.x,1,g.hip,52);
   for(const p of [...g.arms.flat(),...g.legs.flat(),...g.pads,...g.feet])span(g.x,1,p,23);
   for(const v of cast){
     const p=v.g;
     span(v.x,v.side,p.head,35);
     for(const q of [...p.arms.flat(),...p.legs.flat(),...p.feet])span(v.x,v.side,q,18)
   }
   boxes.push({left,right,mid:(left+right)/2})
 }
 const moving=['run','walk','vault','chain','charge','stop','leap','meteor'].includes(s.source);
 let centers;
 if(moving){
   centers=boxes.map((b,f)=>{
     let sum=0;
     for(let i=-24;i<=24;i++)sum+=boxes[clamp(f+i,0,s.n-1)].mid*(25-abs(i));
     return sum/625
   })
 }else centers=boxes.map(()=>0);
 if(!moving)centers.fill((min(...boxes.map(b=>b.left))+max(...boxes.map(b=>b.right)))/2);
 const radius=max(...boxes.map((b,i)=>max(b.right-centers[i],centers[i]-b.left)));
 const zoom=min(3.94,659/radius,589/high),deck=round(405+high*zoom*.43);
 const plan={zoom,deck,centers};plans.set(key,plan);return plan
}
function view(s,f,o){
 if(s.lineup&&o.wide)return {zoom:720/width,deck:416,center:0};
 if(s.relay){
   const zoom=1.65,pan=clamp(o.pan||0,-1,1);
   return {zoom,deck:559,center:79*(1-abs(pan))+(width-720/zoom)*pan}
 }
 const {zoom,deck,centers}=cameraPlan(s,o.tired);
 const pan=s.lineup?clamp(o.pan||0,-1,1):0;
 return {zoom,deck,center:centers[f]*(1-abs(pan))+(width-720/zoom)*pan}
}
function dress(v){
 const p=v.g;
 if(p.id!=='react-lifted'||p.support.some(Boolean))return v;
 const seat=p.f-44,w=win(seat,46,47,48,49)+win(seat,54,56,90,91);
 return w?{...v,drawY:(v.drawY||0)+settleOffset(p)*w}:v
}
// Broad, tapered strokes follow the sampled ankle, hand or head. Work
// backwards from the tip and discard the older curve at a reversal.
function streak(c,pts,size,tone){
 if(pts.length<3)return;
 const diff=i=>[pts[i][0]-pts[i+1][0],pts[i][1]-pts[i+1][1]];
 const [x,y]=diff(0),speed=Math.hypot(x,y);
 if(speed<2)return;
 const path=[];
 for(let i=0;i<pts.length-1;i++){
   const [u,v]=diff(i),d=Math.hypot(u,v);
   if(d<.6||x*u+y*v<=0)break;
   path.push([...pts[i],-v/d,u/d])
 }
 if(path.length<2)return;
 path.push([...pts[path.length],0,0]);
 function ribbon(w,k,color){
   c.fillStyle=color;c.beginPath();
   for(const dir of [1,-1]){
     for(let j=0;j<path.length;j++){
       const i=dir===1?j:path.length-1-j;
       const [px,py,u,v]=path[i],z=(w*dir+k)*(1-i/(path.length-1));
       c.lineTo(px+u*z,py+v*z)
     }
   }
   c.closePath();c.fill()
 }
 c.save();c.globalAlpha*=min(.85,speed/10);
 ribbon(size,0,tone);ribbon(.9,.4*size,'#fff6d5');ribbon(.48,-.5*size,'#ffe6a9bb');c.restore()
}
export {streak,guardFlash,pulse};
function guardFlash(c,p,t){
 if(t<0||t>10)return;
 c.save();c.translate(...p);c.globalAlpha=(1-t/11)**1.7;
 for(let j=0;j<8;j++){
   const a=(j*.25+.08)*PI,r=5+t*1.42,m=r+(j%2?5:10);
   line(c,[[r*cos(a),r*sin(a)],[m*cos(a),m*sin(a)]],j%2?'#ffd36a':'#fff9db',j%2?1:1.9)
 }
 c.restore()
}
let lens;
function pulse(c,where,t){
 if(t<0||t>4)return;
 const m=c.getTransform(),x=where[0]*m.a+m.e,y=where[1]*m.d+m.f,r=abs(m.a)*36;
 if(r<3||x+r<0||x-r>c.canvas.width)return;
 lens??=document.createElement('canvas');
 const n=Math.ceil(r*2);lens.width=lens.height=n;
 lens.getContext('2d').drawImage(c.canvas,x-r,y-r,n,n,0,0,n,n);
 const k=[1,.84,.37,-.23,-.09][t];
 c.save();c.resetTransform();c.translate(x,y);
 for(let j=0;j<7;j++){
   c.save();c.beginPath();c.arc(0,0,r*(1-j/8),0,2*PI);c.clip();
   const a=(j+1)*k*.012;
   c.scale(1-a,1+a*.67);c.drawImage(lens,-r,-r);c.restore()
 }
 c.restore()
}
export function together(c,s,f,o,{bones,dust}){
 const {actors,cast,g:original,ape,effects}=sample(s,f,o.tired);
 const source=s.relay?take(original.id):s.ape,rows=rowsFor(source,o.tired);
 const key=source.id;
 const lift=o.boost&&!o.bones,fx=o.fx&&!o.bones,warp=o.warp&&!o.bones;
 const primary=effects[0],protect=primary?.kind==='guard'||primary?.kind==='parry';
 const missed=primary?.kind==='miss',challenge=['hit','counter','guard','parry'].includes(primary?.kind);
 const g=lift&&!missed&&!protect?reach(original,source):original;
 const camera=view(s,f,o),{zoom:z,center}=camera;
 const showKim=o.layer!=='ape',showApe=o.layer!=='kim';
 const visible=actors.map(dress);
 const shadows=!['green','clear'].includes(o.bg);
 const floorBeat=effects.find(b=>['ground','seat'].includes(b.kind)&&b.t>=0&&b.t<13);
 if(warp&&s.relay&&primary?.kind==='hit'&&primary.t>=0&&primary.t<10)camera.deck+=round(5*Math.sin(primary.t*1.4)*Math.exp(-.28*primary.t));
 if(warp&&floorBeat)camera.deck+=round(1.85*z*Math.exp(-.21*floorBeat.t)*sin(1.47*floorBeat.t));
 field(c,center,f,max(z,1.45),camera.deck,o.bg);
 c.save();c.translate(720-z*center,camera.deck);c.scale(z,z);
 if(shadows&&showApe){
   const air=clamp(g.hang||0);
   oval(c,g.x+15,1,78-air*21,4.85-air,'#1c17205d');
   for(const [x,y]of [...g.pads,...g.feet])if(y>-12)oval(c,g.x+x,0,14,1.66,'#1c162073')
 }
 if(lift&&z>.3){
   const history=Array.from({length:min(original.f+1,7)},(_,i)=>original.f-i);
   if(showApe&&(g.action||g.slam||g.air)){
     for(const j of g.action?[key==='rake'?1:0]:[1,0]){
       const pts=history.map(i=>{
         const v=missed||protect?rows[i]:reach(rows[i],source);
         return add(key==='ram'?v.shoulders[0]:v.pads[j],v.x,0)
       });
       streak(c,pts,protect?4:8,'#ffe0a464')
     }
   }
   if(showKim&&challenge&&primary.t>-8&&primary.t<54){
     const p=history.map(i=>{const a=sample(s,f+i-original.f,o.tired);return s.relay?a.actors[primary.who]:a.cast[0]});
     for(const name of primary.kind==='counter'||primary.kind==='parry'?['wrist']:['head','hip']){
       streak(c,p.map(v=>{const q=name==='wrist'?v.g.arms[0][2]:v.g[name];return [v.x+q[0]*v.side,q[1]+(v.drawY||0)]}),name==='hip'?5:8,'#fff4c37d')
     }
   }
 }
 function human(v){
   if(!showKim||abs(v.x-center)>720/z+110)return;
   const p=v.g;
   c.save();c.translate(v.x,v.drawY||0);c.scale(v.side,1);
   if(shadows){
     const flat=clamp((abs(p.tilt)-30)/50);
     const h=clamp((min(-p.feet[0][1],-p.feet[1][1]))/40);
     oval(c,p.head[0]*flat*.26,1-(v.drawY||0),30+29*flat-10*h,3,'#25182467');
     p.support.forEach((load,j)=>{if(load)oval(c,(p.feet[j][0]+p.heels[j][0])/2,-(v.drawY||0),11,1.25,'#201a2377')})
   }
   paintKim(c,p);if(o.bones)bones(c,p);c.restore()
 }
 const over=protect||primary?.kind==='counter'||key==='rake';
 if(!over)visible.forEach(human);
 if(showApe&&abs(g.x-center)<720/z+230){
   c.save();c.translate(g.x,0);paintApe(c,{...g,bare:true});if(o.bones)bones(c,g);c.restore()
 }
 if(over)visible.forEach(human);
 for(const b of effects){
   const {t,contact,kind}=b;
   if(t<0||t>23||kind==='miss')continue;
   if(kind==='ground'||kind==='seat'){
     if(fx&&(kind==='ground'?showApe:showKim)){
       dust(c,contact[0],t,kind==='seat'?1.25:2.45);
       if(kind==='ground'&&source.slam)splinter(c,contact,t,true)
     }
   }else if(showKim&&showApe){
     if(kind==='guard'||kind==='parry'){if(fx)guardFlash(c,contact,t)}
     else{
       if(warp)pulse(c,contact,t);
       if(fx&&t<13){
         c.save();c.translate(...contact);c.scale(kind==='counter'?-.68:.84,.75);
         splinter(c,[0,0],t*1.68,false);c.restore()
       }
     }
   }
 }
 c.restore();
 return {g,ape,actors:visible,effects,camera,focus:cast[0],source:key}
}
