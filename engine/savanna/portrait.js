import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
// Six hand-positioned portrait cels. All positions are tied to the cranium,
// including the open-mouth row, so the eye stays in place at the switch.
const size=96;
const cel=document.createElement('canvas');
cel.width=size*3;cel.height=size*2;
const brush=cel.getContext('2d',{willReadFrequently:true});
let loaded=null;
export function loadFaces(){
 return loaded??=(async()=>{
  const raw=new Image();
  raw.src=new URL('./cheetah-heads.png',import.meta.url).href;
  await raw.decode();
  if(raw.naturalWidth!==1536||raw.naturalHeight!==1024)throw Error('cheetah portrait sheet');
  brush.imageSmoothingEnabled=true;brush.imageSmoothingQuality='high';
  brush.drawImage(raw,0,0,288,192);
  const a=brush.getImageData(0,0,288,192),p=a.data,q=new Uint8ClampedArray(p);
  for(let i=0;i<p.length;i+=4){
   if(q[i+3]<126){
    let edge=[-4,4,1152,-1152].some(d=>q[i+d+3]>152);
    p[i]=32;p[i+1]=21;p[i+2]=26;p[i+3]=edge?255:0;continue;
   }
   p[i+3]=255;
   for(let k=0;k<3;k++){
    let z=q[i+k],band=k===0?12:13;
    p[i+k]=Math.max(12,band*Math.round((z*1.1-8)/band))
   }
  }
  brush.putImageData(a,0,0);
  return cel;
 })()
}
const eyes=[
 [[64,36]],[[55,36],[80,37]],[[36,37],[67,37]],
 [[64,33]],[[54,33],[80,33]],[[36,34],[67,34]]
];
export function choice(C){
 const yaw=C.front;
 return (yaw<.24?0:yaw<.73?1:2)+(C.snarl>.42?3:0)
}
export function face(g,C){
 const i=choice(C),row=i>=3?1:0,j=i%3,a=j===2?1:C.dir;
 const len=[28.1,27.6,26.9][j],h=[26.5,26.7,27.3][j];
 const x0=[48,47,50][j],y0=eyes[i][0][1]+6;
 const f=C.f;
 g.save();g.translate(...C.head);g.scale(a,1);
 g.rotate(C.tilt*(1-C.front)+C.roll);
 g.scale(len/size,h/size);alignFace(g);
 g.drawImage(cel,j*96,row*96,96,96,-x0,-y0,96,96);
 g.translate(-x0,-y0);
 const shut=!row&&C.run<.18&&C.y<1&&((f+36)%179<4||(C.lap>.88&&(f%37)<4));
 for(const [x,y] of eyes[i]){
  if(shut){
   g.fillStyle='#ad6128';g.fillRect(x-3,y-1,7,4);g.fillStyle='#371a10';g.fillRect(x-4,y+1,9,1);
   g.fillStyle='#fad082';g.fillRect(x-3,y+2,6,1);
  }else{
   g.fillStyle='#e18c2d';g.fillRect(x-1,y,3,1.93);g.fillStyle='#291609';g.fillRect(x,y,1.31,1.94);
   g.fillStyle='#fff9cc';g.fillRect(x-1,y-1,1.53,1.53);
  }
 }
 if(C.lap>.35){
  const n=4+6*(1+Math.sin(f*.91))*C.lap;
  g.fillStyle='#6d2a2a';g.fillRect(74,72,7,n+2);g.fillStyle='#ef8984';g.fillRect(75,72,5,n);
 }
 g.restore()
}