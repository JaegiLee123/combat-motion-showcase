// Side view and RGBA export share the game's rig, wardrobe and pose sampler.
import '../../core/canonical-mma-engine.js?v=20261221_092647_codex';
import {getFighterPreset} from '../../core/fighter-registry.js?v=20261221_092647_codex';
import {MYTHIC_RIG as R} from '../mythic-skills.js?v=20261221_092647_codex';
import {pixelAsset} from '../asset-url.js?v=20261221_092647_codex';
import {loadWardrobe} from '../wardrobe.js?v=20261221_092647_codex';
import {fighterRenderer,fighterParts,detailParts} from '../fighter-pixels.js?v=20261221_092647_codex';
import {rushDrawing,rushWarp} from '../rush-impact.js?v=20261221_092647_codex';
export const layout={width:432,height:248,pivot:[174,222],columns:8,fps:60};
const {width,height,pivot,columns}=layout;
const make=(w=width,h=height)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const loadImage=async path=>{const im=new Image();im.src=pixelAsset(path);await im.decode();return im};
const round=n=>Math.round(n*1e3)/1e3;
export async function loadBoxer({slot,fighter,clips,byId,faces,tiles,pose,impact,wake,burst,flecks,portrait,boostDrawing=rushDrawing,hitPoint=(p,e)=>p.fists[e.hand]}){

 const [data,wardrobe,heads]=await Promise.all([
   fetch(pixelAsset('art/rush-rig.json')).then(r=>r.json()),loadWardrobe(loadImage,{progressive:true}),loadImage(portrait)]);
 const look=getFighterPreset(fighter).look;
 await wardrobe.prepareHead(look);
 const [base]=R.restPair(data,[look,getFighterPreset('ngannou').look]);
 const render=fighterRenderer(data.drawings,wardrobe),tile=tiles(heads);
 const ox=pivot[0]-2*base.hip[0],oy=pivot[1]-2*R.MAT_Y;
 const plane=make(640,320).getContext('2d'),ink=make(144,144).getContext('2d');
 const ghost=make(640,320).getContext('2d');
 const bank=new Map();
 function at(s,f,face=null){
   const id=typeof s==='string'?s:s.id;
   if(!bank.has(id))bank.set(id,[]);
   const p=bank.get(id)[f]??=pose(base,byId[id],f);
   if(!face||!faces[face])return p;
   return {...p,[slot]:{...p[slot],face}};
 }
 function layer(c,p,alpha,tint,limb){
   ghost.setTransform(2,0,0,2,0,0);ghost.clearRect(0,0,320,160);ghost.imageSmoothingEnabled=false;
   const mask=limb==null?fighterParts.nearArm|fighterParts.farArm|detailParts.trunk:
     limb===p.frontLeg?fighterParts.nearLeg:fighterParts.farLeg;
   render(ghost,0,look,p,undefined,undefined,mask);
   ghost.save();ghost.globalCompositeOperation='source-atop';ghost.globalAlpha=.77;
   ghost.fillStyle=tint;ghost.fillRect(0,0,320,160);ghost.restore();
   c.save();c.globalAlpha=alpha;c.drawImage(ghost.canvas,0,0,320,160);c.restore();
 }
 function output(c,flip){
   c.save();c.resetTransform();c.clearRect(0,0,width,height);c.imageSmoothingEnabled=false;
   if(flip){c.translate(width,0);c.scale(-1,1)}
   c.drawImage(plane.canvas,ox,oy);c.restore();
 }
 function paint(c,item,f,{fx=false,flip=false,face=null,boost=true,warp=true,impact:shine=true,part=null}={}){
   const s=typeof item==='string'?byId[item]:item;
   const get=k=>at(s,k,face),p=get(f);
   const q=impact(s,f,get);
   const on=fx&&s.effects&&!part;
   plane.setTransform(2,0,0,2,0,0);plane.clearRect(0,0,320,160);plane.imageSmoothingEnabled=false;
   if(on&&shine)wake(plane,s,f,get,q,(v,a,b,limb)=>layer(plane,v,a,b,limb));
   render(plane,0,look,on&&boost&&q?boostDrawing([p],q)[0]:p,undefined,undefined,part??63);
   if(on&&warp&&q)rushWarp(plane,ink,{rush:q});
   if(on&&shine){flecks(plane,p,s,f);burst(plane,q)}
   output(c,flip);
   return p;
 }
 function frameInfo(s,f,flip=false,face=null,opt={}){
   const p=at(s,f,face);
   const pt=([x,y])=>[round(flip?width-ox-2*x:2*x+ox),round(y*2+oy)];
   const event=s.events.find(v=>v.frame===f);
   const bones={};
   const fx=opt.fx&&s.effects&&opt.boost!==false&&s.events.length;
   const visual=fx?boostDrawing([p],impact(s,f,k=>at(s,k,face)))[0]:p;
   const boosted=visual!==p?{knees:visual.knees.map(pt),ankles:visual.ankles.map(pt),elbows:visual.elbows.map(pt),hands:visual.hands.map(pt),fists:visual.fists.map(pt)}:null;
   for(const key of ['shoulders','elbows','hands','fists','roots','knees','ankles'])bones[key]=p[key].map(pt);
   return {frame:f,face:p[slot].face,hip:pt(p.hip),head:pt(p.head),...bones,
      feet:p.soles.map(q=>pt(q(5,2.4))),planted:p[slot].feet.map(a=>a.rise<.15),
      frontArm:p.frontArm,leadForearmInFront:p[slot].crossing,boosted,depth:p[slot].spatial.hands.map(a=>round(a[2]*2)),
      contact:event&&!s.miss?pt(hitPoint(p,event)):null};
 }
 const manifest=(s,opt={})=>({...layout,pivot:[opt.flip?width-pivot[0]:pivot[0],pivot[1]],id:s.id,name:s.name,skill:s.skill,
   count:s.count,group:s.group,steps:s.steps,impulses:s.impulses||[],marks:s.marks,events:s.events.map(v=>({...v,contact:!s.miss})),travelX:2*(s.travel||0)*(opt.flip?-1:1),
   loop:!!s.loop,flip:!!opt.flip,fx:!!(opt.fx&&s.effects),boost:opt.boost!==false,warp:opt.warp!==false,impact:opt.impact!==false,
   frames:Array.from({length:s.count},(_,i)=>frameInfo(s,i,opt.flip,opt.face,opt))});
 function sheet(s,opt={}){
   const dst=make(width*columns,height*Math.ceil(s.count/columns)).getContext('2d'),c=make().getContext('2d');
   for(let i=0;i<s.count;i++){paint(c,s,i,opt);dst.drawImage(c.canvas,i%columns*width,Math.floor(i/columns)*height)}
   return dst.canvas;
 }
 function expressions(){
   const out=make(96*6,104*3).getContext('2d');
   Object.keys(faces).forEach((name,i)=>out.drawImage(tile(name),i%6*96,Math.floor(i/6)*104));return out.canvas;
 }
 return {originX:base.hip[0],at,paint,frameInfo,layout,manifest,sheet,expressions,tile,clips,byId,faces};
}
