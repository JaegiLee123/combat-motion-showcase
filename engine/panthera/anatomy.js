import {abs,add,at,atan2,blend,clamp,cos,dist,hash,hypot,max,min,mix,PI,sin,smooth} from './rig.js?v=20261219_224021_gemini';
// Distinct lumbar, rib, scapular and pelvic landmarks, in the inclined trunk frame.
// A raised scapula and the loaded leg move together. A contracted abdomen follows the
// spine, not the straight line between the two girdles.
export function profile(c){
 const {hip,shoulder,d,side,breath,up,roll,flex,fold,tense,turn}=c;
 const L=dist(hip,shoulder),angle=atan2(shoulder[1]-hip[1],d*(shoulder[0]-hip[0]));
 const P=(x,y)=>at(hip,x,y,angle,d),stride=clamp((c.feet[0][0]-shoulder[0])*d/69,-1,1);
 const high=max(c.hand[0],c.hand[1]),load=c.shock;
 const air=clamp(c.fly/41),inhale=breath*(1.8+c.fatigue*1.25)+1.2*c.roar;
 const arch=16*flex+7*fold+7*up+4*tense-5*air;
 const rib=clamp(.69+.047*stride-.095*up+.025*roll,.56,.75);
 const blade=8*high+4*stride+4*tense+sin(c.phase*6.283)*c.moving*3.6;
 const limit=clamp((L-22)/45);
 const saddle=-27-arch*.77+1.6*load+2*side;
 const flank=21-arch*.46+2*up+3*side+inhale*.43;
 const dorsal=[
  P(-24,-21),P(-9,-33),P(.064*L,-36-2*flex),P(.19*L,-31-5*fold),
  P(.34*L,saddle-2),P(.46*L,saddle),P(.60*L,-26-.68*arch-2*up),
  P(.72*L,-32-.38*arch-inhale*.33),P(.87*L,-38-blade*.61),P(.98*L,-37-blade*.43),P(L+15,-27)
 ];
 const ventral=[
  P(-25,12),P(-8,29),P(.11*L,25),P(.23*L,flank+3),P(.32*L,flank),
  P(.41*L,flank+4),P(.51*L,30+inhale-arch*.44),
  P(rib*L,38+inhale-arch*.25-6*side),P(.82*L,42+inhale-6*side-5*up),
  P(.97*L,37+inhale*.5-6*side),P(L+22,22)
 ];
 // Compress only the vertical silhouette against the floor on a side fall.
 for(let p of [...ventral,...dorsal])p[1]=min(p[1],c.ground-1);
 const length=(x,y)=>dist(dorsal[x],ventral[y]);
 return {P,L,angle,limit,blade,rib,flank,arch,dorsal,ventral,waist:length(4,4),chest:length(8,8),hipSpan:length(2,2)}
}
let trunks;
export function textures(img,make){
 trunks=[0,1].map(i=>{
  const cv=make(320,110),b=cv.getContext('2d');b.imageSmoothingQuality='high';
  b.drawImage(img,0,i?496:0,img.width,i?img.height-496:496,0,0,320,110);return cv
 })
}
function trace(g,pts){
 g.beginPath();
 let p=blend(pts[0],pts.at(-1),.5);g.moveTo(...p);
 pts.forEach((p,i)=>g.quadraticCurveTo(...p,...blend(p,pts[(i+1)%pts.length],.5)));g.closePath()
}
function patch(g,pts,color){
 g.beginPath();g.moveTo(...pts[0]);for(const a of pts.slice(1))g.lineTo(...a);g.closePath();g.fillStyle=color;g.fill()
}
// Tufts pivot from the same collar as the painted mane. The ends respond to
// the neck five frames later. The rest of the silhouette remains on the rig.
function ruff(g,c){
 const {i,head:p,d,f,acting:e}=c;
 const front=1-smooth(c.turn,.09,.58);
 if(!front||!i)return;
 const r=50,h=45;
 const drag=e.drag,lag=e.lag;
 const flow=drag*6+e.wind*(1.15+.68*sin(f*.105))-2.4*c.stun;
 const wind=e.shudder*7.2+2.9*c.roar;
 for(let j=0;j<16;j++){
  const t=j/15,theta=-(1.35)+2.74*t,seed=j*37+11;
  const v=hash(seed),a=sin(.14*f+1.43*j)*.87;
  let phase=theta+.045*e.lag+.064*e.shudder;
  const local=(u,m)=>at(p,-(r*cos(u)+12)*m,h*sin(u)*m+4,c.p*.64,d);
  const root=local(phase,.52);
  const tip=local(phase+.05*a,front*(.88+.11*v)+.113);
  tip[0]-=d*front*(flow*(1-.36*t)+5*v+wind*v);
  tip[1]+=front*(lag*(7-v*3)+wind*(v-.6)*1.3+(c.speed*d)*.13+t*4-a*2.5);
  tip[1]=min(c.ground,tip[1]);
  const color=['#291320','#57231c','#9f421a','#d47020','#fdba56'];
  const x=local(phase-.236,.71),y=local(phase+.195,.74),z=local(phase-.084,.95);
  const mid=blend(root,tip,.72);
  patch(g,[x,z,tip,y,root],color[0]);
  patch(g,[root,x,add(tip,2*d,-.8),mid,y],color[t>.49?1:2]);
  if(v>.18)patch(g,[x,add(mid,0,-1.7),add(tip,4*d,-1.29),root],color[t>.65?2:v>.61?4:3])
 }
}
export function core(g,c,Q,coat){
 const {hip,shoulder,i,d,turn,roll,up,breath,f}=c,A=profile(c);
 const {P,L,angle,limit,dorsal,ventral,arch}=A;
 const V=[...dorsal,...ventral.slice().reverse()];
 // A three-quarter view foreshortens the spine and reveals the breastbone.
 if(turn>.77){
  let cent=blend(hip,shoulder,.5);
  g.beginPath();g.ellipse(...cent,34,39,.08,0,2*PI);g.fillStyle=Q[3];g.fill()
 }
 trace(g,V);g.lineWidth=2.8;g.strokeStyle=Q[0];g.stroke();g.fillStyle=Q[4];g.fill();
 g.save();g.clip();
 g.translate(...hip);g.scale(d,1);g.rotate(angle);
 const w=max(100,L+50);
 g.drawImage(coat[i],-30,-53,w+20,101);
 // Place the painted ribs in a rigid coordinate system. Their outside silhouette
 // comes from the procedural spine and belly above, including breathing.
 const sprite=trunks[i];
 g.globalAlpha=.98;
 let reach=max(163,L+100);
 g.drawImage(sprite,-reach*.208,-42-arch*.43,reach,95+breath*1.66);
 let shadow=g.createLinearGradient(0,-40,0,40);
 shadow.addColorStop(0,'#ffd88930');shadow.addColorStop(.46,'#ffaa3100');
 shadow.addColorStop(.75,'#6825161b');shadow.addColorStop(1,'#310e1c77');
 g.fillStyle=shadow;g.fillRect(-40,-63,L+85,136);
 g.restore();
 if(roll>.19){
  // Expose pale abdominal hairs as the animal rolls over its dorsal side.
  // The ventral edge rolls across the flanks and follows the same rib plane.
  g.save();trace(g,V);g.clip();
  let visible=smooth(roll,.19,.89),skin=i?'#ffc27c':'#fff1d6';
  g.globalAlpha=visible*.76;
  for(let k=0;k<31;k++){
   const u=(k+.5)/31,r=hash(k+28),h=hash(k*41+7);
   let x=(-.14+1.25*u)*L,y=-31+16*sin(.183*k)+22*(1-visible);
   patch(g,[P(x-8,y-33),P(x+7,y-33),P(x+11,y+4),P(x+3,y+1),P(x+3,y+12+r*7),P(x-3,y+9*h)],r>.54?skin:i?'#d58945':'#e3b371')
  }
  g.restore()
 }
 // Cast shadow from the leading shoulder down across the front of the ribs.
 g.save();trace(g,V);g.clip();
 let joint=P(.86*L,-4),glow=g.createRadialGradient(...joint,4,...joint,42);
 glow.addColorStop(0,'#3b120a99');glow.addColorStop(1,'#24091300');g.fillStyle=glow;g.fillRect(joint[0]-45,joint[1]-45,90,90);
 g.restore();
 for(let j=0;j<14;j++){
  let u=j/14*3.25+5,k=Math.floor(u),a=blend(ventral[k],ventral[k+1],u-k);
  let x=hash(j*3)*4,y=hash(j*2)*4;
  patch(g,[a,at(a,6,-3,angle,d),at(a,2-x,y,angle,d)],j%3===0?Q[7]:(i?'#bd793d':'#d7a477'))
 }
 // The dorsal rim undulates with the scapulae. Small no-shadow fur tips break up the contour.
 for(let j=0;j<19;j++){
  let v=j/19*6.7+2,z=Math.floor(v),a=blend(dorsal[z],dorsal[z+1],v-z);
  let b=hash(35+j*13);
  patch(g,[at(a,-4-b*3,-b*2,angle,d),at(a,1,2,angle,d),at(a,5,0,angle,d)],b>.47?Q[6]:Q[4])
 }
 // The neck has a trapezius bridge and a soft fold under the jaw. A thick ruff
 // stays rooted on the shoulder when the head recoils.
 const a=shoulder,b=c.head,dir=atan2(b[1]-a[1],d*(b[0]-a[0])),reachN=dist(a,b);
 let N=(x,y)=>at(a,x*reachN,y,dir,d);
 let wth=dorsal[8];
 let edge=[P(L*.72,-29),wth,blend(wth,N(.49,-26),.71),N(.82,-26),N(1,10),N(.76,23),N(.47,31),N(-.15,27),P(L*.79,10)];
 trace(g,edge);g.fillStyle=i?'#71311c':Q[4];g.fill();
 g.save();g.clip();g.translate(...a);g.scale(d,1);g.rotate(dir);
 g.drawImage(coat[i],-37,-41,118,77);g.restore();
 if(!i){
  patch(g,[N(.36,14),N(.78,8),N(.95,25),N(.66,29),N(.43,32),N(.58,23)],'#fbe3c7');
  patch(g,[N(.1,-32),N(.34,-32),N(.18,-9),N(.14,5),N(.06,-15)],'#1a121a')
 }else{
  let mid=blend(a,b,.31);
  // Layers of ruff have slightly different response times to the same head pitch.
  for(let j=0;j<21;j++){
   let theta=-1.63+j*.168,wind=sin(f*.125+j*.51)*2-c.acting.drag*6.5+2.7*c.roar;
   let tip=at(mid,-cos(theta)*(51+hash(j+2)*9)+wind,sin(theta)*(46+6*hash(j+7))+5+wind,c.p*.45,d);
   tip[1]=min(c.ground+1,tip[1]);
   const K=(v,n)=>at(mid,-cos(theta+v)*n,sin(theta+v)*n,c.p*.45,d);
   patch(g,[K(-.45,31),K(-.19,38),tip,K(.18,41),K(.42,24)],j<9?'#71321a':'#461e18');
   patch(g,[K(-.19,32),K(-.26,40),tip,K(-.08,38)],j<8?'#bd551e':'#813115')
  }
 }
 ruff(g,c)
}
