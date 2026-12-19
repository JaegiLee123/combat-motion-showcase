import {floorY} from './habitat.js?v=20261219_224021_gemini';
import {floorShade,release,droplets,wetEdges} from './contact.js?v=20261219_224021_gemini';
import {terrainArt,breakaway,spray,scars,surface} from './field.js?v=20261219_224021_gemini';
import {sourceFrame,prepare,jaw,landmark,abs,add,at,atan2,blend,clamp,cos,dist,hash,hypot,isMiss,opens,power,max,min,mix,PI,sin,smooth,windowed} from './rig.js?v=20261219_224021_gemini';
import {illustration,contactInk} from './ink.js?v=20261219_224021_gemini';
import {plates,body,near,rear,hurt,line,portrait,reaching} from './coat.js?v=20261219_224021_gemini';
export const W=768,H=432;
export const defaults=()=>({trail:true,warp:true,impact:true,wound:true});
const tau=2*PI;
function disc(g,p,w,h,color,rot=0){
 if(w<=0||h<=0)return;
 g.fillStyle=color;g.beginPath();g.ellipse(...p,w,h,rot,0,tau);g.fill()
}
function rect(g,p,w,h,c){g.fillStyle=c;g.fillRect(Math.round(p[0]),Math.round(p[1]),w,h)}
function gradient(g,p,r,a,b){
 let q=g.createRadialGradient(...p,0,...p,r);q.addColorStop(0,a);q.addColorStop(1,b);
 g.fillStyle=q;g.fillRect(p[0]-r,p[1]-r,r*2,r*2)
}
export {sourceFrame};
// Compose around the whole stage. The lens opens *before* a leap or crossing.
// Track the available landing area and both tail tips, including the dark key.
const cameras=new WeakMap();
function staging(s,frames){
 if(cameras.has(s))return cameras.get(s);
 let bounds=frames.map((pair,f)=>{
  let left=1e4,right=-1e4,top=1e4,bot=-1e4;
  for(let c of pair){
   function include(p,r,hh=r){
    left=min(left,p[0]-r);right=max(right,p[0]+r);top=min(top,p[1]-hh);bot=max(bot,p[1]+hh)
   }
   include(c.head,c.i?78:56,c.i?72:59);include(c.shoulder,67);include(c.hip,65);
   for(let p of c.tail)include(p,19);
   include(c.tail.at(-1),c.i?36:23);
   for(let p of c.feet)include(p,34,27);
   for(let l of c.limbs){include(l.knee,28);include(l.wrist,25)}
  }
  let [a,b]=pair,mid=(a.x+b.x)*.5;
  const look=clamp((a.speed+b.speed)*7,-64,70);
  let pref=mid*.65+(left+right)*.175+look;
  const high=max(a.up,b.up),grip=max(a.lock||0,b.lock||0);
  const leap=max(a.air,b.air),slide=max(a.side,b.side);
  let tight=max(grip,slide*.82,high*.67);
  let base=.763+.167*tight-.052*leap;
  // A little breathing room between the push onto the hold and the release.
  if(['mane','heels','slip','clinch','limp'].includes(s.id))base+=.047*grip;
  const longShot=1-smooth((right-left),730,980);
  base-=.046*max(a.running,b.running)*(1-tight)*longShot;
  if(s.id==='vault'){
   const hold=windowed(f,-60,-20,105,166);
   pref=mix(pref,-154,hold*.8);base-=hold*.137;
  }
  if(s.id==='pass')base-=.078*windowed(f,54,91,187,232);
  if(s.id==='chase'){
   base-=.111*windowed(f,30,74,245,291);
   pref+=29*windowed(f,57,81,220,274);
  }
  if(s.id==='mane'||s.id==='limp'||s.id==='warning'){
   let stage=s.id==='mane'?windowed(f,148,202,283,320):s.id==='limp'?windowed(f,130,200,380,432):windowed(f,226,284,393,447);
   base-=.092*stage;pref+=(s.id==='limp'?-1:1)*(s.id==='mane'?113:75)*stage
  }
  if(s.id==='rush')base+=.14*windowed(f,99,123,136,203);
  if(s.id==='warning')pref+=30*windowed(f,262,296,356,378);
  let z=min(base,632/(right-left),343/(bot-top));
  return {left,right,top,bot,z,pref,high,slide}
 });
 let follow=bounds.map((v,f)=>{
  let cx=0,z=0,weight=0,ground=0;
  for(let j=-26;j<=30;j+=2){
   let q=bounds[clamp(f+j,0,s.n-1)],w=1-abs(j-2)/30;
   weight+=w;z+=w*q.z;cx+=q.pref*w;
   ground+=w*(305+22*q.high-18*q.slide+(s.id==='vault'?22*windowed(f+j,-60,-5,109,155):0))
  }
  z/=weight;cx/=weight;ground/=weight;
  let safe=z;
  for(let j=-16;j<=18;j+=2){
   const q=bounds[clamp(f+j,0,s.n-1)];
   safe=min(safe,667/(q.right-q.left)+.0014*abs(j),354/(q.bot-q.top)+.0019*abs(j))
  }
  return {...v,cx,z:safe,ground}
 });
 cameras.set(s,follow);return follow
}
export function lens(s,frames,t,f,fx){
 const v=staging(s,frames)[t];
 let {cx,z,ground}=v,flash=0,rot=0,knock=0;
 for(let e of s.events){
  const u=f-e.f,w=power[e.type];if(!w||u< -17||u>29)continue;
  if(fx.warp){
   let hit=w*windowed(u,-10,1,4,23);
   z*=1+.092*hit;
   const a=frames[e.f][e.side],prev=frames[max(e.f-4,0)][e.side];
   const k=(e.type==='kick'?2:0)+e.far;
   const p=jaw(e)?a.head:e.type==='ram'?a.shoulder:a.feet[k];
   const q=jaw(e)?prev.head:e.type==='ram'?prev.shoulder:prev.feet[k];
   const dx=p[0]-q[0]+a.d*14,dy=p[1]-q[1];
   const amp=1/max(12,hypot(dx,dy));
   const kick=u<0?0:w*max(0,1-u/16)**2;
   // Single, directional impulse, counter-swing, settle. Follow the limb
   // across a side swap. Do not introduce a second shake during the hold.
   let impulse=kick*cos(u*.65-.76);
   rot+=.007*hit*a.d+impulse*.0045*dx*amp;knock+=hit;
   cx+=impulse*7.85*dx*amp;
   ground-=impulse*6.7*dy*amp+kick*1.78*sin(u*.61);
  }
  if(fx.impact&&u>=0&&u<4)flash=max(flash,(1-u/4)*w)
 }
 // 28-pixel clearance, including anticipation, FX hold and catch-up frames.
 z=min(z,683/(v.right-v.left),356/(v.bot-v.top));
 cx=clamp(cx,v.right-353/z,v.left+353/z);
 ground=clamp(ground,36-v.top*z,395-v.bot*z);
 return {cx,ground,z,rot,flash,knock}
}
function fog(g,pt,j,t,w,water,d){
 let r=hash(6*j+22),v=hash(8*j+371),x=pt[0]+d*((v-.5)*52-t*(2-r)*.94)*w;
 let y=pt[1]-1-t*(.34+r)*w;
 if(water){
  let dy=t*(-2.5-6*r)*w+.26*t*t;
  if(dy<=0)line(g,j%2?'#e4fff6':'#6ccdd8',1.36+w,[[x,pt[1]+dy],[x+d*2,pt[1]+dy+4.6]])
 }else{
  let rad=(2+12*r+t*.53)*w;
  disc(g,[x,y],rad*1.35,rad*1.08,j%3===0?'#d0dedb':'#a5bac4');
  if(t<19)rect(g,add([x,y],w*t*2*(v-.5),(-1.8-r*2)*t+.165*t*t),2,2,'#1e343d')
 }
}
function dust(g,data,s,t){
 for(let e of data.stamps){
  let u=t-e.f;if(u<0||u>35)continue;
  g.globalAlpha=(s.water?.91:.23)*(1-u/36)**1.52;
  for(let j=0;j<(s.water?19:9);j++)fog(g,e.pt,j+e.f,u,e.w,s.water,e.d)
 }
 g.globalAlpha=1;
}
// Offset inks ride the recent path, only on the final burst of travel.
// Limit the history at a reversal even during a held impact frame.
function shard(g,A,B,w,c){
 let r=w/max(.1,dist(A,B)),nx=(B[1]-A[1])*r,ny=(A[0]-B[0])*r;
 g.beginPath();g.moveTo(A[0]-nx,A[1]-ny);g.lineTo(...B);
 g.lineTo(A[0]+nx,A[1]+ny);g.closePath();g.fillStyle=c;g.fill()
}
// Draw the outer contour of a taper following sampled screen-independent paths.
// The head has opacity; the tail fades into the previous position of the limb.
function ribbon(g,points,size,alpha,color,round=0){
 if(size<=.02||alpha<.012||points.length<2)return;
 let a=points[0],b=points.at(-1),n=points.length-1;
 if(dist(a,b)<1.4)return;
 const tint=g.createLinearGradient(...a,...b);
 tint.addColorStop(0,color+'00');tint.addColorStop(.37,color+'83');
 tint.addColorStop(.75,color+'ec');tint.addColorStop(1,color+'ff');
 g.save();g.globalAlpha*=clamp(alpha);
 g.beginPath();g.moveTo(...a);
 const back=[];
 for(let j=1;j<=n;j++){
  let v=points[j-1],p=points[j],w=points[min(n,j+1)],t=j/n;
  let mag=size*(round?sin(t*PI*.94)**.61:t**.78)/max(.01,dist(w,v));
  let x=(w[1]-v[1])*mag,y=(v[0]-w[0])*mag;
  g.lineTo(p[0]+x,p[1]+y);back.push([p[0]-x,p[1]-y])
 }
 for(let i=back.length-1;i>=0;i--)g.lineTo(...back[i]);
 g.closePath();g.fillStyle=tint;g.fill();g.restore()
}
export function chargeTrace(s,data,t,c){
 const track=data.frames,hip=c.d*c.speed>0?'hip':'shoulder',steps=[];
 let dir=Math.sign(c.speed);
 if(!dir||c.turn>.09||c.side>.28||c.up>.25)return steps;
 let len=c.air>.2?25:20;
 for(let j=t;j>=max(0,t-len);j--){
  const q=track[j][c.i];
  if(q.speed*dir<=0||q.d!==c.d||q.turn>.09||q.side>.28)break;
  steps.push(q)
 }
 if(steps.length<4)return [];
 const prev=steps[min(6,steps.length-1)];
 const amount=smooth(abs(c.x-prev.x)*6/min(6,steps.length-1),18,39);
 if(amount<.04)return [];
 return [
  {u:-22,width:8.1,span:1,offset:-22,limb:hip},
  {u:4,width:13.8,span:.91,offset:-20,limb:hip},
  {u:24,width:6.6,span:.98,offset:-22,limb:hip},
  {u:-42,width:1.48,span:.71,offset:15,limb:hip}
 ].map(({u,width,span,offset,limb},k)=>{
  let list=steps.slice(0,Math.max(4,Math.round(steps.length*span)));
  const points=list.map((q,j)=>{
   const v=j/list.length;
   return add(q[limb],dir*(offset-15),u*(1+.12*v)+3.6*v*sin(.22*q.f+2*k))
  }).reverse();
  return {points,width,amount:amount*(.85+.15*sin(k*2.71+.174*t)),c,dir}
 })
}
function momentum(g,s,data,t){
 if(t<4)return;
 for(const c of data.frames[t]){
  const a=chargeTrace(s,data,t,c);
  const pal=c.i?['#421127','#fb1244','#ff654c','#fff2bc']:['#032351','#005dfe','#05c8fc','#defeff'];
  for(let k=0;k<a.length;k++){
   const {points:pts,width:w,amount:m,dir}=a[k];
   ribbon(g,pts,w*1.16,.78*m,pal[0],1);
   ribbon(g,pts,w,.92*m,pal[1],1);
   const mid=pts.map(p=>add(p,0,-w*.32));
   ribbon(g,mid,w*.47,.95*m,pal[2],1);
   ribbon(g,mid.map(p=>add(p,0,-w*.21)),w*.12+.44,.95*m,pal[3],1);
   if(k>1)continue;
   for(let v=0;v<3;v++){
    const q=hash(21*v+10*k+7),u=(k?1:-1)*(18+q*13);
    const tip=pts.slice(0,Math.floor(pts.length*(.56+v*.14)));
    ribbon(g,tip.map(p=>add(p,0,u)),v===0?1.7:1.14,.9*m,pal[2+v%2],1);
   }
  }
 }
}
// Negative space around the two profiles catches the first three frames of a
// heavy blow. The key pose and both faces are always drawn over these wedges.
function shockInk(g,e,u){
 const w=power[e.type];
 if(u<0||u>=11||w<.63)return;
 const ram=e.type==='ram',fade=(1-u/11)**2,side=e.dir,x=e.pt[0],y=e.pt[1];
 const scale=(ram?1.17:jaw(e)?.77:1)*w;
 const n=ram?23:15;
 g.save();
 for(let j=0;j<n;j++){
  let a=(j/n)*tau+hash(67*j+e.f)*.24+e.side*.7,r=hash(j*37+e.f+9),h=hash(j+55);
  let d=(94+79*h+u*8)*scale;
  const A=at([x,y],d*(.21+.22*h+u*.056),0,a),B=at([x,y],d,0,a);
  let width=(2.1+8*r)*scale;
  g.globalAlpha=.84*fade;
  shard(g,A,B,width*1.42,'#0a1226');
  g.globalAlpha=.87*fade;
  shard(g,A,B,width,(j%4===2?(cos(a)>0?'#ff3951':'#00bbff'):'#fff4d3'));
  if(j%3)shard(g,add(A,side*5,1.5),add(B,side*11,1),width*.19,'#ecfaff')
 }
 g.restore()
}
function scree(g,s,f){
 if(s.biome!=='crag')return;
 for(let [begin,k,x] of s.signals){
  if(k!=='burst')continue;
  const t=f-begin;
  if(t<0||t>=73)continue;
  for(let j=0;j<55;j++){
   let v=hash(j*533+begin),h=hash(7*j+17),lag=t-7*h;
   if(lag<0)continue;
   let dir=j%2?1:-1;
   if(s.shelf&&begin>280)dir=j%4?1:-1;
   let dx=dir*(4+v*8),dy=3.5+11*h;
   let age=min(lag,dy/.3),y0=s.shelf&&begin>280?50:0;
   let u=lag-age;
   const u1=clamp(1-u/21);
   let px=x+dx*(2+age+min(u,20)*.24),py=y0-dy*age+.3*age*age-abs(sin(u*.26))*14*u1;
   let m=2.5+hash(13*j+7)*5.7;
   g.globalAlpha=clamp(1-(lag-29)/38);
   if(age<16){
    shard(g,[px,py],[px-3*dx,py+3*(dy-.6*age)],m*.53,'#fff0c3')
   }
   g.save();g.translate(px,py);g.rotate(hash(j+11)+age*.22+min(18,u)*.13);
   shard(g,[-m,0],[m*1.13,-m*.29],m*.94,'#120d23');
   shard(g,[-m*.69,-m*.32],[m*.9,-m*.26],m*.48,'#ad8a90');
   g.restore()
  }
  g.globalAlpha=1
 }
}
function streaks(g,s,data,t){
 for(const e of data.impacts){
  let a=t-e.f;
  if(a< -8||a>10||e.type==='ram'||e.type==='bluff'||e.type==='bite'||e.type==='wrap'||e.type==='catch'||e.type==='block')continue;
  let k=(e.type==='kick'?2:0)+e.far,pts=[];
  for(let l=max(0,t-7);l<=t;l++){
   const p=data.frames[l][e.side].feet[k];
   if(pts.length>1){
    let [x,y]=pts.at(-2),[v,w]=pts.at(-1);
    if((v-x)*(p[0]-v)+(w-y)*(p[1]-w)<0)pts=[];
   }
   pts.push(p)
  }
  if(pts.length<2||dist(pts[0],pts.at(-1))<22)continue;
  const alpha=(1-abs(a)/11)*(isMiss(e)?.45:1);
  for(let l=1;l<pts.length;l++){
   let u=l/pts.length;g.globalAlpha=alpha*.49*u;
   shard(g,pts[l],pts[l-1],22*u,'#060814');
   line(g,e.side?'#ff2550':'#07c2ff',32*u,[pts[l-1],pts[l]]);
   if(l%2===0)disc(g,pts[l],12,10,e.side?'#ffdfa5':'#ffac44');
   for(let j=0;j<3;j++){
    g.globalAlpha=alpha*u*.88;
    line(g,'#fff5d2',u*2.4,[add(pts[l-1],e.dir*j*6,-5-j*2),add(pts[l],e.dir*j*6,-5-j*2)])
   }
  }
 }
 g.globalAlpha=1
}
function strikeLight(g,e,u){
 let w=power[e.type],q=e.pt;if(jaw(e))w*=.68;
 if(!w||u<0||u>17)return;
 g.save();g.globalCompositeOperation='lighter';
 let fade=(1-u/18)**2;
 if(u<6){
  g.globalAlpha=fade*w*.57;
  gradient(g,q,38+u*2.7,'#ffb64e','#ff572000');
  for(let j=0;j<6;j++){
   let a=PI*j/3+.22;
   line(g,'#fff8c8',max(.7,3-u*.37),[at(q,4,0,a),at(q,w*(j%3?28:54)*(1+u*.06),0,a)])
  }
 }
 for(let j=0;j<26;j++){
  let a=hash(j*8+e.f)*tau,r=hash(j+16),d=(7+u*(2+6*r))*(.4+w);
  g.globalAlpha=fade*(.26+w*.59);
  let p=at(q,d,u*u*.082,a);
  line(g,j%2?'#ffbd5c':'#fce6bc',1.1+1.3*r,[p,at(p,r*7+5,0,a)])
 }
 g.restore()
}
// Ballistic droplets use the contact point at onset. Satellites settle and darken
// independently while the wounds follow the moving cheek, shoulder or ribs.
const scatterPaths=new WeakMap();
export function splashes(e,s){
 if(scatterPaths.has(e))return scatterPaths.get(e);
 const out=[],n=e.type==='swat'?15:24,w=power[e.type];
 if(!opens(e))return out;
 for(let j=0;j<n;j++){
  const seed=e.f*111+j,r=hash(seed),b=hash(seed+76),v=hash(seed+21);
  const dx=e.dir*(2.5+2.7*r)*(v-.29)*1.37*w,dy=(-2.3-5.9*b)*w;
  // Intersect the first surface that moves underneath this individual drop.
  // Once it is down, carry the stain with the broken slab.
  let fall=0;
  const gap=u=>e.pt[1]+u*dy+.198*u*u-floorY(s,e.pt[0]+u*dx,e.f+u);
  while(fall<100&&gap(fall)<0)fall++;
  if(fall>0){
   let a=fall-1;
   for(let i=0;i<10;i++){let m=(a+fall)*.5;if(gap(m)<0)a=m;else fall=m}
  }
  out.push({j,w,r,b,v,dx,dy,fall})
 }
 scatterPaths.set(e,out);return out
}
function blood(g,e,t,s,groundPass){
 if(!opens(e))return;
 let u=t-e.f;if(u<0)return;
 for(const {j,w,r,b,v,dx,dy,fall} of splashes(e,s)){
  const grounded=u>=fall;
  if(grounded!==groundPass||grounded&&s.water)continue;
  let m=min(u,fall),x=e.pt[0]+m*dx,y=e.pt[1]+m*dy+.198*m*m;
  let color=j%3?'#970c17':'#d42323';
  if(grounded){
   const slope=atan2(floorY(s,x+5,t)-floorY(s,x-5,t),10);
   disc(g,[x,floorY(s,x,t)-1+(b-.5)*11],(1.4+5*v)*w,1.5*w,u-fall>54?'#4d1619c4':'#7f0f1be6',slope)
  }else{
   line(g,color,.8+2.45*r,[add([x,y],-dx*min(.93,u),-(dy+.396*m)*min(1,u)),[x,y]]);
   if(j%4===0)disc(g,[x,y],1.45,1.52,'#ec3b26')
  }
 }
}
// The initial spray is synchronized with the rendered bite (not the slowed pose).
// Secondary beads inherit the closing jaw's position when they are released.
export function jawFX(data,e,f,fx){
 let elapsed=f-e.f;
 if(!jaw(e)||elapsed<0||elapsed>e.hold+44)return [];
 const parts=[],d=e.dir;
 const start=landmark(data.frames[e.f][e.side],'muzzle');
 if(elapsed<30){
  for(let j=0;j<35;j++){
   const z=e.f*193+j,u=hash(z),v=hash(z+27),k=hash(z+59);
   const age=elapsed+1;
   let a=-1.06+(v-.52)*1.17+(j%5===2?-1.23:0),speed=3.2+7*u;
   const vx=d*cos(a)*speed,vy=sin(a)*speed;
   const tip=add(start,vx*age,vy*age+.218*age*age);
   if(tip[1]>floorY(data.scene,tip[0],f)||elapsed>18+k*12)continue;
   let m=clamp(1.13-elapsed/29,.18,1)*(.68+1.75*k);
   const back=add(tip,-vx*(.4+k),-(vy+.436*age)*(.4+k));
   parts.push({tip,back,m,v})
  }
 }
 for(let j=0;j<e.hold+5;j+=5){
  let age=elapsed-j;if(age<0||age>35)continue;
  let t=sourceFrame(data.scene,e.f+j,fx),p=landmark(data.frames[t][e.side],'muzzle');
  let sc=hash(8*j+e.f),delta=hash(j+33);
  let tip=add(p,d*(sc-.44)*age*1.8,7+.196*age*age+delta*age);
  if(tip[1]>floorY(data.scene,tip[0],f)+1)continue;
  parts.push({tip,back:add(tip,d*(.4-sc),-3-.25*age),m:1.2+sc,v:delta})
 }
 return parts
}
function biteFX(g,data,e,f,t,fx){
 if(f<e.f||f>e.f+e.hold+44)return;
 const u=f-e.f,p=landmark(data.frames[t][e.side],'muzzle');
 if(u<11){
  g.save();g.globalAlpha=.84*(1-u/12);
  gradient(g,p,41+u*2,'#db0c23b0','#b1001510');
  for(let j=0;j<11;j++){
   let a=j*2.399+e.f,tip=at(p,(15+hash(j+e.f)*29)*(1+.071*u),0,a);
   let l=at(p,4,-3,a),r=at(p,2,4,a);
   g.beginPath();g.moveTo(...tip);g.lineTo(...l);g.lineTo(...r);g.closePath();g.fillStyle=j%2?'#a70318':'#f23229';g.fill()
  }
  g.restore()
 }
 if(u<e.hold){
  const v=Math.sin(u*.55);
  line(g,'#570314',4,[p,add(p,e.dir*4,9+2*v),add(p,e.dir*2,14+3*v)]);
  line(g,'#f02724',2,[p,add(p,e.dir*4,9+2*v)])
 }
 for(const {tip,back,m,v} of jawFX(data,e,f,fx)){
  line(g,'#4b0613',m*1.6,[back,tip]);line(g,v<.33?'#f32727':'#c40718',m,[back,tip]);
  disc(g,tip,m*.97,m*.94,'#c8091d');
  if(v>.68)rect(g,tip,1.5,1.4,'#ff6756')
 }
}
// Only the loose end of a striking limb can pass over the other outline.
// A resting guard, the far arm of a hold and a missed paw stay on their plane.
export function actionOverlaps(s,t,pair,front){
 const layers=[];
 for(const e of s.events){
  const a=pair[e.side],k=(e.type==='kick'?2:0)+e.far;
  const push=e.type==='swat'||e.type==='rake'||e.type==='kick';
  const hook=e.type==='hook'&&!k;
  const guard=e.type==='block'&&e.to==='muzzle';
  if(!push&&!hook&&!guard)continue;
  const far=!!(k%2);
  if(!far&&e.side===front&&k===0)continue;
  if(!push&&a.lock>.01)continue;
  let m=windowed(t,e.f-(far?9:13),e.f-3,e.f+e.hold+3,e.f+e.hold+(far?12:16));
  m*=smooth(a.hand[k],.05,.52);
  if(m>.001)layers.push({a,k,m});
 }
 return layers
}
// Each depth exchange rides an actual pass of the muzzle or near paw.
// Key before the jaws close; leave this plane only as the mouths separate.
const crossings={
 vault:[140,148,259,267],mane:[110,118,275,280],
 heels:[83,92,193,201],slip:[121,130,230,239],
 reversal:[83,93,203,212]
};
export function profileWeight(s,e,t){
 const range=e.side?[271,278,364,376]:crossings[s.id];
 return range?windowed(t,...range):windowed(t,e.f-19,e.f-13,e.f+e.hold+13,e.f+e.hold+21)
}
export function init([face,turn,land,parts,pelt,trunk,falls,crag,plain,scrub,pads],make){
 const shadow=floorShade(make);
 const backdrop=terrainArt([land,falls,crag,plain,scrub],make);
 let paint=illustration(make),insert=contactInk(make);
 let cells=plates(face,turn,make,parts,pelt,trunk,pads);
 let matte=make(W,H),m=matte.getContext('2d'),shade=m.createRadialGradient(W/2,H*.53,137,W/2,H/2,441);
 shade.addColorStop(0,'#100e1d00');shade.addColorStop(.75,'#09061728');shade.addColorStop(1,'#0c0c1d7e');m.fillStyle=shade;m.fillRect(0,0,W,H);
 return function draw(g,s,f,fx=defaults()){
  let data=prepare(s);
  f=clamp(Math.floor(f),0,s.n-1);
  let t=sourceFrame(s,f,fx),pair=data.frames[t];
  let cam=lens(s,data.frames,t,f,fx);
  g.save();g.lineCap='round';g.lineJoin='round';g.imageSmoothingEnabled=false;
  backdrop.paintPlate(g,s,f,cam);
  g.save();g.translate(W/2,cam.ground);g.rotate(cam.rot);g.scale(cam.z,cam.z);g.translate(-cam.cx,0);
  backdrop.scatter(g,s,t,cam,pair);breakaway(g,s,f,cam,false);
  scars(g,s,data,t,cam);spray(g,s,f,false);
  for(let c of pair)shadow(g,s,c,t);
  release(g,s,data,t);
  if(fx.wound)for(let e of data.impacts)blood(g,e,t,s,true);
  dust(g,data,s,t);
  const front=(s.id==='rush'||s.id==='vault')?0:s.front??1;
  const order=[pair[1-front],pair[front]];
  if(fx.trail){momentum(g,s,data,t);streaks(g,s,data,t)}
  if(fx.impact)for(let e of data.impacts)shockInk(g,e,f-e.f);
  scree(g,s,f);
  droplets(g,s,data,t,true);
  for(const c of order){
   if(c===order[1])backdrop.objects(g,s,t,cam,pair,1);
   paint(g,c,q=>{
   rear(q,c);
   body(q,c,cells);
   near(q,c);
   if(fx.wound)hurt(q,c);
  },false,s.water)}
  // A victim's face is drawn between the far arm and the attacker's muzzle.
  // A short moving matte prevents doubled faces when the animals separate.
  for(let e of s.events){
   if(e.type!=='bite'||e.to!=='neck')continue;
   const weight=profileWeight(s,e,t);
   if(!weight)continue;
   for(const c of [pair[1-e.side],pair[e.side]]){
    insert(g,c,'head',weight,q=>{
     portrait(q,c,cells);
     if(fx.wound)hurt(q,c,'face');
    })
   }
  }
  if(s.id==='tower'){
   // The near cheek rides over the wrapping elbow. Active striking paws
   // are still painted last, including the far animal's counter.
   let c=pair[0];
   const w=windowed(t,109,117,219,229);
   if(w)insert(g,c,'head',w,q=>{
    portrait(q,c,cells);if(fx.wound)hurt(q,c,'face');
   },q=>reaching(q,pair[1],0))
  }
  for(let {a,k,m} of actionOverlaps(s,t,pair,front)){
   insert(g,a,k,m,q=>{
    reaching(q,a,k);
    if(fx.wound&&k===0)hurt(q,a,'limb')
   })
  }
  backdrop.nearField(g,s,t,cam,pair);
  if(s.water){surface(g,s,cam,pair,f);wetEdges(g,s,data,t,pair);spray(g,s,f,true)}
  breakaway(g,s,f,cam,true);
  droplets(g,s,data,t,false);
  for(let e of data.impacts){
   if(fx.impact)strikeLight(g,e,f-e.f);
   if(fx.wound)blood(g,e,t,s,false);
   if(fx.wound&&jaw(e))biteFX(g,data,e,f,t,fx)
  }
  g.restore();g.drawImage(matte,0,0);
  if(cam.flash>0){
   g.fillStyle='rgba(255,230,182,'+(cam.flash*.14)+')';g.fillRect(0,0,W,H)
  }
  g.restore();return {cam,pair,t}
 }
}
