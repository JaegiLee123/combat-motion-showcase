// Standalone access to the same sprites, pose tracks and contact points used in combat.
// Initialize the skill registry in the same order as the main player.
import '../../core/canonical-mma-engine.js?v=20261221_092647_codex';
import {loadWardrobe} from '../wardrobe.js?v=20261221_092647_codex';
import {fighterRenderer,fighterParts,detailParts} from '../fighter-pixels.js?v=20261221_092647_codex';
import {pixelAsset} from '../asset-url.js?v=20261221_092647_codex';
import {getFighterPreset} from '../../core/fighter-registry.js?v=20261221_092647_codex';
import {MYTHIC_RIG} from '../mythic-skills.js?v=20261221_092647_codex';
import {suits,phaseFor,stance,sample,track,batPoint,GROUND} from '../ohtani-motion.js?v=20261221_092647_codex';
import {ohtaniSkills} from '../fighter-signatures-ohtani.js?v=20261221_092647_codex';
import {ohtaniBack,ohtaniBoost,ohtaniFront} from '../ohtani-fx.js?v=20261221_092647_codex';
import {timing13} from './ohtani-cues.js?v=20261221_092647_codex';
import {episodeClips,episodePose,episodeEffect,prop,episodePaint,cuePoint} from './ohtani-episode.js?v=20261221_092647_codex';
import {faceLibrary} from '../ohtani-art.js?v=20261221_092647_codex';

const motions=ohtaniSkills.map(s=>({...suits[s.id],id:suits[s.id].style,skill:s.id,
  name:s.ko.replace('[오타니] ',''),description:s.description,echo:s.afterimage,marks:s.poses}));
export const faces={calm:'평정',focus:'집중',lock:'응시',blink:'깜박임',grit:'악물기',drive:'기합',
   breath:'날숨',smirk:'옅은 미소',smile:'미소',soft:'안도',surprise:'놀람',front:'정면',frontBlink:'눈 감기',frontJoy:'환희'};
const rehearsal=track([[0,-64],[18,-32],[29,-10],[34,-4],[37,-3.1],[45,-5.6],[57,-17],[67,-50],[77,-64]]);
export const clips=[
 ...motions,
 {id:'idle',name:'타석 대기',count:120,description:'양손으로 손잡이를 잡고 뒷어깨 쪽에 배트를 둡니다. 호흡에 맞춰 시선을 고정합니다.',marks:[[0,'호흡'],[25,'깜박임'],[68,'응시'],[97,'미소']]},
 {id:'step',name:'양손 그립 스텝',count:56,description:'배트를 어깨에 기울인 채 앞발과 뒷발을 교대로 옮깁니다. 이동 거리는 따로 적용할 수 있습니다.',marks:[[0,'딛기'],[14,'앞발'],[28,'교대'],[42,'뒷발']]},
 {id:'check',name:'체크 스윙',count:78,description:'앞발을 고정하고 짧게 출발했다가 배럴이 넘어가기 전에 감속합니다.',marks:[[0,'대기'],[29,'착지'],[37,'제동'],[57,'회수']]},
 {id:'watch',name:'타구 추적과 미소',count:108,description:'타구를 끝까지 좇던 시선이 정면을 향하고, 숨을 내쉬면서 미소를 짓습니다.',marks:[[0,'추적'],[37,'날숨'],[52,'정면'],[71,'미소'],[97,'복귀']]},
 ...episodeClips
];
export const layout={width:432,height:272,pivot:[166,246],columns:8,fps:60};
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const loadImage=path=>new Promise((resolve,reject)=>{
  const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error(path));im.src=pixelAsset(path);
});
export async function loadOhtani(){
 const [data,wardrobe,head]=await Promise.all([
   fetch(pixelAsset('art/rush-rig.json')).then(r=>r.json()),
   loadWardrobe(loadImage,{progressive:true}),loadImage('art/signature-heads.png')
 ]);
 const look=getFighterPreset('ohtani').look;
 const [base,defender]=MYTHIC_RIG.restPair(data,[look,getFighterPreset('kr_avg_male').look]);
 const render=fighterRenderer(data.drawings,wardrobe),tile=faceLibrary(head);
 const {width,height,pivot,columns}=layout,ox=Math.round(pivot[0]-2*base.hip[0]),oy=Math.round(pivot[1]-2*GROUND);
 const point=p=>p?.map((n,i)=>Math.round((n*2+(i?oy:ox))*100)/100);
 const ghost=canvas(width,height).getContext('2d');
 const at=(s,f,face=null)=>{
   if(s.duetPose)return s.duetPose(base,f,face);
   if(s.episode)return episodePose(base,s,f,face);
   const u=f/s.count,w=u*2*Math.PI;
   if(s.id==='idle')return face?sample(base,-64,{breath:w,face}):stance(base,u);
   if(s.id==='step')return sample(base,-64,{breath:w,carry:Math.sin(w),walk:Math.cos(w),face:face||'lock'});
   if(s.id==='check')return sample(base,rehearsal(f)[0],{face:face||(f<16?'calm':f<30?'focus':f<45?'grit':f<62?'breath':'lock')});
   if(s.id==='watch'){
     const p=sample(base,-64,{breath:w,face:face||(f<8?'lock':f<35?'focus':f<49?'breath':f<52?'blink':f<59?'front':f<79?'frontJoy':f<84?'frontBlink':f<97?'smile':'calm')});
     p.angle-=16*Math.sin(Math.PI*Math.min(1,f/53))**2;
     return p;
   }
   return sample(base,phaseFor(s,f),{...config(s),face});
 };
 function config(s){return {style:s.style,heightBias:s.style==='lift'?0:MYTHIC_RIG.clamp((91-defender.shoulders[1][1])*1.24,-5,13)}}
 function scene(s,f,face){
   const p=at(s,f,face);
   if(s.episode)return {p,m:episodeEffect(s,f,k=>at(s,k,face))};
   if(s.hit==null)return {p};
   const project=v=>sample(base,v,config(s)),hit=project(0);
   return {p,m:{style:s.style,phase:p.ohtani.phase,t:f-s.hit,at:project,reply:'yield',
    aim:hit.batHidden?[hit.hands[0][0]+3.4,hit.hands[0][1]]:batPoint(hit,34)}};
 }
 // Export independent layers through exactly the same renderer, without
 // arms, loose props or effects masking the shoulder-to-head seam.
 function paintLayer(c,s,f,part,face=null){
   const bits=part==='head'?fighterParts.head:part==='torso'?detailParts.trunk:null;
   if(!bits)throw new RangeError('Unknown layer '+part);
   const p=at(s,f,face);
   c.save();c.resetTransform();c.clearRect(0,0,width,height);c.imageSmoothingEnabled=false;
   c.setTransform(2,0,0,2,ox,oy);render(c,0,look,p,undefined,undefined,bits);c.restore();
 }
 function actor(c,p){
   c.save();c.setTransform(2,0,0,2,ox,oy);c.imageSmoothingEnabled=false;render(c,0,look,p);c.restore();
 }
 function paint(c,s,f,{fx=false,face=null,flip=false,duet=null}={}){
   const {p,m}=scene(s,f,face);
   // Independent switches for the paired stage. The standalone player still
   // takes the original boolean and the unmodified skill timeline.
   const motion=duet?.stretch??fx,impact=duet?.impact??fx;
   if(duet?.contact&&m){
     m.aim=[duet.contact[0]+(pivot[0]-ox)/2,duet.contact[1]+(pivot[1]-oy)/2];
     // A light shirt occupies the impact area in two-shots. Preserve its outline.
     m.strength=(m.strength??1)*.77;
   }
   c.save();c.resetTransform();c.clearRect(0,0,width,height);c.imageSmoothingEnabled=false;
   if(flip){c.translate(width,0);c.scale(-1,1)}
   if(m&&motion&&s.echo.windows.some(([a,b])=>f>=a&&f<=b)){
     for(const [delay,color,alpha] of s.echo.trails){
       ghost.clearRect(0,0,width,height);actor(ghost,at(s,Math.max(0,f-delay),face));
       ghost.save();ghost.globalCompositeOperation='source-atop';ghost.globalAlpha=.73;
       ghost.fillStyle=color;ghost.fillRect(0,0,width,height);ghost.restore();
       c.save();c.globalAlpha=alpha;c.drawImage(ghost.canvas,0,0);c.restore();
     }
   }
   c.translate(ox,oy);c.scale(2,2);
   if(m&&motion)ohtaniBack(c,m);
   render(c,0,look,m&&motion?ohtaniBoost([p],m)[0]:p);
   if(s.episode){
     prop(c,p);
     // The two-character stage owns the one shared knife contact.
     if(impact&&(!duet||!s.events.some(e=>e.kind==='hurt'&&f>=e.frame&&f<e.frame+25)))episodePaint(c,s,f,k=>at(s,k,face));
   }
   if(m&&(impact||motion))ohtaniFront(c,duet?{...m,history:motion?m.history:0,reply:impact?m.reply:'evade'}:m);
   c.restore();
   return p;
 }
 function meta(s,f,flip=false,face=null){
   const {p,m}=scene(s,f,face);
   const pt=a=>{const v=point(a);if(flip)v[0]=+(width-v[0]).toFixed(2);return v};
   const event=s.events?.find(e=>e.frame===f),loose=p.ohtani.loose;
   return {...(event?{cue:{kind:event.kind,point:pt(cuePoint(p,event))}}:{}),
     ...(loose?{looseBat:{tip:pt(loose.tip),knob:pt(loose.knob),barrel:pt(loose.barrel)}}:{}),
     frame:f,face:p.ohtani.face,hip:pt(p.hip),head:pt(p.head),
     shoulders:p.shoulders.map(pt),elbows:p.elbows.map(pt),hands:p.hands.map(pt),
     knees:p.knees.map(pt),feet:p.soles.map(q=>pt(q(5,2.4))),frontArm:p.frontArm,
     bat:p.batHidden?null:{grip:p.ohtani.offHand?'right':'both',knob:pt(batPoint(p,-9.4)),tip:pt(batPoint(p,37.7)),barrel:pt(batPoint(p,34)),behind:p.ohtani.behind},
     contact:m&&(event?.kind==='strike'||event?.kind==='jam'||f===s.hit)?pt(m.aim):null};
 }
 function manifest(s,opt={}){
   const {fx=false,flip=false,face=null}=opt;
   return {...layout,pivot:[flip?width-pivot[0]:pivot[0],pivot[1]],name:s.name,id:s.id,skill:s.skill??null,
     ...(s.episode?{events:s.events,seed:s.seed}:{}),
     hit:s.hit??null,count:s.count,marks:s.marks,fx:!!(fx&&(s.skill||s.effects)),flip,
     frames:Array.from({length:s.count},(_,i)=>meta(s,i,flip,face))};
 }
 function sheet(s,opt={}){
   const dst=canvas(width*columns,height*Math.ceil(s.count/columns)).getContext('2d');
   const one=canvas(width,height).getContext('2d');
   for(let i=0;i<s.count;i++){
     paint(one,s,i,opt);dst.drawImage(one.canvas,i%columns*width,Math.floor(i/columns)*height);
   }
   return dst.canvas;
 }
 function expressions(){
   const ctx=canvas(96*7,104*2).getContext('2d');
   Object.keys(faces).forEach((key,i)=>ctx.drawImage(tile(key),96*(i%7),104*Math.floor(i/7)));
   return ctx.canvas;
 }
 return {at,paint,paintLayer,manifest,sheet,expressions,tile,clips,faces,layout,frameInfo:meta,ep13:timing13(clips,paint,meta)};
}
