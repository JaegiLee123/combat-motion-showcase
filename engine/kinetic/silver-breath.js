// Hand-designed, nonverbal foley for the two quiet performances.
// The same lung curve drives the drawing, condensation and air flow.
// Tone, resonance and level are creative choices, not animal recordings.
import {lung} from './silver-face.js?v=20261219_224021_gemini';
const {min,max,abs,PI,sin,cos,exp,round}=Math;
export const sampleRate=24000;
const mix=(a,b,u)=>a+(b-a)*u;
export function airFlow(id,count,poses){
 const tired=id==='rest';
 const rows=Array.from({length:count},(_,f)=>lung(poses?.[f]??{id,f}));
 const chest=f=>rows[max(0,min(count-1,f))].swell;
 return rows.map(({swell,expel,oral,flare},f)=>{
   const intake=max(0,chest(f+2)-chest(f-2))*(tired?1.54:2.73);
   const sniff=!tired&&f>75&&f<105;
   const draw=min(1,intake)*(.67+.33*flare)*(sniff?.78:1);
   return {draw,nose:expel,lip:oral,pressure:swell,aperture:flare}
 });
}
// Each cavity gets a separate band of turbulent noise. A soft, irregular
// glottal pulse is heard only under an open-mouth release.
function cavity(hz,width){
 const pole=exp(-PI*width/sampleRate),a=2*pole*cos(2*PI*hz/sampleRate);
 const b=pole*pole,k=(1-b)*.5;
 let p=0,q=0,x1=0,x2=0;
 return input=>{
   const y=k*(input-x2)+a*p-b*q;
   x2=x1;x1=input;q=p;p=y;return y
 };
}
export function breathTrack(poses){
 const take=synthesize('rest',poses.length,1,poses);
 let next;do next=take.next();while(!next.done);
 return next.value
}
function* synthesize(id,count,speed,poses){
 const rows=airFlow(id,count,poses),tired=id==='rest',samples=sampleRate/(60*speed);
 const out=new Float32Array(round(count*samples));
 const ribs=cavity(tired?111:118,69),dark=cavity(258,127),low=cavity(462,166);
 const throatLow=cavity(186,126),nasalRim=cavity(tired?610:805,185);
 const soft=cavity(738,320),wind=cavity(1170,408),edge=cavity(1805,798),hiss=cavity(3170,1314);
 let seed=tired?30847:7292,phase=0,jitter=0,flutter=0,grain=0,slow=0,level=0,previous=0;
 let throatTail=0,sigh=0,rasp=.7;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1);
 // Re-synthesise at the selected tempo. Slowing a pose does not drop
 // the pitch, and different nostril and lip onsets remain intact.
 for(let f=0;f<count;f++){
   const a=rows[f],b=rows[(f+1)%count],start=round(f*samples),end=round((f+1)*samples);
   for(let i=start;i<end;i++){
     const u=(i-start)/(end-start),t=i/sampleRate;
     const inhale=mix(a.draw,b.draw,u),nose=mix(a.nose,b.nose,u),lip=mix(a.lip,b.lip,u);
     const aperture=mix(a.aperture,b.aperture,u),chest=mix(a.pressure,b.pressure,u);
     const white=random();
     flutter+=.007*(white-flutter);slow+=.00062*(white-slow);
     grain+=.27*(white-grain);
     const body=.53+.45*aperture;
     const force=max(0,.9+2.1*flutter+7*slow+.078*sin(t*35)+.045*sin(t*18.35));
     phase+=((tired?56:48)+8*chest+2.8*sin(t*13)+jitter)/sampleRate;
     if(phase>=1){phase--;jitter=(tired?8:5)*random();rasp=.68+.46*random()}
     const pulse=sin(PI*phase*5)*exp(-8*phase)*(.58+1.2*grain)*rasp;
     const vocal=pulse*(lip*(tired?1.69:1.21)+nose*.13)*max(.1,.76+.54*chest+.18*sin(t*26)+3.7*slow);
     const throat=grain*(.28*inhale+.35*nose+.46*lip)+vocal;
     const flow=white*force*(.85+.38*chest+.07*sin(t*16.4));
     const deep=1.12*ribs(throat+.62*vocal)+dark(throat+.17*flow*lip);
     const open=low(flow*(.1*inhale+.27*nose+.3*lip));
     const nasal=soft(flow*(.30*inhale+.19*nose+.08*lip))+
       wind(flow*(.14*inhale+.11*nose+.04*lip));
     const detail=edge(flow*(.08*inhale*(1+aperture)+.075*nose+.04*lip))+
       hiss(flow*(.05*inhale+.018*nose+.011*lip));
     throatTail+=.00058*(lip-throatTail);
     sigh+=.00077*(inhale-sigh);
     const tail=throatLow((.6*vocal+grain*.64)*throatTail)+nasalRim(.17*flow*sigh);
     const y=(deep+open)*(.78+.23*chest)+(nasal+detail)*(.67+body*.4)+tail;
     previous+=.0017*(y-previous);
     const env=min(1,i/420,(out.length-1-i)/640);
     out[i]=(y-previous)*env;
     level=max(level,abs(out[i]));
   }
   yield f;
 }
 const gain=(tired?.19:.102)/max(.01,level);
 for(let i=0;i<out.length;i++)out[i]*=gain;
 return out
}
// Keep the slow performances off the animation thread. Reuse this exact
// versioned module and transfer sample storage, without another audio clock.
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=({data:{id,count,speed}})=>{
   const parts=synthesize(id,count,speed);
   let step;do step=parts.next();while(!step.done);
   self.postMessage(step.value,[step.value.buffer])
 }
}
const voices=new Map();
const voiceKey=(s,speed)=>s.id+'@'+s.n+'/'+speed;
let pending=null,localOnly=false;
function save(context,key,data){
 const buffer=context.createBuffer(1,data.length,sampleRate);
 buffer.copyToChannel(data,0);
 const voice={buffer};voices.set(key,voice);return voice
}
export function cancelWarmup(){
 pending?.worker?.terminate();pending=null
}
// Browsers which disallow module workers still play the requested track.
// Yield between short batches so a slow preview never holds up a pose.
function prepareLocal(context,s,speed){
 const job={key:voiceKey(s,speed)},parts=synthesize(s.id,s.n,speed);
 pending=job;
 function advance(){
   if(pending!==job)return;
   const deadline=performance.now()+3;
   do{
     const step=parts.next();
     if(step.done){
       save(context,job.key,step.value);pending=null;return
     }
   }while(performance.now()<deadline);
   setTimeout(advance,0)
 }
 advance()
}
// Only after sound is requested. The two performances at all five
// offered rates occupy about 10 MiB altogether. A new selection always
// takes priority, even if a different rate was warming in the background.
export function warmBreath(context,s,speed,rates=[]){
 if(!context||(s.id!=='idle'&&s.id!=='rest')){cancelWarmup();return}
 const key=voiceKey(s,speed),cached=voices.get(key);
 if(pending?.key===key||cached&&!rates.length)return cached;
 const queue=[...new Set([speed,...rates])].filter(r=>!voices.has(voiceKey(s,r)));
 if(pending&&pending.key===voiceKey(s,queue[0]))return cached;
 cancelWarmup();
 if(!queue.length)return cached;
 if(localOnly){
   if(!cached)prepareLocal(context,s,speed);
   return cached
 }
 try{
   const worker=new Worker(import.meta.url,{type:'module'});
   const job={worker};pending=job;
   function next(){
     if(pending!==job)return;
     if(!queue.length){cancelWarmup();return}
     const rate=queue.shift();
     job.key=voiceKey(s,rate);
     worker.postMessage({id:s.id,count:s.n,speed:rate})
   }
   worker.onmessage=({data})=>{
     if(pending!==job)return;
     save(context,job.key,data);next()
   };
   worker.onerror=e=>{
     e.preventDefault();
     if(pending!==job)return;
     cancelWarmup();localOnly=true;
     if(!voices.has(key))prepareLocal(context,s,speed)
   };
   next()
 }catch{
   cancelWarmup();localOnly=true;
   if(!cached)prepareLocal(context,s,speed)
 }
 return cached
}
// A pause, mute, rate change or cut releases the previous sound over
// a few milliseconds. A seek into an exhale resumes at its current phase.
let live=null;
export function releaseBreath(){
 if(!live)return;
 const {node,gain}=live,now=node.context.currentTime;
 gain.gain.cancelScheduledValues(now);
 gain.gain.setTargetAtTime(0,now,.0023);node.stop(now+.014);
 live=null
}
export function syncBreath(context,s,f,speed){
 const offset=f/(speed*60);
 if(live&&live.id===s.id&&live.speed===speed&&abs(context.currentTime-live.start-offset)<.085)return;
 releaseBreath();
 const voice=warmBreath(context,s,speed);
 if(!voice?.buffer||offset>=voice.buffer.duration)return;
 const node=context.createBufferSource(),gain=context.createGain(),now=context.currentTime;
 node.buffer=voice.buffer;node.connect(gain);gain.connect(context.destination);
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+.011);
 node.start(now,offset);live={node,gain,id:s.id,speed,start:now-offset}
}
