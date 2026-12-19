// Original rig space and lighting. Only the environment and the other actor
// are removed. One seeding function is used by the browser and the catalogue.
const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const photo=async path=>{
 const a=new Image();a.src=new URL(path,import.meta.url);await a.decode();return a
};
export const names={tiger:'호랑이',lion:'사자',cheetah:'치타',kangaroo:'붉은캥거루',sunbear:'말레이곰',chimp:'침팬지'};
const smooth=(x,a,b)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const pulse=(t,a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d));
const tau=Math.PI*2;
function rigSamples(id){
 const a=id==='kangaroo',ape=id==='chimp';
 const clips=a?[['stand','서서 경계',144],['clinch','앞발 붙잡기',92],['kick','꼬리 지지 발차기',74],['down','넘어지기',82]]:
  [['stand','경계와 호흡',144],['stride',ape?'너클 보행':'네발 보행',96],['rear','몸 일으키기',122],['threat',ape?'입 벌려 위협':'위협과 포효',102]];
 return clips.map(([id,name,n])=>({id,name,n}));
}
async function loadRig(id){
 const a=id==='kangaroo',ape=id==='chimp';
 const lib=await (a?import('../kangaroo-pixels.js?v=20261219_224021_gemini'):ape?import('../chimp-pixels.js?v=20261219_224021_gemini'):import('../sunbear-pixels.js?v=20261219_224021_gemini'));
 const make=a?lib.makeKangarooPose:ape?lib.makeChimpPose:lib.makeSunBearPose;
 const draw=a?lib.createKangarooRenderer:ape?lib.createChimpRenderer:lib.createSunBearRenderer;
 const paint=draw(await photo('../art/'+id+(a?'-head.png':'-heads.png')));
 const samples=rigSamples(id);
 return {clips:samples,draw(c,s,f){
   const k=f/s.n,t=f/(s.n-1),cycle=k*tau;
   const up=s.id==='rear'?pulse(t,.04,.36,.58,.95):0;
   const threat=s.id==='threat'?pulse(t,.13,.30,.63,.92):0;
   const reach=s.id==='clinch'?pulse(t,.08,.37,.56,.94):0;
   const kick=s.id==='kick'?pulse(t,.25,.36,.44,.82):0;
   const down=s.id==='down'?smooth(t,.14,.74):0;
   const pose=make({cx:160,d:1,floorY:134,breathPhase:cycle,
     kick01:kick,clinch01:reach+.25*pulse(t,.02,.19,.30,.56)*(s.id==='kick'?1:0),
     tailLift:reach*.15,toppled01:down,stride:2*cycle,strideAmp:s.id==='stride'?.43:0,
     rear01:up+.32*threat,headPitch:1.8*Math.sin(cycle)-6*threat+5*down,
     neckExtend:.08*Math.sin(cycle)+.54*threat,jawOpen:.04+.83*threat,
     chestTorque:.085*Math.sin(cycle),scapShrug:.28*threat,clawSpread:.2+.6*threat});
   const z=a?2:2.8;
   c.translate(320-160*z,299-134*z);c.scale(z,z);paint(c,pose);
 }};
}
async function loadPanther(id){
 const [rig,coat,score,photos]=await Promise.all([import('../panthera/rig.js?v=20261219_224021_gemini'),import('../panthera/coat.js?v=20261219_224021_gemini'),import('../panthera/score.js?v=20261219_224021_gemini'),
   Promise.all(['faces','turns','limbs','pelt','trunk','pads'].map(n=>photo('../panthera/'+n+'.png')))]);
 const plates=coat.plates(photos[0],photos[1],canvas,...photos.slice(2)),i=id==='tiger'?0:1;
 const clips=score.plays.map(s=>({id:s.id,name:s.title,n:s.n,group:s.group}));
 return {clips,draw(c,s,f){
   const scene=score.plays.find(v=>v.id===s.id),p=rig.prepare(scene).frames[f][i];
   c.translate(320,288);c.scale(.82,.82);c.translate(-p.x,-p.shadowY);
   coat.rear(c,p);coat.body(c,p,plates);coat.near(c,p);
 }};
}
async function loadCheetah(){
 const [score,rig,coat,art]=await Promise.all([import('../savanna/score.js?v=20261219_224021_gemini'),import('../savanna/move.js?v=20261219_224021_gemini'),import('../savanna/coat.js?v=20261219_224021_gemini'),import('../savanna/portrait.js?v=20261219_224021_gemini')]);
 await art.loadFaces();
 return {clips:score.all.map(s=>({id:s.id,name:s.name,n:s.n})),draw(c,s,f){
   const p=rig.feline(score.all.find(v=>v.id===s.id),f);
   c.translate(320,288);c.scale(1.76,1.76);c.translate(-p.cx,0);coat.drawCat(c,p);
 }};
}
export async function animal(id){
 if(!Object.hasOwnProperty.call(names,id))throw Error('Unknown animal');
 const kit=await (id==='cheetah'?loadCheetah():['tiger','lion'].includes(id)?loadPanther(id):loadRig(id));
 return {clips:kit.clips,paint(c,s,f,flip=false){
   c.clearRect(0,0,640,360);c.save();c.imageSmoothingEnabled=false;c.lineCap='round';c.lineJoin='round';
   if(flip){c.translate(640,0);c.scale(-1,1)}
   kit.draw(c,s,Math.max(0,Math.min(s.n-1,f)));c.restore();
 }};
}
