// Footfall foley and small camera impulses are driven by the same new
// support edge. No free-running beat, no second thump for a planted paw.
import {rowAt,clamp} from './silver-motion.js?v=20261219_224021_gemini';
import {oval} from './silver-art.js?v=20261219_224021_gemini';
const {sin,PI,exp,min}=Math;
const gait=['walk','run','charge','stop','vault','chain','bite2','bite3','miss','buckle','haunch','fall','rise','death'];
const repeat=['walk','run','stop'];
export function plants(rows,f){
 const g=rows[f],id=g.id;
 if(!(gait.includes(id)||g.air||g.ending)||g.slam)return [];
 const prev=f?rows[f-1]:repeat.includes(id)?rows.at(-1):null;
 if(!prev)return [];
 const out=[];
 for(let j=0;j<4;j++){
   if(!g.support[j]||prev.support[j])continue;
   const foot=j>=2,first=g.air&&g.air.b===f;
   const push=first?1.32:foot?.65:1;
   const gain=push*(id==='walk'?.72:.93)*(g.wear?1.11:1);
   const anchor=foot?g.feet[j-2]:g.pads[j];
   out.push({x:anchor[0]+g.x+(foot?4:0),gain,j,foot,seed:f*3+j*37});
 }
 return out
}
export function weightTrace(rows,g){
 if(!gait.includes(g.id)&&!g.air&&!g.ending)return {offset:0,traces:[]};
 const traces=[];let offset=0;
 for(let d=0;d<=14;d++){
   const k=g.f-d,l=k<0?rows.length+k:k;
   if(k<0&&!repeat.includes(g.id))continue;
   const p=rowAt(rows,k);if(!p)continue;
   for(const contact of plants(rows,l)){
     const x=contact.x+p.x-rows[l].x-g.x;
     // A hind-foot contact leads the next knuckle by two frames.
     // Shorten that pulse so their crests do not add up at the loop seam.
     const pulse=d>=9?0:g.id==='walk'&&contact.foot?sin(PI*d/4)*exp(-d*.35):
       sin(PI*d/4.5)*exp(-d*.25);
     offset+=pulse*contact.gain*(g.id==='walk'?5.8:7.2);
     traces.push({...contact,x,d});
   }
 }
 return {offset:clamp(offset,-2.5,5.2),traces}
}
export function footInk(c,traces){
 c.save();
 for(const {x,d,gain,seed,foot} of traces){
   const u=d/15,spread=1-(1-u)**3;
   if(u<.47){
     c.globalAlpha=.43*(1-u/.47)*gain;oval(c,x,.5,(foot?15:10)+6*spread,1.74,'#382017');
   }
   for(let side of [-1,1]){
     c.globalAlpha=.44*gain*(1-u)**2;
     const rt=side*(7+18*spread*gain);
     oval(c,x+rt,0,6*spread+.9,1.1,'#efd69a');
     for(let k=0;k<5;k++){
       const n=sin(seed*4.21+k*2.29+side*2.2)*.5+.5,fall=clamp(u/(.68+.32*n));
       const h=4*fall*(1-fall)*(3+5*n)*gain;
       const px=x+side*(6+spread*gain*(12+15*n));
       c.globalAlpha=(1-fall)*.33*gain;
       oval(c,px,-.9-h*.52,1.2+5*spread,1+3*spread,'#ffe3af');
       c.globalAlpha=(1-fall)*.78;
       oval(c,px,-.7-h,.74+.5*n,.62,k%2?'#684926':'#ffdf93');
     }
   }
 }
 c.restore()
}
// Two damped resonances, with a short rough heel transient. Keep the
// audible overtones on phone speakers without a full attack sound.
export function stepSound(rate,{foot,gain,seed}){
 const data=new Float32Array(Math.round(rate*(foot?.144:.19)));
 const hz=(foot?64:48)+sin(seed*.69)*2.6;
 let phase=0,value=0,state=seed+764;
 for(let i=0;i<data.length;i++){
   const t=i/rate,edge=min(1,t/.0035)*min(1,(data.length-i)/(rate*.02));
   phase+=2*PI*(hz+78*exp(-t*66))/rate;
   const noise=(state=(Math.imul(1664525,state)+1013904223)>>>0)/2147483648-.5;
   value=.73*value+.27*noise;
   data[i]=gain*edge*((.24*sin(phase)+.108*sin(phase*2.05))*exp(-22*t)+
     .068*sin(phase*3.61)*exp(-45*t)+.69*value*exp(-64*t));
 }
 return data
}
