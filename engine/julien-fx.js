import {rushDrawing} from './rush-impact.js?v=20261221_092647_codex';
import {nearest,hitPoint} from './julien-motion.js?v=20261221_092647_codex';
import {flecks} from './tyson-fx.js?v=20261221_092647_codex';
export {flecks};
export const weight=e=>e.power===4?1:e.power===3?.8:.51;
export function impact(s,f,get,reply='yield'){
 const b=nearest(s,f);if(!b)return null;
 const kick=b.action==='teep'||b.action==='knee';
 return {t:f-b.frame,b,actor:0,dir:get(f).d,reply:s.miss?'evade':reply,aim:hitPoint(get(b.frame),b),
  weight:weight(b),kick,pmLeg:kick,accent:b.hand?'#82f6e3':'#ffd588'};
}
function blade(c,u,v,w,color,a,bend=0){
 const dx=v[0]-u[0],dy=v[1]-u[1],r=Math.hypot(dx,dy);
 if(r<.4)return;
 c.save();c.translate(...u);c.rotate(Math.atan2(dy,dx));c.globalAlpha*=a;
 const g=c.createLinearGradient(0,0,r,0);g.addColorStop(0,color+'00');g.addColorStop(.72,color+'c0');g.addColorStop(1,color);
 c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.55,bend-w*.25,r,-w*.56);
 c.lineTo(r,w*.48);c.quadraticCurveTo(r*.58,bend+w*.68,0,0);c.fill();c.restore();
}
// Contact accent only: one foreshortened follow-through on impact,
// then ease the drawn limb back. Keep the exported contact and pivot fixed.
export function julienDrawing(poses,beat){
 if(!beat.kick)return rushDrawing(poses,beat);
 const {t,actor,reply,b}=beat;
 if(t< -1||t>1||reply==='evade')return poses;
 const v=[.24,1,.46][t+1]*(reply==='guard'?.45:1);
 const k=b.hand,p=poses[actor],knee=b.action==='knee',d=p.d;
 const off=(a,x,y)=>[a[0]+x*v*d,a[1]+y*v];
 const img={...p,partScales:{...p.partScales}};
 for(const key of ['knees','feet','ankles','soles'])img[key]=p[key].slice();
 img.knees[k]=off(p.knees[k],knee?3.7:2.1,knee?-3:-.64);
 const ankle=img.ankles[k]=off(p.ankles[k],knee?2:4.7,knee?-2:-1.1);
 img.soles[k]=(x,y)=>{
    const point=p.soles[k](x,y),scale=1+.12*v;
    return point.map((n,i)=>ankle[i]+scale*(n-p.ankles[k][i]));
 };
 img.feet[k]=img.soles[k](0,0);
 for(const key of ['roots','knees'])img.partScales[key+'/'+k]=(p.partScales[key+'/'+k]||1)*(1+.11*v);
 return poses.map((src,i)=>i===actor?img:src);
}
// Taper by distance along the sampled path. Quadratic joins round off
// the two large changes in velocity during the kick's final extension.
function ribbon(c,trail,width,ink,alpha){
 const pts=[],len=[];
 let total=0;
 for(const pt of trail){
   const prev=pts.at(-1),ds=prev?Math.hypot(pt[0]-prev[0],pt[1]-prev[1]):0;
   if(prev&&ds<1.1)continue;
   total+=ds;pts.push(pt);len.push(total);
 }
 if(total<6)return;
 const p=pts[0],q=pts.at(-1),g=c.createLinearGradient(...p,...q);
 g.addColorStop(0,ink+'00');g.addColorStop(.57,ink+'69');g.addColorStop(1,ink);
 const sides=[[],[]];
 pts.forEach(([x,y],i)=>{
   const prev=pts[Math.max(i-1,0)],next=pts[Math.min(i+1,pts.length-1)];
   const dx=next[0]-prev[0],dy=next[1]-prev[1],u=len[i]/total;
   const w=Math.min(width,.16*total)*(.04+.96*Math.sin(u*2.13))/(Math.hypot(dx,dy)||1);
   sides[0].push([x+dy*w,y-dx*w]);sides[1].push([x-dy*w,y+dx*w]);
 });
 c.save();c.globalAlpha*=alpha;c.beginPath();
 for(const side of [sides[0],sides[1].reverse()]){
   c.lineTo(...side[0]);
   for(let i=1;i<side.length-1;i++){
     const [x,y]=side[i],[u,v]=side[i+1];
     c.quadraticCurveTo(x,y,(x+u)*.5,(y+v)*.5);
   }
   c.lineTo(...side.at(-1));
 }
 c.closePath();c.fillStyle=g;c.fill();c.restore();
}
function legWake(c,f,get,q,echo){
 const {t,dir:d,b,accent,aim}=q,knee=b.action==='knee',i=b.hand;
 if(t< -5||t>15)return;
 const hit=t>=0&&q.reply!=='evade';
 const v=t<0?Math.min(1,(t+5)/4):Math.max(0,1-t/5);
 // Follow actual samples up to the strike. Never connect the recoil
 // back to the thrust or copy the eyes into the transparent silhouette.
 if(t<=4&&t>=-3){
   const to=Math.min(f,b.frame),from=Math.max(b.frame-5,to-5);
   const pts=Array.from({length:to-from+1},(_,n)=>get(from+n));
   const trace=pts.map(p=>hitPoint(p,b));
   const sub=pts.map(p=>p.ankles[i]);
   if(t<=2){
     echo(get(Math.max(from,to-2)),v*.17,'#126e91',i);
     echo(get(to-1),v*.34,accent,i);
   }
   ribbon(c,trace,knee?7.3:6.2,accent,v*.77);
   ribbon(c,sub,4.1,knee?'#24adcb':'#f79538',v*.46);
   ribbon(c,trace.map(([x,y])=>[x-3*d,y-4]),.88,'#f0fffb',v*.9);
   if(t>=-1){
     const [ax,ay]=trace.at(-1);
     const vec=knee?[.78,-.63]:[.94,-.34];
     for(let j=0;j<6;j++){
       const dist=(j-2.5)*4.2,L=26+((j*17)%23),gap=(j*31)%12;
       const u=ax-d*(gap*vec[0]+dist*vec[1]),y=ay-gap*vec[1]+dist*vec[0];
       blade(c,[u-L*vec[0]*d,y-L*vec[1]+5],[u,y],j%2?.83:1.65,j%2?'#f5ffff':accent,.61*v,1.4);
     }
   }
 }
 if(!hit)return;
 const k=Math.max(0,1-t/12),w=k*k;
 c.save();c.translate(...aim);c.scale(d,1);c.rotate(knee?-.82:-.12);
 c.globalCompositeOperation='lighter';
 if(t<=8){
   const radius=17+t*1.5,g=c.createRadialGradient(5,0,0,5,0,radius);
   g.addColorStop(0,accent+'f0');g.addColorStop(.43,accent+'75');g.addColorStop(1,accent+'00');
   c.fillStyle=g;c.globalAlpha=k;c.fillRect(-radius+5,-radius,radius*2,radius*2);
   for(const side of [-1,1]){
     const span=14+2.8*t,x=7+1.9*t;
     blade(c,[x-7,side*span],[x,0],4*k,accent,.91,-side*4);
     blade(c,[x-5,side*span*.96],[x+1,0],1.9*k,'#ffffff',.95,-side*4);
     blade(c,[x+8,side*span*.65],[x+4,0],1.7*k,accent,.61,side*3);
   }
 }
 for(let n=0;n<22;n++){
   const theta=n*2.39996+.15;
   const dx=Math.cos(theta),dy=Math.sin(theta),r=(4+t)*(1.6+((n*37)%17)*.12)*(1-.025*t);
   const x=dx*r+5+t*.7,y=dy*r*.96+.038*t*t;
   const len=(5+n%4*3.6)*k;
   blade(c,[x,y],[x+dx*len,y+dy*len],n%4===0?2.5:.92,n%3===0?'#fffdf3':accent,w);
 }
 c.restore();
 // A little loose chalk from the pivot as the weight transfers.
 const [x,y]=get(b.frame).soles[1-i](1,2);
 c.save();
 for(let n=0;n<15;n++){
   const r=t/(10+n%6);if(r>=1)continue;
   c.globalAlpha=.67*(1-r);c.fillStyle=n%2?'#d5e5ec':'#90b2b5';
   c.fillRect(x-d*(3+r*(14+n%6*4)+n%3),y-1-r*(1-r)*(14+3*(7*n%9)),2+n%3,1.2);
 }
 c.restore();
}
function kickFlash(c,q){
 if(q.t>7)return;
 const knee=q.b.action==='knee',k=1-q.t/8;
 c.save();c.translate(...q.aim);c.scale(q.dir,1);c.rotate(knee?-.82:-.12);
 c.translate(knee?6.7:3.5,0);
 c.globalCompositeOperation='lighter';
 for(let n=0;n<9;n++){
    const a=n*2.39996,x=Math.cos(a),y=Math.sin(a);
    const r=(n%3===0?13:6)*k;
    blade(c,[x*r+q.t*1.2,y*r],[0,0],k*2.7,n%2?q.accent:'#fff9e6',k*k);
 }
 c.restore();
}
export function wake(c,s,f,get,q,echo){
 if(!f)return;
 if(q?.kick)return legWake(c,f,get,q,echo);
 const active=q&&q.t<=1&&q.t>=-5,tip=active?(p=>hitPoint(p,q.b)):(p=>p.head);
 const now=tip(get(f)),prev=tip(get(f-1)),x=now[0]-prev[0],y=now[1]-prev[1],speed=Math.hypot(x,y);
 if(speed<(active?1.1:2.7))return;
 const trail=[now],history=[get(f)];
 for(let i=1;i<=Math.min(5,f);i++){
   const old=get(f-i),p=tip(old),last=trail.at(-1);
   if((last[0]-p[0])*x+(last[1]-p[1])*y<.06)break;
   trail.push(p);history.push(old);
 }
 const a=Math.min(1,speed/(active?8:5)),mint='#60ebd5',tint=active?q.accent:mint;
 if(history.length>1&&speed>3){echo(history.at(-1),a*.13,'#184381');echo(history[1],a*.25,tint)}
 for(let i=trail.length-1;i>0;i--){
   const v=trail[i-1],u=trail[i],k=1-(i-1)/trail.length,w=k*(active?12:9);
   blade(c,u,v,w,tint,k*a*.62);
   for(const z of [-1,1]){
     const offset=(p,m)=>[p[0]-z*m*y/speed,p[1]+z*m*x/speed];
     blade(c,offset(u,w*.22),offset(v,w*.43),1.3,'#e5ffff',k*a*.94,z*.6);
   }
 }
}
export function burst(c,q){
 if(!q||q.reply==='evade'||q.t<0)return;
 if(q.kick)return kickFlash(c,q);
 const {weight:w,t,accent,b}=q,guard=q.reply==='guard',k=1-t/(guard?6:14);
 if(k<=0)return;
 c.save();c.translate(...q.aim);c.scale(q.dir*w,w);
 c.rotate(b.kind==='upper'||b.kind==='knee'?-.91:b.action==='over'?.42:-.08);
 c.globalCompositeOperation='lighter';
 if(t<5){
   const g=c.createRadialGradient(0,0,0,0,0,23);
   g.addColorStop(0,'#fffff5');g.addColorStop(.23,accent+'b0');g.addColorStop(1,accent+'00');
   c.fillStyle=g;c.globalAlpha=k;c.fillRect(-24,-24,48,48);
 }
 c.globalAlpha=k*k;
 for(let j=0;j<(guard?7:19);j++){
   const a=j*2.39996+b.frame*.33,bias=.44+t*.14,r=(t+.9)*(1.8+((j*27)%11)*.27)*(1-.019*t);
   const dx=Math.cos(a),dy=Math.sin(a),l=(j%4===0?15:7)*k;
   const x=dx*r+t*bias,y=dy*r+t*t*.065;
   blade(c,[x+dx*l,y+dy*l],[x,y],j%3===0?2.4:1,j%2?'#fffff5':accent,1);
   if(j%3===0){c.fillStyle='#eafaff';c.fillRect(Math.round(x),Math.round(y),1,1)}
 }
 for(const i of [-1,1]){
   const r=8+3.3*t;c.beginPath();c.arc(-1,0,r,i*.69-.41,i*.69+.41);
   c.lineWidth=1.5*k;c.strokeStyle=accent;c.stroke();
 }
 c.restore();
}
