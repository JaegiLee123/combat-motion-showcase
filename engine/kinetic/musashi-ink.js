export {brush} from './dex-kit.js?v=20261221_092647_codex'
export {R,mix,blend,add,clamp,drawing,win,ramp} from './average-math.js?v=20261221_092647_codex'
import {pixelAsset} from '../asset-url.js?v=20261221_092647_codex'
export const ink='#090f24',dusk='#252136',blood='#9d111e',fire='#f13720',metal='#5c5261',gold='#dc9242',pale='#ffdf8a',steel='#c2bec4'
export function canvas(w,h=w){let z=document.createElement('canvas');z.width=w;z.height=h;return z.getContext('2d',{willReadFrequently:true})}
export async function tiles(name,w,h,n){
 const a=new Image();a.src=pixelAsset('art/'+name+'.png?v=blue1');await a.decode()
 return Array.from({length:n},(_,i)=>{let c=canvas(w,h);c.drawImage(a,-i*w,0);return c.canvas})
}
export function detail(c){
 function path(k,s,w,edge=ink){
  const p=new Path2D(s)
  if(w){c.lineJoin='round';c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
  c.fillStyle=k;c.fill(p)
 }
 function curve(k,w,...ps){
  c.beginPath();c.moveTo(...ps[0].slice(0,2))
  if(ps.length===4)c.bezierCurveTo(...ps[1].slice(0,2),...ps[2].slice(0,2),...ps[3].slice(0,2))
  else c.quadraticCurveTo(...ps[1].slice(0,2),...ps[2].slice(0,2))
  c.lineWidth=w;c.strokeStyle=k;c.stroke()
 }
 function grade(y,y2,...colors){const t=c.createLinearGradient(0,y,0,y2);colors.forEach((u,i)=>t.addColorStop(i/(colors.length-1),u));return t}
 return {path,grade,curve}
}
export function halo(c,x,y,r,color){
 const grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
}
export function at(c,p,a=0,s=1){c.save();c.translate(p[0],p[1]);c.rotate(a);c.scale(s,s)}
export function gem(c,x,y,r){
 const colors=[ink,gold,pale,blood,fire,'#fffad5']
 for(let j=0;j<6;j++){c.beginPath();c.arc(x-(j===5?.21*r:0),y-(j>3?.19*r:0),r*[1,.82,.64,.52,.36,.14][j],0,Math.PI*2);c.fillStyle=colors[j];c.fill()}
}
export function segment(a,b,t=0){return Math.atan2(b[1]-a[1],b[0]-a[0])+t}
