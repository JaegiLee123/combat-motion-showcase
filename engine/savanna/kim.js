import '../../core/canonical-mma-engine.js?v=20261219_224021_gemini';
import {MYTHIC_RIG as R} from '../mythic-skills.js?v=20261219_224021_gemini';
import {fighterRenderer} from '../fighter-pixels.js?v=20261219_224021_gemini';
import {loadWardrobe} from '../wardrobe.js?v=20261219_224021_gemini';
import {FIGHTER_PRESETS} from '../../core/fighter-registry.js?v=20261219_224021_gemini';
import {pixelAsset} from '../asset-url.js?v=20261219_224021_gemini';
import {sample,key,lerp,mix,pt,clip,step,pulse,yaw,sin,cos,PI,TAU,abs,dist} from './move.js?v=20261219_224021_gemini';
export async function loadKim(){
 const img=async path=>{const i=new Image();i.src=pixelAsset(path);await i.decode();return i};
 const [art,pack]=await Promise.all([fetch(pixelAsset('art/rush-rig.json')).then(r=>r.json()),loadWardrobe(img,{progressive:true})]);
 const look={...FIGHTER_PRESETS.dangun.look,bareHands:false};
 pack.choices[0]=look;pack.choices[1]=look;
 await pack.prepareHead(look);
 let base=R.restPair(art,[look,look])[0],draw=fighterRenderer(art.drawings,pack);
 const [top,lower]=R.legLens(base);
 function make(s,f){
  let {h:[x,height,bend,lean,jab,shield,hurt,seat],man:{speed,x:ph}}=sample(s,f);
  let a=key(s);
  let angle=yaw(s.face,f,9),d=Math.sign(angle)||1,t=1-Math.abs(angle);
  let moving=step(abs(speed),.04,.71),sprint=a==='turn'?pulse(f,0,38,203,244):0;
  let breathing=.88*sin(f*.127)+.45*sin(f*.05);
  let pY=mix(base.hip[1]+bend*14-height+breathing+moving*(1.33*cos(ph*TAU*2)-1),130.3-height,seat);
  let hip=[160,pY];
  let p=R.rigBody(base,hip,(lean+sin(f*.098)*1.7+speed*.88)*(1-t),{flipD:d!==base.d,pelvisDelta:.2*lean,headDelta:-.55*lean+sin(f*.081)*2.7,yaw:1.3*t});
  p.frontArm=0;p.frontLeg=0;p.grip=.29;p.chestYaw=1.23*t;p.hipYaw=t*1.32;
  if(t>.06)p.headTurn=-1.46*t;
  let run=a==='turn'?sprint:0;
  for(let j=0;j<2;j++){
   const phase=(ph+j*.5)%1,lock=.52-.13*run;
   const v=clip((phase-lock)/(1-lock)),lift=sin(PI*v);
   const motion=(phase<=lock?lock*.5-phase:lock*(step(v,0,1)-.5))*(44+run*30)*Math.sign(speed);
   let rel=mix((j?-10:18)*angle,(j?-7:12)*angle+motion,moving);
   let floor=140.4-height-lift*moving*(6+run*12);
   if(a==='low'){
    let drop=pulse(f,135,165,214,285);
    rel=mix(rel,j?-8:19,drop); floor-=drop*(j?1:0);
   }
   if(a==='vault')rel+=d*(j?-4:4)*bend;
   rel=mix(rel,(j?19:35)*d,seat);floor=mix(floor,140-(j?0:4)*hurt,seat);
   R.setSoleClean(p,j,[160+rel,floor],lift*moving*20+seat*(j?-13:-21),true);
   let knee=R.anatomicalBend(p.roots[j],p.ankles[j],top,lower,d);
   if(t>.05)knee=lerp(knee,[160+(j?-1:1)*11,pY+14],t);
   p.knees[j]=knee;
   const sh=p.shoulders[j],breath=1.8*sin(.15*f+.7*j);
   let to=pt(sh,d*(j?11:21),j?-6:3+breath);
   if(a==='line'&&f<90)to=pt(sh,d*(j?6:13),12+breath);
   if(run){
    let sw=cos((ph+.03+j*.5)*TAU);
    to=lerp(to,pt(sh,d*(8+17*sw),10-16*sw),run);
   }
   let guard=pt(p.head,d*(j?10:18),j?6:1);
   if(a==='vault')guard=pt(p.head,d*(j?-6:10),-11);
   to=lerp(to,guard,shield);
   if(a==='brace'&&f<165)to=lerp(to,pt(sh,d*(j?20:26),j?-1:0),shield);
   if(!j)to=lerp(to,pt(sh,d*37,a==='ford'?14:a==='turn'?7:3),jab);
   if(seat>.15)to=lerp(to,pt(hip,d*(j?-22:22),7),seat*(j?1:.44));
   if(a==='low')to=lerp(to,pt(hip,d*(j?6:25),8),pulse(f,137,165,218,288));
   let pole=[sh[0]-d*(to[1]-sh[1]),sh[1]+Math.max(10,d*(to[0]-sh[0]))];
   R.setFistExact(p,base,j,to,pole,.035);
  }
  p.expression=hurt>.57?'hurt':hurt>.25||shield>.69||seat>.3||a==='line'&&f>155?'startle':jab>.55||run||lean>10?'fierce':undefined;
  if(a==='ford'&&f>231&&f<289)p.expression='hurt';
  let global=q=>[x+q[0]-160,q[1]-140.4];
  return {x,d,p,soles:p.soles.map(sole=>global(sole(4,2.3))),head:global(p.head),fists:p.fists.map(global),world:global,hip:global(p.hip),lean};
 }
 function paint(g,K,parts){
  g.save();g.translate(K.x-160,-140.4);draw(g,0,look,K.p,K.p.expression,undefined,parts);g.restore()
 }
 return {make,paint};
}
