// Kinetic equipment: draw the tee cuff, elbow crease and fingers with the
// same integer rasterizer as the fighter. Units stay in the native ring.
import {PixelLayer,packed} from '../fighter-pixels.js?v=20261219_224021_gemini';
import {segment} from '../build.js?v=20261219_224021_gemini';
import {clamp} from './average-math.js?v=20261219_224021_gemini';
import {norm,sub,unit,xy,along} from './bat-rig.js?v=20261219_224021_gemini';
const layer=new PixelLayer();
const [ink,shade,crease,tan,skin,light,white,tee,seam,shadow]=
 '221d32 8c5151 c07859 e8a67c fdcea3 ffe0bc fafcff dce4ee 9aa7b8 64687f'.split(' ').map(packed);
const paint=(mode,coords,at,col,edge=ink)=>layer.shape(mode,coords,(x,y)=>{
 const [u,v]=at(x,y);return [u+160,v+113]
},col,edge);
function finish(c){c.save();c.translate(-160,-113);layer.flush(c);c.restore()}
export function sleeve(c,r,j,section='both'){
 const [a,b,h]=r.arms[j],q=r.wrists?.[j]||h;
 const length=norm(sub(xy(a),xy(b))),fore=norm(sub(xy(q),xy(b)));
 const upper=segment(a,b,1),lower=segment(b,q,1);
 const bend=clamp(1-norm(sub(a,h))/24);
 const cuff=(r.gloved?.63:.56)-.115*bend-.065*clamp(1-length/10);
 const at=(u,w)=>upper(u*cuff,w*(1.15-.095*bend));
 layer.clear();
 if(section!=='lower'&&length>2.2){
  // Anchor the shoulder seam, then shorten the fabric towards the inside
  // of the elbow. One light plane and a stitched hem turn with the arm.
  paint(2,[-.37,-1.45,-.13,-3.45,.26,-4.1,.83,-3.95,1.03,-3.55,.99,0,1.05,3.65,.45,4.15,.03,3.6,-.30,2.5],at,j?seam:tee);
  paint(0,[-.15,-1.7,.09,-3.14,.61,-3.37,.81,-2.9,.62,.34,.16,1.9,-.08,.9],at,j?tee:white);
  paint(0,[.37,2.4,.7,1.0,.88,1.8,.88,2.91,.43,3.4],at,j?shadow:seam);
  paint(1,[.8,-3.18,.76,-.4,.83,3.25],at,j?shadow:seam);
  paint(1,[.97,-3.1,.97,-.2,.99,3.3],at,shadow);
 }
 if(section!=='upper'&&fore>3.4){
  // The inner fold belongs to the forearm. Don't draw a full ring on the joint.
  const cross=(b[0]-a[0])*(q[1]-b[1])-(b[1]-a[1])*(q[0]-b[0]);
  const elbow=(u,w)=>lower(u,(cross<0?-1:1)*w);
  paint(0,[-.06,.75,.03,2.15,.34,2.28,.64,1.62,.32,1.1],elbow,j?crease:tan);
  paint(1,[-.02,1.36,.16,.52,.31,.76],elbow,j?shade:crease);
  paint(1,[.19,-1.64,.5,-1.5,.74,-1.16],elbow,j?skin:light)
 }
 finish(c)
}
// A closed hand wraps around its own socket. The thumb and index finger
// pass OVER the handle, the heel of the hand blends back into the wrist.
export function fingers(c,r,j){
 const [,elbow,at]=r.arms[j],wrist=r.wrists?.[j]||elbow;
 let dir=unit(sub(xy(at),xy(wrist)));
 if(norm(dir)<.4)dir=[1,0];
 const across=r.attached?.[j]?unit(xy(r.bat.v)):r.knife&&j?[.96,-.27]:[-dir[1],dir[0]];
 const sign=j?-1:1;
 const knuckle=(x,y)=>[at[0]+x*across[0]-y*across[1]*sign,at[1]+x*across[1]+y*across[0]*sign];
 layer.clear();
 const base=segment(wrist,at,1);
 if(norm(sub(xy(wrist),xy(at)))>.7){
  paint(0,[-.18,-1.8,.54,-2.1,1.1,-1.7,1.1,1.8,.33,2,-.2,1.82],base,j?tan:skin);
  paint(1,[-.28,-1.94,.58,-2.24],base,ink);paint(1,[-.22,2,.53,2.28],base,ink)
 }
 paint(2,[-3.62,-1.67,-2.93,-3.08,-.91,-3.68,2.25,-3.42,3.35,-2.64,3.54,.25,2.74,2.85,.44,3.28,-2.4,2.87,-3.52,1.54],knuckle,j?tan:skin);
 paint(0,[-2.99,.22,-1.5,1.31,1.6,.98,2.97,-.09,2.64,1.79,.28,2.77,-2.11,2.34],knuckle,j?crease:tan);
 paint(1,[-2.54,-2.0,-1.02,-2.72,1.9,-2.45],knuckle,j?skin:light);
 for(const x of [-1.42,.05,1.56])paint(1,[x,-2.59,x-.15,-1.4],knuckle,j?crease:tan);
 paint(1,[-2.74,1.18,-1.9,.26,.54,-.16,1.25,.74,.07,1.49],knuckle,j?shade:crease);
 paint(1,[-1.94,1.2,-.6,.61],knuckle,skin);
 finish(c)
}
