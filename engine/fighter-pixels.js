import {bareArms} from './lee-arms.js?v=20261221_092647_codex';
import {paintLeeDepth} from './lee-depth.js?v=20261221_092647_codex';
import {leeSuit} from './lee-uniform.js?v=20261221_092647_codex';
import {wardrobeFace} from './face-sampling.js?v=20261221_092647_codex';
import {drawOhtani} from './ohtani-art.js?v=20261221_092647_codex';
import {backPlanes,frontTurnPlanes} from './turn-drawings.js?v=20261221_092647_codex';
import {local,segment,mix,torsoPoint} from './build.js?v=20261221_092647_codex';
import {adjustRigPose,rigFor} from './body-rig.js?v=20261221_092647_codex';
import {signatureId,signatureSkin,JULIEN_KANG,DONG_HYUN_KIM,DANGUN,WOOJUNG,BAEKDU,TYSON,OHTANI,SILVERBACK,PEREIRA,PAVLOVICH,ATLAS,YUJIRO,MADONGSEOK,BRUCE_LEE,HWANG_INSU,MICHEL_PEREIRA,ADULT_GON,KIM_JONG_UN,TRUMP,ADESANYA,PARK_JUNYONG,CARLOS_PRATES,MICHAEL_MORALES,ILIA_TOPURIA,ISLAM_MAKHACHEV,KHABIB_NURMAGOMEDOV,CONOR_MCGREGOR,CIRYL_GANE,KR_AVG_MALE,ENGINEAI_T800,UNITREE_H1_2,ENGINEAI_SE01,APOLLO,FIGURE_02,OPTIMUS,DIGIT,WALKER_S2,UNITREE_G1,ONE_X_NEO,AMECA} from './signature-looks.js?v=20261221_092647_codex';
import {drawUpperArmTattoos,drawForearmTattoos,drawTorsoTattoos,drawThighTattoos,drawCalfTattoos} from './fighter-tattoos.js?v=20261221_092647_codex';

// Rasterize directly on the Rush Arcade pixel grid. Shared extents keep small poses cheap.
export const fighterParts={farLeg:1,nearLeg:2,farArm:4,body:8,head:16,nearArm:32};
export const farForearmOverlay=64;
// Sub-passes used by the pose editor. The original six masks remain the fast
// path for untouched cels and include their authored sleeve/sole overlaps.
export const detailParts={
 nearShin:128,nearGlove:256,farShin:512,farGlove:1024,farThigh:2048,nearThigh:4096,
 farUpperArm:8192,nearUpperArm:16384,farForearm:32768,nearForearm:65536,
 // torsoOnly is the saved v1–3 torso + uniform pass, without the raised shin.
 torsoOnly:131072,shinOverShorts:262144,farForearmInFront:524288,trunk:1048576,shorts:2097152
};
const allParts=Object.values(fighterParts).reduce((mask,part)=>mask|part,0);
export const SCALE=2,W=640,H=320;
export const packed=hex=>{const n=parseInt(hex,16);return (0xff000000|((n&255)<<16)|(n&0xff00)|(n>>>16))>>>0;};
// Clothing has its own swatch. Do not use the fighter's white highlight
// or the corner glove colours for the shorts, welt or waistband.
const gymKit='0a211f 0e322d 1a584a 103f36 216753 0a2724 145044 24705d 489984'.split(' ').map(packed);
const sleeveShade=['965956','c17c61','de946e','f3b388','ffcca3','ffdaae'].map(packed);
// Local pixel geometry for Ohtani's hand-held accessory (wood default + optional aluminum variant).
const batPaint=[
 [2,packed('82492e'),[-5,-1.7,-4,-2.2,-2,-1.2,9,-1.3,20,-2.1,39,-2.9,43,-2.5,44,-1.2,44,1.4,43,2.6,39,2.9,21,2.1,9,1.2,-2,1.1,-3,2,-5,1.8]],
 [0,packed('be824d'),[-2,-.8,9,-1,21,-1.8,40,-2.3,43,-1.4,43,.2,21,.4,5,.5]],
 [1,packed('f4c387'),[19,-1,29,-1.7,40,-1.9]]
];
const batPaintAluminum=[
 [2,packed('4e5d6b'),[-5,-1.7,-4,-2.2,-2,-1.2,9,-1.3,20,-2.1,39,-2.9,43,-2.5,44,-1.2,44,1.4,43,2.6,39,2.9,21,2.1,9,1.2,-2,1.1,-3,2,-5,1.8]],
 [0,packed('9fb4c4'),[-2,-.8,9,-1,21,-1.8,40,-2.3,43,-1.4,43,.2,21,.4,5,.5]],
 [1,packed('f0f8ff'),[17,-1,29,-1.7,41,-1.9]],
 [0,packed('283038'),[-4,-1.2,8,-1.1,8,1.0,-4,1.1]]
];
let looseBatLayer=null;
export function drawLooseBat(ctx,bat,inkHex='1b141a'){
 if(!bat)return;
 if(!looseBatLayer)looseBatLayer=new PixelLayer();
 looseBatLayer.clear();
 const ink=packed(inkHex);
 const paint=bat.material==='aluminum'?batPaintAluminum:batPaint;
 const frame=local([bat.x,bat.y],bat.d??-1,bat.angle??0);
 const ls=bat.lengthScale??1,ws=bat.widthScale??1;
 const pt=(x,y)=>frame(x*ls,y*ws);
 for(const [mode,color,coords] of paint)looseBatLayer.shape(mode,coords,pt,color,ink);
 looseBatLayer.flush(ctx);
}
export class PixelLayer{
 constructor(){
  this.canvas=document.createElement('canvas');this.canvas.width=W;this.canvas.height=H;
  this.ctx=this.canvas.getContext('2d');this.image=this.ctx.createImageData(W,H);
  this.pixels=new Uint32Array(this.image.data.buffer);this.clear();
 }
 clear(){this.pixels.fill(0);this.left=W;this.top=H;this.right=0;this.bottom=0;this.markDistal=false;}
 line(x,y,tx,ty,color,bold=false){
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(tx)||!Number.isFinite(ty))return;
  x=Math.round(x);y=Math.round(y);tx=Math.round(tx);ty=Math.round(ty);
  const dx=Math.abs(tx-x),dy=-Math.abs(ty-y),sx=x<tx?1:-1,sy=y<ty?1:-1;
  let err=dx+dy,guard=0;
  for(;;){
   if(++guard>4000)break;
   if(x>=0&&x<W&&y>=0&&y<H){
    const i=y*W+x;this.pixels[i]=color;
    if(bold&&x+1<W&&y+1<H){this.pixels[i+1]=color;this.pixels[i+W]=color;}
   }
   if(x===tx&&y===ty)break;
   const e=2*err;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}
  }
 }
 shape(mode,coords,fn,color,ink){
  // A temporary alpha bit identifies the paint from the calf or forearm.
  // Split the completed silhouette at the joint, preserving its original ink.
  if(this.markDistal){color=color&0x7fffffff;ink=ink&0x7fffffff;}
  const points=new Array(coords.length);
  let xMin=W,xMax=0,yMin=H,yMax=0;
  for(let i=0;i<coords.length;i+=2){
   const p=fn(coords[i],coords[i+1]);
   if(!p||!Number.isFinite(p[0])||!Number.isFinite(p[1]))return;
   const x=Math.round(p[0]*SCALE),y=Math.round(p[1]*SCALE);
   points[i]=x;points[i+1]=y;xMin=Math.min(x,xMin);xMax=Math.max(x,xMax);yMin=Math.min(y,yMin);yMax=Math.max(y,yMax);
  }
  this.left=Math.min(this.left,xMin);this.top=Math.min(this.top,yMin);this.right=Math.max(this.right,xMax+2);this.bottom=Math.max(this.bottom,yMax+2);
  if(mode!==1){
   const edges=[];
   for(let y=Math.max(0,yMin);y<=Math.min(H-1,yMax);y++){
    edges.length=0;
    for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
     const ay=points[j+1],by=points[i+1];
     if((ay>y)!==(by>y))edges.push(points[j]+(y-ay)*(points[i]-points[j])/(by-ay));
    }
    edges.sort((a,b)=>a-b);
    for(let k=0;k+1<edges.length;k+=2){
     const left=Math.max(0,Math.ceil(edges[k])),right=Math.min(W,Math.floor(edges[k+1])+1);
     if(right>left)this.pixels.fill(color,y*W+left,y*W+right);
    }
   }
  }
  const begin=mode===1?2:0;
  for(let i=begin;i<points.length;i+=2){
   const j=i?i-2:points.length-2;
   this.line(points[j],points[j+1],points[i],points[i+1],mode===2?ink:color,mode===2);
  }
 }
 inkLine(x,y,tx,ty,color,pal){
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(tx)||!Number.isFinite(ty))return;
  x=Math.round(x);y=Math.round(y);tx=Math.round(tx);ty=Math.round(ty);
  const dx=Math.abs(tx-x),dy=-Math.abs(ty-y),sx=x<tx?1:-1,sy=y<ty?1:-1;
  let err=dx+dy,guard=0;
  const colRGB=color&0x7fffffff;
  for(;;){
   if(++guard>4000)break;
   if(x>=0&&x<W&&y>=0&&y<H){
    const i=y*W+x,cur=this.pixels[i];
    if(cur&&this._canInk(cur|0xff000000,pal))this.pixels[i]=(cur&0x80000000)|colRGB;
   }
   if(x===tx&&y===ty)break;
   const e=2*err;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}
  }
 }
 _canInk(c,pal){
  if(c===pal[0])return false;
  for(let k=7;k<20;k++)if(c===pal[k])return false;
  return true;
 }
 inkShape(mode,coords,fn,color,pal){
  // Paint healed-ink body tattoos STRICTLY inside existing skin pixels (0px silhouette bulge, never hits outline/shorts/gloves).
  const points=new Array(coords.length);
  let xMin=W,xMax=0,yMin=H,yMax=0;
  for(let i=0;i<coords.length;i+=2){
   const p=fn(coords[i],coords[i+1]);
   if(!p||!Number.isFinite(p[0])||!Number.isFinite(p[1]))return;
   const x=Math.round(p[0]*SCALE),y=Math.round(p[1]*SCALE);
   points[i]=x;points[i+1]=y;xMin=Math.min(x,xMin);xMax=Math.max(x,xMax);yMin=Math.min(y,yMin);yMax=Math.max(y,yMax);
  }
  const colRGB=color&0x7fffffff;
  if(mode!==1){
   const edges=[];
   for(let y=Math.max(0,yMin);y<=Math.min(H-1,yMax);y++){
    edges.length=0;
    for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
     const ay=points[j+1],by=points[i+1];
     if((ay>y)!==(by>y))edges.push(points[j]+(y-ay)*(points[i]-points[j])/(by-ay));
    }
    edges.sort((a,b)=>a-b);
    for(let k=0;k+1<edges.length;k+=2){
     const left=Math.max(0,Math.ceil(edges[k])),right=Math.min(W,Math.floor(edges[k+1])+1);
     const row=y*W;
     for(let x=left;x<right;x++){
      const cur=this.pixels[row+x];
      if(cur&&this._canInk(cur|0xff000000,pal))this.pixels[row+x]=(cur&0x80000000)|colRGB;
     }
    }
   }
  }
  const begin=mode===1?2:0;
  for(let i=begin;i<points.length;i+=2){
   const j=i?i-2:points.length-2;
   this.inkLine(points[j],points[j+1],points[i],points[i+1],color,pal);
  }
 }
 join(target,ink,shoulder=null,section=null){
  const x0=Math.max(1,this.left),x1=Math.min(W-1,this.right);
  const y0=Math.max(1,this.top),y1=Math.min(H-1,this.bottom);
  const src=this.pixels,dst=target.pixels;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   const i=y*W+x,c=src[i];if(!c)continue;
   if(section&&((c>>>31)===0)!==(section==='distal'))continue;
   const outer=!src[i-1]||!src[i+1]||!src[i-W]||!src[i+W]||!src[i-W-1]||!src[i+W+1];
   const insideChest=outer&&shoulder&&(x-shoulder[0])**2+(y-shoulder[1])**2<shoulder[2];
   dst[i]=outer&&!insideChest?ink:(c|0xff000000);
  }
  target.left=Math.min(target.left,x0);target.top=Math.min(target.top,y0);
  target.right=Math.max(target.right,x1);target.bottom=Math.max(target.bottom,y1);
 }
 flush(ctx){
  if(!Number.isFinite(this.left)||!Number.isFinite(this.right)||!Number.isFinite(this.top)||!Number.isFinite(this.bottom))return;
  const x=Math.max(0,Math.floor(this.left)),y=Math.max(0,Math.floor(this.top)),w=Math.min(W,Math.ceil(this.right))-x,h=Math.min(H,Math.ceil(this.bottom))-y;
  if(w<=0||h<=0)return;
  // Upload a transparent ring around the rectangle as well (the pixels outside the bounds are always cleared). A
  // phone's GPU sampler reads a texel past a sub-rectangle when the drawing is squashed or breathes (a fractional
  // scale), and this canvas still holds an earlier pass there (the other fighter, the last frame): it showed as thin
  // skin-and-shorts lines cut straight beside a fighter (2026-11-28, reproduced in the Android WebView).
  const m=4,px=Math.max(0,x-m),py=Math.max(0,y-m);
  this.ctx.putImageData(this.image,0,0,px,py,Math.min(W,x+w+m)-px,Math.min(H,y+h+m)-py);
  ctx.drawImage(this.canvas,x,y,w,h,x/SCALE,y/SCALE,w/SCALE,h/SCALE);
 }
}

import {tigerBands,tigerChest,tigerTail,tigerPaw} from './baekdu-coat.js?v=20261221_092647_codex';
export function fighterRenderer(drawings,wardrobe){
 function uniformFor({layers}){
  const belt=layers.shorts.filter(([plane])=>plane==='belt');
  const panels=[0,1].map(j=>{
   const rows=layers.shorts.filter(([plane])=>plane==='leg'+j);
   const outline=layers['thigh'+j].find(([,mode])=>mode===2);
   if(!outline||!rows.length)return rows;
   // Fabric under the outer panel wraps the actual quad from the hip to
   // just inside the cuff, including the fold exposed by a raised knee.
   const seat=outline[3].map((value,i)=>i%2?value+Math.sign(value)*.45:Math.min(.50,value));
   return [['seat'+j,2,rows[0][2],seat],...rows];
  });
  return {legs:[0,1].map(near=>[...belt.slice(0,1),...panels[1-near],...panels[near]]),band:belt.slice(1)};
 }
 const layer=new PixelLayer(),skin=new PixelLayer();
 const outlines=new WeakMap();
 function headOutline(sprite){
  if(outlines.has(sprite))return outlines.get(sprite);
  const {width,height}=sprite,rgba=sprite.getContext('2d').getImageData(0,0,width,height).data;
  const edge=[];
  for(let y=0;y<height;y++){
   let a=0,b=width-1;
   while(a<width&&!rgba[4*(y*width+a)+3])a++;
   if(a===width)continue;
   while(b>a&&!rgba[4*(y*width+b)+3])b--;
   edge.push([48*(a+.5)/width-24,52*(y+.5)/height-30],[48*(b+.5)/width-24,52*(y+.5)/height-30]);
  }
  outlines.set(sprite,edge);return edge;
 }
 function includeLayer(bounds,extraWidthPerSide=0,stretch=0,pivotY=0){
  if(layer.right<=layer.left||layer.bottom<=layer.top)return;
  const top=layer.top/SCALE,bottom=layer.bottom/SCALE;
  bounds.left=Math.min(bounds.left,layer.left/SCALE-extraWidthPerSide);
  bounds.right=Math.max(bounds.right,layer.right/SCALE+extraWidthPerSide);
  bounds.top=Math.min(bounds.top,top+(top-pivotY)*stretch);
  bounds.bottom=Math.max(bounds.bottom,bottom+(bottom-pivotY)*stretch);
 }
 function shadeGloves(p){return p.map((c,i)=>{
  if(i<13||i>15)return c;
  const shadow=p[i-1];let tint=0xff000000;
  for(const shift of [0,8,16])tint|=Math.round(((c>>>shift)&255)*.66+((shadow>>>shift)&255)*.34)<<shift;
  return tint>>>0;
 });}
 function prepare(actor){
  const pal=actor.colors.map(packed);
  const skinPalettes=signatureSkin.map(skin=>[...skin.split(' ').map(packed),...pal.slice(7)]);
  const farGlove=shadeGloves(pal);
  const signatureGloves=skinPalettes.map((skin,i)=>[TYSON,SILVERBACK].includes(i+1)?shadeGloves(skin):farGlove);
  return {shape:actor.layers,pal,skinPalettes,farGlove,signatureGloves,uniform:uniformFor(actor)};
 }
 const standard=drawings.map(prepare);
 return function draw(ctx,who,look,p,expression=p.expression??p.hurt,bounds,parts=allParts){
  const id=signatureId(look),rig=rigFor(look);
  if(rig)p=adjustRigPose(p,rig);
  if(id===BRUCE_LEE&&parts!==16&&p.fists?.length===2&&p.soles?.length===2){
   if(parts===allParts&&!p.matContact){
    p=bareArms(p);
    if(p.leeBones)return paintLeeDepth(ctx,p,(g,m)=>draw(g,who,look,p,p.leeFace||expression,bounds,m));
   }
   // Split-depth holds retain the layer masks supplied by the choreography.
   return leeSuit(ctx,p,parts,bounds,()=>draw(ctx,who,look,p,p.leeFace||expression,bounds,16));
  }
  if(id===JULIEN_KANG&&p.julien){
   expression='julien/'+p.julien.face;
   if(parts===allParts&&p.julien.crossing){
    const v={...p,julien:null,appliedBodyRig:rig};
    draw(ctx,who,look,v,expression,bounds,allParts);
    draw(ctx,who,look,v,expression,bounds,detailParts.farForearm|detailParts.farGlove);
    return;
   }
  }
  if(id===TYSON&&p.tyson){
   expression='tyson/'+p.tyson.face;
   if(parts===allParts&&p.tyson.crossing){
    // Only the distal lead arm can pass the other glove on a wrapping left.
    const v={...p,tyson:null,appliedBodyRig:rig};
    draw(ctx,who,look,v,expression,bounds,allParts);
    draw(ctx,who,look,v,expression,bounds,detailParts.farForearm|detailParts.farGlove);
    return;
   }
  }
  if(id===OHTANI&&p.ohtani){
   const kit={...look,bareHands:false};
   const bodyPose={...p,batHidden:true,bareHands:false,ohtani:null,projectedSpine:true,appliedBodyRig:rig};
   const pass=bits=>draw(ctx,1,kit,bodyPose,'ohtani/'+p.ohtani.face,bounds,bits);
   if(parts!==allParts)return pass(parts);
   return drawOhtani(ctx,p,look,pass,fighterParts,detailParts,bounds);
  }
  const art=standard[who],{shape,uniform:clothing}=art,s=id===BRUCE_LEE?{...p.size,head:p.size.head*.935}:p.size;
  let palBase=id?(art.skinPalettes[id-1]||art.pal):art.pal;
  if(look?.skinOverride||look?.shortsPalette){
   palBase=palBase.slice();
   if(look.skinOverride){
    const customSkin=look.skinOverride.trim().split(/\s+/).map(packed);
    for(let k=0;k<Math.min(7,customSkin.length);k++)palBase[k]=customSkin[k];
   }
   if(look.shortsPalette&&look.shortsPalette.length>=5){
    for(let k=0;k<5;k++)palBase[7+k]=packed(look.shortsPalette[k]);
   }
  }
  function ufc335Palette(basePal, fighterId, isFar = false, forHand = false){
   const out=basePal.slice();
   if(fighterId===PEREIRA){
    // Black & Championship Brazil Gold UFC Shorts
    out[7]=packed('12141a'); out[8]=packed('20242e'); out[9]=packed('343a4a');
    out[10]=forHand?packed('dfe5f0'):packed('c99720');
    out[11]=forHand?packed('ffffff'):packed('ffe169');
   }else if(fighterId===PAVLOVICH){
    // Russian Heavyweight Deep Navy & Crimson UFC Shorts
    out[7]=packed('14192b'); out[8]=packed('212a47'); out[9]=packed('34416b');
    out[10]=forHand?packed('dfe5f0'):packed('c92235');
    out[11]=forHand?packed('ffffff'):packed('ff5c72');
   }else if(forHand){
    // Preserve custom shortsPalette on out[7..11] (e.g. HWANG_INSU ROAD FC black/crimson-gold shorts), white tape on wrist!
    out[10]=packed('dfe5f0');
    out[11]=packed('ffffff');
   }
   // 4oz Matte Black UFC/MMA Gloves (crisp dark leather + subtle specular highlight; slightly shaded on far arm!)
   out[12]=packed(isFar?'10131a':'151822');
   out[13]=packed(isFar?'1a1e29':'232938');
   out[14]=packed(isFar?'272d3d':'384157');
   out[15]=packed(isFar?'394154':'596682');
   if((fighterId===JULIEN_KANG||fighterId===DONG_HYUN_KIM)&&forHand)out[15]=packed(isFar?'8694a5':'bfccda');
   out[16]=out[12]; out[17]=out[13]; out[18]=out[14]; out[19]=out[15];
   return out;
  }
  const isUfcPair=(id===JULIEN_KANG||id===DONG_HYUN_KIM||id===PEREIRA||id===PAVLOVICH||id===HWANG_INSU||id===MICHEL_PEREIRA||id===CARLOS_PRATES||id===MICHAEL_MORALES||id===ILIA_TOPURIA||id===ISLAM_MAKHACHEV||id===KHABIB_NURMAGOMEDOV||id===CONOR_MCGREGOR||id===CIRYL_GANE);
  const useBare=Boolean(p.bareHands||look?.bareHands);
  const pal=useBare?bareHandPalette(palBase,false):(isUfcPair?ufc335Palette(palBase,id,false,false):palBase);
  const tv=id===DANGUN||id===WOOJUNG;
  const coat=tv?[pal[0],...(id===DANGUN?['101427','171b2b','282e42','3b455b','58667f','828699']:['983259','c85376','e9779c','fb9eb2','ffbfd0','ffe8df']).map(packed),...pal.slice(7)]:pal;
  const yaw=p.turnAngle||0,back=Math.sin(yaw)>.47;
  const spinning=p.chestYaw!=null,bodySide=spinning?Math.cos(p.chestYaw):1;
  const frontArm=p.frontArm??0,frontLeg=p.frontLeg??0;
  const partScale=(joint,j)=>(p.partScales?.[joint+'/'+j]??1)*(rig?.[joint+j+'Scale']??1);
  let pen=layer;
  const rearTurn=spinning?Math.sin(p.chestYaw)>.42:back;
  function run(name,transform,planes=null,swatch=pal){
   const rows=name==='shorts'?clothing.legs[frontLeg]:name==='waistband'?clothing.band:shape[name];
   const gym=id===KR_AVG_MALE&&(name==='shorts'||name==='waistband');
   if(gym)swatch=[...pal.slice(0,7),...gymKit];
   for(const [plane,mode,c,coords] of rows){
    if(c>=20&&c<32&&Math.floor((c-20)/4)+2!==look.gear)continue;
    let map=planes?planes[plane]:transform;
    if(name==='torso'&&mode===0&&(c===4||c===5)){
     // The small light planes broaden with definition while the belly keeps its softer outline.
     let cx=0,cy=0;const n=coords.length/2;
     for(let i=0;i<coords.length;i+=2){cx+=coords[i]/n;cy+=coords[i+1]/n;}
     const extent=.7+.45*s.definition;map=(x,y)=>transform(cx+(x-cx)*extent,cy+(y-cy)*extent);
    }
    // Suppress front-side shorts chevron highlight (leg0 c=11) when back-turned so front trim never leaks onto back shorts!
    const fillCol=gym&&c===11&&mode===1?gymKit[8]:gym&&plane==='leg1'&&c===14?gymKit[4]:(name==='shorts'&&rearTurn&&plane==='leg0'&&mode===0&&c===11)?swatch[8]:swatch[c];
    pen.shape(pen===skin&&mode===2?0:mode,coords,map,fillCol,swatch[0]);
   }
  }
  function leg(j,shinOnly=false,section=null){
   skin.clear();pen=skin;
   const upper=segment(p.roots[j],p.knees[j],p.d,s.thigh*partScale('roots',j));
   const lower=segment(p.knees[j],p.ankles[j],p.d,s.calf*partScale('knees',j));
   const footScale=rig?.['feet'+j+'Scale']??1;
   const toe=footScale===1?p.soles[j]:(x,y)=>p.soles[j](x*footScale,y*footScale);
   if(!shinOnly){run('thigh'+j,upper);drawThighTattoos(skin,id,upper,pal);}
   skin.markDistal=Boolean(section);
   run('calf'+j,lower);
   drawCalfTattoos(skin,id,lower,pal);
   if(id===BAEKDU)tigerBands(skin,lower,pal,true);
   if(shinOnly&&p.kneeDrive){
    // Let the leading knee clear the hem. Build its lit edge on the thigh axis
    // so the folded shin and the knee read as one shape in either corner.
    const cap=(u,v)=>upper(1+(u-1)*p.kneeDrive,v*p.kneeDrive);
    skin.shape(0,[.77,-2.4,.92,-3.3,1.06,-2.6,1.15,-.8,1.12,1.5,1.01,2.9,.86,2.5,.76,1],cap,pal[3],pal[0]);
    skin.shape(0,[.88,-1.8,.98,-2.5,1.08,-1.8,1.09,-.6,1.01,.1,.91,-.3],cap,pal[5],pal[0]);
   }
   // Tendon and instep share a skin island; only the outside edge receives ink.
   const bridge=[lower(.72,-2),lower(.75,2.25),toe(-3.9,-2),toe(-2.6,.5),toe(2.9,-1),toe(.4,-3.6)];
   const trace=(x,y)=>[x,y];
   const ankleShade=j?3:4;
   skin.shape(0,bridge.flat(),trace,pal[ankleShade],pal[0]);
   skin.shape(0,[lower(.80,-1.5),lower(.85,-.2),toe(-.8,-3),toe(1.8,-1.9),toe(.2,-3.6)].flat(),trace,pal[ankleShade+1],pal[0]);
   if(!j&&look.gear===4){
    skin.markDistal=false;if(!shinOnly)run('kneeUpper',upper);
    skin.markDistal=Boolean(section);run('kneeLower',lower);
   }
   if(!j&&look.gear===3)run('ankle',lower);
   const width=p.footDepth?.[j];
   if(width>.12){
    // Looking along a foot reveals the width of the heel and toes.
    const a=toe(-1.5,-4.9),b=toe(-3,1),c=toe(6,1.7),w=3.3*width*partScale('feet',j);
    const shoe=[a[0]-w*.48,a[1],a[0]+w*.48,a[1],b[0]+w,b[1]-1,c[0]+w,c[1]-.5,
     c[0]+w*.55,c[1]+.15,c[0]-w*.78,c[1]+.15,b[0]-w,b[1]-.5];
    skin.shape(0,shoe,trace,pal[j?3:4],pal[0]);
   }
   run('foot'+j,toe);
   if(id===BAEKDU)skin.inkShape(0,[2,-5,12,-4,12,4,4,3],toe,packed('ffe9bb'),pal);
   if(j===0&&p.supportYaw>.15){
    // A foot turned into the mat plane still has a full-width ball and heel.
    // The lateral axis below is the other projection of the sole's yaw.
    const across=Math.sin(p.supportYaw)*p.size.foot*p.d*partScale('feet',j);
    const side=(pt,w,dy=0)=>[pt[0]+across*w,pt[1]+dy];
    const heel=toe(-4,.3),ball=toe(4,2.3),tip=toe(9,1),instep=p.ankles[j];
    const edge=[side(heel,-2.4),side(heel,2.3),side(ball,3.4),side(tip,2.8,-.2),
     side(tip,-2.2,-1.0),side(instep,-1.6),side(heel,-2.4,-1.3)];
    skin.shape(0,edge.flat(),trace,pal[3],pal[0]);
    const top=[side(instep,-1.4),side(instep,1.4,-.7),side(tip,2.4,-.8),
     side(tip,-1.5,-1.1),side(heel,-1.8,-1.1)];
    skin.shape(0,top.flat(),trace,pal[4],pal[0]);
   }
   if(id===ADULT_GON){
    // Adult Gon full-coverage dark-green Hunter Boots down over ankle & full foot (ZERO barefoot shin-pad look!)
    const bootMid=packed('14522f'),bootDark=packed('0b301b'),bootHi=packed('247546');
    skin.inkShape(0,[-6.5,-6.5,11.5,-6.5,11.5,4.2,-6.5,4.2],toe,bootMid,pal);
    skin.inkShape(0,[-6.5,0.4,11.5,0.4,11.5,4.2,-6.5,4.2],toe,bootDark,pal);
    skin.inkShape(1,[-1.5,-2.6,6.8,-1.2],toe,bootHi,pal);
    skin.inkShape(0,bridge.flat(),trace,bootMid,pal);
   }
   if(id===KIM_JONG_UN||id===TRUMP){
    // Glossy black dress shoes (elevated platform / leather Oxford) with crisp shoe shine!
    const shoeMid=packed('1b2130'),shoeDark=packed('0b0e14'),shoeHi=packed('566480');
    skin.inkShape(0,[-6.5,-6.5,11.5,-6.5,11.5,4.4,-6.5,4.4],toe,shoeMid,pal);
    skin.inkShape(0,[-6.5,0.2,11.5,0.2,11.5,4.4,-6.5,4.4],toe,shoeDark,pal);
    skin.inkShape(1,[0.5,-2.4,7.4,-1.0],toe,shoeHi,pal);
    skin.inkShape(0,bridge.flat(),trace,shoeMid,pal);
   }
   skin.join(layer,pal[0],null,section);pen=layer;
  }
  function arm(j,forearmOnly=false,section=null){
   const pal=p.civilianCloth&&j&&id===KR_AVG_MALE
    ?[coat[0],...sleeveShade,...coat.slice(7)]:coat;
   skin.clear();pen=skin;
   let insideChest=null;
   const upperWidth=s.upperarm*partScale('shoulders',j),lowerWidth=s.forearm*partScale('elbows',j);
   // The clavicle turns with the rib cage while the shoulder can travel out on
   // a wind-up. Keep a tapered deltoid between them on this arm's own depth.
   if(!forearmOnly&&shape['upperarm'+j].length){
    const shoulder=p.shoulders[j],a=torso(-6,-20.5),b=torso(6,-20.5);
    const dx=b[0]-a[0],dy=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((shoulder[0]-a[0])*dx+(shoulder[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
    const socket=mix(a,b,t),span=Math.hypot(shoulder[0]-socket[0],shoulder[1]-socket[1]);
    if(span>2.5*upperWidth){
     const width=Math.max(upperWidth,.85*s.chest),bridge=segment(socket,shoulder,p.d,width);
     skin.shape(0,[-.17,-2.7,.18,-4.4,.62,-4.8,.96,-4.2,1.15,-2,1.15,2,.80,4.0,.35,4.1,-.15,2.6],bridge,pal[j?2:3],pal[0]);
     skin.shape(0,[-.09,-1.7,.23,-3.3,.64,-3.6,1.02,-2.7,1.02,-.5,.64,1.9,.17,1.8],bridge,pal[j?3:4],pal[0]);
     if(id===MADONGSEOK||id===KIM_JONG_UN||id===TRUMP||id===KR_AVG_MALE)drawUpperArmTattoos(skin,id,j,bridge,pal,true);
     // Ink remains on the free contour. The inset end blends into the chest plane.
     insideChest=[socket[0]*SCALE,socket[1]*SCALE,(4.3*width*SCALE)**2];
    }
   }
   const upper=segment(p.shoulders[j],p.elbows[j],p.d,upperWidth);
   if(!forearmOnly){
    run('upperarm'+j,upper,null,pal);
    drawUpperArmTattoos(skin,id,j,upper,pal);
    if(id===BAEKDU)tigerBands(skin,upper,pal);
   }
   skin.markDistal=Boolean(section);
   const lower=segment(p.elbows[j],p.hands[j],p.d,lowerWidth);
   run('forearm'+j,lower,null,pal);
   if(id===BAEKDU)tigerBands(skin,lower,pal,true);
   drawForearmTattoos(skin,id,j,lower,pal);
   if(p.elbowAccent?.hand===j&&p.elbowAccent.amount>.05){
    const shoulder=p.shoulders[j],joint=p.elbows[j];
    const dx=(joint[0]-shoulder[0])*p.d,dy=joint[1]-shoulder[1];
    const at=local(joint,p.d,Math.atan2(dy,dx)*180/Math.PI);
    const width=lowerWidth*p.elbowAccent.amount,cap=(x,y)=>at(x*width,y*width);
    skin.shape(0,[-3,-2.4,-.6,-3.1,2.1,-2.2,3.3,-.3,2.4,1.7,.3,2.8,-2.5,2],cap,pal[j?2:3],pal[0]);
    skin.shape(0,[-1.9,-1.8,.3,-2,1.5,-1.2,.3,-.3,-1.5,-.5],cap,pal[j?3:4],pal[0]);
   }
   if(!j&&look.gear===2)run('wrist',lower);
   // Use crisp primary ink (pal[0]) on near arm, UFC fighter arms, mat/KO poses, and active driving punches
   // so far-arm skin NEVER welds into an opponent's face or floats outline-less over the grey mat!
   const armInk=(!j||id===KIM_JONG_UN||id===TRUMP||isUfcPair||p.matContact>0.05||(p.handDrive?.[j]||0)>0.05)?pal[0]:pal[1];
   skin.join(layer,armInk,insideChest,section);pen=layer;
  }
  function drawBatAt(gripPos,batDeg,mat,scaleXY){
   const paint=mat==='aluminum'?batPaintAluminum:batPaint;
   const bat=local(gripPos,p.d,batDeg);
   const lx=(rig?.batLength??1)*(scaleXY?.[0]??1),wy=scaleXY?.[1]??1;
   const batPoint=(x,y)=>bat(x*lx,y*wy);
   for(const [mode,color,coords] of paint)pen.shape(mode,coords,batPoint,color,pal[0]);
  }
  function bareHandPalette(basePal, isFar, forHand = false){
   const out=basePal.slice();
   // Preserve custom shorts colors when provided; otherwise sleek dark-obsidian & crimson athletic fight shorts.
   if(!look?.shortsPalette){
    out[7]=packed('141722'); out[8]=packed('23293b'); out[9]=packed('39435e');
    out[10]=forHand?basePal[isFar?1:2]:packed('d93848');
    out[11]=forHand?basePal[isFar?2:3]:packed('ff6b78');
   }else if(forHand){
    out[10]=basePal[isFar?1:2];
    out[11]=basePal[isFar?2:3];
   }
   if(forHand&&(id===ATLAS||id===ENGINEAI_T800||id===UNITREE_H1_2||id===FIGURE_02||id===DIGIT)){
    // Dark titanium/carbon industrial mechanical grippers & tactical combat fists (clear contrast!)
    out[10]=packed(isFar?'1a202c':'293242');
    out[11]=packed(isFar?'434f63':'708096');
    out[12]=packed(isFar?'10141c':'171c26');
    out[13]=packed(isFar?'1d2430':'2a3342');
    out[14]=packed(isFar?'2f394a':'465369');
    out[15]=packed(isFar?'4d5b73':'7d8da6');
    out[16]=out[12]; out[17]=out[13]; out[18]=out[14]; out[19]=out[15];
    return out;
   }
   if(forHand&&(id===ENGINEAI_SE01||id===APOLLO||id===OPTIMUS||id===WALKER_S2||id===UNITREE_G1)){
    // Precision articulated matte-graphite dexterous robotic hands (22-DoF Optimus / Apollo / SE01 / Walker / G1)
    out[10]=packed(isFar?'232a36':'333d4f');
    out[11]=packed(isFar?'526075':'8899b3');
    out[12]=packed(isFar?'171c26':'202736');
    out[13]=packed(isFar?'283140':'384459');
    out[14]=packed(isFar?'404d63':'576782');
    out[15]=packed(isFar?'687996':'91a4c2');
    out[16]=out[12]; out[17]=out[13]; out[18]=out[14]; out[19]=out[15];
    return out;
   }
   if(forHand&&id===ONE_X_NEO){
    // 1X NEO soft cream-beige domestic silicone/textile hands
    out[10]=packed(isFar?'7a6b5f':'968778');
    out[11]=packed(isFar?'b8a898':'e8ded1');
    out[12]=packed(isFar?'6e6156':'8a7b6d');
    out[13]=packed(isFar?'968778':'b5a595');
    out[14]=packed(isFar?'baa999':'d6c8b8');
    out[15]=packed(isFar?'d6c8b8':'f5efe6');
    out[16]=out[12]; out[17]=out[13]; out[18]=out[14]; out[19]=out[15];
    return out;
   }
   if(forHand&&id===AMECA){
    // Engineered Arts Ameca matte pale ash-grey realistic sculpted android hands
    out[10]=packed(isFar?'525863':'6c7380');
    out[11]=packed(isFar?'9198a6':'cbd0d9');
    out[12]=packed(isFar?'494e59':'616875');
    out[13]=packed(isFar?'727885':'8e95a3');
    out[14]=packed(isFar?'9aa1ad':'b7bdc7');
    out[15]=packed(isFar?'c0c6d0':'e3e7ed');
    out[16]=out[12]; out[17]=out[13]; out[18]=out[14]; out[19]=out[15];
    return out;
   }
   if(!forHand&&id===MADONGSEOK){
    // Keep Ma Dong-seok's tactical dark charcoal-navy waistband & side stripe (NEVER skin-colored!)
    out[12]=packed('10131a');
    out[13]=packed('181d29');
    out[14]=packed('273042');
    out[15]=packed('475569');
    out[16]=out[12]; out[17]=out[13]; out[18]=out[14]; out[19]=out[15];
    return out;
   }
   if(!forHand&&id===KR_AVG_MALE){
    // Korean 20s Average Male: 456-nod dark emerald-slate casual gym shorts (ZERO skin-colored stripe!)
    out[12]=packed('0b2b24');
    out[13]=packed('12463b');
    out[14]=packed('1b6656');
    out[15]=packed('e2e8f0');
    out[16]=out[12]; out[17]=out[13]; out[18]=out[14]; out[19]=out[15];
    return out;
   }
   if(!forHand&&id===YUJIRO){
    // Keep Yujiro Hanma's black martial-arts trousers completely obsidian (ZERO tan/skin-colored front stripe on back!)
    out[12]=packed('0e1017');
    out[13]=packed('171b26');
    out[14]=packed('242a3a');
    out[15]=packed('363f54');
    out[16]=out[12]; out[17]=out[13]; out[18]=out[14]; out[19]=out[15];
    return out;
   }
   if(!forHand&&id===ADULT_GON){
    // Keep Adult Gon's Hunter-Green short-shorts completely emerald-forest & orange-trim (ZERO skin-colored stripe!)
    out[12]=packed('0b381f');
    out[13]=packed('155c35');
    out[14]=packed('25824d');
    out[15]=packed('e66a1e');
    out[16]=out[12]; out[17]=out[13]; out[18]=out[14]; out[19]=out[15];
    return out;
   }
   if(!forHand&&id===KIM_JONG_UN){
    // Keep Kim's tailored obsidian black Mao suit trousers completely obsidian (ZERO skin-colored stripe!)
    out[12]=packed('0d1017');
    out[13]=packed('161b26');
    out[14]=packed('22293a');
    out[15]=packed('343d54');
    out[16]=out[12]; out[17]=out[13]; out[18]=out[14]; out[19]=out[15];
    return out;
   }
   if(!forHand&&id===TRUMP){
    // Keep Trump's tailored navy-blue suit trousers completely deep navy (ZERO skin-colored stripe!)
    out[12]=packed('0d1526');
    out[13]=packed('182846');
    out[14]=packed('253b66');
    out[15]=packed('3a588f');
    out[16]=out[12]; out[17]=out[13]; out[18]=out[14]; out[19]=out[15];
    return out;
   }
   out[12]=basePal[isFar?1:2];
   out[13]=basePal[isFar?2:3];
   out[14]=basePal[isFar?3:4];
   out[15]=basePal[isFar?4:5];
   out[16]=basePal[isFar?1:2];
   out[17]=basePal[isFar?2:3];
   out[18]=basePal[isFar?3:4];
   out[19]=basePal[isFar?4:5];
   return out;
  }
  function glove(j){
   const turn=Math.round((p.handDrive?.[j]??(j?0:p.drive))*8);
   // Tyson wears closed boxing gloves even when the shared pose opens a hand.
   const open=id===TYSON?0:Math.round((p.handGrip?.[j]??p.grip)*8);
   const key=turn?'strike'+turn:'glove'+j+'-'+open;
   const at=local(p.hands[j],p.d,p.fistAngles[j]);
   const broad=j===1?1+.28*(p.backhand||0)+.24*(p.gloveDepth||0):1;
   const accent=p.impactGlove?.both||p.impactGlove?.hand===j?p.impactGlove:null;
   if(id===BAEKDU)return tigerPaw(layer,at,accent,pal,packed,j===frontArm);
   const scale=partScale('hands',j)*(rig?.gloveSize??1);
   if(id===OHTANI&&j===0&&!p.batHidden&&!look?.batHidden&&!p.batBehindBody&&!p.twoHandBat){
    // The grip belongs to the same hand in the editor, split passes and either corner.
    const grip=p.batOrigin??at(2*scale,0);
    const batDeg=p.batAngle??(p.fistAngles[j]-(p.battingStance?79:96));
    drawBatAt(grip,batDeg,p.batMaterial,p.batScale);
   }
   const bare=useBare;
   const glovePalette=bare
    ?bareHandPalette(palBase,j!==frontArm,true)
    :(isUfcPair?ufc335Palette(palBase,id,j!==frontArm,true):(j===frontArm?palBase:(art.signatureGloves[id-1]??art.farGlove)));
   // Keep UFC 4oz glove width flush with forearm wrist width (0.98) so wrist skin NEVER bleeds out below the cuff!
   // Scale 170cm Kim Jong-un's bare hands sleekly (0.66/0.64) so 135kg torso weight never inflates fists into balloons!
   const bareLen=bare?(id===KIM_JONG_UN?.66:id===TRUMP?.72:.82):(isUfcPair?.92:1), bareWid=bare?(id===KIM_JONG_UN?.64:id===TRUMP?.68:.76):(isUfcPair?.98:1);
   run(key,(x,y)=>at(x*(j?.90:p.glove)*(accent?.length??1)*scale*(rig?.gloveLength??1)*bareLen,y*(j?.88:1.03)*(1-.22*p.grip)*broad*(accent?.width??1)*scale*(rig?.gloveWidth??1)*bareWid),null,glovePalette);
  }
  const beltWidth=Math.max(s.hip,s.waist);
  const belt=(x,y)=>p.belt(x*beltWidth,y*s.torso);
  function fabric(j,thigh){
   if(id===KR_AVG_MALE){
    // Bind the seam and cuff to actual hip and knee landmarks. Cloth
    // stays tucked at the waist when the knee rises, turns or folds.
    const root=p.roots[j],knee=p.knees[j];
    const flex=Math.max(0,Math.min(1,(11-(knee[1]-root[1]))/10));
    const hem=(j?.64:.665)-.085*flex;
    return (t,v)=>{
     const w=Math.max(0,Math.min(1,t/.46)),blend=w*w*(3-2*w);
     // Positive width in segment() points LEFT on a vertical leg.
     // Reversing that sign at the belt folds the whole panel inside-out.
     const sewn=belt((j?-2.35:2.35)-v*5.15,-1.1+t*6.15);
     const panel=thigh(t*hem,v*(6.23-.62*t+.19*flex));
     return mix(sewn,panel,blend)
    };
   }
   const hem=j===0?.60:.55;
   const side=spinning&&Math.cos(p.hipYaw)<0?1:-1;
   // Cut the panels on the same axis as the quadriceps. The side stripe,
   // cuff and highlight all use this map, including when the knee is raised.
   return (t,v)=>{
    const u=-.065+(hem+.065)*t;
    const width=6.85-.85*Math.max(0,(t-.6)/.4);
    const pt=thigh(u,side*v*width);
    if(t>=.35)return pt;
    const waist=belt((j===0?3:-3.4)+v*5,-1.5);
    return mix(waist,pt,t/.35);
   };
  }
  const torso=(x,y)=>{
   if(!spinning)return torsoPoint(p,x*(yaw?1-.14*Math.abs(Math.sin(yaw)):1),y);
   const center=torsoPoint(p,0,y);
   const pt=torsoPoint(p,x*(bodySide<0?-1:1)*(.80+.20*Math.abs(bodySide)),y);
   // In the batting rig the hip-to-shoulder displacement is already projected.
   // Yaw foreshortens the ribs, never the athlete’s spine a second time.
   if(p.projectedSpine){
    // The edge of the rib cage settles onto the same mat as the helmet.
    if(p.matContact>0&&p.lean<0){
     const floor=p.soles[1](5,2.4)[1]-.35;
     const rest=floor-2;
     if(pt[1]>rest)pt[1]=rest+2*Math.tanh((pt[1]-rest)/2);
    }
    return pt;
   }
   return [pt[0]+(center[0]-p.hip[0])*(bodySide-1),pt[1]];
  };
  const {farLeg,nearLeg,farArm,body,head,nearArm}=fighterParts;
  const combined=parts&(body|detailParts.torsoOnly);
  const uniform=combined||(parts&detailParts.shorts),chest=combined||(parts&detailParts.trunk);
  if((parts&(farLeg|nearLeg|farArm))||uniform||chest){
   layer.clear();
   // Depth from the camera: far leg, far arm, then the near leg in front of both.
   // A hanging far glove (victory pose, low guard) must not paint over the near thigh.
   // A relaxed far arm (victory pose) hangs behind the hips: draw it behind both legs.
   if(id===BAEKDU&&(parts&farLeg))tigerTail(skin,layer,p,pal);
   const armBack=p.farArmBehindLegs&&(parts&farArm);
   if(armBack){arm(1-frontArm);glove(1-frontArm);}
   if(id===OHTANI&&!p.batHidden&&!look?.batHidden&&p.batBehindBody&&(parts&(farArm|body))){
    const scale0=partScale('hands',0)*(rig?.gloveSize??1);
    const at0=local(p.hands[0],p.d,p.fistAngles[0]);
    const grip=p.batOrigin??at0(2*scale0,0);
    const batDeg=p.batAngle??(p.fistAngles[0]-(p.battingStance?79:96));
    drawBatAt(grip,batDeg,p.batMaterial,p.batScale);
   }
   if(parts&farLeg)leg(1-frontLeg);
   if((parts&farArm)&&!armBack){arm(1-frontArm);glove(1-frontArm);}
   if(parts&nearLeg)leg(frontLeg);
   let cloth;
   if(uniform){
    const seats=p.roots.map((root,j)=>segment(root,p.knees[j],p.d,s.thigh*partScale('roots',j)));
    cloth={belt,seat0:seats[0],seat1:seats[1],leg0:fabric(0,seats[0]),leg1:fabric(1,seats[1])};
    if(id!==KR_AVG_MALE)run('shorts',null,cloth);
   }
   if(chest){
    const breath=p.ribExpansion;
    if(breath){layer.flush(ctx);if(bounds)includeLayer(bounds);layer.clear();}
    // Tuck the abdomen into the band without a depth switch as the knee rises.
    const abdomen=id===KR_AVG_MALE?(x,y)=>{
     const w=Math.max(0,Math.min(1,(y+8)/5));
     return mix(torso(x,y),belt(x*.85,Math.min(y,-2.25)),w*w*(3-2*w))
    }:clothing.band.length?(x,y)=>torso(x,Math.min(y,-1.6)):torso;
    const rearTorso=spinning?Math.sin(p.chestYaw)>.42:back;
    const planes=rearTorso?backPlanes:spinning&&Math.sin(p.chestYaw)<-.72?frontTurnPlanes:null;
    const torsoPal=tv?coat:(id===MADONGSEOK||id===KIM_JONG_UN||id===TRUMP||id===KR_AVG_MALE)
     ?(id===KIM_JONG_UN
       ?[pal[0],packed('0d1018'),packed('151a26'),packed('1f2536'),packed('2e364c'),packed('434f6b'),...pal.slice(6)]
       :id===TRUMP
       ?[pal[0],packed('0d1526'),packed('15223d'),packed('1e3157'),packed('2d4575'),packed('43629e'),...pal.slice(6)]
       :id===KR_AVG_MALE
       ?[pal[0],packed('8b98ab'),packed('b6c2d1'),packed('dce4ee'),packed('eef3f8'),packed('fafcff'),...pal.slice(6)]
       :[pal[0],packed('131822'),packed('1c2330'),packed('2b3446'),packed('3f4c64'),packed('5a6a87'),...pal.slice(6)])
     :pal;
    if(planes&&shape.torso.length){for(const [mode,c,coords] of planes)pen.shape(mode,coords,abdomen,torsoPal[c],torsoPal[0]);}
    else run('torso',abdomen,null,torsoPal);
    if(tv&&!rearTorso){
     const knit=id===DANGUN;
     const shape=(v,c)=>pen.shape(0,v,abdomen,packed(c),pal[0]);
     if(knit){
      shape([-2,-23,7,-22,6,-2,-2,-2,0,-14],'e2cfaf');
      shape([0,-22,6,-21,5,-3,1,-3,2,-14],'fff5d9');
      shape([-7,-21,-2,-23,0,-16,-4,-17],'12182a');
      shape([-6,-17,-1,-15,-5,-8],'44485c');
     }else{
      shape([-6,-21,8,-22,3,-15], 'fff3ef');
      shape([0,-13,2,-15,4,-13,6,-14,6,-11,3,-8,0,-11],'fff7df');
      shape([-6,-6,6,-6,6,-4,-6,-4],'aa395e');
     }
    }
    drawTorsoTattoos(pen,id,rearTorso,abdomen,pal);
    if(id===BAEKDU)tigerChest(pen,abdomen,pal,packed,rearTorso);
    if(breath){
     // Expand both rib edges by the same number of output pixels around
     // their own centre. The waist remains the vertical anchor.
     const centerX=(layer.right+layer.left)/(2*SCALE),halfWidth=(layer.right-layer.left)/(2*SCALE);
     const pxPerUnit=Math.abs(ctx.getTransform().a)||1;
     const extraWidth=Math.round(halfWidth*.055*breath*pxPerUnit)/pxPerUnit;
     const spread=halfWidth>0?extraWidth/halfWidth:0,stretch=.03*breath,pivotY=p.hip[1];
     ctx.save();ctx.transform(1+spread,0,0,1+stretch,-spread*centerX,-stretch*pivotY);
     layer.flush(ctx);ctx.restore();
     if(bounds)includeLayer(bounds,extraWidth,stretch,pivotY);
     layer.clear();
    }
   }
   if(uniform&&id===KR_AVG_MALE)run('shorts',null,cloth);
   if(uniform)run('waistband',null,cloth);
   if(chest&&p.battingStance&&!p.twoHandBat&&(parts&farArm)){arm(1-frontArm,true);glove(1-frontArm);}
   // Compound poses carry the original shin overlay. A separated shin has its own pass.
   if((parts&body)&&(p.shinOverShorts||(p.frontLeg!=null&&p.feet[frontLeg][1]<p.hip[1]-4&&p.knees[frontLeg][1]<p.hip[1])))leg(frontLeg,true);
   layer.flush(ctx);
   if(bounds)includeLayer(bounds);
  }
  if(parts&head){
   const rise=p.breathHeadRise||0,restY=p.head[1]+rise;
   const scaleY=rise?ctx.getTransform().d:1,shift=Math.round(rise*scaleY);
   ctx.save();ctx.translate(p.head[0],restY);ctx.scale(p.d,1);ctx.rotate(p.angle*Math.PI/180);
   const headYaw=p.headTurn??yaw,headSide=Math.cos(headYaw),headBack=Math.sin(headYaw)>.47;
   // 2.5D head horizontal parallax shift relative to cervical pivot + exact area-preserving scale!
   const headParallaxX=headYaw?Math.sin(headYaw)*2.2*s.head:0;
   const sx=(1+p.squash)*s.head*(headYaw?(headSide<0?-1:1)*(.88+.12*Math.abs(headSide)):1),sy=(1-p.squash)*s.head;
   if(headParallaxX)ctx.translate(headParallaxX,0);
   ctx.scale(sx,sy);
   if(shift){
    // Translate the finished face transform by whole output pixels. Keeping
    // the sampling grid aligned prevents the brow from crawling sideways.
    const m=ctx.getTransform();ctx.setTransform(m.a,m.b,m.c,m.d,m.e,m.f-shift);
   }
   const head=headBack?wardrobe.rearHead(who,look):(spinning||p.headTurn!=null)&&Math.sin(headYaw)<-.80?wardrobe.frontTurnHead(who,look):wardrobe.head(0,who,look,expression,p.roar);
   // HARD-GATE ZERO-NECK FLUSH SEATING:
   // Procedural neck bridge is PERMANENTLY forbidden. Seat every human signature face directly flush onto the
   // upper torso/shoulders (closing any tall-fighter torso>head gap automatically so 0px neck & 0px sky gap occur!).
   const humanSig=(id>=1&&id!==SILVERBACK)||Boolean(look?.customHeadImg);
   const tallGap=humanSig?Math.max(0,12.5*s.torso-12.2*sy)/(sy||1):0;
   const flushDrop=humanSig?(3.2+tallGap):0;
   let drawnHead=head;
   if(id===ADULT_GON){
    // ADULT GON SIGNATURE #1 MEME ("화면에 다 안담기는 웨이브 치는 머릿결" — ZERO-SEAM 3-BUNDLE UNIFIED SILHOUETTE):
    // Renders 3 phase-shifted intertwined flowing hair bundles + swept temple flares onto `skin` and merges them
    // via `skin.join(layer, inkCol)` into ONE single razor-crisp 1px arcade ink silhouette (ZERO interior seam lines!),
    // matched to exact sampled `gon-heads.png` RGB (#0d1116 charcoal root -> #1a3827 forest-emerald wave sheen),
    // then seats `gon-heads-seamless.png` (open #0d1116 hairline with ZERO top-spike outline cut!) directly in front!
    const hairScale=p.gonHairLen??1.0;
    if(hairScale>0.16){
     const effExpr=(look?.forceExpression&&look.forceExpression!=='auto')?look.forceExpression:expression;
     const effRoar=(look?.forceExpression==='fierce')?1:(p.roar||0);
     const isFront=(spinning||p.headTurn!=null)&&Math.sin(headYaw)<-.80;
     let gonView=0;
     if(headBack)gonView=2;
     else if(isFront)gonView=1;
     else if(effExpr==='unconscious')gonView=4;
     else if(effExpr===1||effExpr===true||effExpr==='hurt')gonView=3;
     else if(effExpr==='stare'||effExpr==='fierce'||effRoar>.35)gonView=5;
     if(wardrobe.gonSeamlessTile)drawnHead=wardrobe.gonSeamlessTile(gonView);

     ctx.restore();
     const atHead=local([p.head[0],restY-shift/(scaleY||1)],p.d,p.angle);
     const pxHead=(lx,ly)=>atHead((lx+headParallaxX)*sx,(ly+flushDrop)*sy);
     const isSym=gonView===1||gonView===2;
     // Exact skull-hugging temple-to-temple hairline anchor (ZERO overhanging flat cliff beside ears!)
     // Seated slightly behind upper ear/forehead so the hair tapers smoothly OUT of his real skull contour!
     const rootLx=isSym?0.0:1.2;
     const rootLy=gonView===2?-2.0:(isSym?-7.5:-7.8);
     const crown=pxHead(rootLx,rootLy);
     const crownUp=pxHead(rootLx,rootLy-12.0);
     let ux=crownUp[0]-crown[0],uy=crownUp[1]-crown[1];
     const uLen=Math.hypot(ux,uy)||1;ux/=uLen;uy/=uLen;
     const downed=Math.abs(p.lean||0)>56||p.matContact>0.55;
     const skyX=downed?ux*0.86:(-p.d*0.06+ux*0.12);
     const skyY=downed?Math.min(-0.18,uy*0.86-0.18):-0.992;
     const sLen=Math.hypot(skyX,skyY)||1;
     const gx=skyX/sLen,gy=skyY/sLen;
     const headScale=Math.max(0.84,Math.abs(sx));
     const totalLen=(downed?104:156)*hairScale*headScale;
     const waveT=p.hairWavePhase??0;
     const whip=(p.hairWhip||0)*p.d;
     const surge=Math.max(0,Math.min(1,p.gonNenSurge??0.32));
     const gNorm=Math.max(0,Math.min(1,(hairScale-0.16)/0.48));
     const N=30;

     // Smooth exponential head-to-sky curve + luscious visible S-wave right inside the upper viewport!
     const spine=[],tangents=[];
     let cx=crown[0],cy=crown[1];
     const stepLen=totalLen/N;
     for(let i=0;i<=N;i++){
      const t=i/N;
      const blend=1-Math.exp(-t*2.9);
      const bx=ux*(1-blend)+gx*blend,by=uy*(1-blend)+gy*blend;
      const bLen=Math.hypot(bx,by)||1;
      const dx=bx/bLen,dy=by/bLen;
      const nx=-dy,ny=dx;
      // Zero shift at hairline (t=0) -> blossoms swiftly & gracefully into unmistakable liquid S-waves!
      const rootEnv=Math.pow(t,1.12)*gNorm;
      const amp1=(13.6+4.8*surge)*rootEnv;
      const amp2=(4.4+1.6*surge)*Math.pow(t,1.08)*gNorm;
      const amp3=1.35*t*gNorm;
      const wOff=
       Math.sin(t*10.2-waveT)*amp1+
       Math.sin(t*19.2-waveT*1.62+1.15)*amp2+
       Math.sin(t*29.5-waveT*2.25+2.35)*amp3+
       whip*Math.pow(t,1.25)*28.0*gNorm;
      const ptX=cx+nx*wOff;
      const ptY=downed?Math.min(139.5,cy+ny*wOff):cy+ny*wOff;
      spine.push([ptX,ptY]);
      tangents.push([dx,dy,nx,ny]);
      cx+=dx*stepLen;cy+=dy*stepLen;
     }

     // Exact sampled `gon-heads.png` hair palette (#090710 ink, #0d1116 charcoal root, #1a3827 classic Gon emerald sheen!)
     const inkCol=packed('090710');
     const rootCol=packed('0d1116');
     const valleyCol=packed('07090e');
     const pineDark=packed('11251a');
     const midGreen=packed(surge>0.55?'1e462f':'1a3a28');
     const hiGreen=packed(surge>0.55?'32704a':'27563b');
     const crestRim=packed(surge>0.65?'4fa36e':'37754f');
     const idMap=(x,y)=>[x,y];

     // Skull-hugging organic V-flare bundle generator:
     // Starts STRICTLY inside the real ear-to-temple skull width at t=0 (ZERO mushroom shelf!),
     // then flares naturally outward at brow/crown height (t=0.08..0.24) and flows into sinuous wavy locks!
     const buildBundle=(uRoot,uFlare,baseHW,flareHW,topHW,phaseShift,subAmp,maxT=1.0)=>{
      const lp=[],rp=[];
      const maxI=Math.max(3,Math.round(N*maxT));
      for(let i=0;i<=maxI;i++){
       const t=i/N,lt=i/maxI;
       const [px,py]=spine[i],[,,nx,ny]=tangents[i];
       // Smooth S-curve expansion from tight temple root (t=0) -> lush swept crown flare (t=0.18) -> sleek wavy flow!
       const riseT=Math.min(1,lt/0.20);
       const smoothRise=riseT*riseT*(3-2*riseT);
       const swell=lt<0.20?(baseHW+(flareHW-baseHW)*smoothRise)
        :(flareHW+(topHW-flareHW)*Math.pow((lt-0.20)/0.80,0.72));
       const waveBreath=1.10*Math.sin(t*13.0-waveT*1.45+phaseShift)*Math.pow(t,0.85)*gNorm;
       const hw=Math.max(1.4,(swell+waveBreath)*headScale);
       const bSway=Math.sin(t*10.8-waveT*1.15+phaseShift)*subAmp*Math.pow(t,1.08)*gNorm;
       const uPos=uRoot+(uFlare-uRoot)*smoothRise*(1-0.22*lt);
       const off=(uPos*headScale)+bSway;
       lp.push([px+nx*(off-hw),py+ny*(off-hw)]);
       rp.push([px+nx*(off+hw),py+ny*(off+hw)]);
      }
      const poly=[];
      for(let i=0;i<=maxI;i++)poly.push(lp[i][0],lp[i][1]);
      for(let i=maxI;i>=0;i--)poly.push(rp[i][0],rp[i][1]);
      return {poly,lp,rp,maxI};
     };

     // Paint ALL 3 intertwined bundles onto `skin` (mode=0) -> `skin.join(layer, inkCol)` unifies into ONE 1px outline!
     skin.clear();layer.clear();
     // Root span at t=0: Center=[-8.2..+8.2], Left=[-9.4..-3.4], Right=[+3.2..+9.0] -> 100% flush with real temples!
     // Crown flare at t=0.20: sweeps organically outward to [-14.8..+13.8] like real Adult Gon swept-up hair!
     const mainBaseHW=isSym?8.4:8.6;
     const bundleL=buildBundle(-6.0,-7.8,3.2,6.4,3.8,-0.78,4.2,1.0);
     const bundleR=buildBundle(5.6,7.0,3.0,5.8,3.5,0.68,3.9,1.0);
     const bundleC=buildBundle(0.0,-0.4,mainBaseHW,mainBaseHW+3.0,7.6,0.0,1.4,1.0);
     // Graceful upward-sweeping sideburn/temple wisps that curve smoothly upward out of the ear/temple contour!
     const templeL=buildBundle(-7.2,-10.2,2.0,4.6,0.6,-1.10,2.8,0.32);
     const templeR=buildBundle(6.6,9.2,1.8,4.0,0.6,1.02,2.4,0.28);

     skin.shape(0,bundleL.poly,idMap,rootCol,inkCol);
     skin.shape(0,bundleR.poly,idMap,rootCol,inkCol);
     skin.shape(0,templeL.poly,idMap,rootCol,inkCol);
     skin.shape(0,templeR.poly,idMap,rootCol,inkCol);
     skin.shape(0,bundleC.poly,idMap,rootCol,inkCol);

     // Sleek wind-swept curved wave locks hugging along outer S-wave crests (t >= 0.16)
     if(gNorm>0.25){
      const locks=[
       [0.18,-1,3.4,14.5,0.2],[0.27,1,3.2,14.0,1.1],[0.38,-1,3.8,16.0,2.0],
       [0.50,1,3.5,15.5,2.9],[0.64,-1,3.6,14.5,3.8],[0.78,1,3.2,13.5,4.7],
      ];
      for(const [st,side,ow,ls,ph] of locks){
       const idx=Math.min(N-3,Math.max(3,Math.floor(st*N)));
       const bRef=side<0?bundleL:bundleR;
       const baseA=side<0?bRef.lp[idx]:bRef.rp[idx];
       const baseB=side<0?bRef.lp[Math.min(N,idx+3)]:bRef.rp[Math.min(N,idx+3)];
       const [dx,dy,nx,ny]=tangents[idx];
       const sway=Math.sin(st*12.0-waveT*1.45+ph)*2.5;
       const midX=(baseA[0]+baseB[0])*0.5+nx*side*(ow*0.70*gNorm)+dx*(ls*0.52*gNorm);
       const midY=(baseA[1]+baseB[1])*0.5+ny*side*(ow*0.70*gNorm)+dy*(ls*0.52*gNorm);
       const tipX=(baseA[0]+baseB[0])*0.5+nx*side*((ow+sway*0.35)*gNorm)+dx*(ls*gNorm);
       const tipY=(baseA[1]+baseB[1])*0.5+ny*side*((ow+sway*0.35)*gNorm)+dy*(ls*gNorm);
       const inn=spine[idx];
       skin.shape(0,[inn[0],inn[1],baseA[0],baseA[1],midX,midY,tipX,tipY,baseB[0],baseB[1]],idMap,rootCol,inkCol);
      }
     }

     // Subtle 3D shadow valleys + deep pine base grooves starting right above the forehead (iStart=1 -> breaks up flat black block!)
     for(const [uVal,wVal,col,ph] of [
      [-0.48,0.16,valleyCol,-0.6],
      [0.46,0.14,valleyCol,0.5],
      [-0.22,0.22,pineDark,0.0],
      [0.24,0.22,pineDark,1.5],
     ]){
      const sPoly=[];
      const iStart=1;
      for(let i=iStart;i<=N;i++){
       const t=i/N,[,,nx,ny]=tangents[i];
       const hw=Math.hypot(bundleC.rp[i][0]-bundleC.lp[i][0],bundleC.rp[i][1]-bundleC.lp[i][1])*0.58;
       const weave=Math.sin(t*12.0-waveT*1.32+ph)*0.17;
       const fade=Math.min(1,Math.max(0.28,(t-0.02)/0.14));
       const rw=wVal*hw*fade;
       sPoly.push(spine[i][0]+nx*((uVal+weave)*hw-rw),spine[i][1]+ny*((uVal+weave)*hw-rw));
      }
      for(let i=N;i>=iStart;i--){
       const t=i/N,[,,nx,ny]=tangents[i];
       const hw=Math.hypot(bundleC.rp[i][0]-bundleC.lp[i][0],bundleC.rp[i][1]-bundleC.lp[i][1])*0.58;
       const weave=Math.sin(t*12.0-waveT*1.32+ph)*0.17;
       const fade=Math.min(1,Math.max(0.28,(t-0.02)/0.14));
       const rw=wVal*hw*fade;
       sPoly.push(spine[i][0]+nx*((uVal+weave)*hw+rw),spine[i][1]+ny*((uVal+weave)*hw+rw));
      }
      skin.shape(0,sPoly,idMap,col,inkCol);
     }

     // Silky classic Gon forest-emerald wave sheen ribbons starting gracefully right above his widow's peak (t=0.05 upward!)
     for(const [uBias,wFrac,col,freqOff] of [
      [-0.40,0.12,midGreen,0.0],
      [0.04,0.14,midGreen,1.4],
      [0.38,0.11,hiGreen,2.6],
     ]){
      const rPoly=[];
      const iStart=2;
      for(let i=iStart;i<=N;i++){
       const t=i/N,[,,nx,ny]=tangents[i];
       const hw=Math.hypot(bundleC.rp[i][0]-bundleC.lp[i][0],bundleC.rp[i][1]-bundleC.lp[i][1])*0.62;
       const weave=Math.sin(t*13.2-waveT*1.38+freqOff)*0.20;
       const fade=Math.min(1,Math.max(0.25,(t-0.04)/0.14));
       const rw=wFrac*hw*fade;
       rPoly.push(spine[i][0]+nx*((uBias+weave)*hw-rw),spine[i][1]+ny*((uBias+weave)*hw-rw));
      }
      for(let i=N;i>=iStart;i--){
       const t=i/N,[,,nx,ny]=tangents[i];
       const hw=Math.hypot(bundleC.rp[i][0]-bundleC.lp[i][0],bundleC.rp[i][1]-bundleC.lp[i][1])*0.62;
       const weave=Math.sin(t*13.2-waveT*1.38+freqOff)*0.20;
       const fade=Math.min(1,Math.max(0.25,(t-0.04)/0.14));
       const rw=wFrac*hw*fade;
       rPoly.push(spine[i][0]+nx*((uBias+weave)*hw+rw),spine[i][1]+ny*((uBias+weave)*hw+rw));
      }
      skin.shape(0,rPoly,idMap,col,inkCol);
     }

     // Five crisp 1px silk hair-fiber flow threads running from right above the hairline all the way off-screen!
     for(const [uBias,col,ph] of [[-0.58,midGreen,0.0],[-0.30,hiGreen,0.9],[-0.02,midGreen,1.8],[0.26,hiGreen,2.7],[0.54,crestRim,3.9]]){
      const linePts=[];
      for(let i=2;i<=N;i++){
       const t=i/N,[,,nx,ny]=tangents[i];
       const hw=Math.hypot(bundleC.rp[i][0]-bundleC.lp[i][0],bundleC.rp[i][1]-bundleC.lp[i][1])*0.62;
       const weave=Math.sin(t*14.4-waveT*1.52+ph)*0.21;
       linePts.push(spine[i][0]+nx*(uBias+weave)*hw,spine[i][1]+ny*(uBias+weave)*hw);
      }
      skin.shape(1,linePts,idMap,col,inkCol);
     }

     // UNIFY ALL 3 BUNDLES + TEMPLE FLARES + WISPS INTO ONE SINGLE CRISP 1PX PIXEL-ART SILHOUETTE!
     skin.join(layer,inkCol);
     layer.flush(ctx);

     // Restore head transform so seamless face + widow's peak draws flush right on top of #0d1116 hair roots!
     ctx.save();ctx.translate(p.head[0],restY);ctx.scale(p.d,1);ctx.rotate(p.angle*Math.PI/180);
     if(headParallaxX)ctx.translate(headParallaxX,0);
     ctx.scale(sx,sy);
     if(shift){const m=ctx.getTransform();ctx.setTransform(m.a,m.b,m.c,m.d,m.e,m.f-shift);}
    }
   }
   wardrobeFace(ctx,drawnHead,-24,-30+flushDrop,48,52);ctx.restore();
   if(bounds){
    const at=local([p.head[0],restY-shift/(scaleY||1)],p.d,p.angle);
    for(const [x,y] of headOutline(head)){
     const [px,py]=at(x*sx,(y+flushDrop)*sy);
     bounds.left=Math.min(bounds.left,px-.5);bounds.right=Math.max(bounds.right,px+.5);
     bounds.top=Math.min(bounds.top,py-.5);bounds.bottom=Math.max(bounds.bottom,py+.5);
    }
   }
  }
  if(parts&farForearmOverlay){
   layer.clear();arm(1-frontArm,true);glove(1-frontArm);layer.flush(ctx);
   if(bounds)includeLayer(bounds);
  }
  if(parts&nearArm){
   layer.clear();
   if(id===OHTANI&&p.twoHandBat&&!p.batHidden&&!look?.batHidden){
    // Exact 3D two-handed MLB batting depth stack (ZERO forearm ever slices across bat barrel at any angle!):
    // 1. Near upper arm / shoulder-bicep FIRST
    // 2. Far/lead arm (or forearm-only during full whip/follow-through)
    // 3. Near forearm rising from rear elbow to upper grip (cleanly behind bat barrel & gloves!)
    // 4. Baseball bat shaft passing straight through both grip zones (unless behind body/helmet)
    // 5. Bottom blue glove (far hand) wrapping cleanly over the lower handle right above the wooden knob
    // 6. Top blue glove (near hand) wrapping cleanly over the upper handle!
    arm(frontArm,false,'proximal');
    arm(1-frontArm,(p.batSwingPhase||0)>=0.5);
    arm(frontArm,false,'distal');
    if(!p.batBehindBody){
     const scale0=partScale('hands',0)*(rig?.gloveSize??1);
     const at0=local(p.hands[0],p.d,p.fistAngles[0]);
     const grip=p.batOrigin??at0(2*scale0,0);
     const batDeg=p.batAngle??(p.fistAngles[0]-(p.battingStance?79:96));
     drawBatAt(grip,batDeg,p.batMaterial,p.batScale);
    }
    glove(1-frontArm);
    glove(frontArm);
   }else{
    arm(frontArm);glove(frontArm);
   }
   if(id===KIM_JONG_UN&&p.kimProp){
    // Crisp 16-bit SNK Metal Slug parody props drawn cleanly IN FRONT OF legs & body (0px leg clipping!)
    const kp=p.kimProp, idMap=(x,y)=>[x,y], ink=pal[0];
    if(kp.kind==='redButton'){
     const bx=kp.x, by=kp.y, press=kp.pressed?3.8:0;
     // Clip podium bottom strictly to mat (y<=141) so smooth rise/sink animation never pokes below floor!
     const botY=141;
     if(by<botY-4){
      layer.shape(2,[bx-10,Math.min(botY,by+4),bx+10,Math.min(botY,by+4),bx+12,botY,bx-12,botY],idMap,packed('2a303f'),ink);
      if(by+6<botY-2)layer.shape(0,[bx-8,by+6,bx+8,by+6,bx+9,botY-2,bx-9,botY-2],idMap,packed('1c202b'),ink);
      if(by+17<=botY){
       layer.shape(0,[bx-10,by+12,bx+10,by+12,bx+10,by+17,bx-10,by+17],idMap,packed('eab308'),ink);
       layer.shape(0,[bx-6,by+12,bx-2,by+12,bx-4,by+17,bx-8,by+17],idMap,packed('12151e'),ink);
       layer.shape(0,[bx+2,by+12,bx+6,by+12,bx+4,by+17,bx+0,by+17],idMap,packed('12151e'),ink);
      }
     }
     if(by<botY){
      const plateBot=Math.min(botY,by+6);
      layer.shape(2,[bx-14,by,bx+14,by,bx+12,plateBot,bx-12,plateBot],idMap,packed('475569'),ink);
      layer.shape(1,[bx-12,by+1,bx+12,by+1],idMap,packed('cbd5e1'),ink);
     }
     const topY=by-7.5+press;
     if(topY<botY){
      const bBase=Math.min(botY,by);
      layer.shape(2,[bx-8,bBase,bx-7,topY+2,bx-4,topY,bx+4,topY,bx+7,topY+2,bx+8,bBase],idMap,packed('dc2626'),ink);
      layer.shape(0,[bx-5,topY+1.5,bx+5,topY+1.5,bx+6,Math.max(topY+2,bBase-1),bx-6,Math.max(topY+2,bBase-1)],idMap,packed('ef4444'),ink);
      layer.shape(1,[bx-3.5,topY+2,bx+2.5,topY+2],idMap,packed('fecaca'),ink);
     }
     if(kp.pressed){
      layer.shape(1,[bx-13,topY-1,bx-9,topY-4],idMap,packed('fef08a'),ink);
      layer.shape(1,[bx+13,topY-1,bx+9,topY-4],idMap,packed('fef08a'),ink);
      layer.shape(1,[bx-11,by-2,bx-16,by-3],idMap,packed('f97316'),ink);
      layer.shape(1,[bx+11,by-2,bx+16,by-3],idMap,packed('f97316'),ink);
     }
     // Draw lead slamming forearm & hand CLEANLY ON TOP of the red button dome!
     if(kp.handOver){
      arm(1-frontArm,true);
      glove(1-frontArm);
     }
    }else if(kp.kind==='binoculars'){
     const bx=kp.x, by=kp.y, fd=p.d||1;
     layer.shape(2,[bx-fd*2,by-4.5,bx+fd*11,by-5.5,bx+fd*11,by+3.5,bx-fd*2,by+2.5],idMap,packed('1e2433'),ink);
     layer.shape(0,[bx+fd*1,by-3.5,bx+fd*9.5,by-4.2,bx+fd*9.5,by-0.5,bx+fd*1,by-0.2],idMap,packed('334155'),ink);
     layer.shape(2,[bx+fd*10,by-5.0,bx+fd*12.5,by-5.0,bx+fd*12.5,by+3.0,bx+fd*10,by+3.0],idMap,packed('38bdf8'),ink);
     layer.shape(1,[bx+fd*11,by-3.5,bx+fd*11,by-1.5],idMap,packed('f0f9ff'),ink);
     // Re-stamp near gripping hand neatly on the side barrel so BOTH hands visibly hold the binoculars!
     glove(frontArm);
    }else if(kp.kind==='clapSpark'){
     const cx=kp.x, cy=kp.y;
     layer.shape(1,[cx-8,cy-6,cx-3,cy-2],idMap,packed('fef08a'),ink);
     layer.shape(1,[cx+8,cy-6,cx+3,cy-2],idMap,packed('fef08a'),ink);
     layer.shape(1,[cx-8,cy+6,cx-3,cy+2],idMap,packed('ffffff'),ink);
     layer.shape(1,[cx+8,cy+6,cx+3,cy+2],idMap,packed('ffffff'),ink);
    }else if(kp.kind==='pointLines'){
     const cx=kp.x, cy=kp.y, fd=p.d||1;
     // Seamless extended 16-bit pointing index finger welded directly onto lead knuckles (0px floating gap!)
     layer.shape(2,[cx+fd*1.0,cy-2.2,cx+fd*8.0,cy-2.2,cx+fd*8.0,cy+0.4,cx+fd*1.0,cy+0.4],idMap,pal[4],ink);
     layer.shape(0,[cx+fd*1.8,cy-1.5,cx+fd*7.0,cy-1.5,cx+fd*7.0,cy-0.3,cx+fd*1.8,cy-0.3],idMap,pal[5],ink);
     // Sharp commanding red-gold shout chevrons radiating right off the fingertip!
     layer.shape(1,[cx+fd*10.0,cy-4.5,cx+fd*15.5,cy-6.5],idMap,packed('fef08a'),ink);
     layer.shape(1,[cx+fd*10.5,cy-0.8,cx+fd*17.0,cy-0.8],idMap,packed('ef4444'),ink);
     layer.shape(1,[cx+fd*10.0,cy+3.0,cx+fd*15.5,cy+5.0],idMap,packed('fef08a'),ink);
    }
   }
   if(id===TRUMP&&p.trumpProp){
    // Bespoke 16-bit SNK Metal Slug parody props for Donald Trump (100% distinct from Kim's props!)
    const tp=p.trumpProp, idMap=(x,y)=>[x,y], ink=pal[0], fd=p.d||1;
    if(tp.kind==='golfDriver'){
     // Gleaming 16-bit Golden Golf Driver anchored directly in lead+rear two-hand grip (0px split hands!)
     const fr=local([tp.x,tp.y],fd,tp.angle??-45);
     const gp=(x,y)=>fr(x,y);
     // Black leather grip + gleaming gold-steel shaft
     layer.shape(2,[-3,-1.6,9,-1.3,9,1.3,-3,1.6],gp,packed('1c202c'),ink);
     layer.shape(2,[8,-1.1,36,-0.9,36,0.9,8,1.1],gp,packed('f59e0b'),ink);
     layer.shape(1,[9,-0.4,35,-0.4],gp,packed('fef08a'),ink);
     // Oversized gleaming 16-bit GOLDEN DRIVER HEAD + white specular flash!
     layer.shape(2,[34,-3.6,44,-4.4,46,-1.0,45,5.8,37,6.6,33,2.8],gp,packed('d97706'),ink);
     layer.shape(0,[35,-2.4,43,-3.0,44,3.2,36,4.2],gp,packed('fbbf24'),ink);
     layer.shape(1,[36,-1.8,42,-2.2],gp,packed('fef9c3'),ink);
     // Re-stamp BOTH gripping hands cleanly over handle so two-hand golf grip NEVER splits!
     glove(1-frontArm);
     glove(frontArm);
    }else if(tp.kind==='brickWall'){
     // Crisp 16-bit Arcade Red-Brick Wall Barrier (20px wide: wx+-10, 0px foot/torso clipping!) rising from floor (y<=141) & slamming flush!
     const wx=tp.x, wy=tp.y, botY=141;
     if(wy<botY-7){
      layer.shape(2,[wx-10,wy,wx+10,wy,wx+10,botY,wx-10,botY],idMap,packed('b91c1c'),ink);
      for(let rowY=wy+6;rowY<botY-2;rowY+=7){
       layer.shape(1,[wx-9,rowY,wx+9,rowY],idMap,packed('fed7aa'),ink);
       const shift=((Math.round((rowY-wy)/7)%2)===0)?-3:3;
       layer.shape(1,[wx+shift,rowY-6,wx+shift,rowY],idMap,packed('fed7aa'),ink);
       layer.shape(0,[wx-8,rowY-5,wx+shift-2,rowY-5,wx+shift-2,rowY-2,wx-8,rowY-2],idMap,packed('dc2626'),ink);
      }
      const capBot=Math.min(botY,wy+4.5);
      layer.shape(2,[wx-11.5,wy-1,wx+11.5,wy-1,wx+11,capBot,wx-11,capBot],idMap,packed('f59e0b'),ink);
      layer.shape(1,[wx-10,wy+0.4,wx+10,wy+0.4],idMap,packed('fef08a'),ink);
     }
    }else if(tp.kind==='firedPoint'){
     const cx=tp.x, cy=tp.y;
     // Seamless extended 16-bit "YOU'RE FIRED!" pointing index finger welded flush onto lead knuckles!
     layer.shape(2,[cx+fd*1.0,cy-2.2,cx+fd*8.4,cy-2.2,cx+fd*8.4,cy+0.5,cx+fd*1.0,cy+0.5],idMap,pal[4],ink);
     layer.shape(0,[cx+fd*1.8,cy-1.5,cx+fd*7.4,cy-1.5,cx+fd*7.4,cy-0.3,cx+fd*1.8,cy-0.3],idMap,pal[5],ink);
    }
   }
   if(id===ADESANYA&&p.adesanyaProp){
    // Bespoke 16-bit SNK Stylebender props: UFC 287 3-Shot Golden-Cyan Energy Bow & Arrow + UFC 243 Death Note!
    const ap=p.adesanyaProp, idMap=(x,y)=>[x,y], ink=pal[0], fd=p.d||1;
    if(ap.kind==='bowArrow'){
     const bx=ap.x, by=ap.y, drawPx=ap.drawPx??16, aimDeg=ap.angle??0;
     const fr=local([bx,by],fd,aimDeg);
     const bp=(x,y)=>fr(x,y);
     // Gleaming 16-bit Golden-Cyan Energy Recurve Bow gripped directly by outstretched lead hand!
     layer.shape(2,[-3,-18,4,-12,6,-5,6,5,4,12,-3,18,-5,16,2,10,3,4,3,-4,2,-10,-5,-16],bp,packed('eab308'),ink);
     layer.shape(1,[-2,-16,3.5,-10,4.5,0,3.5,10,-2,16],bp,packed('fef08a'),ink);
     // Taut glowing cyan bowstring connecting cleanly from bow tips to rear drawing glove center (0px chin clip!)
     const strBack=ap.released?0:Math.max(0,drawPx);
     layer.shape(1,[-3,-16,-3-strBack,0,-3,16],bp,packed('38bdf8'),ink);
     if(!ap.released&&drawPx>2){
      // Nocked golden-cyan energy arrow resting cleanly along bow arrow-rest (y=-2.5 above grip)
      layer.shape(2,[-3-strBack,-3.2,17,-3.2,17,-1.2,-3-strBack,-1.2],bp,packed('38bdf8'),ink);
      layer.shape(1,[-2-strBack,-2.2,16,-2.2],bp,packed('ffffff'),ink);
      layer.shape(2,[15,-5.6,23,-2.2,15,1.2],bp,packed('fbbf24'),ink);
      layer.shape(1,[-3-strBack,-4.6,-6-strBack,-3.2],bp,packed('ef4444'),ink);
      layer.shape(1,[-3-strBack,0.2,-6-strBack,-1.2],bp,packed('ef4444'),ink);
     }
     if(ap.flyT>0&&ap.flyT<1.12){
      // Blazing released golden-cyan arrow streaking ALL THE WAY across the arena into opponent!
      const ax=16+ap.flyT*88;
      layer.shape(2,[ax-22,-3.2,ax,-3.2,ax,-1.0,ax-22,-1.0],bp,packed('38bdf8'),ink);
      layer.shape(1,[ax-20,-2.1,ax-1,-2.1],bp,packed('ffffff'),ink);
      layer.shape(2,[ax-2,-5.8,ax+7,-2.1,ax-2,1.6],bp,packed('fbbf24'),ink);
      layer.shape(1,[ax-22,-4.6,ax-26,-3.2],bp,packed('ef4444'),ink);
      layer.shape(1,[ax-22,0.4,ax-26,-1.0],bp,packed('ef4444'),ink);
      // Crisp 1px aerodynamic wind streaks behind fletching
      layer.shape(1,[ax-28,-4.2,ax-42,-4.2],bp,packed('7dd3fc'),ink);
      layer.shape(1,[ax-26,0.2,ax-38,0.2],bp,packed('fef08a'),ink);
     }
     // Re-stamp BOTH gloves cleanly gripping the bow handle (lead) and bowstring nock (rear) -> 0px clipping!
     glove(1-frontArm);
     glove(frontArm);
    }else if(ap.kind==='deathNote'){
     // Crisp 16-bit Open Two-Page Death Note Book held visibly from underneath/left by lead glove (1-frontArm)
     // + Rear writing glove (frontArm) at right edge holding a Golden-White Feather Quill Pen touching the right white page!
     const nx=ap.x+fd*7.5, ny=ap.y-4.5;
     // Stamp supporting lead glove visibly cradling the bottom-left spine of the notebook!
     glove(1-frontArm);
     // Dark obsidian outer cover with slight open-book V-tilt
     layer.shape(2,[nx-fd*11,ny-8,nx,ny-6,nx+fd*11,ny-9,nx+fd*11,ny+6,nx,ny+8,nx-fd*11,ny+6],idMap,packed('11131a'),ink);
     // Left open white page + center spine shadow + right open cream-white page (100% UNOBSCURED!)
     layer.shape(0,[nx-fd*9.5,ny-6.5,nx-fd*0.6,ny-4.8,nx-fd*0.6,ny+6.2,nx-fd*9.5,ny+4.5],idMap,packed('e2e8f0'),ink);
     layer.shape(0,[nx+fd*0.6,ny-4.8,nx+fd*9.5,ny-7.2,nx+fd*9.5,ny+4.5,nx+fd*0.6,ny+6.2],idMap,packed('ffffff'),ink);
     layer.shape(1,[nx,ny-5.5,nx,ny+7.0],idMap,packed('334155'),ink);
     // Bold handwritten black & crimson lines on left & right pages
     layer.shape(1,[nx-fd*8,ny-3.5,nx-fd*2,ny-2.5],idMap,packed('1e293b'),ink);
     layer.shape(1,[nx-fd*8,ny-0.5,nx-fd*2.5,ny+0.3],idMap,packed('1e293b'),ink);
     if(ap.lines>=2)layer.shape(1,[nx+fd*2,ny-3.5,nx+fd*8,ny-4.5],idMap,packed('dc2626'),ink);
     if(ap.lines>=3){
      layer.shape(1,[nx+fd*2,ny-0.8,nx+fd*8,ny-1.8],idMap,packed('1e293b'),ink);
      layer.shape(1,[nx+fd*2,ny+2.0,nx+fd*7,ny+1.2],idMap,packed('dc2626'),ink);
     }
     // Draw golden-white feather quill pen angled cleanly from right page (crimson nib ON white paper!) UP-RIGHT into open sky, with writing glove gripping shaft!
     if(ap.penX!=null&&ap.penY!=null){
      const px=ap.penX, py=ap.penY;
      // Crimson ink nib touching right white page (left of writing glove -> 0px glove-over-nib clipping!)
      layer.shape(2,[px-fd*3.8,py+2.2,px-fd*1.8,py+3.0,px+fd*7.5,py-6.5,px+fd*9.5,py-4.8],idMap,packed('f59e0b'),ink);
      layer.shape(2,[px+fd*7.5,py-6.5,px+fd*14.5,py-13.5,px+fd*16.5,py-9.5,px+fd*10.5,py-3.8],idMap,packed('ffffff'),ink);
      layer.shape(1,[px-fd*4.2,py+2.2,px-fd*2.2,py+3.2],idMap,packed('dc2626'),ink);
     }
     // Re-stamp rear writing glove neatly gripping the pen barrel at the right margin (NEVER covers pages!)
     glove(frontArm);
    }
   }
   if(id===PARK_JUNYONG&&p.parkProp){
    // Bespoke 16-bit SNK Iron Turtle props: Hex Emerald-Steel Shell Guard + Duraev Dad-Dance Notes + Weigh-in Rock-Paper-Scissors!
    const pp=p.parkProp, idMap=(x,y)=>[x,y], ink=pal[0], fd=p.d||1;
    if(pp.kind==='ironShell'){
     // Gleaming 16-bit Emerald-Steel Hexagonal Iron Turtle Carapace Guard Aura protecting his tight shell forearms!
     const sx=pp.x, sy=pp.y;
     layer.shape(2,[sx+fd*2,sy-15,sx+fd*9,sy-10,sx+fd*11,sy,sx+fd*9,sy+10,sx+fd*2,sy+15,sx-fd*1,sy+12,sx+fd*5,sy+7,sx+fd*6.5,sy,sx+fd*5,sy-7,sx-fd*1,sy-12],idMap,packed('10b981'),ink);
     layer.shape(1,[sx+fd*3,sy-12,sx+fd*8,sy-8,sx+fd*9.5,sy,sx+fd*8,sy+8,sx+fd*3,sy+12],idMap,packed('a7f3d0'),ink);
     // Hex turtle shell ribs & metallic deflection sparks when hit!
     layer.shape(1,[sx+fd*5,sy-7,sx+fd*9.5,sy-3],idMap,packed('047857'),ink);
     layer.shape(1,[sx+fd*5,sy+7,sx+fd*9.5,sy+3],idMap,packed('047857'),ink);
     if(pp.spark){
      layer.shape(1,[sx+fd*11,sy-8,sx+fd*18,sy-13],idMap,packed('fef08a'),ink);
      layer.shape(1,[sx+fd*12,sy-1,sx+fd*20,sy-1],idMap,packed('ffffff'),ink);
      layer.shape(1,[sx+fd*11,sy+7,sx+fd*18,sy+12],idMap,packed('34d399'),ink);
     }
    }else if(pp.kind==='danceNotes'){
     // Crisp 16-bit Golden-Emerald Arcade Musical Notes bouncing cleanly beside Park during his viral Duraev Dad-Dance!
     const nx=pp.x, ny=pp.y, bob=pp.bob??0;
     // Note 1 (Left-high beamed eighth note ♫ in bright emerald-gold)
     const n1x=nx-fd*15, n1y=ny-16+bob;
     layer.shape(2,[n1x-2,n1y+4,n1x+2,n1y+4,n1x+2,n1y+7,n1x-2,n1y+7],idMap,packed('34d399'),ink);
     layer.shape(2,[n1x+5,n1y+2,n1x+9,n1y+2,n1x+9,n1y+5,n1x+5,n1y+5],idMap,packed('34d399'),ink);
     layer.shape(1,[n1x+1.5,n1y+4,n1x+1.5,n1y-4,n1x+8.5,n1y-6,n1x+8.5,n1y+2],idMap,packed('fef08a'),ink);
     // Note 2 (Right-high single eighth note ♪ in bright gold-white)
     const n2x=nx+fd*18, n2y=ny-14-bob;
     layer.shape(2,[n2x-2,n2y+3,n2x+2,n2y+3,n2x+2,n2y+6,n2x-2,n2y+6],idMap,packed('fbbf24'),ink);
     layer.shape(1,[n2x+1.5,n2y+3,n2x+1.5,n2y-5,n2x+5.5,n2y-3],idMap,packed('ffffff'),ink);
    }else if(pp.kind==='rpsSign'){
     // Crisp 16-bit Weigh-in Faceoff Rock-Paper-Scissors ("가위·바위·보!") Speech Emblem with UNMISTAKABLE SKIN-COLORED HAND GESTURES!
     const rx=pp.x, ry=pp.y-17;
     const skinMid=packed('f2bc86'), skinSh=packed('c57246'), skinHi=packed('fde6c4');
     // Bright clean arcade bubble frame (obsidian ink + cream-white interior + emerald top accent)
     layer.shape(2,[rx-11,ry-9,rx+11,ry-9,rx+11,ry+7,rx+2.5,ry+7,rx,ry+11,rx-2.5,ry+7,rx-11,ry+7],idMap,packed('f8fafc'),ink);
     layer.shape(1,[rx-9.5,ry-7.5,rx+9.5,ry-7.5],idMap,packed('10b981'),ink);
     if(pp.sign==='scissors'){
      // Unmistakable Skin-Toned SCISSORS / PEACE HAND (two splayed V-fingers + rounded palm + curled thumb!)
      // Left & right splayed index/middle fingers in warm skin tone
      layer.shape(2,[rx-3.5,ry-0.5,rx-6.5,ry-6.8,rx-3.5,ry-7.2,rx-0.8,ry-1.0],idMap,skinMid,ink);
      layer.shape(2,[rx+0.5,ry-1.0,rx+3.2,ry-7.2,rx+6.2,ry-6.8,rx+3.2,ry-0.5],idMap,skinMid,ink);
      // Rounded palm base + curled thumb/knuckles
      layer.shape(2,[rx-5.0,ry-1.2,rx+4.5,ry-1.2,rx+5.5,ry+4.5,rx-4.5,ry+4.8],idMap,skinMid,ink);
      layer.shape(0,[rx+0.5,ry+0.2,rx+4.6,ry+0.2,rx+4.6,ry+4.0,rx+0.5,ry+4.0],idMap,skinSh,ink);
      layer.shape(1,[rx-4.2,ry-5.8,rx-2.2,ry-1.5],idMap,skinHi,ink);
      layer.shape(1,[rx+4.0,ry-5.8,rx+2.0,ry-1.5],idMap,skinHi,ink);
     }else{
      // Unmistakable Skin-Toned CLENCHED ROCK FIST (rounded knuckles + tucked horizontal thumb across bottom!)
      layer.shape(2,[rx-6.0,ry-4.5,rx+5.5,ry-4.5,rx+6.2,ry+2.5,rx+4.2,ry+5.2,rx-4.8,ry+5.2,rx-6.2,ry+2.2],idMap,skinMid,ink);
      // Top highlight across knuckles + vertical finger crease lines
      layer.shape(1,[rx-4.8,ry-3.5,rx+4.2,ry-3.5],idMap,skinHi,ink);
      layer.shape(1,[rx-2.8,ry-4.2,rx-2.8,ry+0.2],idMap,skinSh,ink);
      layer.shape(1,[rx-0.1,ry-4.2,rx-0.1,ry+0.2],idMap,skinSh,ink);
      layer.shape(1,[rx+2.6,ry-4.2,rx+2.6,ry+0.2],idMap,skinSh,ink);
      // Distinct curled horizontal thumb tucked across front of clenched fist!
      layer.shape(2,[rx-5.2,ry+0.5,rx+2.5,ry+0.5,rx+2.5,ry+3.8,rx-5.2,ry+3.8],idMap,skinHi,ink);
     }
    }
   }
   layer.flush(ctx);
   if(bounds)includeLayer(bounds);
  }
  const d=detailParts;
  if(parts&~(127|d.torsoOnly|d.trunk|d.shorts)){
   layer.clear();
   if(parts&d.farThigh)leg(1-frontLeg,false,'proximal');
   if(parts&d.farShin)leg(1-frontLeg,false,'distal');
   if(parts&d.nearThigh)leg(frontLeg,false,'proximal');
   if(parts&d.nearShin)leg(frontLeg,false,'distal');
   if(parts&d.farUpperArm)arm(1-frontArm,false,'proximal');
   if(parts&d.farForearm)arm(1-frontArm,false,'distal');
   if(parts&d.nearUpperArm)arm(frontArm,false,'proximal');
   if(parts&d.nearForearm)arm(frontArm,false,'distal');
   if(parts&d.shinOverShorts)leg(frontLeg,true);
   if(parts&d.farForearmInFront)arm(1-frontArm,true);
   if(parts&d.farGlove)glove(1-frontArm);
   if(parts&d.nearGlove)glove(frontArm);
   layer.flush(ctx);
   if(bounds)includeLayer(bounds);
  }
 };
}
