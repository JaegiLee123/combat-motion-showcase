import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
import {R as rad, add, blend, clamp,win} from './silver-motion.js?v=20261221_092647_codex';
const PI=Math.PI;
export function line(c,pts,color,w){
 c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();
 for(const [x,y] of pts)c.lineTo(x,y);
 c.stroke()
}
export function poly(c,pts,color){
 c.fillStyle=color;c.beginPath();for(const [x,y]of pts)c.lineTo(x,y);c.closePath();c.fill()
}
export function oval(c,x,y,w,h,col,a=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill();
}
function limbLine(c,[a,b,d],w,col){
 const p=blend(a,b,.76),q=blend(b,d,.26);
 c.lineJoin=c.lineCap='round';c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(...a);
 c.lineTo(...p);c.quadraticCurveTo(...b,...q);c.lineTo(...d);c.stroke()
}
const tone=['#40556b','#32445a','#1d2c43','#172339','#111b30'];
export function runner(c,p,sil=null){
 const z=1,col=sil||"#17202b",back=sil||"#384754";
 const {hip,chest,head,legs,arms}=p;
 function draw(j,color){
   const leg=legs[j],arm=arms[j];limbLine(c,leg,z*9.6,color);
   const b=leg[1],a=leg[2],stride=p.state==='run'||p.state==='impact';
   line(c,[a,p.feet?.[j]??(stride?add(a,-1*6*z,0):add(a,-1*(a[1]-b[1])*.22,1*(a[0]-b[0])*.22))],color,z*9.2);
   limbLine(c,arm,z*8.1,color);oval(c,...arm[2],4.8*z,4.8*z,color)
 }
 draw(1,back);
 // One continuous line of weight from shoulder to glute.
 line(c,[hip,chest,head],col,14*z);
 draw(0,col);
 oval(c,...head,12*z,12*z,col);
 if(!sil){
   c.beginPath();c.arc(...head,11.35*z,3.78,5.36);
   c.lineWidth=1.18*z;c.strokeStyle='#b8e1dc80';c.stroke();
 }
}

// Same right-corner original mesh, palette, head tiles, hand and foot cels
// as the authored Tyson / Silverback cut. Only joint paths change.
import {fighterRenderer} from '../fighter-pixels.js?v=20261221_092647_codex';
import {fitRest,local} from '../build.js?v=20261221_092647_codex';
import {adjustRigPose,defaultRig} from '../body-rig.js?v=20261221_092647_codex';
import {SILVERBACK} from '../signature-looks.js?v=20261221_092647_codex';
import {getFighterPreset} from '../../core/fighter-registry.js?v=20261221_092647_codex';
import {loadWardrobe} from '../wardrobe.js?v=20261221_092647_codex';
const original=defaultRig(SILVERBACK),look={...getFighterPreset('silverback').look,bodyDraft:original};
let draw,ref;
export function headScale(){return S*ref.size.head/2}
const sheet=()=>document.createElement('canvas');
const image=async path=>{const im=new Image();im.src=new URL('../'+path,import.meta.url).href;await im.decode();return im};
export const ready=Promise.all([
 fetch(new URL('../art/rush-rig.json',import.meta.url)).then(r=>r.json()),
 loadWardrobe(image,{progressive:true})
]).then(([data,wardrobe])=>{
 const base=fitRest(data.clips.idle.boxing[0][1],look,1);base.finish();
 ref=adjustRigPose(base,original);
 // The local yaw library is built only from the two original game views.
 const portrait=portraitLibrary(wardrobe.head(0,1,look,'normal',0),wardrobe.frontTurnHead(1,look),
     wardrobe.head(0,1,look,'fierce',0));
 const art={...wardrobe,head:(a,b,l,k,r)=>k?.eyes?portrait(k):wardrobe.head(a,b,l,k,r)};
 // The source film uses graphite trunks and black mitts on the blue corner.
 data.drawings[1].colors.splice(7,13,'171820','2d2d37','474851','60616a','787984',
  '14151d','24252f','3a3b45','595a62','15141b','21222c','393743','514f57');
 draw=fighterRenderer(data.drawings,art);
});
export const authorPose=()=>ref;
import {actorScale as S,faceState,lung,portraitLibrary} from './silver-face.js?v=20261221_092647_codex';
import {saddle} from './terrace-saddle.js?v=20261221_092647_codex';
export function fitted(g){
 const to=([x,y])=>[150+x/S,148+y/S],hip=to(g.hip),d=1;
 const lean=g.tilt,pelvis=lean*(.23+.27*(g.resting||0));
 const breath=lung(g);
 const rib=breath.swell*breath.power-1.05*(g.drum?.recoil||0);
 const prop=ref.size,size={...prop,chest:prop.chest*(g.ravine?1.088:1)*(1+.027*rib-.065*(g.resting||0)),waist:prop.waist*(g.ravine?1.04:1)*(1+.012*rib),foot:prop.foot*.96};
 const state=faceState(g,breath),expr=g.face==='grit'?'hurt':g.face==='roar'?'fierce':state;
 const hands=g.arms.map(l=>to(l[2])),elbows=g.arms.map(l=>to(l[1])),fistAngles=g.wrists;
 const ankles=g.legs.map(l=>to(l[2]));
 const feet=ankles.map(a=>add(a,0,1.27));
 const soles=feet.map((p,j)=>{
   const at=local(p,d,g.toe[j]);
   return (x,y)=>at(x*size.foot,y)
 });
 return {...ref,d,hip,head:to(state.origin),lean,pelvis,belt:local(hip,d,pelvis),size,
    hands,elbows,fists:g.pads.map(to),fistAngles,shoulders:g.arms.map(l=>to(l[0])),
    roots:g.legs.map(l=>to(l[0])),knees:g.legs.map(l=>to(l[1])),
    feet,soles,ankles,angle:-9+g.yaw/rad,grip:0,expression:expr,roar:g.face==='roar'?1:0,
    glove:.8,frontArm:0,frontLeg:0,headTurn:0,appliedBodyRig:original};
}
const cache=sheet();cache.width=490;cache.height=366;
const ctx=cache.getContext('2d');ctx.imageSmoothingEnabled=false;
const black='#221f2c',mid='#5f5865';
// The palm forms a shallow cup, with an offset thumb and four curved
// fingers. The silhouette opens on the upswing and flattens a little
// on the ribs. Keep the knuckle contact cel on the ground.
function drumPalm(c,d,j){
 const q=d.cup,k=d.press[j],lead=d.lag[j];
 // The far wrist rolls as it leaves the ground. Let the thumb pass
 // behind the palm first, then come back around the opposite edge.
 const turn=j?1-2*clamp((q-.14)/.64):1;
 c.scale(1+.09*k*q,1-.045*lead);
 const dark=j?'#302e3b':'#423b4b',grey=j?'#534e5c':'#696171',light=j?'#756e7c':'#928895';
 poly(c,[[-6,-4],[-8,4],[-9,10],[-5,14],[6,14],[9,10],[7,3],[6,-4]],black);
 poly(c,[[-5,-4],[-7,5],[-7,10],[5,12],[7,7],[6,-4],[3,-2]],dark);
 poly(c,[[-5,-1],[-6,7],[0,10],[5,8],[6,3],[2,3]],grey);
 const bend=q*(1-.46*lead),spread=q*(1.04-.89*k);
 for(let i=3;i>=0;i--){
   const side=(i-1.5)*turn+1.5;
   const x=(i-1.5)*3.8,top=8+.44*side,tip=13.6+[1.9,3.3,2.2,-.7][j?3-i:i]*q;
   const mid=x+spread*(i-1.5)*.86;
   const nail=mid+turn*(-1.25*bend+lead*.4);
   const path=[[x,top],[mid,tip-2.8],[nail,tip]];
   line(c,path,black,5);
   line(c,path,dark,3.13);
   line(c,[[x,top],[mid,tip-2.7]],grey,3.1);
   line(c,[[x-.56,top-.34],[mid-.53,tip-3]],light,1.15);
   oval(c,nail-.32,tip-.41,1,.65,grey);
 }
 const u=9.7+1.36*spread,v=11.1-.75*k;
 const thumb=[[5,3],[u,6.7],[u-1.28-q,v]];
 c.save();c.scale(Math.sign(turn)||1,1);
 c.globalAlpha=clamp((Math.abs(turn)-.18)/.82);
 line(c,thumb,black,5.7);line(c,thumb,dark,3.9);
 line(c,[[5.3,3.4],[u,6.74]],grey,3.5);
 line(c,[[-5,3],[-3,6],[-2,7]],light,1.2);
 c.restore();
}
function ribShadow(c,g){
 for(let j=0;j<2;j++){
   const k=g.drum.press[j];
   if(k<.41)continue;
   const [x,y]=g.pads[j];
   c.save();
   c.globalAlpha=(k-.41)*.86;
   oval(c,x-.8,y+3,11.5,9,'#2f253e',j?-.55:-.07);
   // Creases in the coat follow the palm rather than a screen-space flash.
   for(let i=0;i<3;i++){
     const a=(j?2.9:.52)+i*.32,l=11+2*k;
     const p=r=>[x+Math.cos(a)*r,y+Math.sin(a)*r];
     line(c,[p(9),p(l)],i===1?'#c0b2b1':'#564b60',1.4);
   }
   c.restore();
 }
}
// Paint a palm under the ankle, then the near fingers and thumb over it.
// All three passes use the same world pin as the stick figure.
function clasp(c,g){
 const p=g.other,w=g.arms[0][2],k=g.grip[0],pad=g.pads[0];
 const spread=g.claspEnd?win(g.f,6,19,g.claspEnd+7,g.claspEnd+22):win(g.f,6,19,119,139),open=spread*(1-k);
 const grip=blend(pad,p.base,.38*k*k),[x,y]=grip;
 const a=(g.claspEnd?1-spread+spread*win(g.f,45,61,g.claspEnd+4,g.claspEnd+14):1-spread)*g.wrists[0]*rad,cs=Math.cos(a),sn=Math.sin(a);
 const at=(u,v)=>[x+u*cs-v*sn,Math.min(-2.32,y+u*sn+v*cs)];
 const dark='#3a3443',grey='#625967',lit='#938593';
 c.save();
 c.beginPath();c.rect(w[0]-28,w[1]-30,70,30-w[1]);c.clip();
 const palm=at(-1,-1.65);
 line(c,[w,palm],black,16.6);line(c,[w,palm],dark,14.6);
 oval(c,...palm,7.7,6.65,grey,g.wrists[0]*rad);
 const digits=[];
 for(let i=0;i<4;i++){
   const n=i-1.5,v=n*(3.68+.65*open)-.85*spread;
   const u=3.1+3.8*spread+2.8*open-.48*n*n;
   const base=at(-5.7,v*.73-.97),joint=at(u-2.1,v-.68*open);
   const tip=at(u+1.5*open-3.5*k,v+.7+open*n*.54);
   const knuckle=at(u,v+.27);
   const strand=[base,joint,knuckle,tip];
   line(c,strand,black,5.86);
   line(c,strand,i<2?'#766d7c':grey,4.15);
   digits.push(strand);
 }
 if(g.f>=18&&g.f<=(g.claspEnd?g.claspEnd+2:120)){
   // Repaint the intact ankle only where the palm crossed it.
   c.save();c.beginPath();c.arc(x,y,16,0,2*PI);c.clip();
   limbLine(c,p.legs[0],9.6,'#17202b');
   line(c,[p.base,p.feet[0]],'#17202b',9.2);
   c.restore();
 }
 for(let i=3;i>=0;i--){
   const [,joint,knuckle,tip]=digits[i];
   line(c,[joint,knuckle,tip],black,5.23);
   line(c,[joint,knuckle,tip],i>1?grey:'#766b7a',3.58);
   line(c,[add(knuckle,-.5,-.45),add(tip,.32,-.57)],lit,1.05);
 }
 const high=add(w,1,-4);
 const base=at(-4.8,-6.1-3.45*open),tip=at(-1.1+5.3*open,-2.7-7.6*open);
 line(c,[high,base,tip],black,6.9);
 line(c,[high,base,tip],grey,4.8);
 line(c,[add(high,0,-.6),add(base,0,-1.1)],lit,1.6);
 c.restore();
}
// A supporting hand can change pressure without translating on the dirt.
// Relaxation travels from the scapula to the thumb and then the outer digit.
export function handPressure(g,j,lag=0){
 const f=Math.max(0,g.f-lag-(j?6:3)),b=lung({id:g.id,f});
 return clamp(.23+.36*b.expel+.09*b.oral-.13*b.swell+
   (g.id==='rest'?.26*win(f,4,23,116,169):(j?-.17:.24)*win(f,54,86,104,132)));
}
function restingPalm(c,g,j){
 const [x]=g.pads[j],w=g.arms[j][2],p=handPressure(g,j);
 const dark=j?'#322e3c':'#413b49',skin=j?'#524956':'#68606e',light=j?'#716675':'#948898';
 c.save();
 // The heel of the hand stays steep, while the middle joints bear
 // weight along one common support plane, even when seen obliquely.
 c.translate(x,0);
 const base=w[0]-x;
 poly(c,[[base-6,-19],[base-7.5,-13],[-9,-4],[-4,-2],[6,-2],[10,-8],[base+6,-20]],black);
 poly(c,[[base-4,-19],[base-6,-13],[-7,-6],[3,-4],[8,-9],[base+4,-19]],dark);
 poly(c,[[base-4,-16],[base-2,-10+p],[5,-7],[3,-12+p],[base+2,-17]],skin);
 for(let i=3;i>=0;i--){
   const k=handPressure(g,j,1+(3-i)*2);
   const u=(i-1.5)*4.32,a=(i===0?1.1:i===3?.65:0)*(1-.63*k);
   const bottom=-.22-a,h=3.8-.64*k;
   const peak=[u-1.4-.56*k,bottom-h*1.71],end=[u,bottom-h];
   line(c,[[u-3.7,-10.5+.94*k],peak,end],black,5.74);
   oval(c,u,bottom-h,2.88+.16*k,h,black,-.05);
   line(c,[[u-3.4,-10+.94*k],peak,end],skin,3.58);
   oval(c,u,bottom-h-.18,1.88+.21*k,h-.92,dark,-.07);
   line(c,[add(peak,-.4,-.5),add(peak,1.26,.11)],light,1.36);
   line(c,[add(end,-1,.7),add(end,.8,.47)],skin,1.04)
 }
 const curl=handPressure(g,j,5),thumb=[[base+6,-14],[6.6,-12+1.6*p],[9.06-curl,-8.8+1.8*p],[8-2.45*curl,-7.44+.88*p]];
 line(c,thumb,black,5.9);line(c,thumb,skin,3.72);
 line(c,[add(thumb[1],-.7,-.48),add(thumb[2],-.56,-.44)],light,1.23);
 c.restore()
}
function paw(c,g,j){
 if((g.id==='idle'||g.id==='rest')&&g.support[j]){restingPalm(c,g,j);return}
 if(g.other&&!g.mouth&&!j&&g.f>=7&&g.f<(g.claspEnd?g.claspEnd+22:138)){clasp(c,g);return}
 const [x,y]=g.arms[j][2],a=g.wrists[j],b=g.grip?.[j]||0;
 c.save();c.translate(x,y);c.rotate((a-90)*rad);c.scale(j?.93:1,1);
 if(g.drum?.cup>0){drumPalm(c,g.drum,j);c.restore();return}
 const shade=j?'#46404e':'#645c6a',shine=j?'#625969':'#837787';
 poly(c,[[-6,-4],[-8,3],[-9,10],[-8,14],[-5,16],[6,16],[9,12],[8,3],[6,-4]],black);
 poly(c,[[-6,-4],[-7,8],[-4,13],[6,13],[7,6],[5,-4],[2,-1],[-2,-4]],j?'#363240':'#433c4c');
 poly(c,[[-5,-1],[-5,6],[-1,9],[5,8],[6,2],[2,3]],shade);
 for(let i=0;i<4;i++){
  const u=-6+i*4.05,v=11+(i===1||i===2?1:0)-b;
  oval(c,u,v,2.9,4.25,black,-.18);
  oval(c,u,v-.4,2.1,3.35,shade,-.18);oval(c,u-.3,v-1.1,1.6,1.6,shine);
 }
 line(c,[[5,4],[9,7],[8-4*b,10]],black,4.4);line(c,[[5,4],[8,7],[8-4*b,9]],shade,2.7);
 c.restore();
}
// When both arms reach overhead the original boxing cel exposes the
// square end of the thorax. Roll the coat over it from the occiput to
// the rear shoulder. This patch turns with the spine, under the head.
function mantle(c,g){
 if((!g.air&&!g.action&&!g.slam&&!g.response)||g.tilt>=39)return;
 const t=clamp((39-g.tilt)/29),u=t*t*(3-2*t);
 c.save();c.translate(...g.hip);c.rotate(rad*g.tilt);
 c.globalAlpha=clamp((34-g.tilt)/13);
 if(g.supine)c.globalAlpha*=1-g.supine;
 const edge=-31-8.1*u;
 const fur=[[edge+7,-55],[edge+2,-47],[edge,-41],[edge+.6,-38],
   [edge-.5,-36],[edge+1,-35],[edge+.4,-32],[edge+1.6,-30],[edge+3.2,-26],
   [edge+7.2,-21],[edge+11,-16],[edge+13.1,-12.5]];
 c.beginPath();for(const p of fur)c.lineTo(...p);
 c.lineTo(-17,-24);c.lineTo(-7,-44);c.closePath();c.fillStyle='#635d68';c.fill();
 line(c,fur,'#231f2c',1.6);
 poly(c,[[edge+2.2,-39],[edge+3.7,-30],[edge+8.4,-25],[edge+7.1,-30],
     [edge+12.5,-27],[edge+10,-36]],'#756e79');
 poly(c,[[edge+3.3,-38],[edge+4.4,-33],[edge+7,-32],[edge+6,-36]],'#8e8793');
 poly(c,[[edge+4,-49],[edge+1,-39],[edge+2,-32],[edge+4,-35],
   [edge+6,-31],[edge+7,-38],[-19,-43]],'#4a4350');
 poly(c,[[edge+3,-40],[edge+4.1,-36],[edge+5,-38],[-22,-40],
   [-18,-45],[edge+4.6,-46]],'#786e7b');
 line(c,[[edge+2,-41],[edge+4,-44],[edge+9,-44]],'#978890',1.1);
 c.restore();
}
// Side silhouette between the belt and elbow when the abdomen takes
// weight. Keep the forearm on top, so the breathing flank never masks it.
function floorCoat(c,g){
 const load=g.floorPose;
 if(!load)return;
 if(g.supine)c.scale(-1,1);
 const h=g.hip[1],lung=g.response.breath.swell;
 const low=h+19.8*load,tuft=h+18*load+.75*lung;
 const hem=[[-15,h+6],[-10,tuft-2],[-5,tuft],[-6,tuft+1],
   [1,low],[10,low],[16,low-.5],[21,low],[23,low-1],[28,low-.8],
   [34,tuft-1],[37,tuft-4],[46,h+6]];
 poly(c,[...hem,[41,h-10],[3,h-14]],'#34303c');
 poly(c,[[-4,h+4],[7,h+4],[18,tuft-6],[28,tuft-7],[36,h-2],
   [45,h+2],[30,tuft-3],[24,tuft-3],[21,tuft-1],[14,tuft-2],[8,tuft-4],[9,tuft-2]],'#494350');
 line(c,hem,'#1e1a26',1.35);
}
// A rear fall exposes the underside of the standing vest. Draw a new
// contour between the back of the head, the lower scapula and the belt.
// The patch pivots around the hip and only flattens on the last contact.
function supineCoat(c,g){
 const k=g.supine;
 if(!k)return;
 c.globalAlpha=clamp((k-.16)/.44);
 c.translate(...g.hip);c.rotate((g.tilt+76)*rad);
 const bulge=17+9*k;
 const outer=[[-60,6],[-53,15],[-51,14],[-46,20],[-44,19],[-40,bulge-1],
  [-37,bulge-2],[-38,bulge],[-28,bulge],[-24,bulge-1],[-23,bulge],[-9,bulge],[-2,bulge-2],[4,19],[10,14]];
 poly(c,[...outer,[3,1],[-9,0],[-39,-8],[-50,-6]],'#4b4552');
 line(c,outer,'#221e2b',1.6);
 poly(c,[[-50,10],[-36,15],[-38,12],[-24,18],[-13,14],[-20,19],[-29,20],[-27,18],[-42,17]],'#342f3c');
 poly(c,[[-41,4],[-34,10],[-36,7],[-21,12],[-31,5],[-33,3]],'#6c6573');
}
// At the far quarter of a full pivot the back of the skull and the
// silver saddle cover the face. Both follow the projected shoulder girdle.
function nape(c,g){
 const [x,y]=g.head; c.save();c.translate(x,y);
 oval(c,0,9,26,36,'#211f2a');
 oval(c,0,9,24.5,34.5,'#403b4c');
 oval(c,1,6,22,30,'#534c5a');
 for(let j=-4;j<=4;j++){
    const m=j*5,h=Math.abs(j);
    line(c,[[m*.67,-18+h*h*.83],[m,-9+h*h*.93],[m*.97,5+h*h*.69]],j%2?'#4b4555':'#625968',3);
    line(c,[[m*.78,-18+h*h*.83],[m*.98,-11+h*h*.93]],'#736c78',1.4)
 }
 for(let j of [-1,1]){
   oval(c,24*j,6,4.6,7,'#241f2b');oval(c,23*j,5,3.6,5.6,'#675963')
 }
 for(let i=-8;i<=8;i++){
   const h=Math.abs(i),m=i*4;
   const crest=19+.23*h*h;
   line(c,[[m*.57,crest],[m*.93,crest+7],[m,crest+17]],'#363140',5);
   line(c,[[m*.72,crest+4],[m,crest+12],[m*.74,crest+25]],i%3?'#837d8b':'#9994a0',4);
   line(c,[[m*.77,crest+6],[m*.91,crest+13]],'#b7b0b7',1.3)
 }
 c.restore()
}
export function raster(g,mode='full'){
 const p=fitted(g),c=ctx;
 // The original shorts were skinned against a standing fighter. Keep their
 // seat anchored to the belt; foreshorten the cuff when the thigh swings high.
 const garment={...p,roots:[],knees:[],feet:p.feet.map(v=>[v[0],p.hip[1]+9])};
 for(let j=0;j<2;j++){
    const r=p.roots[j],v=p.knees[j],hw=p.hip;
    const base=blend(r,add(hw,j?-4:-11,j?-2:-4),.55);
    const angle=clamp(Math.atan2(v[0]-r[0],v[1]-r[1]),-.26,.84);
    const lean=angle*.52;
    garment.roots.push(base);
    garment.knees.push(add(base,18*Math.sin(lean),18*Math.cos(lean)));
 }
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,490,366);
 c.setTransform(2,0,0,2,-124,0);
 // Only the hidden proximal skin is inset. The visible knees, shins,
 // cuffs, soles and their ground contacts remain on the solved joints.
 // The folded thigh tucks under the belt as the ischium takes weight.
 const seat=g.id==='haunch'?win(g.f,37,46,80,92):0;
 const legs={...p,roots:garment.roots.map(r=>add(r,4,6-2.2*seat))};
 const pass=bits=>{
   if(bits===16&&g.rear){paint(c=>nape(c,g));return}
   // Filter only the rotating source cel at native resolution to prevent a
   // one-pixel glint disappearing as the head nods. Final pixels stay sharp.
   c.imageSmoothingEnabled=bits===16;
   draw(c,1,look,bits===8?garment:bits===7||bits===3?legs:p,p.expression,undefined,bits);
   c.imageSmoothingEnabled=false;
   if(bits===8&&g.supine)paint(c=>supineCoat(c,g));
 };
 function paint(fn){c.save();c.translate(150,148);c.scale(1/S,1/S);fn(c);c.restore()}
 if(g.floorPose&&['full','ink','echo'].includes(mode))paint(c=>floorCoat(c,g));
 if(mode==='drum1'||mode==='drum0'){paint(c=>paw(c,g,mode==='drum1'?1:0));return cache}
 if(mode==='legs'){pass(3);return cache}
 if(mode==='arm0'){pass(32);return cache}
 if(mode==='arm1'){pass(4);return cache}
 if(mode==='head'){pass(16);return cache}
 if(mode==='torso'){pass(8);return cache}
 if(mode==='finger'){paint(c=>paw(c,g,0));return cache}
 if(!(g.bare||g.id==='catch'||g.claspEnd||g.id==='beat')){pass(7);pass(8);if(g.air||g.action||g.slam||g.response)paint(c=>mantle(c,g));pass(16);pass(32);return cache}
 const open=g.drum&&g.f>=35&&g.f<=111;
 pass(8192|32768);
 if(!open)paint(c=>paw(c,g,1));
 pass(3);pass(8);
 if(g.ravine)paint(c=>saddle(c,g));
 else if(g.air||g.action||g.slam||g.response)paint(c=>mantle(c,g));
 if(open){
   paint(c=>ribShadow(c,g));
   pass(32768);
   paint(c=>paw(c,g,1));
 }
 // A lifted chin stays in front of the upper arm through the bellow.
 if(g.id==='catch3'&&g.f>=71&&g.f<=94){pass(16384|65536);pass(16)}
 else {pass(16);pass(16384|65536)}
 paint(c=>paw(c,g,0));
 return cache;
}
export function paintApe(c,g,mode){
 const a=raster(g,mode);
 if(mode==='ink'||mode==='echo'){
   ctx.save();ctx.resetTransform();ctx.globalCompositeOperation='source-in';ctx.fillStyle=mode==='ink'?'#15151b':'#ffdd96';
   ctx.fillRect(0,0,a.width,a.height);ctx.restore()
 }
 c.save();alignFace(c);c.imageSmoothingQuality="low";
 c.drawImage(a,-88*S,-148*S,a.width*S/2,a.height*S/2);c.restore()
}
