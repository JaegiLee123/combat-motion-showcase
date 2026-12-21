// Stage-only articulated sparring pell. Its arm meets the sampled weapon edge.
// The column stays rooted while the pad slides to the next mark between hits.
import {ramp} from '../ohtani-motion.js?v=20261221_092647_codex';
import {mix} from '../build.js?v=20261221_092647_codex';
import {strikes,actionLayout as layout} from './knight-score.js?v=20261221_092647_codex';
const ground=layout.pivot[1];
export function pell(c,m){
  const {opt,events}=m,id=m.s.action||m.s.id;
  const hits=events.filter(e=>e.kind!=='ground').map(e=>{
    if(e.kind!=='avoid')return e;
    const [x,y]=m.at(e.frame).head;
    // The high strike clears a lowered helmet. On the backward slip the
    // piston stops just in front of the visor, at its original height.
    return {...e,aim:id==='duck'?[x-8,y-56]:[x+43,y-2]};
  });
  if(!hits.length)return;
  if(opt.reply==='evade'&&hits.every(e=>strikes.has(e.kind)))return;
  const pole=m.s.kit==='halberd';
  const x=Math.min(543,Math.max(418,...hits.map(e=>e.aim[0]+(pole?82:52))));
  const box=(col,u,v,w,h)=>{c.fillStyle=col;c.fillRect(Math.round(u),Math.round(v),Math.round(w),Math.round(h))};
  function disk(u,v,r,ink,rim){
    c.fillStyle=ink;c.strokeStyle=rim;c.lineWidth=2;
    c.beginPath();c.arc(u,v,r,0,Math.PI*2);c.fill();c.stroke();
  }
  c.save();
  if(opt.recital||id==='fall')c.globalAlpha*=ramp(m.f,0,10)*(1-ramp(m.f,m.s.count-13,m.s.count-1));
  const ink='#12182b',timber='#6a4637',gold='#cd955a',band='#4c5f76';
  const height=Math.max(159,ground-Math.min(...hits.map(e=>e.aim[1]))+(id==='canopy'?73:24));
  c.fillStyle='#12162499';c.beginPath();c.ellipse(x,ground,32,4,0,0,2*Math.PI);c.fill();
  box(ink,x-11,ground-height,23,height);box(timber,x-9,ground-height+2,18,height-6);
  box('#a66c44',x-9,ground-height+3,3,height-6);box('#422e2e',x+5,ground-height+3,4,height-6);
  for(let j=0;j<7;j++)box(j%2?'#53372f':'#7d5338',x-6+j*2,ground-height+6+(j*27)%63,1,39+j*6);
  for(const y of [ground-height+8,ground-39,ground-16]){
    box(ink,x-13,y,27,10);box(band,x-12,y+1,25,5);box('#91a0ad',x-9,y+1,9,1);
    box(gold,x-7,y+3,2,2);box(gold,x+4,y+3,2,2);
  }
  box(ink,x-23,ground-9,46,10);box('#534136',x-20,ground-7,40,5);box(gold,x-16,ground-7,12,1);
  let aim=hits[0].aim,e=hits[0];
  for(let i=1;i<hits.length;i++){
    const next=hits[i],prev=hits[i-1];
    const u=ramp(m.f,prev.frame+6,next.frame-7);
    aim=mix(aim,next.aim,u);if(u>=.5)e=next;
  }
  const t=e.t,shield=opt.reply==='guard';
  if(e.kind==='canopy'){
    // The hammer travels down onto the lifted face, then recoils upward.
    const [a,b]=aim,y=ground-height+10;
    const drop=ramp(t,-10,0)*(1-ramp(t,0,13));
    const end=b-34+34*drop;
    box(ink,a-7,y-6,x-a+9,14);box(band,a-5,y-4,x-a+6,10);
    box('#94b5cf',a-4,y-4,x-a+2,2);disk(x,y,8,band,ink);disk(x,y,4,gold,ink);
    box(ink,a-5,y+4,11,end-y-7);box(timber,a-3,y+5,7,end-y-8);box(gold,a-3,y+7,2,end-y-9);
    box(ink,a-14,end-20,28,21);box('#995738',a-12,end-18,24,16);
    box(gold,a-12,end-17,24,3);box('#e3ddc7',a-12,end-5,24,4);
    for(const dx of [-9,6])box(band,a+dx,end-19,3,16);
    c.restore();return;
  }
  const bind=id==='bind'&&m.f>=hits[0].frame&&m.f<=hits.at(-1).frame;
  const pressure=e.kind==='brace'&&t>=0&&t<40;
  if(pressure)aim=m.at(m.f).shield.face;
  if(bind){
    const p=m.at(m.f),z=p.blade;
    aim=p.pole?p.pole.block:mix(z.guard,z.point,.46);
  }
  // A captured pad travels with the hook until the head rolls free. Stop
  // tracking before the next wind-up. A guard deflects it and a miss stays clear.
  const snag=q=>q.kind==='hook'||q.kind==='drag';
  const hooks=pole&&(opt.reply||'yield')==='yield';
  const pulling=hooks&&hits.find(q=>snag(q)&&q.t>=0&&q.t<30);
  const latch=hooks&&(snag(e)||pulling&&pulling.t<20);
  if(pulling){
    const q=m.at(Math.min(m.f,pulling.frame+16)).pole.hook;
    aim=mix(q,aim,ramp(pulling.t,16,30));
  }
  const locked=bind||pressure||latch;
  if(strikes.has(e.kind)&&opt.reply==='evade'){c.restore();return}
  const incoming=!strikes.has(e.kind)||id==='set';
  const out=t<=0?0:Math.sin(Math.min(1,t/14)*Math.PI)*Math.exp(-t*.11);
  const release=e.kind==='brace'?40:0;
  if(e.kind==='brace'&&t>=40)aim=mix(m.at(e.frame+40).shield.face,e.aim,ramp(t,40,56));
  const travel=incoming&&!locked?1-ramp(t,-16,0)+ramp(t,release,release+16):0;
  const recoil=incoming||latch?0:e.kind==='ram'?(shield?16:32)*ramp(t,0,5)*(1-ramp(t,9,23)):(shield?12:32)*out;
  const y=Math.min(ground-(latch?13:23),aim[1]);
  box(ink,x-14,y-11,28,24);box(band,x-12,y-9,24,20);
  const limit=Math.asin(Math.min(1,(ground-y-10)/(x-aim[0])));
  const angle=e.kind==='avoid'?0:Math.max(-limit,-travel*1.14)+(locked?0:out*.16);
  c.save();c.translate(x,y);c.rotate(angle);
  // The arm telescopes back to its hinge between contacts. A long
  // parry-to-riposte stroke must not sweep down through the flagstones.
  const reach=x-aim[0];
  const retract=e.kind==='avoid'?1-ramp(t,-10,0)+ramp(t,0,10):travel;
  const fold=retract*Math.max(0,reach-Math.max(18,Math.min(66,ground-y-12)));
  const end=-reach+recoil+fold;
  const span=Math.max(4,-end);
  box(ink,end,-5,span,11);box(timber,end,-3,span,7);box(gold,end,-3,span,2);
  if(incoming){
    box(ink,end,-7,Math.min(42,span),14);box('#8f5540',end+1,-5,Math.min(40,span-1),10);
    for(let j=1;j<5;j++)box('#dbac70',end+j*6,-6,2,12);
    box('#becbd3',end,-6,5,12);box('#f5ebc5',end,-6,2,9);
  }else if(latch){
    c.translate(end,0);c.rotate(t<0?0:-.11*ramp(t,4,11)*(1-ramp(t,16,27)));
    box(ink,-17,-5,31,17);box('#845038',-15,-3,27,13);
    box('#c99153',-14,-3,26,3);box('#ebcc8b',-14,-3,18,1);
    box(ink,-21,-16,12,28);box('#7e93a6',-19,-14,8,24);
    box('#dde1d8',-19,-14,3,19);disk(-15,2,4,gold,ink);
  }else if(shield){
    c.translate(end,0);c.rotate(.1+out*.35);c.scale(.6,1);
    disk(24,0,30,'#445673',ink);disk(24,0,27,'#253551','#bbc4c5');
    disk(24,0,19,'#39445a','#a57939');disk(24,0,10,'#c89761',ink);
    disk(22,-2,5,'#ffe4a3','#94613e');
    for(let j=0;j<8;j++)box('#e8dcb3',23+22*Math.cos(j*.785),-1+22*Math.sin(j*.785),3,3);
  }else{
    c.translate(end,0);c.rotate(-.065+out*.55);
    box(ink,0,-22,22,45);box('#9d6345',2,-20,18,41);box('#d5975e',2,-19,5,38);
    box('#733f33',15,-20,5,40);
    for(const u of [-17,11]){box('#402a2c',0,u-1,22,7);box('#d8a66d',1,u,20,3);box('#ffdf99',2,u,5,2)}
    box('#512933',1,-9,6,18);box('#df5339',1,-7,4,14);
  }
  c.restore();disk(x,y,9,'#435069',ink);disk(x-1,y-1,4,'#dcaf68','#2f2932');
  c.restore();
}
