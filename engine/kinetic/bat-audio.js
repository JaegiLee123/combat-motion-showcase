// Identical scheduled cues for the live page and offline 60 fps render.
const rate=48000;
export function cues(clip){
 const {s,marks}=clip,events=marks.map(({frame,type,power})=>[frame,type,power]);
 const H=s.h;
 if(['hit','miss','wall','jam','guard','push'].includes(s.kind))events.push([H-7,'arc',s.kind==='push'?.44:.92]);
 if(['hit','miss','guard','jam'].includes(s.kind))events.push([H-6,'step',.46]);
 if(s.id==='follow'||s.id==='bodyhit')events.push([17,'arc',.95]);
 if(s.id==='disarm-drop')events.push([19,'grip',.43],[64,'grip',.65]);
 if(['back','walk','run','cover','feint','read','bind'].includes(s.kind)){
  const frames={run:[0,17],walk:[0,32],back:[0,31],cover:[28,47],feint:[18],read:[13,34,66],bind:[12,22,63]}[s.kind];
  for(const f of frames)events.push([f,'step',.6])
 }
 return events.sort((a,b)=>a[0]-b[0])
}
const cache=new Map();
export function wave(kind){
 if(cache.has(kind))return cache.get(kind);
 const {cos,sin,PI,exp}=Math,pi=2*PI;
 let seed=1457,low=0,sm=0;
 const buf=Float32Array.from({length:rate*.56},(_,i)=>{
  const t=i/rate,n=((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648)-1;
  low+=.16*(n-low);sm+=.034*(low-sm);
  const pop=sin(pi*(58*t+2.6*(1-exp(-50*t))))*exp(-17*t);
  const tang=(sin(1180*pi*t)+.42*sin(2220*pi*t)+.25*sin(3536*pi*t))*exp(-10*t);
  const hiss=(low-sm)*exp(-28*t),thud=sm*exp(-18*t);
  let x;
  switch(kind){
   case 'step':x=1.7*thud+.22*pop+.32*hiss;break;
   case 'arc':x=(sm*2.4+.64*low)*exp(-((t-.085)**2)/.0024)+.045*sin(pi*(881*t-1540*t*t))*exp(-((t-.085)**2)/.0009);break;
   case 'metal':x=.36*tang+.7*hiss+.14*pop;break;
   case 'grip':case 'fence':x=.13*tang+.53*n*exp(-17*t)+.3*pop;break;
   case 'ground':x=pop+thud*2.1+.22*hiss;break;
   case 'guard':case 'jam':case 'bind':x=.5*pop+.28*tang+.87*hiss;break;
   default:x=.78*pop+thud*1.3+.76*hiss+.2*tang+.36*n*exp(-84*t)
  }
  return .8*Math.tanh(1.55*x)*Math.min(1,i/35)
 });
 cache.set(kind,buf);return buf
}
let audio;
export async function unlock(){
 if(!audio)audio=new AudioContext();
 await audio.resume()
}
export function trigger(kind,gain=1){
 if(!audio)return;
 const x=wave(kind),sample=audio.createBuffer(1,x.length,rate);sample.copyToChannel(x,0);
 const src=audio.createBufferSource(),g=audio.createGain();g.gain.value=.58*gain;
 src.buffer=sample;src.connect(g);g.connect(audio.destination);src.start()
}
