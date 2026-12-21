const Film=(()=>{
const {line,dot}=Actor, {path,box,fade,writing}=SetArt;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function shadow(g,p,lower){
 const height=Math.max(0,Math.min(...p.slice(0,11).map(x=>x[1]))),f=.22+.78*clamp(1-height/65,0,1);
 g.save();g.globalAlpha=f;
 let x=p[6][0];
 g.fillStyle='#1933481c';g.beginPath();g.ellipse(x,-6,61+height*.25,3.3,0,0,Math.PI*2);g.fill();
 for(let j of [8,10]){
  let d=clamp((19-p[j][1])/19,0,1);
  if(!d)continue;
  g.fillStyle='#1d2b3c50';g.globalAlpha=d;g.beginPath();g.ellipse(p[j][0]+5,-6.4,15,1.65,0,0,Math.PI*2);g.fill()
 }
 g.globalAlpha=.145*f;
 const project=([a,b])=>[a+Math.max(0,b)*.47,-5.2-Math.max(0,b)*.117];
 for(let [a,b] of Actor.seg.slice(lower?6:0,10))line(g,project(p[a]),project(p[b]),2.5,'#364c5e');
 if(!lower){g.fillStyle='#344c61';g.beginPath();g.ellipse(...project(p[1]),19,2.7,0,0,Math.PI*2);g.fill()}g.restore()
}
function setup(g,x,y){
 box(g,-800,-500,3000,1100,'#f4f3ed');
 for(let i=-3;i<10;i++){
   box(g,i*120,-6.5,.37,340,'#d4dad7');
   for(let j=1;j<6;j++)box(g,i*120+j*20,-10,.42,3.6,'#89938d')
   writing(g,(i*120).toString(),i*120,-19,5,'#828b86',1,'center')
 }
 for(let j=0;j<6;j++)box(g,-420,j*40-6.5,1800,.46,'#d4d9d5');
 box(g,-420,-6.5,1800,1,'#61727a')
}
function camera(u,solo,fx){
 const L=LENS[solo?1:0],t=clamp(solo?Math.floor(u):2*Math.floor(u/2),0,L.length-1),[x,y,w,a]=L[t],s=fx&&!solo?Marks.shake(t/2):[0,0];
 return [x+s[0],y+s[1],w,a]
}
function draw(g,u,opts={}){
 let {solo=false,only=false,fx=true,bones=false,prev=false,guide=false,lower=false}=opts;
 const frame=clamp(Math.floor(u),0,solo?239:599),id=Math.floor(frame/2),t=frame/2;
 const [x,y,w,a]=camera(frame,solo,fx);
 const W=g.canvas.width,H=g.canvas.height,z=W/w;
 g.save();g.setTransform(1,0,0,1,0,0);box(g,0,0,W,H,'#e8eee9');
 g.translate(W*.5,H*.5);g.scale(z,-z);g.rotate(a*Math.PI/180);g.translate(-x,-y);
 const R=solo?CAST.study:CAST.red,r=R[id],b=CAST.ink[id];
 if(solo||guide)setup(g,x,y);
 else{
   SetArt.skyline(g,x,y,t);SetArt.concrete(g,x,y,t);SetArt.cracks(g,t);
   if(fx&&!only){Marks.speed(g,t,x,y,w);Marks.grit(g,t,false);Marks.grit(g,t,true)}
 }
 shadow(g,r,lower);if(!solo&&!only)shadow(g,b,lower);
 if(prev){
  for(let k=3;k>=1;k--)if(id>=k){
    g.save();g.globalAlpha=.23/k;
    Actor.draw(g,R[id-k],0,false,true,false,lower);
    if(!solo&&!only)Actor.draw(g,CAST.ink[id-k],1,false,true,false,lower);
    g.restore()
  }
 }

 if(fx&&!solo&&!lower)Marks.trails(g,t,only,false);
 // Depth follows the exchange. A caught jab passes behind the guard, a direct hit crosses the contour.
 const nearB=!solo&&!only&&((id>=45&&id<=61)||(id>=69&&id<81)||(id>=100&&id<119));
 if(!solo&&!only&&!nearB)Actor.draw(g,b,1,bones,false,false,lower);
 Actor.draw(g,r,0,bones,false,false,lower);
 if(nearB)Actor.draw(g,b,1,bones,false,false,lower);
 if(fx&&solo)Marks.trails(g,t,only,true);
 if(!solo&&fx&&!only){Marks.burst(g,t)}
 g.restore();
 if(!solo&&!guide){
  let edge=g.createRadialGradient(W*.49,H*.4,H*.33,W*.49,H*.4,W*.72);
  edge.addColorStop(0,'#23384d00');edge.addColorStop(1,'#1734512e');box(g,0,0,W,H,edge);
 }
}
return {draw,camera};
})();
