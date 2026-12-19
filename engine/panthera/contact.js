import {abs,add,at,blend,clamp,cos,hash,max,min,mix,PI,sin,smooth,windowed} from './rig.js?v=20261219_224021_gemini';
import {floorY} from './habitat.js?v=20261219_224021_gemini';
const full=PI*2;
function spot(g,x,y,w,h,fill,angle=0){
 if(w<.02||h<.02)return;
 g.beginPath();g.ellipse(x,y,w,h,angle,0,full);g.fillStyle=fill;g.fill()
}
function stripe(g,pts,r,ink){
 g.lineWidth=r;g.strokeStyle=ink;g.beginPath();g.moveTo(...pts[0]);
 for(let p of pts.slice(1))g.lineTo(...p);
 g.stroke()
}
function shard(g,x,y,u,v,w,tint){
 const a=Math.hypot(u,v)||1,s=w/a;
 g.beginPath();g.moveTo(x+s*v,y-s*u);g.lineTo(x+u,y+v);
 g.lineTo(x-s*v,y+s*u);g.closePath();g.fillStyle=tint;g.fill()
}
// A footprint is attached to the *surface*. A jump casts first on the launch
// slab, then on the lower floor. A slope is sampled at each projected joint.
export function floorShade(make){
 const matte=make(850,288),p=matte.getContext('2d');
 p.lineJoin=p.lineCap='round';
 function cast(g,s,c,frame,platform){
  const wet=s.water;
  const light=s.biome==='plain'?.49:wet?-.29:s.biome==='glade'?.34:-.44;
  const severity=s.biome==='glade'?.24:wet?.15:.37;
  const x0=Math.floor(c.x)-425,y0=Math.floor(c.z)-158;
  const base=x=>floorY(s,x,frame)+c.z+platform;
  const pen=wet?'#053755':s.biome==='glade'?'#071525':'#14132c';
  const fwd=s.biome==='crag'?.192:wet?.09:.171;
  function project(pt,plane=0){
   let x=pt[0],y=base(x)+plane,h=max(0,y-pt[1]);
   x+=h*light;
   return [x,base(x)+plane+fwd*h]
  }
  p.clearRect(0,0,850,288);p.save();p.translate(-x0,-y0);
  function capsule(a,b,width){
   let w=width;
   p.save();p.scale(1,.32);
   stripe(p,[[a[0],a[1]/.32],[b[0],b[1]/.32]],w,pen);
   p.restore()
  }
  const H=project(c.hip),B=project(c.shoulder),R=project(c.spine),A=project(c.head);
  capsule(H,R,72);capsule(R,B,75);capsule(B,A,c.i?67:47);
  spot(p,A[0],A[1],c.i?50:37,c.i?13:9.8,pen);
  for(let l of c.limbs){
   const proj=z=>project(z,l.far?-5:0);
   const a=proj(l.src),b=proj(l.knee),v=proj(l.wrist),r=proj(l.foot);
   capsule(a,b,l.hind?38:31);capsule(b,v,20);capsule(v,r,15);
   spot(p,...r,16,4,pen)
  }
  stripe(p,c.tail.filter((v,j)=>j%3===0||j===26).map(v=>project(v)),3.7,pen);
  if(c.i){const tip=project(c.tail[26]);spot(p,...tip,10,3,pen)}
  p.restore();
  g.save();
  if(s.ledge){
   const edge=s.ledge[0],cut=platform?edge-7:edge-6;
   g.beginPath();g.rect(cut,-300,platform?-3000:3000,600);g.clip()
  }
  let up=clamp((base(c.x)-c.hip[1]-103)/113),opacity=severity*(1-.61*up);
  for(const [x,y,k] of [[2,2,.23],[-2,1,.17],[0,0,.66]]){
   g.globalAlpha=k*opacity;g.drawImage(matte,x0+x,y0+y)
  }
  // A darker weight-bearing shadow under the ribcage and each planted pad.
  g.globalAlpha=(1-up)**1.8;
  const K=1-.41*c.up,k=1-.38*c.air,foot=base(c.x);
  const slope=Math.atan((base(c.x+51)-base(c.x-51))/102);
  spot(g,c.x,foot,K*147,k*11,'#140d2529',slope);
  spot(g,c.x,foot,K*100,k*6.7,'#140d253f',slope);
  for(const l of c.limbs){
   const [x,y]=l.foot,h=base(x)-(l.far?5:0);
   if(y>h+5)continue;
   const r=clamp(1-(h-y)/24);
   if(r<.05)continue;
   const pitch=Math.atan((base(x+9)-base(x-9))/18);
   spot(g,x,h+1,23*r,4.5*r,wet?'#17374577':'#14091b7a',pitch);
   spot(g,x+c.d*1.5,h+2.5,16*r,2.7*r,wet?'#10213a88':'#0b0b1cc2',pitch)
  }
  g.restore()
 }
 return function shadows(g,s,c,t){
  if(s.ledge&&c.x<s.ledge[0]+405)cast(g,s,c,t,-s.ledge[1]);
  if(!s.ledge||c.x>s.ledge[0]-425)cast(g,s,c,t,0)
 }
}
function ring(g,x,y,w,h,tip,tint,r){
 if(w<=0||h<=0)return;
 g.beginPath();g.ellipse(x,y,w,h,0,tip,tip+PI*1.42);g.strokeStyle=tint;g.lineWidth=r;g.stroke()
}
// A lifted foot sheds sand backwards or clears the water with a broken stream.
// A missing strike never creates dust in midair.
export function release(g,s,data,t){
 const wet=s.water,ridge=s.biome==='crag',reeds=s.biome==='plain';
 for(let e of data.lifts){
  const age=t-e.f;
  if(age<0||age>30||(!wet&&e.w<.39))continue;
  const dir=abs(e.v)>1?Math.sign(e.v):e.d;
  let [X,Y]=e.pt;
  const n=Math.ceil((wet?9:6)*e.w);
  for(let j=0;j<n;j++){
   const seed=3*e.f+43*e.k+e.i+41*j,u=hash(seed),b=hash(seed+19),v=hash(seed+53);
   const a=age-v*4;
   if(a<0)continue;
   let dx=-dir*(.6+u*3.47)*e.w,dy=-1.83-(wet?5.75:4.5)*b*e.w;
   let grav=wet?.205:.234;
   const x=X+(v-.52)*21+dx*a,y=Y+a*(dy+grav*a);
   if(y>Y+1)continue;
   const w=(.9+1.5*u)*e.w;
   g.globalAlpha=.85*(1-smooth(a,11,29));
   if(wet){
    spot(g,x,y,w,1.47*w,'#134c78',dx*.19);
    spot(g,x-.48,y-.89,.86*w,1.2*w,'#bbf6ff',dx*.19);
    if(a<4)stripe(g,[[X,Y],[x,y]],1.22,'#9becffb4')
   }else{
    const dx1=reeds?6*e.w:2.9*e.w;
    shard(g,x,y,dx1*cos(a*.25+j),dx1*sin(a*.25+j),w,ridge?'#191531':'#46312e');
    shard(g,x-.3,y-.73,dx1*cos(a*.25+j),dx1*sin(a*.25+j),w*.64,ridge?'#bd929a':reeds?'#fbe89a':'#9f8e62')
   }
  }
  g.globalAlpha=1
 }
}
// Ripples are fixed where a drop intersects the water. The head continues
// turning for the next droplet. No screen-locked spray following the camera.
export function dripSchedule(s,frames){
 const particles=[];
 for(let i=0;i<2;i++){
  const d=s.water,track=frames.map(pair=>pair[i]);
  function flick(t,j,mode,w){
   if(t<0||t>=s.n)return;
   let c=track[t],old=track[max(0,t-3)];
   const seed=7*j+419*i+11*t,r=hash(seed),a=hash(seed+71),b=hash(seed+34);
   const shake=mode==='shake',spit=mode==='call';
   const angle=shake?-PI*.94+PI*.91*r:PI*(.18+.63*r);
   const x=spit?32:cos(angle)*(i?45:34),y=spit?23:sin(angle)*(i?37:29);
   const pt=at(c.head,x,y,c.p,c.d);
   let dx=(c.head[0]-old.head[0])/3,dy=(c.head[1]-old.head[1])/3;
   let vx=dx*.44+c.d*(spit?1.3+3*a:cos(angle)*(1.51+4.7*b)*(shake?1:.54));
   let vy=dy*.38+(spit?-2.16+2.98*a:shake?sin(angle)*(3+5.1*a):-.3-1.7*b);
   const gravity=spit?.118:.169;
   const ttl=spit?8+12*r:min(55,(-vy+Math.sqrt(max(0,vy*vy-4*gravity*pt[1])))/(2*gravity));
   particles.push({t,i,j,pt,vx,vy,gravity,ttl,sz:(.78+a*1.36)*w,mode,far:b<.29})
  }
  for(let f=0;f<s.n;f++){
   const c=track[f];
   if(d){
    const k=c.acting.shake;
    if(k>.24)for(let j=0;j<5;j++)flick(f,j,'shake',.52+.71*k);
    if(f>0&&track[f-1].head[1]>=-56&&c.head[1]<-56){
     for(let j=0;j<20;j++)flick(f+Math.floor(hash(j+331)*8),j,'beads',.97)
    }
   }
  }
  for(let [start,id,dur] of s.calls){
   if(i!==id)continue;
   for(let j=0;j<11;j++){
    const f=start+Math.floor(hash(j+start)*min(12,dur-5));
    const c=track[f];if(!c||c.acting.clamp>.2||c.acting.gape<.52||c.turn>.21)continue;
    if(Math.hypot(c.head[0]-frames[f][1-i].head[0],c.head[1]-frames[f][1-i].head[1])<126)continue;
    flick(f,j,'call',.63)
   }
  }
 }
 return particles.sort((a,b)=>a.t-b.t)
}
const falls=new WeakMap();
export function droplets(g,s,data,t,far){
 if(!falls.has(data))falls.set(data,dripSchedule(s,data.frames));
 const tracks=falls.get(data);
 g.save();
 for(const {t:start,pt,vx,vy,gravity:k,ttl,sz,mode,far:plane} of tracks){
  if(start>t)break;
  if(plane!==far)continue;
  let u=t-start;
  if(u>ttl+16)continue;
  const saliva=mode==='call',x=pt[0]+u*vx,y=pt[1]+u*(vy+k*u);
  if(u>=ttl){
   if(!saliva&&u<ttl+15&&sz>1.19){
    let v=u-ttl;
    g.globalAlpha=.59*(1-v/15);
    ring(g,pt[0]+ttl*vx,2,3+v*1.17,.8+v*.17,.42,'#b6edff',1.22)
   }
   continue
  }
  const a=clamp((ttl-u)/6)*(saliva?.87:1);
  g.globalAlpha=a*(far?.75:1);
  let dv=vy+2*u*k;
  const lean=Math.atan2(dv,vx);
  if(!saliva){
   spot(g,x,y,sz*1.62,sz,'#073b606d',lean);
   if(u<8)shard(g,x,y,-vx*1.15,-dv*1.15,sz*.87,'#8bdfeeac')
  }
  spot(g,x-.24,y-.57,sz*(saliva?1.42:1.2),sz*.73,saliva?'#fff7de':'#d4ffff',lean)
 }
 g.restore()
}
// A low bow wake runs along the wet lower leg. The thin foam melts away from
// the toe rather than encircling the paw forever.
export function wetEdges(g,s,data,t,pair){
 g.save();
 for(const c of pair){
  for(const l of c.limbs){
   const [x,y]=l.foot,v=c.speed;
   let under=clamp((y+16)/14);
   if(under<=0)continue;
   const base=l.far?-4:0,ox=x-3*v;
   g.globalAlpha=under*(l.far?.67:.91);
   spot(g,x,base,19,4,'#116785e1');
   ring(g,ox,base+2,17+abs(v)*3+2*cos(t*.19),3.37,.13,'#d9ffff',1.65);
   ring(g,ox-2*v,base+2,26+abs(v)*3,5.37,.35,'#77edffae',1.34);
   if(abs(v)>1.2)for(let j=0;j<8;j++){
    const u=(t*.055+j*.125)%1,h=hash(j*411+c.i*27);
    let px=x-v*(1+10*u),py=base-1-abs(v)*(2.5+4*h)*u*(1-u);
    shard(g,px,py,v*1.7,2,1.7*h+.71,j%2?'#44cde4':'#f2ffff')
   }
  }
  const rim=max(c.side,1-smooth(c.b,37,65));
  if(rim>.1){
   for(let j=0;j<29;j++){
    const r=hash(j*53+19),a=hash(j+27),x=c.x+(r-.5)*242;
    g.globalAlpha=.67*rim;
    spot(g,x,a*7-2+1.7*sin(t*.22+j),6+11*r,1.3+1.45*a,j%2?'#5ccdda':'#cdfdf3')
   }
  }
 }
 g.restore()
}
