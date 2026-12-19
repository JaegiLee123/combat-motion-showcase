import {pose,ease,lerp,clamp} from './impact-motion.js?v=20261219_224021_gemini';
import {mix,dist} from '../build.js?v=20261219_224021_gemini';

const tau=Math.PI*2, ink='#101419', paper='#fff8de', heat='#f73916',blue='#00efd8';
const rnd=i=>{const a=Math.sin(i*12.8097+.731)*53888.9;return a-Math.floor(a)};
const xy=(o,x,y)=>[o[0]+x,o[1]+y];
const polar=(o,a,r)=>xy(o,r*Math.cos(a),r*Math.sin(a));
function path(g,pts,col,w=0){
 g.beginPath();g.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);
 if(!w){g.closePath();g.fillStyle=col;g.fill()}
 else{g.strokeStyle=col;g.lineWidth=w;g.stroke()}
}
function disc(g,p,x,y,c,r=0){
 g.beginPath();g.ellipse(...p,x,y,r,0,tau);g.fillStyle=c;g.fill();
}
function bar(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function ramp(g,top,bottom,...colors){
 const gr=g.createLinearGradient(0,top,0,bottom);
 colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));return gr
}
function slash(g,a,b,r,c){
 const x=b[0]-a[0],y=b[1]-a[1],f=r/(Math.sqrt(x*x+y*y)||1),s=mix(a,b,.79);
 path(g,[a,xy(s,-y*f,x*f),b,xy(s,y*f*.37,-x*f*.37)],c);
}
function makePlate(){
 const cv=document.createElement('canvas');cv.width=2000;cv.height=850;
 const g=cv.getContext('2d');g.scale(5,5);g.translate(40,0);
 bar(g,-40,0,400,170,ramp(g,0,135,'#b4c0bc','#f4efde','#ffefc9'));
 // Screen-printed solar disc, fine cloud breaks and aerial rock silhouettes.
 disc(g,[249,62],42,42,ramp(g,20,104,'#fe512c','#ffbd7d'));
 for(let j=0;j<260;j++){
  const x=rnd(j)*450-45,y=10+rnd(j*37)*95,w=5+80*rnd(j+5);
  slash(g,[x-w,y+1],[x,y],.1+rnd(124+j)*1.3,j%4?'#fffae65e':'#fcf5e1ae')
 }
 for(let n=0;n<3;n++){
  const y=87+n*13;
  for(let j=-4;j<34;j++){
   const x=j*12+3*n,seed=j*36+n*170+13;
   const h= rnd(seed)*17+Math.pow(Math.abs(150-x)/154,1.6)*52*rnd(seed+2)+6;
   const c=['#c2c6bc','#9ba5a0','#798784'][n];
   path(g,[[x-28,y+27],[x+2,y-h*.45],[x+9,y-h*.6],[x+23,y-h],[x+29,y-h*.53],[x+53,y+27]],c);
   path(g,[[x+23,y-h],[x+22,y-h*.38],[x+6,y+3],[x-16,y+12]],'#f7e5ca66')
  }
  bar(g,-40,y-31,400,65,ramp(g,y-31,y+30,'#fff7db00','#fef2daef'));
 }
 for(let n=0;n<80;n++){
  const x=rnd(400+n)*400-40,w=1+rnd(928+n)*7,h=rnd(n+91)**2*13+3;
  bar(g,x,115-h,w,h+3,'#838d8833')
 }
 for(let i=0;i<17000;i++){
  const x=rnd(i+52)*400-40,y=rnd(i+17)*145;
  if(i<6000)bar(g,x,y,.18,.25,'#2d302d24');
  else bar(g,x,y,rnd(i+112)*.9,.18,'#fffde632')
 }
 for(let i=0;i<2;i++){
  g.save();if(i){g.translate(320,0);g.scale(-1,1)}
  for(let j=0;j<14;j++){
   const x=j*9-33,h=lerp(90,12,j/13)*(.48+.54*rnd(j+150*i));
   const v=116-h,w=8+rnd(89+j)*9;
   path(g,[[x,120],[x,v+3],[x+w*.9,v],[x+w,120]],'#36474b74');
   bar(g,x+w*.9,v,.5,h,'#ffeed0b3');
   for(let m=0;m<6;m++)bar(g,x+3+m,v+6, .4,rnd(m+87)*h*.6,'#fff9df56')
  }
  for(let j=0;j<3;j++){
   let x=1+18*j+i*7,y=34+21*j+i*5;
   bar(g,x,y,1.4,130-y,'#394448');
   bar(g,x-5,y+8,11,.75,'#394448');
   for(let a=0;a<2;a++)path(g,[[x+(a?4:-4),y+8],[x+7,y+20],[x+17,y+26],[x+33,y+28],[x+60,y+19+a*9]],'#394448',.29)
  }
  g.restore()
 }
 bar(g,-40,117,400,54,ramp(g,117,165,'#f2dfbd','#ebdcc1','#938e84'));
 bar(g,-40,116,400,1,'#596464');
 for(let i=0;i<700;i++){
  const x=rnd(i*7+13)*400-40,y=117+rnd(i+412)*55;
  slash(g,[x,y],[x+rnd(i+239)*15,y-.3],.08+.56*rnd(i*4),i%3?'#373e412e':'#fffdeb8a')
 }
 return cv;
}
let plate;
export function shot(m,f,boost,fx,warp){
 const s=pose(m,f,boost),e=s.elapsed,h=boost?m.hold:1,age=Math.max(0,e-h),impact=e>=0;
 const pulse=impact?(1-ease((age-1)/8))*(.87+.13*Math.cos(e*.85)):0;
 const power=warp?pulse:0;
 // A short horizontal perspective expansion through the last gap. Ground pins stay fixed.
 const extension=boost?ease((e+4)/4)*(1-ease((age-1)/7))*(m.kick?19:16):0;
 const focus=ease((e+11)/11)*(1-ease((age-1)/22));
 const drive=ease((e+18)/14)*(1-ease((age-15)/30));
 const kick=impact&&fx?(1-ease(age/12))*Math.sin(e*2.13):0;
 const height=135-(fx?15:0)*focus+(m.i===2?4:0)*drive;
 const x=153+(m.i===2?18:11)*drive+18*ease(age/10)*(1-ease((age-13)/34))+kick*1.12;
 const y=86.5+2.8*ease((e+13)/6)*(1-ease((e+5)/4))+(m.i===2?-2:.3)*focus+kick*.67;
 const cs=Math.cos(m.angle),sn=Math.sin(m.angle);
 // Common displacement field for outlines, surface marks and the striking hand/foot.
 // Tangential expansion makes the contact face buckle. The outgoing ring travels independently.
 function bend(p,environment=false){
  let gap=0;
  if(extension){
   const span=m.i===2?24:34;
   gap=extension*(ease((p[0]-s.aim[0]+span)/(span-1))-.54)*(1-ease((p[1]-101)/35));
  }
  if(!power)return xy(p,gap,0);
  const x=p[0]-s.aim[0],y=p[1]-s.aim[1],u=x*cs+y*sn,v=-x*sn+y*cs;
  const r=Math.hypot(u,v),wave=15+e*2.3;
  const shell=power*Math.exp(-(((r-wave)/6)**2))*(environment?5.5:1.35);
  const dent=power*Math.exp(-((u/12)**2+(v/(m.i===1?7.2:5.8))**2));
  const push=dent*(m.i===1?10.5:8.7)+shell*u/(r+.01);
  const fan=v*(.55*dent+shell/(r+.01));
  return [p[0]+gap+cs*push-sn*fan,p[1]+sn*push+cs*fan]
 }
 return {...s,m,f,fx,boost,extension,age,pulse,power,bend,drive,focus,x,y,height,h};
}
function scene(g,q){
 if(!plate)plate=makePlate();
 const par=(q.x-153)*.62;
 g.drawImage(plate,-40+par,0,400,170);
 // Refract the environment about the actual hit, never the whole frame.
 if(q.power){
  const [x,y]=q.aim,reach=32+Math.min(q.elapsed,10)*2.2;
  for(let r=reach+19;r>=4;r-=1.9){
   const wave=Math.exp(-(((r-reach)/10)**2)),magnify=1+q.power*(.30*wave-.20*Math.exp(-(((r-reach*.55)/9)**2)));
   if(Math.abs(magnify-1)<.005)continue;
   const from=r/magnify;
   g.save();
   g.beginPath();g.arc(x,y,r,0,tau);g.clip();
   g.drawImage(plate,(x+40-par-from)*5,(y-from)*5,from*10,from*10,x-r,y-r,r*2,r*2);
   g.restore()
  }
 }
 // Lines in the distant plate give the moving spatial lens a stable reference.
 const warp=q.power>0;
 for(let i=0;i<4;i++){
  const y=110+i*1.55;
  path(g,[[0,y],[320,y]],'#3c4c5259',.26);
 }
 for(let i=-16;i<=16;i++){
  const x=i*16+155+par*.45;
  path(g,[[x,117],[x+i*30,173]],'#59473c4c',.27);
 }
 for(let i=0;i<7;i++){
  let y=118+i*i*1.3;
  path(g,[[0,y],[320,y]],'#4f454247',.25);
 }
 if(warp){
  g.save();
  const [x,y]=q.aim;
  g.globalAlpha=q.power;
  // Warped lattice and broken interference fringes, under both figures.
  const wash=g.createRadialGradient(x,y,6,x,y,55);
  wash.addColorStop(0,'#fffef0');wash.addColorStop(.58,'#fffdf54a');wash.addColorStop(1,'#fffde600');
  disc(g,q.aim,56,56,wash);
  for(let j=-5;j<=5;j++)for(let axis=0;axis<2;axis++){
   const pts=[];
   for(let k=-26;k<=26;k++){
    const z=axis?[k*2,j*8]:[j*8,k*2];
    pts.push(q.bend(xy(q.aim,...z),true))
   }
   const gr=g.createLinearGradient(...pts[0],...pts[52]);
   for(const [stop,c] of [[0,'#7c230000'],[.4,'#6d28199c'],[.6,'#6d28199c'],[1,'#7c230000']])gr.addColorStop(stop,c);
   path(g,pts,gr,.33)
  }
  g.restore()
 }
 for(let j=0;j<43;j++){
  const phase=q.f*tau/(q.m.n-1);
  const x=rnd(j+87)*315+Math.sin(phase+j)*3,y=rnd(j+744)*124+7+Math.sin(phase+j)*2;
  slash(g,[x,y],[x+1.2,y-.7],.28,j%5?'#2e31324a':heat)
 }
 for(const p of [q.a,q.b]){
  disc(g,[p.hip[0]-6,142],34,1.8,'#36272638');
  for(const a of p.ankles){
   const k=clamp(1-(138-a[1])/18);
   if(k)disc(g,[a[0]+2*p.d,141.2],10*k,1*k,'#1b1d21b5');
  }
 }
}
const colors=[
 {base:ink,far:'#445260',light:'#456377',accent:blue,eye:'#eaffff'},
 {base:'#e33719',far:'#922118',light:'#ff7943',accent:'#4a1817',eye:'#fff1c2'}
];
function body(g,p,q,part){
 const c=q.palette|| (q.fx&&q.elapsed===2
   ?{base:p.d===1?paper:heat,far:p.d===1?'#a5bcbe':'#a72a21',light:ink,eye:ink,accent:ink}
   :colors[p.d===1?0:1]),bend=q.bend;
 const line=(pts,color,w)=>path(g,pts.map(v=>bend(v)),color,w);
 function orb(center,rx,ry,color,r=0){
  if((!q.power&&!q.extension)||dist(center,q.aim)>64)return disc(g,bend(center),rx,ry,color,r);
  const pts=[];
  for(let j=0;j<56;j++){
   const x=rx*Math.cos(j*tau/56),y=ry*Math.sin(j*tau/56);
   pts.push(bend(xy(center,x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r))))
  }
  path(g,pts,color)
 }
 // Variable-width tapered contours are resampled before deformation, including the spine.
 function stroke(a,b,r1,r2,color,shine=false,curve=0){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
  const point=(s,w)=>xy(mix(a,b,s),-dy/l*(w+Math.sin(s*Math.PI)*curve),dx/l*(w+Math.sin(s*Math.PI)*curve));
  const left=[],right=[],n=q.power?18:6;
  for(let j=0;j<=n;j++){
   const t=j/n, r=lerp(r1,r2,t)+.4*Math.sin(t*Math.PI);
   left.push(bend(point(t,r)));right.push(bend(point(t,-r)))
  }
  path(g,left.concat(right.reverse()),color);
  orb(a,r1,r1,color);orb(b,r2,r2,color);
  if(shine)path(g,[point(.12,-r1*.85),point(.29,-r1*.52),point(.8,-r2*.85)].map(v=>bend(v)),c.light);
 }
 function limb(j,leg){
  const root=leg?p.roots[j]:p.shoulders[j],el=leg?p.knees[j]:p.elbows[j],tip=leg?p.ankles[j]:p.fists[j];
  const far=j===1,fill=far?c.far:c.base;
  stroke(root,el,leg?4.9:3.9,leg?3.9:3.05,fill,!far);
  stroke(el,tip,leg?4.05:3.48,leg?2.98:2.66,fill,!far);
  if(leg)stroke(p.heelPts[j],p.toePts[j],2.5,1.98,fill);
  else orb(tip,4.65,4.12,fill,Math.atan2(tip[1]-el[1],tip[0]-el[0]));
  for(let i=0;i<2;i++){
   const a=mix(el,tip,.61+i*.105),b=mix(el,tip,.67+i*.105);
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,w=(leg?3.49:3.02)/len;
   const side=v=>[xy(v,dy*w,-dx*w),xy(v,-dy*w,dx*w)];
   path(g,[...side(a),...side(b).reverse()].map(v=>bend(v)),i?paper:c.accent)
  }
 }
 if(part&1)limb(1,true);
 if(part&4)limb(1,false);
 if(part&2)limb(0,true);
 if(part&8){
  stroke(p.hip,p.chest,5.9,7.1,c.base,true,p.d*.8);
  stroke(p.chest,p.head,4.4,3.85,c.base);
  stroke(p.shoulders[0],p.shoulders[1],4,4,c.base);
 }
 if(part&16){
  const a=p.lean*.009*p.d,h=p.head;
  orb(h,10,10.55,c.base,a);
  const eye=xy(h,5.2*p.d,.9);
  if(p.hurt>.39){
   line([xy(eye,-2,-1),xy(eye,1,0),xy(eye,-1,1.1)],paper,.75)
  }else{
   path(g,[xy(eye,-3*p.d,-1.8),xy(eye,3*p.d,.05),xy(eye,-1*p.d,1.1)].map(v=>bend(v)),c.eye);
  }
  line([xy(h,-7*p.d,-5.6),xy(h,-4*p.d,-8),xy(h,.2,-8.9)],c.light,.85);
 }
 if(part&32)limb(0,false);
}
function trails(g,q){
 const e=q.elapsed;
 if(e < -6||e>q.h+6)return;
 const past=[];
 for(let j=-7;j<=Math.min(0,e);j++){
  const prev=pose(q.m,q.m.peak+j,q.boost);
  past.push(q.bend(prev.tip));
  if(j===-2||j===-1){
   const p=prev.a;
   g.save();g.globalAlpha=(1-ease(q.age/5))*(j===-1?.22:.12);
   body(g,p,{...q,power:0,bend:v=>v},q.m.kick?2:32);
   g.restore()
  }
 }
 if(past.length<2)return;
 g.save();
 g.globalAlpha=.84*(1-ease(q.age/6));
 // Catmull-Rom ribbon from the actual hand / ankle history.
 const track=[];
 for(let j=0;j<past.length-1;j++){
  let [a,b,c,d]=[-1,0,1,2].map(k=>past[Math.min(past.length-1,Math.max(0,j+k))]);
  for(let k=0;k<8;k++){
   let t=k/8;
   track.push([0,1].map(i=>.5*(2*b[i]+(-a[i]+c[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(-a[i]+3*b[i]-3*c[i]+d[i])*t**3)))
  }
 }
 track.push(past[past.length-1]);
 for(let n=0;n<13;n++){
  let v=(n-6)*1.45,points=[];
  for(let j=0;j<track.length;j++){
   let p=track[j],u=j/(track.length-1),a=track[Math.max(0,j-1)],b=track[Math.min(track.length-1,j+1)];
   let r=(v+1.4*Math.sin(n+u*4))*(1-u**7)/Math.max(.1,dist(a,b));
   points.push(xy(p,(b[1]-a[1])*r,-(b[0]-a[0])*r))
  }
  path(g,points.slice(Math.floor(rnd(n+22)*points.length*.6)),n%3===0?ink:n%3===1?paper:'#06a49e',n===7?4:.4+rnd(n+55)*1.7);
 }
 g.restore()
}

function ring(g,q,origin,r,scale,tilt,c,w,seed,alpha){
 g.save();g.globalAlpha=clamp(alpha);
 const cs=Math.cos(tilt),sn=Math.sin(tilt);
 for(let j=0;j<9;j++){
  const t0=j*tau/9+seed,dt=.29+.4*rnd(j+seed*35);
  const strip=[];
  for(let k=0;k<=32;k++){
   const t=k>16?2-k/16:k/16, a=t0+t*dt;
   const d=r+(k>16?w*Math.sin(Math.PI*t)*(.2+.8*rnd(j+seed*6)):0);
   const x=Math.cos(a)*d*scale,y=Math.sin(a)*d;
   strip.push(q.bend(xy(origin,x*cs-y*sn,x*sn+y*cs),true))
  }
  path(g,strip,c)
 }
 g.restore()
}
function shock(g,q,front){
 const e=q.elapsed,h=q.h;
 if(e<0||e>h+24)return;
 const o=q.aim,at=q.bend(o),age=q.age,angle=q.m.angle,force=1-ease((e-2)/(h+11));
 if(!front){
  if(q.power){
   ring(g,q,o,10+e*2.5,.74,angle,paper,2,1.5,q.power);
   ring(g,q,o,13+e*2.5,.74,angle,ink,.65,1.7,q.power);
   ring(g,q,o,17+e*2.5,.74,angle,heat,.65,1.2,q.power*.8)
  }
  if(!q.fx)return;
  g.save();g.globalAlpha=force;
  for(let j=0;j<52;j++){
   const a=angle+(rnd(37+j)-.5)*tau;
   const len=(j%3?25:50)+rnd(921+j)*41;
   const inner=polar(at,a,5+age*2.2);
   const end=polar(at,a,len+age*3);
   const v=(.24+rnd(j+63)**3*2.8)*(1-.45*age/17);
   path(g,[inner,polar(at,a-.035*v,len*.34+age*2),end,polar(at,a+.006,len*.55+age*2)],j%5==0?ink:j%3?paper:heat);
  }
  g.restore();
  ring(g,q,o,24+3*e,.27,angle-.12,paper,5,.08,force);
  ring(g,q,o,27+3*e,.29,angle-.12,ink,1.8,.42,force*.93);
  return
 }
 if(!q.fx)return;
 g.save();
 g.globalAlpha=force;
 for(let j=0;j<17;j++){
  let a=j*tau/17+.21;
  if(Math.abs(Math.cos(a-angle))>.92)continue;
  const r=8+10*rnd(j+222);
  const l=polar(at,a,r+age*2.5);
  slash(g,l,polar(at,a,4+age*2),j%2?.46:.84,paper);
 }
 if(e<=2)disc(g,at,1.5,3.7,'#fffef5',angle);
 g.restore();
 // Seconds after contact: debris keeps its velocity as the body rolls away.
 g.save();g.globalAlpha=1-ease((e-h-4)/18);
 for(let j=0;j<43;j++){
  const a=angle+(rnd(j+10)-.48)*2.9,flight=e*.32+age*.68;
  const pos=polar(at,a,14+rnd(j+13)*12+(1.2+rnd(j*8)*4.1)*flight);
  pos[1]+=.046*flight*flight;
  if(pos[1]>140)continue;
  const len=.68+rnd(j+997)*2;
  slash(g,polar(pos,a,-len*2),polar(pos,a,len),len*.52,j%3?ink:paper);
 }
 g.restore()
}
function lines(g,q){
 const power=ease((q.elapsed+6)/6)*(1-ease((q.age+1)/12));
 g.save();g.globalAlpha=power;
 for(let j=0;j<84;j++){
  const o=q.aim,a=rnd(j+6)*tau,v=rnd(j+87),len=62+v*94+q.age*4;
  const outer=polar(o,a,241),inner=polar(o,a,len);
  slash(g,inner,outer,.4+1.9*rnd(j+796),j%3?'#fffdf4d6':'#161b20ce');
 }
 g.restore();
 const t=q.elapsed+9;
 if(t>0&&t<34){
  g.save();g.globalAlpha=(1-ease((t-10)/23))*.85;
  for(let j=0;j<30;j++){
   const x=99+12*rnd(33+j)-t*rnd(81+j)*2.65,y=141-Math.max(0,t*(1.85*rnd(j+42)-.068*t));
   slash(g,[x,y],[x+8*rnd(150+j),y+.8],rnd(11+j),j%3?ink:paper)
  }
  g.restore()
 }
}
export function draw(canvas,m,f,opt){
 const q=shot(m,f,opt.boost,opt.fx,opt.warp),g=canvas.getContext('2d',{alpha:false});
 g.save();
 g.lineJoin='round';g.lineCap='round';
 const s=canvas.height/q.height;
 g.translate(canvas.width*.5,canvas.height*.5);g.scale(s,s);
 if(q.fx)g.rotate((m.i%2?1:-1)*.025*q.focus);
 g.translate(-q.x,-q.y);
 scene(g,q);
 if(q.fx){lines(g,q);trails(g,q)}
 shock(g,q,false);
 // Ink drawing lasts a single exposure. Keep the actual point of contact readable.
 const neg=q.fx&&q.elapsed===2;
 if(neg){
  bar(g,0,0,320,165,'#090e16eb');
  g.save();g.globalCompositeOperation='lighter';
  shock(g,q,false);g.restore()
 }
 for(const [slot,mask] of q.layers)body(g,slot?q.b:q.a,q,mask);
 shock(g,q,true);
 if(neg){
  ring(g,q,q.aim,48,.33,q.m.angle,paper,6,.24,.75);
 }
 g.restore();
 return q
}

export {body as figure, path, disc, bar, slash, ramp, rnd};
