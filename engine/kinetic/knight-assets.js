// Same Kinetic contract as the other solo actors: at / paint / frameInfo / manifest / sheet.
// Render natively through the game's packed pixel layer; no stage or shadow in exports.
import '../viewer-compat.js?v=20261221_092647_codex';
import {PixelLayer} from '../fighter-pixels.js?v=20261221_092647_codex';
import {equipHalberd} from './knight-halberd-motion.js?v=20261221_092647_codex';
import {equipShield} from './knight-shield-motion.js?v=20261221_092647_codex';
import {idle,clips,shieldClips,halberdClips,faces,byId,sampleKnight} from '../fighter-signatures-knight.js?v=20261221_092647_codex';
import {drawKnight} from './knight-art.js?v=20261221_092647_codex';
import {swordPose} from './knight-motion.js?v=20261221_092647_codex';
import {actionLayout,strikes} from './knight-score.js?v=20261221_092647_codex';
import {cue,wake,sparks,bendLight,contact} from './knight-fx.js?v=20261221_092647_codex';
import {pell} from './knight-pell.js?v=20261221_092647_codex';
import {helmet} from './knight-helm.js?v=20261221_092647_codex';

export {idle,clips,shieldClips,halberdClips,faces,byId};
export const layout=Object.freeze({width:272,height:240,pivot:[80,216],columns:15,fps:60});
const {width,height}=layout;
const polePoints=['butt','point','socket','edge','hook','heel','toe','bar','block'];
const points=['shoulders','elbows','hands','fists','roots','knees','ankles','feet'];
const make=(w=width,h=height)=>Object.assign(document.createElement('canvas'),{width:w,height:h});

const round=x=>Math.round(x*1000)/1000;
export function loadKnight(){
  const L=new PixelLayer(),plane=make(actionLayout.width,actionLayout.height),stage=plane.getContext('2d');
  const buffer=make(160,160).getContext('2d');
  const get=s=>{
    const item=byId[typeof s==='string'?s:s.id];
    if(!item)throw RangeError('Unknown knight motion');
    return item;
  };
  const layoutFor=s=>get(s)===idle?layout:actionLayout;
  function at(s,f,face=null,opt={}){
    s=get(s);
    const {pivot}=layoutFor(s),coord=([x,y])=>[x+pivot[0],y+pivot[1]];
    const mood=Object.hasOwn(faces,face)?face:null;
    const p=s.loop?sampleKnight(f,mood):swordPose(s.source||s,f,mood,opt);
    if(s.kit==='halberd'){
      equipHalberd(p,s,opt);
      for(const k of polePoints)p.pole[k]=coord(p.pole[k]);
    }
    if(s.kit==='shield'){
      equipShield(p,s,opt);
      const b=p.shield;
      for(const k of ['center','face','top','low','grip'])b[k]=coord(b[k]);
      b.rim=b.rim.map(coord);
    }
    for(const key of points)p[key]=p[key].map(coord);
    for(const key of ['hip','head'])p[key]=coord(p[key]);
    for(const key of ['guard','point','pommel'])p.blade[key]=coord(p.blade[key]);
    // Wrist and back of the hand follow the forearm, while the fingers
    // close around the handle. Keep roll continuous across the vertical.
    p.wrists=p.hands.map(([x,y],i)=>{
      const [u,v]=p.elbows[i],arm=Math.atan2(y-v,x-u);
      const roll=i&&p.shield?0:.155*Math.sin((p.blade.pitch+65)*Math.PI/180-arm);
      return [x-10*Math.cos(arm+roll),y-10*Math.sin(arm+roll)];
    });
    return p;
  }
  function paint(ctx,s,f,opt={}){
    s=get(s);
    const {width:w,height:h}=layoutFor(s);
    const face=opt.open?opt.face:null;
    const samples=new Map(),sample=t=>{
      if(!samples.has(t))samples.set(t,at(s,t,face,opt));
      return samples.get(t);
    };
    const p=sample(f);
    const m=s===idle||opt.part?null:cue(s,f,sample,opt);
    stage.clearRect(0,0,w,h);
    const draw=(pose,alpha=1)=>{
      L.clear();drawKnight(L,pose,opt);stage.save();
      stage.globalAlpha=alpha;stage.imageSmoothingEnabled=false;
      stage.scale(2,2);L.flush(stage);stage.restore();
    };
    if(m){
      if(opt.training)pell(stage,m);
      wake(stage,m,draw);
    }
    draw(p);
    if(m){bendLight(stage,m,buffer);sparks(stage,m)}
    ctx.save();ctx.resetTransform();ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
    ctx.imageSmoothingEnabled=false;
    if(opt.flip){ctx.translate(w,0);ctx.scale(-1,1)}
    ctx.drawImage(plane,0,0,w,h,0,0,w,h);ctx.restore();
    return p;
  }
  function frameInfo(s,f,flip=false,face=null,opt={}){
    s=get(s);
    const {width}=layoutFor(s);
    const p=at(s,f,opt.open?face:null,opt),pt=([x,y])=>[round(flip?width-x:x),round(y)];
    const blade={pitch:round(flip?-180-p.blade.pitch:p.blade.pitch),yaw:p.blade.yaw||0};
    for(const k of ['guard','point','pommel'])blade[k]=pt(p.blade[k]);
    const bones={};
    if(p.pole){
      const a=p.pole;
      const axis=v=>v.map((x,i)=>round(flip&&!i?-x:x));
      bones.halberd={length:a.length,grips:a.grips.map(round),roll:round(a.roll),axis:axis(a.axis),side:axis(a.side)};
      for(const k of polePoints)bones.halberd[k]=pt(a[k]);
    }
    if(p.shield){
      const b=p.shield;
      blade.length=p.blade.length;blade.hilt=p.blade.hilt;blade.gripDepth=round(p.blade.gripDepth);
      blade.quillons=round(p.blade.quillons);
      bones.shield={front:b.front,depth:round(b.depth),angle:round(flip?-b.angle:b.angle),scale:round(b.scale),rim:b.rim.map(pt)};
      for(const k of ['center','grip','face','top','low'])bones.shield[k]=pt(b[k]);
    }
    for(const k of [...points,'wrists'])bones[k]=p[k].map(pt);
    const e=s.events.find(e=>e.frame===f);
    const touch=e&&e.kind!=='avoid'&&!(opt.reply==='evade'&&strikes.has(e.kind));
    return {frame:p.f,face:opt.open?p.face:null,hip:pt(p.hip),head:pt(p.head),lean:round(p.lean),...bones,
      heelPts:p.feet.map(([x,y])=>pt([x-8,y])),
      balls:p.feet.map(([x,y],i)=>pt([x+(i?16:12),y])),
      toePts:p.feet.map(([x,y],i)=>pt([x+(i?26:21),y])),
      blade,planted:p.feet.map(v=>v[1]>=layoutFor(s).pivot[1]-.001),frontArm:p.frontArm,contact:touch?pt(contact(p,e)):null};
  }
  function manifest(s=idle,opt={}){
    s=get(s);
    const l=layoutFor(s),{width,pivot}=l;
    const frames=Array.from({length:s.count},(_,f)=>frameInfo(s,f,opt.flip,opt.face,opt));
    return {...l,pivot:[opt.flip?width-pivot[0]:pivot[0],pivot[1]],
      ...(s.kit==='halberd'?{kit:s.kit,action:s.action,rearHand:0,leadHand:1}:
        s.kit?{kit:s.kit,action:s.action,swordHand:0,shieldHand:1}:{}),
      id:s.id,skill:s.skill,name:s.name,count:s.count,loop:s.loop,fx:!!(s.effects&&opt.fx),
      reply:opt.reply||'yield',boost:opt.boost!==false,warp:opt.warp!==false,impact:opt.impact!==false,
      open:!!opt.open,flip:!!opt.flip,steps:s.steps,events:s.events,
      travelX:round(frames.at(-1).hip[0]-frames[0].hip[0]),frames};
  }
  function sheet(s=idle,opt={}){
    s=get(s);
    const {width,height,columns}=layoutFor(s);
    const dst=make(width*columns,height*Math.ceil(s.count/columns)).getContext('2d');
    const cell=make(width,height).getContext('2d');
    for(let f=0;f<s.count;f++){
      paint(cell,s,f,{...opt,training:false});
      dst.drawImage(cell.canvas,f%columns*width,Math.floor(f/columns)*height);
    }
    return dst.canvas;
  }
  function tile(face,flip=false){
    const out=make(96,104).getContext('2d');
    const p=sampleKnight(0,face);
    L.clear();
    helmet(L,{...p,head:[48,59],tilt:0},face!=='closed');
    if(flip){out.translate(96,0);out.scale(-1,1)}
    out.scale(2,2);L.flush(out);
    return out.canvas;
  }
  function expressions(flip=false){
    const strip=make(96*8,104).getContext('2d');
    [...Object.keys(faces),'closed'].forEach((key,i)=>strip.drawImage(tile(key,flip),i*96,0));
    return strip.canvas;
  }
  return {layout,layoutFor,at,paint,frameInfo,manifest,sheet,tile,expressions,clips,shieldClips,halberdClips,byId,faces};
}
