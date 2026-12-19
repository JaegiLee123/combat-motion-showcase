import {nearest} from './tyson-motion.js?v=20261219_224021_gemini';
const cap=x=>Math.min(1,Math.max(0,x));
const tau=Math.PI*2;
export const weight=e=>e.power===4?1:e.power===3?.78:.49;
export function impact(s,f,sample,reply='yield'){
 const b=nearest(s,f);
 if(!b)return null;
 const t=f-b.frame,dir=sample(f).d;
 const pose=sample(b.frame),aim=pose.fists[b.hand].slice();
 return {t,b,actor:0,dir,reply:s.miss?'evade':reply,aim,weight:weight(b),accent:b.hand?'#ffd178':'#ff6946'};
}
const offset=(a,u,v)=>[a[0]+u,a[1]+v];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function slash(c,a,b,bend,width,color,alpha,fade=true){
 const d=dist(a,b);if(d<.25||alpha<=.001)return;
 c.save();c.translate(...a);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
 const grad=c.createLinearGradient(0,0,d,0);
 grad.addColorStop(0,color+(fade?'00':'60'));grad.addColorStop(.7,color+'d8');grad.addColorStop(1,color);
 c.globalAlpha*=Math.min(1,alpha);c.fillStyle=grad;
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d*.47,bend-width*.42,d,-width*.5);
 c.lineTo(d,width*.5);c.quadraticCurveTo(d*.55,bend+width*.7,0,0);c.fill();c.restore();
}
// Sample the hand itself instead of rotating a free arc around a fixed origin.
// The first reversal or pause ends every exposure, even in a double hook.
export function wake(c,s,f,get,q,echo){
 if(f<=0)return;
 const p=get(f),prev=get(f-1),active=q&&q.t>=-4&&q.t<=2;
 const key=active?'fists':'head',j=q?.b.hand,pt=r=>active?r[key][j]:r.head;
 const v=pt(p),u=pt(prev),vx=v[0]-u[0],vy=v[1]-u[1];
 const speed=Math.hypot(vx,vy);
 if(speed<(active?.68:1.25))return;
 let oldest=prev,last=u;
 for(let age=2;age<=Math.min(active?4:6,f);age++){
   const pose=get(f-age),r=pt(pose);
   if((last[0]-r[0])*vx+(last[1]-r[1])*vy<.03)break;
   oldest=pose;last=r;
 }
 const alpha=cap(speed/(active?7:3.2));
 if(echo&&dist(last,v)>6){echo(oldest,alpha*.17,'#e13946');echo(prev,alpha*.30,'#ffbc76')}
 if(active){
   const lift=q.b.kind==='upper'?4:q.b.kind==='hook'?-4:1;
   slash(c,last,v,lift,12,'#a81d34',alpha*.77);
   slash(c,offset(last,-3,2),v,lift+2,6,'#fc532d',alpha*.84);
   slash(c,offset(last,-4,1),v,lift-1.4,2,'#ffd681',alpha);
   for(const k of [-1,1]){
    const a=offset(last,-4,k*4),b=offset(v,1,k*4.5);
    slash(c,a,b,lift+1.5*k,1,'#fff1bf',alpha*.8);
   }
 }else if(s.trail||s.jump){
   for(let i=0;i<3;i++){
     const a=offset(last,-p.d*(10+i),i*3-5),b=offset(v,-p.d*4,i*2-3);
     slash(c,a,b,i-2,i===1?6:1,'#ff9954',alpha*.47);
   }
 }
}
export function burst(c,q){
 if(!q||q.reply==='evade'||q.t<0)return;
 const {t,b,aim,dir,weight:w}=q,guard=q.reply==='guard',life=guard?5:13;
 if(t>=life)return;
 const k=1-t/life,scale=w*(guard?.58:1),upper=b.kind==='upper';
 c.save();c.translate(...aim);c.scale(dir*scale,scale);
 c.rotate(upper?-1.04:b.kind==='body'?-.22:b.action==='over'?.31:0);
 c.globalCompositeOperation='lighter';
 if(t<5){
   const r=18+t*3,g=c.createRadialGradient(0,0,0,0,0,r);
   g.addColorStop(0,'#fff7cb');g.addColorStop(.18,guard?'#9dc1ef':'#ffac37');g.addColorStop(1,'#fb412100');
   c.globalAlpha=.67*k;c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);
 }
 c.globalAlpha=k*k;
 for(let j=0;j<(guard?8:17);j++){
   const a=(j*2.39996+b.frame)*.94,dx=Math.cos(a),dy=Math.sin(a);
   const speed=1.7+(j*37%17)*.22;
   const r=2+(t+.64)*speed*(1-.025*t);
   const tail=3+(j%4+2)*k*2.4;
   const p=[r*dx+t*.96,dy*r+t*t*.054];
   const z=offset(p,dx*tail,dy*tail);
   slash(c,p,z,0,j%4===0?2.1:.85,guard?'#ceeaff':j%3?'#fff1b3':'#ff7045',.94,false);
   if(j%3===0){c.fillStyle='#ffe4be';c.fillRect(Math.round(z[0]),Math.round(z[1]),1.3,1.3)}
 }
 for(let j=0;j<3;j++){
   const r=9+(t+j*.6)*3.2;
   c.beginPath();c.arc(-1,0,r,-1.6+j*.62,-.85+j*.72);
   c.strokeStyle=guard?'#dbeefd':j===1?'#ffc572':'#ff7a43';
   c.lineWidth=(j===1?1.3:.6)*k;c.stroke();
 }
 if(t<3){
   for(let j=0;j<10;j++){
     const a=j*tau/10,d=(j%2?7:16)*k;
     slash(c,[d*Math.cos(a),d*Math.sin(a)],[0,0],.4,3*k,'#fff7c7',1);
   }
 }
 c.restore();
}
// Contact grit only on the foot that takes the load.
export function flecks(c,p,s,f){
 for(const [leg,,end,dx,height] of s.steps){
   const t=f-end;if(t<0||t>12||height<2.3)continue;
   const [x,y]=p.soles[leg](0,2.4),dir=-Math.sign(dx)*p.d;
   c.save();
   for(let j=0;j<9;j++){
     const k=t/(9+j%4);if(k>1)continue;
     const l=(1.5+j%4*.7)*height;
     c.globalAlpha=.52*(1-k);c.fillStyle=j%2?'#bd8663':'#fff4db';
     c.fillRect(x+dir*((j-3)*1.8+(t+.3)*(.5+(j*19%7)*.26)),y-1-l*k*(1-k)*2.6,1+j%2,.9);
   }
   c.restore();
 }
}
