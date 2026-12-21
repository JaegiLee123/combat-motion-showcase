// Fixed focal length. A short temporal filter tracks the silverback's
// support, not the extras, marks, FX, combat direction or their notices.
const {min,max,abs,round}=Math;
export const width=704;
export function follow(track){
 const count=track.length,keys=[];
 for(let f=0;f<count;f++){
   let x=0,y=0,sum=0;
   for(let t=-23;t<=23;t++){
     const a=track[max(0,min(count-1,f+t))],w=(24-abs(t))**2;
     const elevation=a.mode==='air'&&!a.cable?Math.min(0,a.g.hip[1]+49)*.46:0;
     x+=w*(a.x+10);
     // In a high traverse the grip and the floor must both remain in view.
     const centre=a.mode==='air'?max(a.y-99+elevation,47):a.y-99;
     y+=w*centre;
     sum+=w
   }
   keys.push([x/sum,y/sum])
 }
 // Resist the back-and-forth recoil of an individual strike without
 // creating discontinuities on travel, turns, free flight or landings.
 const filter=(values,r)=>values.map(([x,y],i)=>{
   let a=0,b=0,w=0;
   for(let j=-r;j<=r;j++){
     const p=values[max(0,min(count-1,i+j))],k=r+1-abs(j);
     a+=k*p[0];b+=k*p[1];w+=k
   }
   return [a/w,b/w]
 });
 return filter(filter(keys,16),11).map(([x,y])=>({x,y,w:width,z:1440/width}))
}
export function sees(v,ape,lens){
 const hx=v.x+v.side*v.g.head[0],hy=v.y+v.g.head[1];
 const inFrame=abs(hx-lens.x)<=lens.w/2-24&&abs(hy-lens.y)<lens.w*9/32-21;
 return inFrame&&abs(hx-ape.x)<375&&abs(ape.y-v.y)<160&&v.side*(ape.x-v.x)>0
}
