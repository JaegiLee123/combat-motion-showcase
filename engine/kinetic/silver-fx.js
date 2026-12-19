// The three independent presentation switches mirror the stick-action lab.
// Protraction is confined to unloaded limbs; it cannot release feet or a grip.
import {add,blend,chain,clamp,mix,win,ramp,length,rowAt} from './silver-motion.js?v=20261219_224021_gemini';
import {line,oval,poly,paintApe,runner} from './silver-art.js?v=20261219_224021_gemini';
const {PI,sin,cos,min,max,abs,pow}=Math;
const rnd=i=>{const a=sin(i*72.31+2.975)*12926;return a-Math.floor(a)};
const at=(p,a,r,k=1)=>add(p,r*cos(a),k*r*sin(a));
export function reach(g,s){
 if(!s.hit||s.end||g.other||g.id==='fall'||g.id==='haunch'||g.id==='death')return g;
 const t=g.f-s.hit;
 const amount=win(t,-7,-1,3,12);if(!amount)return g;
 const arms=g.arms.slice(),pads=g.pads.slice();
 if(g.slam){
   // The whole shoulder follows each descending fist. Once down, the
   // fist is pinned and a final small displacement compresses the arm.
   for(let j=0;j<2;j++){
     const [a,b,p]=arms[j],u=length(a,b),v=length(b,p);
     const snap=win(t,-7,-3,-2,0),press=win(t,-2,0,3,10);
     const h=add(a,(j?2.5:3.6)*snap+1.8*press,1.1*snap+2.4*press);
     const z=add(p,5.5*snap,3.4*snap);
     const l=chain(h,z,u,v,-1,134);
     arms[j]=l;pads[j]=add(g.pads[j],l[2][0]-p[0],l[2][1]-p[1]);
   }
   return {...g,arms,pads,shoulders:arms.map(arm=>arm[0])}
 }
 if(g.action){
   // Throw the shoulder into the sweep, leaving its contact on the
   // same patch of leather with or without the extra wind-up. The
   // shoulder check drives from the torso with BOTH hands fixed.
   const j=g.id==='rake'?1:0,ram=g.id==='ram';
   const [a,b,p]=arms[j],u=length(a,b),v=length(b,p),d=length(p,a)||1;
   const push=ram?[2.3,-1]:g.id==='rake'?[1,4]:g.id==='scoop'?[4,-2]:[4.9,.6];
   const h=add(a,push[0]*amount,push[1]*amount);
   const snap=win(t,-6,-3,-2,0)+.5*win(t,3,6,7,12);
   const target=ram?p:add(p,(p[0]-a[0])/d*snap*5,(p[1]-a[1])/d*snap*5);
   const l=chain(h,target,u,v,-1,134);arms[j]=l;
   pads[j]=add(g.pads[j],l[2][0]-p[0],l[2][1]-p[1]);
   return {...g,arms,pads,shoulders:arms.map(arm=>arm[0])}
 }
 for(const j of s.id==='rake'?[1]:['slam','meteor','chain','ram'].includes(s.id)?[0,1]:[0]){
  if(g.support[j])continue;
  const [a,b,p]=arms[j],u=length(a,b),v=length(b,p);
  let d=length(p,a);const dx=(p[0]-a[0])/d,dy=(p[1]-a[1])/d;
  const shift=amount*min(5,max(0,-p[1]-17));
  const A=add(a,dx*shift,dy*shift),D=mix(d,min(u+v-.1,d+10),amount);
  const target=[A[0]+dx*D,min(-16,A[1]+dy*D)];
  const l=chain(A,target,u,v,-1,134);arms[j]=l;
  pads[j]=add(g.pads[j],l[2][0]-p[0],l[2][1]-p[1])
 }
 return {...g,arms,pads}
}
function slash(c,p,q,w,col){
 const dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)||1;
 c.fillStyle=col;c.beginPath();c.moveTo(...p);
 c.quadraticCurveTo(p[0]+dx*.27-dy/d*w,p[1]+dy*.27+dx/d*w,...q);
 c.quadraticCurveTo(p[0]+dx*.27+dy/d*w*.67,p[1]+dy*.27-dx/d*w*.67,...p);c.fill()
}
export function smear(c,g,s,rows,boost){
 const t=g.f-s.hit;
 const run=['charge','stop','chain','leap','vault','run'].includes(s.id),dx=g.x-(rowAt(rows,g.f-1)||g).x;
 if(run&&dx>3.5){
  for(const delta of [8,4]){
    const p=rowAt(rows,g.f-delta)||rows[0];
    c.save();c.translate(p.x-g.x,0);c.globalAlpha=clamp((dx-3.5)/2)*(.30-delta*.024);
    paintApe(c,p,'echo');c.restore()
  }
 }
 if(!s.hit||t>4||t< -6)return;
 const a=win(t,-7,-2,0,5);
 for(let i=3;i>=1;i--){
   const p=rows[max(0,g.f-i)],b=boost?reach(p,s):p;
   c.save();c.translate(p.x-g.x,0);c.globalAlpha=a*(.30-i*.07);
   if(g.mouth)paintApe(c,b,'echo');
   else if(g.other)runner(c,b.other,'#fbe2b9');
   else if(g.slam){
     // Only expose the downstroke. The far arc is fainter than the near
     // one and both vanish before either arm starts to support the body.
     const fade=1-ramp(t,-1,2);
     if(fade&&p.f<s.hit){
       c.globalAlpha*=fade*.57;paintApe(c,b,'arm1');
       c.globalAlpha*=1.65;paintApe(c,b,'arm0');
     }
   }
   else if(s.id==='ram')paintApe(c,b,'echo');
   else paintApe(c,b,s.id==='rake'?'arm1':'arm0');
   c.restore()
 }
}
export function velocity(c,aim,t,down,heavy){
 if(t< -5||t>14)return;
 const w=win(t,-6,0,2,14);c.save();c.globalAlpha=w;
 if(t===2&&heavy){
   c.fillStyle='#fff5d8';c.fillRect(-1150,-600,2300,1100)
 }else{
   const a=c.createRadialGradient(...aim,6,...aim,145);a.addColorStop(0,'#fffdf284');a.addColorStop(.38,'#ffd4663c');a.addColorStop(1,'#fa9e3000');
   c.fillStyle=a;c.fillRect(aim[0]-150,aim[1]-150,300,300)
 }
 for(let j=0;j<92;j++){
   const angle=rnd(j+42)*PI*(down?-1:2);
   const r=75+rnd(j+772)*164+abs(t)*3;
   slash(c,at(aim,angle,r+120),at(aim,angle,r),.7+rnd(j)*2.7,t===2&&heavy?'#17151c':j%4?'#fffce2b8':'#211a2059');
 }
 c.restore()
}
export function splinter(c,o,t,down){
 if(t<0||t>23)return;
 const u=t/23;
 c.save();c.globalAlpha=(1-u)**1.35;
 for(let j=0;j<3;j++){
   const r=10+(1-(1-u)**3)*(104+j*16),k=down?.16+j*.05:.85;
   for(let i=0;i<9;i++){
     const s=(i+j*.7)*PI*2/9+t*.015;
     const end=s+.24+rnd(12*i+j)*.4;
     const outline=[];
     for(let m=0;m<30;m++){
      const a=(m<15?m:29-m)/14,rad=r+(m<15?0:(2+2*rnd(i))*sin(PI*a)*(1-u));
      outline.push(at(o,mix(s,end,a),rad,k))
     }
     poly(c,outline,j===1?'#ffab48':j===2?'#fffbe2':'#211c2399')
   }
 }
 for(let j=0;j<33;j++){
   const theta=(.04+.92*rnd(j+64))*PI*(down?-1:2),v=.25+rnd(j+8),h=(8+135*(1-(1-u)**2))*v;
   const pt=at(o,theta,h,down?.6:1);
   pt[1]+=u*u*39;
   if(down&&pt[1]>0)continue;
   slash(c,pt,add(pt,-(5+rnd(j)*17)*cos(theta),-11*sin(theta)+u*7),1+3*rnd(j+5),j%2?'#1c1a20':'#ffe0a2')
 }
 c.restore()
}
