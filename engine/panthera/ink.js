// Printed spot colour, laid behind a black key plate. The two impressions have
// different cut angles and weights. Only the silhouette receives a colour offset.
export function illustration(make){
 const width=538,height=448,c=make(width,height),k=make(width,height);
 const pen=c.getContext('2d'),mask=k.getContext('2d');
 const pigments=[['#72edff','#08baff','#006bff','#003adc'],['#ff9785','#ff433f','#ff142d','#bd0439']];
 function wedge(g,x,y,d,length,h,colour){
  g.beginPath();g.moveTo(x+d*3,y-h);g.lineTo(x-d*length,y+h*.32);
  g.lineTo(x-d*length*.31,y+h*.58);g.lineTo(x+d*3,y+h);
  g.closePath();g.fillStyle=colour;g.fill()
 }
 return function layer(g,a,paint,arm=false,reflection=false){
  const x=Math.round(a.x)-269,y=Math.round(a.ground)-379;
  pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,width,height);
  pen.lineJoin=pen.lineCap='round';pen.imageSmoothingEnabled=false;
  pen.save();pen.translate(-x,-y);paint(pen);pen.restore();
  if(reflection&&!arm){
   // Damp fur darkens close to the waterline. Keep the silhouette, teeth
   // and sky highlights clean and let the colour travel with each leg.
   pen.save();
   const waterline=379;
   const wet=pen.createLinearGradient(0,waterline-39,0,waterline+4);
   wet.addColorStop(0,'#16466600');wet.addColorStop(.68,'#112b4891');wet.addColorStop(1,'#2c93afb0');
   pen.globalCompositeOperation='source-atop';pen.fillStyle=wet;
   pen.fillRect(0,waterline-39,width,62);
   pen.restore();
   g.save();g.translate(0,a.ground+2);g.scale(1,-.58);
   for(let j=0;j<24;j++){
    const from=379-8*(j+1);
    g.globalAlpha=(1-j/24)*.26;
    g.drawImage(c,0,from,width,8,x+Math.round(5*Math.sin(a.f*.13+j*1.25)),from-379,width,8)
   }
   g.restore()
  }
  const pal=pigments[a.i],d=a.d;
  const flash=Math.max(a.stun,a.drive),fast=Math.min(1,Math.max(a.air,Math.abs(a.speed)*.14,flash*.87));
  // Restrict the blit to the bones and the tuft of the tail.
  const pts=arm?[a.limbs[0].src,a.limbs[0].knee,a.limbs[0].wrist,a.limbs[0].foot]:
    [a.head,a.hip,a.shoulder,...a.feet,...a.tail,...a.limbs.flatMap(l=>[l.knee,l.wrist])];
  const margin=arm?51:a.i?80:60;
  let x0=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[0]))-x-margin));
  let y0=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[1]))-y-margin));
  let w=Math.min(width,Math.ceil(Math.max(...pts.map(p=>p[0]))-x+margin))-x0;
  let h=Math.min(height,Math.ceil(Math.max(...pts.map(p=>p[1]))-y+margin))-y0;
  mask.globalCompositeOperation='copy';mask.drawImage(c,x0,y0,w,h,x0,y0,w,h);
  mask.globalCompositeOperation='source-in';
  let ink=mask.createLinearGradient(269-90*d,379-a.b-48,269+51*d,379);
  ink.addColorStop(0,pal[0]);ink.addColorStop(.065,pal[1]);ink.addColorStop(.42,pal[2]);ink.addColorStop(.425,pal[1]);ink.addColorStop(.56,pal[1]);ink.addColorStop(.565,pal[2]);ink.addColorStop(1,pal[3]);
  function impression(dx,dy){
   g.drawImage(k,x0,y0,w,h,x+x0+Math.round(dx),y+y0+Math.round(dy),w,h)
  }
  mask.fillStyle=ink;mask.fillRect(x0,y0,w,h);
  let scale=arm?.72:1,slant=-a.yaw*(3+fast*2.7);
  // A wedge of colour on the trailing side, and a narrow spot rim on the nose.
  for(let [u,v] of [[-9,-3],[-6,-8],[1,-10],[5,-7],[8,-3],[7,2],[3,5],[-3,6],[-8,4]]){
   impression((u*d+slant)*scale,(v+(u<0?-fast*1.9:0))*scale)
  }
  if(!arm&&a.turn<.5){
   let [u,v]=a.hip,edge=v-15;
   let L=19+fast*23;
   wedge(g,u-d*24,edge,d,L,5,pal[2]);
   wedge(g,u-d*23,edge+9,d,L*.69,3,pal[1]);
   if(fast>.63)wedge(g,u-d*28,edge-8,d,L*.52,1.55,pal[0])
  }
  mask.fillStyle='#060810';mask.fillRect(x0,y0,w,h);
  // Heavier lower contour; tapered diagonals carry weight through the stride.
  for(let [u,v] of [[-5,-1],[-3,-3],[0,-4],[4,-3],[5,0],[4,4],[1,6],[-3,5],[-5,3]]){
   impression(u*d*scale,v*scale)
  }
  g.drawImage(c,x0,y0,w,h,x+x0,y+y0,w,h)
 }
}

// Each insert passes its depth boundary at full opacity. It uses its
// own bounds. Cropping the cheek to forearm extents made vertical seams when
// the paw folded behind the chin. Do not ring either neck a second time.
export function contactInk(make){
 const S=252,O=S/2,cel=make(S,S),flat=make(S,S);
 const q=cel.getContext('2d'),b=flat.getContext('2d');
 const dark=make(S,S),k=dark.getContext('2d');
 for(const p of [b,k,q]){
  p.lineCap='round';p.lineJoin='round';p.imageSmoothingEnabled=false
 }
 return function insert(g,c,mode,weight,draw,occlude){
  if(weight<.001)return;
  const face=mode==='head',l=face?null:c.limbs[mode],f=face?c.head:l.wrist;
  let x=Math.round(f[0])-O,y=Math.round(f[1])-O;
  q.clearRect(0,0,S,S);q.save();q.translate(-x,-y);draw(q);q.restore();
  k.globalCompositeOperation='copy';k.drawImage(cel,0,0);
  k.globalCompositeOperation='source-in';k.fillStyle='#180e16';k.fillRect(0,0,S,S);
  b.clearRect(0,0,S,S);
  if(!face){
   k.fillStyle=c.i?'#fa3647':'#23c8ff';k.fillRect(0,0,S,S);
   b.drawImage(dark,-c.d*2,-4);
   b.drawImage(dark,3*c.d,-2);
   k.fillStyle='#0a0a16';k.fillRect(0,0,S,S)
  }
  const r=face?1:2;
  for(const [xx,yy] of [[-r,0],[r,0],[0,r],[0,-r]])b.drawImage(dark,xx,yy);
  b.drawImage(cel,0,0);
  if(!face){
   // The arm emerges behind the jaw. Fade only the part proximal to the
   // elbow, keeping the toes opaque all the way through the actual contact.
   const tx=l.foot[0]-x,ty=l.foot[1]-y;
   const h=b.createRadialGradient(tx,ty,18,tx,ty,l.far?63:74);
   h.addColorStop(0,'#fff');h.addColorStop(l.far?.37:.6,'#fff');h.addColorStop(1,'#fff0');
   b.globalCompositeOperation='destination-in';b.fillStyle=h;b.fillRect(0,0,S,S);b.globalCompositeOperation='source-over'
  }
  if(occlude){
   // Isolate limb paint first so its texture clips cannot clear the face
   // below. Remove only the opaque pixels of the already-painted front paw.
   k.globalCompositeOperation='source-over';k.clearRect(0,0,S,S);
   k.save();k.translate(-x,-y);occlude(k);k.restore();
   b.globalCompositeOperation='destination-out';b.drawImage(dark,0,0);
   b.globalCompositeOperation='source-over'
  }
  if(weight<.999){
   // Move the occlusion boundary along the contact. A dissolve between heads
   // makes eyes, teeth and stripes appear through the other cat's cheek.
   const tx=face?O+24*c.d:l.foot[0]-x,ty=face?O+10:l.foot[1]-y;
   const r=(face?113:75)*weight;
   const edge=b.createRadialGradient(tx,ty,Math.max(0,r-6),tx,ty,r+.6);
   edge.addColorStop(0,'#fff');edge.addColorStop(1,'#fff0');
   b.globalCompositeOperation='destination-in';b.fillStyle=edge;
   b.fillRect(0,0,S,S);b.globalCompositeOperation='source-over'
  }
  g.drawImage(flat,x,y);
 }
}
