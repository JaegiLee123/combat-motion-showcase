// Compose the approved pixel cels in local half-unit pixels. A joint's
// signed Z comes from the same IK solve as its two screen coordinates.
// Occlusion is evaluated at each covered pixel, never on a clip/frame ID.
import {surface} from './bat-scene.js?v=20261219_224021_gemini';
import {sleeve,fingers} from './bat-uniform.js?v=20261219_224021_gemini';
import {paintKim,settleOffset} from './average-art.js?v=20261219_224021_gemini';
import {detailParts as parts} from '../fighter-pixels.js?v=20261219_224021_gemini';
import {S} from './average-motion.js?v=20261219_224021_gemini';
import {projectKim} from './bat-rig.js?v=20261219_224021_gemini';

const W=224,H=224,pen=surface(W,H),depth=new Float32Array(W*H);
const clamp=x=>Math.max(0,Math.min(1,x));
const armBits=[[parts.nearUpperArm,parts.nearForearm],[parts.farUpperArm,parts.farForearm]];

export function stackKim(c,r,rival,weapon,paintHand=fingers){
 const g=projectKim(r);g.rival=rival;
 const ox=112-Math.round(r.hip[0]*2),oy=202;
 const offset=g.expression==='unconscious'||r.grounded&&r.hip[1]>-14?settleOffset(g)/S:0;
 const reset=()=>{
  pen.resetTransform();pen.clearRect(0,0,W,H);
  pen.setTransform(2,0,0,2,ox,oy);pen.translate(0,offset)
 };
 const ink=bits=>{
  pen.save();pen.translate(r.hip[0],0);pen.scale(1/S,1/S);
  paintKim(pen,g,bits);pen.restore()
 };
 reset();ink(3|8);
 if(weapon)weapon(pen,r);
 const base=pen.getImageData(0,0,W,H),pixels=new Uint32Array(base.data.buffer);
 const legLine=Math.floor(oy+2*(r.hip[1]+offset))*W;
 for(let i=0;i<pixels.length;i++)depth[i]=pixels[i]?(i>=legLine?1:1.8):-Infinity;
 // Use the actual notched edge of the bag, including the head tilt.
 reset();ink(16);
 const hx=Math.round(ox+2*r.head[0])-38,hy=Math.round(oy+2*(r.head[1]+offset))-38;
 const head=new Uint32Array(pen.getImageData(hx,hy,76,76).data.buffer);
 for(let k=0;k<head.length;k++)if(head[k]){
  const i=(hy+Math.floor(k/76))*W+hx+k%76;
  // As the chin tucks during the fall, the bag covers the sleeve cap.
  // The elbow and hand can still move independently in front of it.
  depth[i]=r.grounded?7:4.9;pixels[i]=head[k]
 }
 for(const j of [1,0]){
  const [a,e,h]=r.arms[j];
  for(const fore of [0,1]){
   const from=fore?e:a,to=fore?h:e;
   reset();ink(armBits[j][fore]);sleeve(pen,r,j,fore?'lower':'upper');
   if(fore&&!r.attached?.[j])paintHand(pen,r,j);
   const ax=ox+2*from[0],ay=oy+2*(from[1]+offset);
   const dx=2*(to[0]-from[0]),dy=2*(to[1]-from[1]),d=dx*dx+dy*dy||1;
   const l=Math.max(0,Math.floor(Math.min(ax,ax+dx))-18);
   const t=Math.max(0,Math.floor(Math.min(ay,ay+dy))-18);
   const w=Math.min(W,Math.ceil(Math.max(ax,ax+dx))+18)-l;
   const ht=Math.min(H,Math.ceil(Math.max(ay,ay+dy))+18)-t;
   const src=new Uint32Array(pen.getImageData(l,t,w,ht).data.buffer);
   for(let k=0;k<src.length;k++)if(src[k]){
    const x=l+k%w,y=t+Math.floor(k/w),i=y*W+x;
    let u=clamp(((x+.5-ax)*dx+(y+.5-ay)*dy)/d);
    // A sleeve belongs to the shoulder, even if its elbow crosses the
    // front of the chest. Beyond the cuff interpolate toward the elbow.
    if(!fore)u=clamp((u-.53)/.47);
    const z=from[2]+u*(to[2]-from[2])+(fore?1.5:1.15)+(j?0:.35);
    if(z>=depth[i]){pixels[i]=src[k];depth[i]=z}
   }
  }
 }
 pen.resetTransform();pen.putImageData(base,0,0);
 c.drawImage(pen.canvas,-ox/2,-oy/2,W/2,H/2)
}
