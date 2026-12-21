// Layer small, isolated raster strokes by interpolating each part's depth in screen space.
const {max,min,hypot,ceil,floor}=Math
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
export function layers(canvas,p,layer){
 const mat=canvas.getTransform(),W=canvas.canvas.width,H=canvas.canvas.height
 const map=([x,y,z=0])=>[mat.a*x+mat.c*y+mat.e,mat.b*x+mat.d*y+mat.f,z]
 const unit=max(hypot(mat.a,mat.b),hypot(mat.c,mat.d))
 const body=[p.head,p.hip,...p.arms.flat(),...p.legs.flat(),p.tip,p.butt,p.plume,[p.plume[0]-60,p.plume[1]-20],[p.hip[0]-75,p.hip[1]+18],p.shaft(51)]
 const bounds=(list,margin)=>{
  const pts=list.map(map),x=pts.map(q=>q[0]),y=pts.map(q=>q[1])
  const v=unit*margin+1
  return [max(0,floor(min(...x)-v)),max(0,floor(min(...y)-v)),min(W,ceil(max(...x)+v)),min(H,ceil(max(...y)+v))]
 }
 const [ox,oy,x2,y2]=bounds(body,26)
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
 layer(stamp,band,bounds)
 output.putImageData(pixels,0,0,0,0,w,h)
 canvas.save();canvas.resetTransform();canvas.drawImage(output.canvas,0,0,w,h,ox,oy,w,h);canvas.restore()
}
