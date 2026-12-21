// On the weapon clock, never on wall time. The exact same field is used on
// the live stage, RGBA cels and in the film. No previous screen is sampled.
import {glow} from '../ohtani-fx.js?v=20261221_092647_codex';
import {poly,ring} from './bat-scene.js?v=20261221_092647_codex';
const {PI,cos,sin,min,max,ceil,round,abs}=Math;
const tau=2*PI;
const rnd=i=>{const n=sin(76.163*i+35.2)*13163.317;return n-Math.floor(n)};
function shard(c,x,y,angle,length,width,ink){
 const u=cos(angle),v=sin(angle);
 poly(c,ink,[x-u*length,y-v*length],[x+v*width,y-u*width],[x+u*width*1.45,y+v*width*1.45],[x-v*width,y+u*width])
}
// Tiny arcade motes, not a wound layer. Each one fades at the contact site
// in under a quarter second. No surface marks or accumulated decals.
export function scarlet(c,event,t){
 if(t>=14)return;
 const [x,y]=event.at,seed=17*event.f;
 c.save();c.translate(x,y);
 if(t<4){
  glow(c,0,0,8,5,'#ff6960',.42*(1-t/4));
  ring(c,'#ffe8c1',0,0,1.42-.24*t,.83-.13*t)
 }
 for(let i=0;i<9;i++){
  const z=seed+i*13,u=t/(9+i%6);
  if(u>=1)continue;
  const a=tau*i/9+.28*rnd(z)+.21;
  const d=3+rnd(z+1)*2.1+(1-(1-u)**2)*(6+8*rnd(z+4));
  const X=round(2*d*cos(a))/2,Y=round(2*d*sin(a)-4*u)/2;
  const size=i%3===0?1.5:1;
  c.globalAlpha=.95*(1-u*u);
  c.fillStyle=['#f84250','#ff7c69','#e44150'][i%3];
  c.fillRect(X-.5,Y-.5,size,size);
  if(i%3===0){
   c.fillStyle='#ffbb96';c.fillRect(X-.5,Y-.5,.5,.5)
  }
 }
 c.restore()
}
// Two signed lobes around a travelling compression front. The centre stays
// fixed on the barrel. The second lobe pulls the fence / stadium lights back.
// Nearest-pixel sampling preserves the game's sprite edges on RGBA as well.
function displace(c,x,y,radius,shift){
 const margin=ceil(radius*1.63+abs(shift)+3);
 const x0=max(0,round(x)-margin),y0=max(0,round(y)-margin);
 const w=min(c.canvas.width,round(x)+margin+1)-x0,h=min(c.canvas.height,round(y)+margin+1)-y0;
 if(w<1||h<1)return;
 const img=c.getImageData(x0,y0,w,h),dst=new Uint32Array(img.data.buffer),src=dst.slice();
 const cx=round(x)-x0,cy=round(y)-y0,inv=1/radius;
 for(let j=0;j<h;j++){
  const dy=j-cy;
  for(let i=0;i<w;i++){
   const dx=i-cx,r=Math.sqrt(dx*dx+dy*dy);
   if(r>radius*1.6||r<1)continue;
   const u=r*inv;
   const a=max(0,1-((u-.79)/.74)**2),b=max(0,1-((u-1.17)/.43)**2);
   const disp=(a*a-b*b*.57)*shift/r;
   if(abs(disp*r)<.47)continue;
   const xx=round(i-dx*disp),yy=round(j-dy*disp);
   if(xx>=0&&xx<w&&yy>=0&&yy<h)dst[j*w+i]=src[yy*w+xx]
  }
 }
 c.putImageData(img,x0,y0)
}
export function refraction(c,x,y,t,kind,pro){
 const floor=kind==='floor'||kind==='fall',knife=kind==='thrust';
 const guard=['block','jam','wall','strip'].includes(kind);
 const k=knife?.34:floor?.52:guard?.76:kind==='short'?.84:pro?1.16:1;
 if(t>10)return;
 const r=(26+10*t-.42*t*t)*k;
 // Keep the impulse short. A thin, breaking wave carries the rest.
 if(t<5)displace(c,x,y,r,k*[6.1,8.5,5.9,-3.8,-1.45][t]);
 if(knife||floor||t>9)return;
 const alpha=.89*(1-t/10)**1.63;
 c.save();c.translate(x,y);
 c.rotate(kind==='down'?1.31:kind==='lift'?-.57:kind==='reverse'?PI+.16:kind==='wall'?PI-.28:-.19);
 const stroke=(R,a,b,ink,w,opacity)=>{
  c.globalAlpha=alpha*opacity;c.strokeStyle=ink;c.lineWidth=w;
  c.beginPath();c.arc(0,0,R,a,b);c.stroke()
 };
 for(const [i,a,b] of [[0,-1.23,.96],[1,1.28,1.97],[2,2.57,3.46],[3,3.95,4.48]]){
  const radius=r*(1-.023*i),s=a+t*.025*i,e=b-t*.026;
  if(e<s+.23)continue;
  stroke(radius+2,s,e,'#101538',max(.7,5*alpha),.65);
  stroke(radius+1.8,s,e,'#ff7731',2.2,.77);
  stroke(radius-2.3,s,e,'#39d9ff',2.9,.9);
  stroke(radius,s,e,'#fffedb',max(.69,1.83*alpha),.98);
  stroke(radius+6,s+.07,e-.13,'#bef8ff',.75,.78)
 }
 for(let i=0;i<14;i++){
  const a=i*tau/14+.25*rnd(i+18),u=r+4+19*rnd(i+6);
  c.globalAlpha=alpha;
  if(i%3!==0)stroke(u,a-.21,a+.07,'#fffde2',.86,rnd(i+11)*.94);
  c.globalAlpha=alpha;
  shard(c,cos(a)*u,sin(a)*u,a,8+rnd(i)*r*.49,1.03*alpha,i%3?'#b8f8ff':'#ffbc54')
 }
 c.restore()
}
// Keep the secondary particles directional so block, lift and ground blows
// don't all look like the same white explosion.
export function embers(c,e,t,pro){
 const {kind:k,at:[x,y]}=e;
 const metal=['jam','wall','strip','block'].includes(k);
 const tilt=k==='down'?-.09:k==='lift'?-.91:k==='wall'?2.76:k==='reverse'?PI+.36:-.32;
 c.save();c.translate(x,y);
 for(let i=0;i<(metal?23:pro?31:24);i++){
  const z=i*13+e.f,lifetime=9+round(14*rnd(z+1));
  if(t>=lifetime)continue;
  const u=(t+.6)/lifetime,fade=1-u;
  const theta=tilt+(i%4===1?-PI:0)+(rnd(z+2)-.5)*(metal?2.83:1.83);
  const travel=(1-fade**2)*(12+rnd(z+3)*42)*(metal?.82:1);
  const X=cos(theta)*travel,Y=sin(theta)*travel+13*u*u;
  if(Y+y>.12)continue;
  const ink=i%4===2?'#edffff':i%4===1||pro&&i%3===0?'#52ceff':metal?'#ffb631':'#ff8f33';
  c.globalAlpha=fade;
  if(i%4===0)glow(c,X,Y,5.2,4.2,ink,.84);
  shard(c,X,Y,theta,fade*(1+8*rnd(z+4)),.29+fade*.53,ink)
 }
 c.restore()
}
