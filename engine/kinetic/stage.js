import {paintPair,oval,path,line,ink,light} from './armor.js?v=20261219_224021_gemini';
import {sat,mix,lerp,ease} from './motion.js?v=20261219_224021_gemini';
const tau=Math.PI*2;
const random=i=>{const q=Math.sin(i*147.431+1.9)*73029.517;return q-Math.floor(q)};
function gradient(g,y1,y2,...cols){
 const f=g.createLinearGradient(0,y1,0,y2);cols.forEach((c,i)=>f.addColorStop(i/(cols.length-1),c));return f
}
function horizon(){
 const plate=document.createElement('canvas');plate.width=2400;plate.height=780;
 const g=plate.getContext('2d');g.scale(6,6);
 g.fillStyle=gradient(g,0,120,'#132137','#464264','#b76563','#ffad69','#ffeb9e');g.fillRect(0,0,400,130);
 const halo=g.createRadialGradient(244,70,5,244,70,65);halo.addColorStop(0,'#ffcc6ceb');halo.addColorStop(1,'#ff553700');
 g.fillStyle=halo;g.fillRect(155,0,180,126);
 oval(g,'#ffe5aa',244,74,17.5);
 for(let j=0;j<42;j++){
  const x=random(j)*400,y=random(j+55)*87,w=random(j+22)*51+9;
  path(g,j%3?'#ffe39b40':'#703e5860',[x,y,x+w,y-1.35,x+w*.7,y+.65,x+w*.2,y+.5,x+w*.03,y+1.1])
 }
 for(let r=0;r<3;r++){
  let x=0;
  for(let j=0;x<400;j++){
   const a=j+r*71,h=24*random(a)+12-r*4,w=4+random(a+23)*12,y=115-h+r*1.1;
   g.fillStyle=['#8b5264','#523f5a','#232742'][r];g.fillRect(x,y,w,130-y);
   g.fillRect(x+.5,y-2,w*.5,3);if(a%4===1)g.fillRect(x+1,y-7,.34,6);
   g.fillStyle='#fff0ac88';
   for(let k=0;k<4;k++)if(random(100+k+a)>.52)g.fillRect(x+1.4,y+2+k*3,w*.3,.4);
   x+=w-.08
  }
 }
 for(const x of [94,157,272,340]){
  line(g,'#45314a',1.3,[x,121],[x,65]);line(g,'#45314a',1.4,[x-19,74],[x+30,72]);
  line(g,'#45314a',.42,[x-16,74],[x,65]);line(g,'#45314a',.43,[x,65],[x+29,72]);
  line(g,'#45314a',.28,[x+18,73],[x+18,84]);line(g,'#45314a',.8,[x+17.5,84],[x+18.5,84]);
 }
 return plate
}
function environment(g,sky,cam,f){
 const par=.78*(cam.x-200);
 g.drawImage(sky,par,cam.y*.33-23,400,130);
 g.fillStyle=gradient(g,116,153,'#403848','#3f394a','#24283c','#101932');g.fillRect(-120,116,620,120);
 g.lineCap='butt';
 for(let x=-20;x<460;x+=36){
  const v=x+par*.54;
  path(g,'#151a2e',[v-1.5,116,v-1.2,55,v+.4,54,v+2,116]);
  line(g,'#ffbb7595',.4,[v+1.1,116],[v+.4,59]);
  line(g,'#171f33',2,[v,61],[v+22,36]);
  for(let i=0;i<4;i++)line(g,'#ffe6ae',.66,[v+1,62+i*1.4],[v+1,63+i*1.4]);
 }
 for(const y of [96,108,115]){
  line(g,'#202338',y===115?3.6:1,[-60,y],[500,y]);
  line(g,'#f2986388',.4,[-60,y-1],[500,y-1])
 }
 for(let j=0;j<7;j++){
  const y=116+j*j*1.15;
  line(g,'#f8c28545',.16,[-50,y],[490,y])
 }
 for(let j=-24;j<32;j++){
  const x=200+j*11;
  line(g,'#ffc48935',.24,[x,116],[x+j*33,186])
 }
 path(g,'#ffac6150',[210+par,116,266+par,116,360+par,185,198+par,185]);
 for(let i=0;i<77;i++){
  const x=random(i*4)*390,y=random(i+50)*33+117;
  line(g,'#fff4bf39',.18,[x,y],[x+random(i)*17,y])
 }
 for(let i=0;i<50;i++){
  const x=(random(i+400)*380+.05*f)%380,y=random(i+2)*80+43-.04*f;
  oval(g,i%3?'#ffd4828a':'#fffad0',x,y,.065+random(i)*.16)
 }
}
// A fixed world-space boundary makes lateral pressure legible as the camera pans.
function boundary(g){
 g.save();g.translate(291,0);
 path(g,ink,[0,141,2,48,8,44,34,51,34,149,8,145]);
 path(g,'#402937',[2,140,4,51,8,48,9,144]);
 for(let j=0;j<5;j++){
  const y=55+j*17;
  path(g,'#bb5a3d',[2,y,8,y-3,8,y+4,2,y+7],ink,.35);
  line(g,'#ffba77',.65,[2,y],[8,y-3]);
 }
 line(g,'#ffc483',.7,[0,141],[2,48]);
 for(let j=0;j<8;j++)line(g,'#724655',1,[10,50+j*12],[33,60+j*12]);
 path(g,'#e8754878',[-40,146,1,141,9,145,-35,150]);
 g.restore();
}
function limits(s){
 const pts=s.poses.flatMap(p=>[p.hip,p.head,...p.fists,...p.elbows,...p.knees,...p.feet,...p.ankles,...p.shoulders]);
 let l=Infinity,r=-Infinity,u=Infinity,d=144;
 for(const [x,y] of pts){l=Math.min(l,x-6);r=Math.max(r,x+6);u=Math.min(u,y-6);d=Math.max(d,y+4)}
 for(const p of s.poses){
  u=Math.min(u,p.head[1]-14);l=Math.min(l,p.head[0]-15);r=Math.max(r,p.head[0]+15)
 }
 return {l,r,u,d,x:(l+r)*.5,y:(u+d)*.5}
}
function camera(c,frames){
 const boxes=frames.map(limits);
 return boxes.map((b,f)=>{
  let x=0,y=0,h=0,w=0;
  for(let j=-10;j<=10;j++){
   const a=boxes[Math.min(boxes.length-1,Math.max(0,j+f))],k=11-Math.abs(j);
   x+=a.x*k;y+=a.y*k;h+=Math.max(a.d-a.u,(a.r-a.l)/2)*k;w+=k
  }
  x/=w;y/=w;
  const boost=Math.max(...c.beats.map(([at,type,p])=>p*ease((f-at+12)/12)*(1-ease((f-at-5)/23))));
  // Hand the camera from the full action to the impact and back.
  const pull=c.i===9?1.16-.14*ease((f-79)/10):1;
  h=(h/w+12+(c.i%3)*2)*pull+6*(1-ease(f/22))-boost*10;
  h=Math.max(65,h,b.d-b.u+8,(b.r-b.l)/2+6);
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  x=clamp(x,b.r-h+4,b.l+h-4);y=clamp(y,b.d-h*.5+3,b.u+h*.5-3);
  return {x,y,h}
 })
}
function floorShadow(g,p){
 const lift=Math.max(0,137-Math.max(...p.feet.map(x=>x[1]),p.hip[1]));
 oval(g,'#0a0a20a8',p.hip[0],140.9,Math.max(6,28-lift*.48),1.95);
 for(const [x,y] of [...p.feet,p.hip,p.head])if(y>122)oval(g,'#060b1bba',x,141,10.6,1.04)
}
function impact(g,o,age,p,type){
 const floor=type==='floor'||type==='roll'||type==='slide';
 if(age<0||age>22)return;
 const [x,y]=o,u=age/21;
 g.save();g.translate(x,y);
 g.globalAlpha*=1-ease(u);
 if(type==='tap'){
  if(age>=10){g.restore();return}
  for(const d of [-2.8,-2.18,-1.55]){
   const tip=l=>[l*Math.cos(d),l*Math.sin(d)];
   line(g,light,1-age*.083,tip(3+age*.61),tip(9+age*.43))
  }
  g.scale(1,.24);g.strokeStyle=light;g.beginPath();g.arc(0,0,6+age,0,Math.PI*2);g.lineWidth=.85;g.stroke();g.restore();return
 }
 if(type==='dash'||type==='tie'||type==='lift'){
  for(let i=0;i<9;i++){
   const a=i*2.4,r=3+age*.54;
   const dx=type==='dash'?-18-age*.9:r*Math.cos(a),dy=type==='lift'?age*.75:r*Math.sin(a);
   line(g,light,.38,[dx,dy],[dx*.6,dy*.7])
  }
  g.restore();return
 }
 if(floor){
  g.scale(1,.45);
  for(let k=0;k<2;k++){
   const r=10+age*(k?1.85:2.45);
   g.beginPath();g.ellipse(0,0,r,r*.29,0,0,tau);
   g.lineWidth=(2.15-2*u)*p;g.strokeStyle=k?'#ef9359':'#fff6cf';g.stroke()
  }
  for(let j=0;j<32;j++){
   const s=j%2?1:-1,v=random(j),rx=(v*56+14)*(.14+u)*s,ry=-Math.sin(u*2.45)*(random(j+40)*28+1);
   const size=(1.5+v*4)*p*(1-u*.67);
   path(g,j%3?'#f2aa67b0':'#fff6edad',[rx,ry,rx+s*size*2,ry-size,rx+s*size*1.7,ry+size,rx-s*size*2,ry+size*1.55]);
  }
 }else{
  if(type==='down')g.rotate(.9);
  if(age<6){
   const q=.72*(1-age/7);
   for(let i=0;i<10;i++){
    const a=i*2.4+1;g.save();g.rotate(a);
    path(g,i%2?light:'#ffcb4c',[0,0,6,-1.8*q,(12+random(i)*15)*q*p,.5,5,q*1.5]);g.restore()
   }
   oval(g,light,0,0,3.5*q);
  }
  for(let i=0;i<38;i++){
   const a=random(i)*tau,dx=Math.cos(a)*(11+random(i+21)*45),dy=Math.sin(a)*(12+random(i+3)*22);
   const r=.15+Math.pow(u,.66),x=dx*r,y=dy*r+u*u*10;
   path(g,i%3===1?'#ffb540':i%3===2?ink:light,[x,y,x-dx*.17,y-dy*.17,x+.56,y+.72])
  }
 }
 g.restore()
}
function rays(g,x,y,h,k,mono,seed){
 g.save();g.translate(x,y);
 for(let i=0;i<94;i++){
  const a=random(i+seed)*tau;
  const t=(.56+random(i+31+seed)*.68)*h;
  const w=(.12+random(i+49)*.81)*k;
  g.save();g.rotate(a);g.scale(1,.74);
  path(g,mono?ink:i%3?'#fffada68':'#151327ab',[t,-w,t*(1-.46*k),0,t*1.75,w]);g.restore()
 }
 g.restore()
}
function slash(g,c,scene,age,at,p,actor,type){
 if(age< -6||age>6)return;
 g.save();g.globalAlpha*=p*sat(1-Math.abs(age)*.14);
 const [x,y]=at,rad=c.i===0?47:36;
 const streak=actor===1?'#ff9961':'#47fcdc';
 g.translate(x,y);
 if(actor===1)g.scale(-1,1);
 if(c.exchange?type==='arc':(c.i===0||c.i===2)){
  g.scale(rad/47,c.i===0?1:-.65);g.rotate(.15);
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-5,-18,-67,-33,-60,-2);
  g.bezierCurveTo(-56,-22,-9,-10,0,0);
  g.fillStyle=actor===1?'#ffc38499':'#a0ffe699';g.fill();
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-12,-16,-65,-25,-59,-5);g.lineWidth=.65;g.strokeStyle=light;g.stroke()
 }else{
  if(c.i>=8)g.rotate(.92);
  for(let j=0;j<6;j++){
   const a=random(j)*8-4;
   path(g,j%2?light:streak,[0,0,-(random(j)*26+9),a,-4,a*.56]);
  }
 }
 g.restore()
}
export function director(canvas,cel){
 const g=canvas.getContext('2d',{alpha:false}),sky=horizon(),timeline=new Map();
 function track(c){
  if(!timeline.has(c)){
   const frames=Array.from({length:c.length},(_,i)=>cel(c,i));
   const cam=camera(c,frames);
   const hits=c.beats.map(([at,type,p,actor])=>{
    const s=frames[at],a=s.poses[0],b=s.poses[1];
    const anchor=['floor','roll','slide'].includes(type)?[b.hip[0],140]:
     type==='tap'?[b.fists[0][0]-3,140]:type==='dash'?a.feet[1]:type==='lift'?a.hip:type==='tie'?mix(a.hip,b.hip,.5):s.point;
    return {at,type,p,anchor,actor}
   });
   timeline.set(c,{frames,cam,hits})
  }
  return timeline.get(c)
 }
 function draw(c,f,fx=true){
  const {frames,cam,hits}=track(c),s=frames[f],{x,y,h}=cam[f],W=canvas.width,H=canvas.height;
  const e=hits.reduce((a,b)=>Math.abs(b.at-f)<Math.abs(a.at-f)?b:a);
  const age=f-e.at;
  const kick=fx&&age>=0?Math.exp(-age/3.5)*e.p:0;
  const mono=fx&&e.p>=.93&&age>=0&&age<2;
  const scale=H/h;
  g.setTransform(scale,0,0,scale,W*.5-scale*(x+.89*kick*Math.sin(age*4)),H*.5-scale*(y+.93*kick*Math.cos(age*3)));
  g.fillStyle=mono?'#fff9df':ink;g.fillRect(-300,-200,960,650);
  if(!mono)environment(g,sky,cam[f],f);
  if(!mono&&c.id==='breakout')boundary(g);
  if(fx&&age>-12&&age<10)rays(g,x,y,h,e.p*(1-Math.abs(age)/13),mono,f%3);
  for(const p of s.poses)floorShadow(g,p);
  if(fx&&age>=-4&&age<0&&e.p>=.52){
   for(const dt of [4,2]){
    g.globalAlpha=dt===2?.13:.055;paintPair(g,frames[Math.max(0,f-dt)],f-dt)
   }
   g.globalAlpha=1
  }
  paintPair(g,s,f);
  if(fx){
   if(e.type==='arc'||e.type==='line'||e.type==='down')slash(g,c,s,age,e.anchor,e.p,e.actor,e.type);
   for(const hit of hits)impact(g,hit.anchor,f-hit.at,hit.p,hit.type)
  }
  g.setTransform(1,0,0,1,0,0);
  const vignette=g.createRadialGradient(W/2,H*.47,H*.22,W/2,H*.5,H*1.16);
  vignette.addColorStop(0,'#09092000');vignette.addColorStop(1,'#02091bb8');
  g.fillStyle=vignette;g.fillRect(0,0,W,H)
 }
 return {track,draw}
}
