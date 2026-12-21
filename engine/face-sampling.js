// Snap once in device space, after mirror, turn, breathing and the camera.
// The caller owns save/restore. Eyes, lids, jaw and flash keep this SAME
// transform. No previous-frame state: seeking and playing give the same cel.
export function alignFace(ctx){
 const m=ctx.getTransform();
 const x=m.a<0?-Math.round(-m.e):Math.round(m.e);
 ctx.setTransform(m.a,m.b,m.c,m.d,x,Math.round(m.f));
 ctx.imageSmoothingEnabled=true;
 ctx.imageSmoothingQuality='high';
}

// Only finished, immutable wardrobe tiles use this cache. A 3x nearest
// plate narrows the interpolation band at the eyebrow while keeping the
// native pixel grid. Never retain a wound, blink or turn scratch canvas.
const plates=new Map();
function plate(tile){
 let dst=plates.get(tile);
 if(dst)return dst;
 dst=document.createElement('canvas');
 dst.width=tile.width*3;dst.height=tile.height*3;
 const c=dst.getContext('2d');
 c.imageSmoothingEnabled=false;
 c.drawImage(tile,0,0,dst.width,dst.height);
 if(plates.size>=32)plates.delete(plates.keys().next().value);
 plates.set(tile,dst);
 return dst;
}
export function wardrobeFace(ctx,tile,x,y,w,h){
 alignFace(ctx);
 if(tile.width===96&&tile.height===104){
   ctx.imageSmoothingQuality='low';
   ctx.drawImage(plate(tile),x,y,w,h);
 }else ctx.drawImage(tile,x,y,w,h);
}

// Preserve the exact native image at integral zoom. During a camera zoom,
// expand the native pixels first, then resample the moving window just once.
// A geometry-only sampler in the edit timeline expects the original rect.
const scratch=new WeakMap();
export function drawPixelView(ctx,src,x,y,w,h,width,height,dx=0,dy=0){
 const zx=width/w,zy=height/h;
 dx=Math.round(dx);dy=Math.round(dy);
 if(!ctx.canvas||Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(zx)&&Number.isInteger(zy)){
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(src,x,y,w,h,dx,dy,width,height);return;
 }
 // Choose a fixed plate size for this output, independent of the shot.
 const n=Math.min(4,Math.max(1,Math.round(height/src.height)));
 if(n>1){
   let tmp=scratch.get(src);
   if(!tmp||tmp.canvas.width!==src.width*n||tmp.canvas.height!==src.height*n){
     const a=document.createElement('canvas');a.width=src.width*n;a.height=src.height*n;
     tmp=a.getContext('2d');tmp.imageSmoothingEnabled=false;
     tmp.globalCompositeOperation='copy';scratch.set(src,tmp);
   }
   tmp.drawImage(src,0,0,tmp.canvas.width,tmp.canvas.height);
   src=tmp.canvas;
 }
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
 ctx.drawImage(src,x*n,y*n,w*n,h*n,dx,dy,width,height);
 ctx.restore();
}


// The editor and downloads stay at native size. Give the CSS compositor
// a whole-number plate, so the non-integral panel width cannot stretch
// a different row of the face each time the actor advances by one pixel.
export function pixelPreview(display){
 const raw=document.createElement('canvas');
 raw.width=display.width;raw.height=display.height;
 const context=raw.getContext('2d');
 display.style.imageRendering='auto';
 const out=display.getContext('2d');
 function present(){
   // Knight formation and polearm shots can switch native width.
   const n=Math.max(1,Math.min(3,Math.ceil(1220/raw.width)));
   if(display.width!==raw.width*n||display.height!==raw.height*n){
     display.width=raw.width*n;display.height=raw.height*n;
   }
   out.imageSmoothingEnabled=false;out.globalCompositeOperation='copy';
   out.drawImage(raw,0,0,display.width,display.height);
 }
 return {context,present};
}
