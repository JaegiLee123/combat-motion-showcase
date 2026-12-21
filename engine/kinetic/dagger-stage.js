import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex';
import {stackKim} from './bat-depth.js?v=20261221_092647_codex';
import {fingers,sleeve} from './bat-uniform.js?v=20261221_092647_codex';
import {ready,paintKim} from './average-art.js?v=20261221_092647_codex';
import {S} from './average-motion.js?v=20261221_092647_codex';
import {world,sub,along,between,unit,clamp,R,win} from './dagger-poses.js?v=20261221_092647_codex';
import {projectKim,xy,norm,dot} from './bat-rig.js?v=20261221_092647_codex';
import {surface,poly,line,ring} from './bat-scene.js?v=20261221_092647_codex';
import {shade,drawBat,warp,scatter} from './bat-stage.js?v=20261221_092647_codex';
import {detailParts} from '../fighter-pixels.js?v=20261221_092647_codex';
import {night} from './dagger-scene.js?v=20261221_092647_codex';
export {ready};
export const defaultFX={stretch:true,warp:true,impact:true};
const {sin,cos,round,min,max,PI}=Math,ink='#14192a',buf=surface();
function openHand(c,p,j){
 const h=p.arms[j][2],w=p.wrists[j],to=unit(xy(sub(h,w)));
 const theta=Math.atan2(to[1],to[0]);
 c.save();c.translate(h[0],h[1]);c.rotate(theta);
 const skin=j?'#e6a47c':'#ffd1a9',light=j?'#f8c396':'#ffe1b7';
 poly(c,ink,[-4,-2.55],[-1,-3.35],[.6,-4.6],[3.7,-4.6],[4,-3.1],[6,-2.75],[6.5,-.8],[5.8,.4],[5.85,2],[3,3.5],[-.7,3.4],[-4,2.33]);
 poly(c,skin,[-4,-1.6],[-1.2,-2.4],[.7,-3.68],[2.7,-3.6],[2.6,-2.1],[5,-1.9],[5.45,-.9],[4.8,1.35],[2.5,2.4],[-.4,2.3],[-4,1.8]);
 line(c,'#995b54',.6,[2.7,-.74],[5.8,-.63]);line(c,'#a66758',.67,[2.7,.7],[5.3,.78]);
 line(c,light,.8,[-1,-1.7],[1.9,-2.56]);line(c,'#b4705a',.8,[-1.3,1.76],[2,1.22]);c.restore()
}
// One rigid prop with a bevel, spine, dark grip, brass bolster and butt.
// The fingers are rendered after the handle, on the same palm socket.
export function drawDaggerAt(c,q){
 c.save();c.translate(q.mid[0],q.mid[1]);c.rotate(q.angle*R);
 poly(c,ink,[-5.4,-1.9],[-4.15,-2.15],[-3.5,-1.6],[3.6,-1.6],[4,-2.48],[9.85,-2.35],[14.8,-.14],[10.28,2.18],[3.7,2.4],[3.2,1.52],[-3.93,1.53],[-4.3,2.16],[-5.36,1.9]);
 poly(c,'#406077',[4.46,-1.54],[9.84,-1.43],[13.63,-.13],[9.59,1.4],[4.46,1.6]);
 poly(c,'#d2f6ff',[4.64,-1.5],[9.96,-1.48],[13.78,-.1],[4.64,.1]);
 poly(c,'#78c8dd',[4.6,.28],[13.7,-.06],[9.7,1.47],[4.6,1.5]);
 line(c,'#fff',.61,[5.17,1.32],[10.2,1.09]);line(c,'#ffffff',.51,[10.1,1.14],[13.52,0]);
 line(c,'#162944',.52,[5.2,-.2],[10.15,-.14]);
 c.fillStyle='#ac6e40';c.fillRect(3.36,-1.76,1.25,3.6);c.fillRect(-4.9,-1.28,1.16,2.54);
 c.fillStyle='#ffc575';c.fillRect(3.42,-1.67,.9,1.24);
 for(let k=-3;k<=2;k+=1.56)line(c,'#7e7280',.64,[k,-1.06],[k+.8,1.02]);
 c.restore()
}
export function drawLooseDagger(c,item){
 drawDaggerAt(c,item)
}
function hand(c,r,j){
 if(r.armed&&!j)return;
 if(r.open&&(j||!r.armed))openHand(c,r,j);
 else fingers(c,r,j)
}
function inSpace(c,r,fn){
 c.save();c.translate(r.at||0,0);c.scale(r.face||1,1);fn();c.restore()
}
function paint(c,r,rival,hide,clasp=null){
 inSpace(c,r,()=>{
  stackKim(c,r,rival,null,hand);
  if(r.bat){
   if(!hide)drawBat(c,r.bat);
   for(const j of [1,0])if(r.attached?.[j])fingers(c,r,j)
  }
 })
 // A second arm grasps the wrist. Its palm covers the cuff, while
 // the steel and the gripping knuckles clear the foreground arm.
 if(clasp)wrap(c,clasp);
 if(r.armed)inSpace(c,r,()=>{
  if(!hide)drawDaggerAt(c,r.dagger);
  fingers(c,{...r,attached:[true,false],bat:r.dagger},0)
 })
}
function wrap(c,b){
 inSpace(c,b,()=>{
  const g=projectKim(b);g.rival=true;
  c.save();c.translate(b.hip[0],0);c.scale(1/S,1/S);
  paintKim(c,g,detailParts.nearForearm);c.restore();sleeve(c,b,0,'lower');
  fingers(c,b,0)
 })
}
function tip(row,bat){
 const r=bat?row.b:row.p,item=bat?r?.bat:r?.dagger;
 return item?[xy(world(r,item.tip)),xy(world(r,item.mid))]:null
}
export function trail(clip,f,bat=false){
 const a=tip(clip.frames[f],bat);if(!a)return [];
 const path=[a];let v;
 for(let i=f-1;i>=max(0,f-4);i--){
  const old=tip(clip.frames[i],bat);if(!old)break;
  const d=sub(path.at(-1)[0],old[0]);
  if(!v)v=d;
  if(norm(d)<1.14||dot(v,d)<0||norm(d)>38)break;
  path.push(old)
 }
 return path
}
function slash(c,clip,f,bat){
 const path=trail(clip,f,bat);
 for(let i=path.length-1;i>0;i--){
  const [a,h]=path[i],[b,g]=path[i-1],t=1-i/(path.length+.4);
  const s=between(a,h,.82),e=between(b,g,.82);
  const grad=c.createLinearGradient(...e,...b);
  grad.addColorStop(0,'#86f7ff00');grad.addColorStop(1,bat?'#ffc678':'#84ebff');
  c.save();c.globalAlpha=.59*t;poly(c,grad,s,e,b,a);
  for(const [w,col,alpha]of [[6,bat?'#ffa67d':'#41dcff',.25],[2.4,bat?'#ffdf99':'#94efff',.83],[.78,'#ffffff',1]]){
   c.globalAlpha=alpha*t;line(c,col,w*t,a,b)
  }
  c.restore()
 }
}
// Subtle impact flecks. A shot can be scrubbed in either direction, so
// birth times, subpixel drift and gravity depend only on the contact frame.
function flecks(c,clip,event,t){
 const p=clip.frames[event.frame].p,[x,y]=event.at;
 const axis=unit(xy(sub(event.at,world(p,p.dagger.guard))));
 const intensity=clip.s.kind==='press'?.82:1;
 const phase=event.frame*.379;
 for(let j=0;j<(intensity<1?3:4);j++){
  const age=t-(j%3)*.48;
  const life=7+(j%3);
  if(age<0||age>=life)continue;
  const angle=Math.atan2(axis[1],axis[0])+(j%2?-1:1)*(.94+.18*j+.23*sin(phase+3*j));
  const speed=(1.28+.59*(j%3)+.22*cos(phase+j))*intensity;
  const rad=4.2+(age+.85)*speed;
  const dx=cos(angle)*rad,dy=sin(angle)*rad-1.02*age+.172*age*age;
  const fade=clamp((life-age)/3.7),w=j%3===0?1.14:.92;
  c.save();c.globalAlpha=.96*fade;c.translate(round(2*(x+dx))/2,round(2*(y+dy))/2);
  c.rotate(angle+.075*age);
  c.fillStyle='#7d1b3b';c.fillRect(-w,-.76,2.18*w,.5+w*.96);
  c.fillStyle=['#fc5961','#ef3548','#b82342'][j%3];
  c.fillRect(-.92*w,-.7,1.75*w,1.08);c.restore()
 }
}
export function draw(c,clip,index,opt={}){
 const fx={...defaultFX,...opt},f=clamp(Math.floor(index),0,clip.s.n-1);
 const {p,b,camera,loose}=clip.frames[f],k=clip.s.kind;
 const mono=!!opt.silhouette,hide=mono||opt.hide||opt.omitDagger;
 const paired=b&&!opt.solo;
 const event=clip.marks.findLast(e=>f>=e.frame&&f<e.frame+11);
 const t=event?f-event.frame:-1;
 const hard=event&&['yield','counter','rebound'].includes(event.type);
 const shake=!mono&&event&&fx.impact?event.power*([0,-2.3,1.86,-.95,.5,-.4][t]||0):0;
 const cam=opt.solo&&b?world(p,p.hip)[0]+9:camera;
 const ox=round(240-cam*2+shake),oy=round(231+shake*.58);
 buf.resetTransform();buf.clearRect(0,0,480,270);
 if(!mono&&!opt.transparent)night(buf,cam);
 buf.setTransform(2,0,0,2,ox,oy);
 if(!mono&&!opt.transparent){
  for(const r of paired?[p,b]:[p])inSpace(buf,r,()=>shade(buf,r));
  if(loose&&loose.mid[1]>-20&&!hide)ring(buf,'#0a0d2480',loose.mid[0],.6,10,.92)
 }
 if(paired)paint(buf,b,true,mono||opt.hide);
 if(!mono&&fx.stretch&&!hide){
  if(b?.bat&&paired&&f>15&&f<36)slash(buf,clip,f,true);
  if(k!=='bat'&&clip.swings.some(h=>f>=h-5&&f<=h+4&&!(k==='cross'&&h===24)))slash(buf,clip,f,false)
 }
 const clasp=paired&&b.hold>.50?b:null;
 paint(buf,p,false,hide,clasp);
 if(clasp&&(!p.dagger?.rev||b.hold>.96))inSpace(buf,b,()=>fingers(buf,b,0));
 if(loose&&!hide)drawLooseDagger(buf,loose);
 if(paired&&b.counter>.32)wrap(buf,b);
 if(mono){
  buf.resetTransform();buf.globalCompositeOperation='source-in';buf.fillStyle='#1b1a25';buf.fillRect(0,0,480,270);
  buf.globalCompositeOperation='destination-over';buf.fillStyle='#f0eee5';buf.fillRect(0,0,480,270);buf.globalCompositeOperation='source-over'
 }
 buf.resetTransform();
 if(event&&!mono&&!opt.transparent&&!opt.solo){
  const [x,y]=event.at,X=ox+x*2,Y=oy+y*2;
  if(hard&&fx.warp&&t<5)warp(buf,X,Y,t,event.power*.85);
  if(fx.impact){
   buf.setTransform(2,0,0,2,ox,oy);
   const ground=event.type==='ground';
   if(t===0&&hard){
    buf.save();buf.globalAlpha=.11*event.power;buf.fillStyle='#d2faff';buf.fillRect(-600,-188,1300,300);buf.restore()
   }
   scatter(buf,x,ground?-2:y,t,event.power,!hard&&!ground,ground);
   if(event.puncture&&fx.flecks!==false)flecks(buf,clip,event,t)
  }
 }
 buf.resetTransform();c.save();c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height);c.imageSmoothingEnabled=false;
 if(opt.mirror){c.translate(c.canvas.width,0);c.scale(-1,1)}
 drawPixelView(c,buf.canvas,0,0,buf.canvas.width,buf.canvas.height,c.canvas.width,c.canvas.height);c.restore();
 return {f,ox,oy,mode:clip.mode}
}
