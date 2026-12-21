import {leeHand} from './lee-uniform.js?v=20261221_092647_codex'
const {ceil,min,max,hypot,atan2,PI,sin,floor}=Math
const xy=a=>a.slice(0,2), avg=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k)
const pale='#ffe69a',orange='#ee941e'
function line(c,color,w,a,b){
 c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function ring(c,col,x,y,w,h){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
}
// Every stroke is painted once. Keep the existing face raster and sleeve artwork,
// but resolve visibility at the location where two strokes intersect on screen.
// A nearer end of one rod can cover the cuff while its other end is behind it.
let tile,output,depth,pixels
function make(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h
 const g=a.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return g
}
function prepare(w,h){
 if(!tile||tile.canvas.width<w||tile.canvas.height<h){
  const W=max(tile?.canvas.width||0,ceil(w/128)*128),H=max(tile?.canvas.height||0,ceil(h/128)*128)
  tile=make(W,H);output=make(W,H);depth=new Float32Array(W*H);pixels=new ImageData(W,H)
 }
}
function over(under,top){
 const a=top>>>24,b=(under>>>24)*(255-a)/255,A=a+b
 if(!a)return under
 if(a===255||!b)return top
 return (A+.5)<<24|(((top>>16&255)*a+(under>>16&255)*b)/A+.5)<<16|(((top>>8&255)*a+(under>>8&255)*b)/A+.5)<<8|(((top&255)*a+(under&255)*b)/A+.5)|0
}
export function paintLeeDepth(canvas,p,layer){
 const mat=canvas.getTransform(),W=canvas.canvas.width,H=canvas.canvas.height
 const map=([x,y,z=0])=>[mat.a*x+mat.c*y+mat.e,mat.b*x+mat.d*y+mat.f,z]
 const unit=max(hypot(mat.a,mat.b),hypot(mat.c,mat.d))
 const m=p.leeHide?null:p.leeGrip,r=p.leeBones,near=p.frontArm??0
 const body=[...p.ankles,...p.feet,...p.knees,...p.roots,p.hip,...p.shoulders,p.head]
 const bounds=(list,margin)=>{
  const pts=list.map(map),x=pts.map(q=>q[0]),y=pts.map(q=>q[1])
  const v=unit*margin+1
  return [max(0,floor(min(...x)-v)),max(0,floor(min(...y)-v)),min(W,ceil(max(...x)+v)),min(H,ceil(max(...y)+v))]
 }
 const [ox,oy,x2,y2]=bounds([...body,...p.elbows,...p.fists,...(m?[m.tip,m.butt,m.hinge,m.pin]:[])],20)
 const w=x2-ox,h=y2-oy
 if(w<1||h<1)return
 prepare(w,h)
 const stride=pixels.width,target=new Uint32Array(pixels.data.buffer)
 depth.fill(-100,0,h*stride);target.fill(0,0,h*stride)
 const stamp=(from,to,extra,box,paint)=>{
  const [xl,yt,xr,yb]=box,x=xl-ox,y=yt-oy,width=xr-xl,height=yb-yt
  if(width<=0||height<=0)return
  tile.resetTransform();tile.clearRect(x,y,width,height)
  tile.save();tile.setTransform(mat.a,mat.b,mat.c,mat.d,mat.e-ox,mat.f-oy)
  paint(tile);tile.restore()
  const src=new Uint32Array(tile.getImageData(x,y,width,height).data.buffer)
  const a=map(from),b=map(to),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  const k=1/(dx*dx+dy*dy||1),z0=a[2]+extra
  for(let yy=0,s=0;yy<height;yy++){
   let at=(y+yy)*stride+x,q=((xl+.5-a[0])*dx+(yt+.5+yy-a[1])*dy)*k
   for(let xx=0;xx<width;xx++,s++,at++,q+=dx*k){
    const col=src[s],alpha=col>>>24
    if(!alpha)continue
    const d=z0+dz*min(1,max(0,q))
    if(d>=depth[at]){
     target[at]=alpha===255?col:over(target[at],col)
     if(alpha>95)depth[at]=d
    }else if(target[at]>>>24<255)target[at]=over(col,target[at])
   }
  }
 }
 const band=(a,b,offset,margin,fn)=>stamp(a,b,offset,bounds([a,b],margin),fn)
 stamp(p.hip,p.hip,.35,bounds(body,14),g=>layer(g,11))
 for(const j of [1-near,near]){
  const [a,b,c]=r[j]
  band(a,b,.4,10,g=>layer(g,j===near?16384:8192))
  band(b,c,.74,6,g=>layer(g,j===near?65536:32768))
 }
 band(p.head,p.head,6.44,19,g=>layer(g,16))
 if(m){
  band(m.hinge,m.pin,.81,2.1,g=>links(g,m))
  band(m.butt,m.hinge,.86,2.45,g=>baton(g,m.hinge,m.butt))
  band(m.pin,m.tip,.83,2.45,g=>baton(g,m.pin,m.tip))
 }
 for(const j of [1-near,near]){
  const [,el,at]=r[j]
  const angle=atan2(at[1]-el[1],(at[0]-el[0])*p.d)
  // The palm articulates around the wrist. The fingers wrap the cylinder, and
  // no full revolution of the free rod is transferred to the knuckles.
  const grip=m&&(j===1||p.leeCatch>.89)
  const tilt=grip?.21*sin(2*((j===1?m.a:m.c)*PI/180-angle)):0
  band(at,at,grip?2.06:1.39,7.5,g=>leeHand(g,p,j,p.leeHands?.[j],angle+tilt))
 }
 output.putImageData(pixels,0,0,0,0,w,h)
 canvas.save();canvas.resetTransform();canvas.drawImage(output.canvas,0,0,w,h,ox,oy,w,h);canvas.restore()
}
function baton(c,u,v){
 const a=atan2(v[1]-u[1],v[0]-u[0]),w=hypot(v[1]-u[1],v[0]-u[0])
 c.save();c.translate(u[0],u[1]);c.rotate(a)
 const rect=(x,y,l,h,k)=>{c.fillStyle=k;c.fillRect(w*x,y,w*l,h)}
 rect(-.016,-1.6,1.032,3.2,'#100d1a')
 rect(.014,-1.25,.97,2.4,'#64351d')
 rect(.016,-1.19,.968,1.9,'#df8111');rect(.025,-1.04,.94,.76,'#ffe671')
 rect(.155,-1.17,.62,2.39,'#211824');rect(.16,-.81,.61,.59,'#5c4350')
 for(let x of [.04,.188,.249,.724,.812,.922]){
  rect(x,-1.22,.032,2.35,'#ffc139');rect(x,-1.21,.029,.86,'#fff8d0')
 }
 for(let j=0;j<5;j++)line(c,'#ca8a31',.32,[(.30+j*.071)*w,.61],[(.35+j*.071)*w,-.6])
 rect(0,-.9,.09,1.7,pale);rect(.94,-1,.045,1.97,orange)
 c.restore()
}
function links(c,m){
 const a=xy(m.hinge),b=xy(m.pin),q=atan2(b[1]-a[1],b[0]-a[0]),w=hypot(b[0]-a[0],b[1]-a[1])
 line(c,'#160f17',1.62,a,b)
 for(let i=0;i<=5;i++){
  const k=i/5,p=avg(a,b,k)
  c.save();c.translate(...p);c.rotate(q)
  ring(c,i%2?'#ffb22e':'#ffeb9c',0,0,.72,.47+i%2*.16)
  if(i%2)ring(c,'#563017',0,0,.38,.29)
  c.restore()
 }
}
