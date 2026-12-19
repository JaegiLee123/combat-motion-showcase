// Pixel fur shading, fixed to the bone. Dither and rosettes never use frame time.
const strips=[];
function patch(id){
 let img=document.createElement('canvas');img.width=80;img.height=36;
 let ctx=img.getContext('2d'),seed=67851+id*194;
 function r(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const colors=['#5b351f','#7d4023','#9d5729','#be7635','#db9142','#f1ae59','#fbc878','#ffe1a2','#ffedd1'];
 for(let j=0;j<36;j++){
  for(let i=0;i<80;i++){
   const v=(j-18)/18,u=i/80;
   const cut=Math.abs(v)**3.5+Math.abs(2*u-1)**3.1;
   if(cut>.94||r()<.26*cut)continue;
   ctx.globalAlpha=Math.min(1,(.94-cut)*1.6,(1-Math.abs(2*u-1))*3.4,(1-Math.abs(v))*2.8);
   let shade=4.3-4*(v+.19)**2+1.14*Math.sin(3.14*u)+.41*Math.cos((2*u+v)*6+id)+(r()-.52)*3.15;
   if(id===2&&v>.47+.082*Math.sin(u*18))shade=7+r()*1.66;
   let n=Math.max(0,Math.min(8,Math.floor(shade)));
   ctx.fillStyle=colors[n];ctx.fillRect(i,j,r()<.34?2:1,1)
  }
 }
 ctx.globalAlpha=.62;
 for(let i=0;i<28;i++){
  let x=r()*66+7,y=6+r()*22;
  if(id===2&&y>26)continue;
  ctx.fillStyle=(i%3===1)?'#2e171379':'#fff2af82';ctx.fillRect(x|0,y|0,2,1)
 }
 return img
}
export function pelt(g,a,b,w,id=0,alpha=.83){
 const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y);
 if(d<1)return;
 g.save();g.globalAlpha*=alpha;g.translate(...a);g.rotate(Math.atan2(y,x));
 if(x<0&&id===2)g.scale(1,-1);
 const img=strips[id]??(strips[id]=patch(id));
 g.drawImage(img,-w*.19,-w*.48,d+.32*w,w);g.restore()
}