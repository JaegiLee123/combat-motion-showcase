import {stackKim} from './bat-depth.js?v=20261219_224021_gemini';
import {fingers} from './bat-uniform.js?v=20261219_224021_gemini';
import {drawDaggerAt} from './dagger-stage.js?v=20261219_224021_gemini';
import {ready,paintKim} from './average-art.js?v=20261219_224021_gemini';
import {drawBat,shade,warp,scatter} from './bat-stage.js?v=20261219_224021_gemini';
import {surface,court,post,poly,line,ring} from './bat-scene.js?v=20261219_224021_gemini';
import {night} from './dagger-scene.js?v=20261219_224021_gemini';
import {clamp,mix,win,ramp,R} from './average-math.js?v=20261219_224021_gemini';
import {between,xy,sub,norm,dot,projectKim} from './bat-rig.js?v=20261219_224021_gemini';
import {prepare,hard,strike,distance,scenes} from './duet-world.js?v=20261219_224021_gemini';
export {scenes};
const {PI,sin,cos,round,min,max,abs,floor}=Math;
export const defaultFX={stretch:true,warp:true,impact:true};
const W=480,H=270,FLOOR=231,stone='#142037',aqua='#76fffa',honey='#ffb056';
function stadium(){
 const c=surface(540,270),box=(ink,x,y,w,h)=>{c.fillStyle=ink;c.fillRect(round(x),round(y),w,h)};
 const sky=c.createLinearGradient(0,0,0,270);
 for(const [p,col]of [[0,'#080f25'],[.33,'#22345a'],[.55,'#915774'],[.81,'#2f454f'],[1,'#181d34']])sky.addColorStop(p,col);
 box(sky,0,0,540,270);
 for(let n=0;n<130;n++)box('#ffe2ad80',(n*73)%539,(n*n*53)%112,n%3?1:2,1);
 let rand=516;
 const rnd=()=>((rand=rand*16807%2147483647)/2147483647);
 for(let i=0;i<540;i+=12){
  const h=rnd()*37+18;
  box('#142443',i,147-h,13,h+12);
  for(let j=0;j<h-5;j+=5)if(rnd()>.41)box('#83b5c979',i+3,150-h+j,6,2)
 }
 for(const x of [55,486]){
  box('#0c1525',x-5,49,11,110);box('#6882aa',x-2,52,2,84);
  box('#0d1628',x-30,20,60,33);
  for(let j=0;j<4;j++)for(let i=0;i<8;i++)box(j>1?'#a3d6fb':'#f7fff7',x-27+7*i,23+7*j,5,5);
  const bloom=c.createRadialGradient(x,34,4,x,34,99);
  bloom.addColorStop(0,'#d5f6ffde');bloom.addColorStop(1,'#83bdff00');
  box(bloom,x-99,-65,198,198);
  poly(c,'#a4dff40b',[x-30,48],[x+30,48],[270,240],[x,218])
 }
 for(let x=0;x<540;x+=4){
  let y=round(143-57*((x-270)/270)**2);
  box('#091525',x,y,4,216-y);
  for(let i=0;i<8;i++){
   box('#213452',x,y+2+i*8,4,4);
   if(rnd()>.35)box(['#97c6e3','#617599','#e49b7d','#436089'][floor(rnd()*4)],x+1,y+1+i*8,2,2)
  }
  box('#87cbde',x,y-2,4,1);box('#4573a4',x,y+34,4,2)
 }
 box('#1b393e',0,191,540,30);box('#59979e',0,191,540,2);box('#e2a55a',0,189,540,2);
 for(let x=0;x<540;x+=26)box('#102732',x,194,2,25);
 box('#254745',0,210,540,60);
 for(let i=0;i<5;i++)box('#315b525e',0,211+i*12,540,6);
 ring(c,'#593e44',270,246,238,31);ring(c,'#885647',270,245,234,29);
 for(let i=0;i<660;i++){
  const a=rnd()*2*PI,r=Math.sqrt(rnd());box(rnd()>.5?'#61384080':'#ba7b584d',270+r*cos(a)*232,245+r*sin(a)*28,2,1)
 }
 for(const s of [-1,1])line(c,'#ebcbaa',1.34,[270,245],[270+s*202,219]);
 poly(c,'#e8cab3',[256,240],[284,240],[284,244],[270,249],[256,244]);
 return c.canvas
}
let stands;
function arena(c,s,camera){
 if(s.env==='sun')court(c,camera);
 else if(s.env==='park'){
  stands??=stadium();c.drawImage(stands,-30-round((camera-32)*.6),0)
 }else night(c,camera);
 c.fillStyle='#08132828';c.fillRect(0,0,W,H)
}
function place(c,r,fn){
 c.save();c.translate(r.at,0);c.scale(r.face,1);fn();c.restore()
}
function kim(c,r,rival){
 place(c,r,()=>{
  stackKim(c,r,rival,null,(g,x,j)=>{if(!x.armed||j)fingers(g,x,j)});
  if(r.bat){
   drawBat(c,r.bat);
   const first=r.arms[0][2][2]<r.arms[1][2][2]?0:1;
   for(const j of [first,1-first])fingers(c,r,j)
  }
 })
}
function blade(c,r){
 if(r.armed)place(c,r,()=>{
  drawDaggerAt(c,r.dagger);
  fingers(c,{...r,attached:[true,false],bat:r.dagger},0)
 })
}
function streak(c,clip,f,field,color){
 const get=i=>clip.rows[i][field]?.[field==='d'?'dagger':'bat'];
 const active=clip.events.find(e=>e.f-6<=f&&e.f+7>=f&&(field==='d'?['slip','knife','thrust']:['miss','low','lift','throw','down','block','strip','jam','smash','short','reverse']).includes(e.kind));
 if(!active||f<1||!get(f)||!get(f-1))return;
 const points=[get(f)],axis=sub(xy(get(f).tip),xy(get(f-1).tip));
 if(norm(axis)<1.2)return;
 for(let i=f-1;i>=max(0,f-5)&&get(i);i--){
  const next=get(i),step=sub(xy(points.at(-1).tip),xy(next.tip));
  if(dot(step,axis)<=0||norm(step)<.65)break;
  points.push(next)
 }
 if(points.length<2)return;
 c.save();c.lineJoin='round';c.lineCap='round';
 const width=field==='b'?1:.51;
 for(let i=points.length-1;i>0;i--){
  const old=points[i],newer=points[i-1],u=1-i/(points.length+.6);
  const tip=xy(newer.tip),inside=xy(between(newer.mid,newer.tip,.26));
  const gradient=c.createLinearGradient(...inside,...tip);
  gradient.addColorStop(0,color+'00');gradient.addColorStop(.78,color+'96');gradient.addColorStop(1,'#efffffcd');
  c.globalAlpha=u*.82;poly(c,gradient,xy(between(old.mid,old.tip,.26)),xy(old.tip),tip,inside);
  for(const [w,col,alpha]of [[7,color,.23],[2.4,color,.86],[.92,'#fffff2',.98]]){
   c.globalAlpha=alpha*u;line(c,col,max(.25,w*u*width),xy(old.tip),tip)
  }
  c.globalAlpha=u*.75;line(c,color,.7*u,between(old.mid,old.tip,.73),between(newer.mid,newer.tip,.73))
 }
 c.restore()
}
function spark(c,e,t){
 const [x,y]=e.at,kind=e.kind,brute=hard.includes(kind),steel=['jam','strip','wall','metal'].includes(kind);
 if(kind==='thrust'){
  c.save();c.translate(x,y);c.globalAlpha=1-t/12;
  for(let i=0;i<7;i++){
   const u=(t+1)*(.48+.24*(i%4)),a=3.37+sin(41*i)*1.31;
   const X=cos(a)*u,Y=sin(a)*u+.07*t*t;
   line(c,i%2?'#b53649':'#ff785e',max(.46,1.23-t*.077),[X,Y],[X+cos(a)*1.7,Y+sin(a)*1.7])
  }
  if(t<3)ring(c,'#fff1cc',0,0,2.1-.5*t,2.1-.5*t);
  c.restore();return
 }
 if(kind==='floor'||kind==='fall'){
  scatter(c,x,0,t,1.25,false,true);scatter(c,x-17,0,t,.75,false,true);return
 }
 if(!strike.includes(kind)&&kind!=='metal')return;
 const power=brute?1.09:.68;
 scatter(c,x,y,t,power,steel,false);
 if(t>6)return;
 c.save();c.translate(x,y);
 const direction=kind==='down'?1.32:kind==='wall'?-1.98:kind==='lift'?-.7:0;
 c.rotate(direction);
 const fade=(1-t/7)**2;c.globalAlpha=fade;
 const glow=c.createRadialGradient(0,0,0,0,0,22*power);
 glow.addColorStop(0,'#fffad5');glow.addColorStop(.31,'#ffc76e9e');glow.addColorStop(1,'#ff9d3700');
 c.fillStyle=glow;c.fillRect(-30,-30,60,60);
 for(let i=0;i<11;i++){
  const a=sin(19*i)*1.65+(i%4===1?PI:0),d=(i%3+1)*8*power+t*.8+4;
  c.save();c.rotate(a);poly(c,i%2?'#ffbc57':'#fffbd8',[t*2,-1.1*fade],[d,0],[t*2,1.5*fade]);c.restore()
 }
 c.restore()
}
export async function createDuets(){
 const {lib,get}=await prepare(),buf=surface(),cell=surface(432,272),ghost=surface();
 const actor=(c,b)=>{
  if(b.r)kim(c,b.r,false);
  else{
   lib.paint(cell,b.clip,b.t,{fx:false});
   c.drawImage(cell.canvas,-83,-123,216,136)
  }
 };
 function render(ctx,key,index,options={}){
  const clip=get(key),{s,events,rows}=clip;
  const f=clamp(floor(index),0,rows.length-1),row=rows[f],{b,d,camera}=row;
  const {transparent=false,mirror=false,solo='both'}=options;
  const fx={...defaultFX,...options},left=solo!=='dagger',right=solo!=='bat';
  const now=events.find(e=>f>=e.f&&f<e.f+12),dt=now?f-now.f:-1;
  const punch=now&&hard.includes(now.kind),hit=now&&strike.includes(now.kind);
  const shake=fx.impact&&punch&& !transparent?([0,-3,2,-1,1,-1][dt]||0):0;
  const ox=round(240-2*camera+shake),oy=FLOOR+round(shake*.52);
  const stage=c=>c.setTransform(2,0,0,2,ox,oy);
  buf.resetTransform();buf.clearRect(0,0,W,H);
  if(!transparent)arena(buf,s,camera);
  stage(buf);
  if(!transparent){
   if(s.env==='alley'){
    const x=events[0].at[0];post(buf,x);post(buf,140);
    for(const k of [-1,1])for(let i=0;i<13;i++){
     buf.fillStyle=i%2?'#162037':'#202e4a';buf.fillRect(k>0?140:x-30,-7*i-7,24,6.5)
    }
   }
   if(right)place(buf,d.r,()=>shade(buf,d.r));
   if(left&&b.r)place(buf,b.r,()=>shade(buf,b.r));
   if(left&&!b.r){
    ring(buf,'#0a0b255f',b.hip[0],1,28,3.4);
    for(const p of b.feet)ring(buf,'#0a0b2590',p[0],.6,8,1.26)
   }
  }
  if(fx.stretch){
   const a=events.find(e=>f>=e.f-4&&f<=e.f+3&&['smash','lift','strip','miss','down','reverse','thrust'].includes(e.kind));
   if(a&&f>=4){
    const l=a.kind!=='thrust';
    if(l&&left||!l&&right)for(const lag of [4,2]){
     const before=rows[f-lag];
     if(distance(l?b.bat?.tip||b.hip:d.hands[0],l?before.b.bat?.tip||before.b.hip:before.d.hands[0])<6)continue;
     if(f>a.f+1&&lag>f-a.f)continue;
     ghost.resetTransform();ghost.clearRect(0,0,W,H);stage(ghost);
     if(l)actor(ghost,before.b);else kim(ghost,before.d.r,true);
     ghost.save();ghost.globalCompositeOperation='source-atop';ghost.globalAlpha=.81;
     ghost.fillStyle=l?'#53c5ff':'#ff9b52';ghost.fillRect(-200,-140,500,300);ghost.restore();
     buf.save();buf.resetTransform();buf.globalAlpha=lag===4?.13:.24;buf.drawImage(ghost.canvas,0,0);buf.restore()
    }
   }
  }
  const upFront=events.some(e=>['thrust','slip'].includes(e.kind)&&f>=e.f-11&&f<e.f+13);
  if(right&&!upFront){kim(buf,d.r,true);blade(buf,d.r)}
  if(fx.stretch&&left)streak(buf,clip,f,'b',s.pro?'#8ecbff':aqua);
  if(left)actor(buf,b);
  if(right&&upFront){kim(buf,d.r,true);if(fx.stretch)streak(buf,clip,f,'d',honey);blade(buf,d.r)}
  if(right&&row.freeKnife)drawDaggerAt(buf,row.freeKnife);
  if(left&&row.freeBat)drawBat(buf,row.freeBat);
  buf.resetTransform();
  if(now&&solo==='both'){
   if(fx.warp&&dt<5&&(hit||punch)&&!transparent)
    warp(buf,ox+2*now.at[0],oy+2*now.at[1],dt,punch?.68:now.kind==='thrust'?.22:.39);
   stage(buf);
   if(fx.impact)spark(buf,now,dt)
  }
  buf.resetTransform();ctx.save();ctx.resetTransform();ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.imageSmoothingEnabled=false;
  if(mirror){ctx.translate(ctx.canvas.width,0);ctx.scale(-1,1)}
  ctx.drawImage(buf.canvas,0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();
  return {ox,oy,f,mirror}
 }
 function info(key,f,options={}){
  const clip=get(key),row=clip.rows[f];
  const point=p=>[Math.round((240-2*row.camera)+2*p[0]),Math.round(FLOOR+2*p[1])].map((v,i)=>options.mirror&&!i?W-v:v);
  const prop=q=>q&&{knob:point(q.butt),tip:point(q.tip)};
  const body=a=>({face:a.ex,hip:point(a.hip),head:point(a.head),hands:a.hands.map(point),feet:a.feet.map(point)});
  return {f,batSide:body(row.b),knifeSide:body(row.d),bat:prop(row.b.bat||row.freeBat||row.b.loose),dagger:prop(row.d.dagger||row.freeKnife),
   contacts:clip.events.filter(e=>e.f===f).map(e=>({kind:e.kind,at:point(e.at)}))}
 }
 return {get,render,info,scenes,width:W,height:H,fps:60}
}
