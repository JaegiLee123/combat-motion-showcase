import {advance,elapsed,rowsFor,tiredLine} from './silver-wear.js?v=20261219_224021_gemini';
import {stepSound,plants} from './silver-footfall.js?v=20261219_224021_gemini';
import {frame} from './silver-stage.js?v=20261219_224021_gemini';
import {ready} from './silver-art.js?v=20261219_224021_gemini';
import {clips,clamp,rowAt,lapDistance} from './silver-motion.js?v=20261219_224021_gemini';
import {sheets,method,pulse,contacts,recovery,lastStill} from './silver-index.js?v=20261219_224021_gemini';
import {drumSample} from './silver-drum.js?v=20261219_224021_gemini';
import {releaseBreath,syncBreath,warmBreath,cancelWarmup} from './silver-breath.js?v=20261219_224021_gemini';
import {padSample,earthSample,breathSample,responseCues} from './silver-pad-sound.js?v=20261219_224021_gemini';
const $=id=>document.getElementById(id),canvas=$('arena'),ctx=canvas.getContext('2d',{alpha:false});
const q=new URL(location.href),params=q.searchParams,opts={tired:params.get('tired')==='1',fx:true,boost:true,warp:true,paper:false,bones:false,flip:true,bare:false,target:true,trial:-1};
const svg=d=>'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="'+d+'"/></svg>';
$('prev').innerHTML=svg('M5 4h2v16H5zm14 0L8 12l11 8z');$('next').innerHTML=svg('M17 4h2v16h-2zM5 4l11 8-11 8z');
$('full').innerHTML=svg('M2 2h8v2H4v6H2zm12 0h8v8h-2V4h-6zM2 14h2v6h6v2H2zm18 0h2v8h-8v-2h6z');
const pad=n=>String(n).padStart(2,'0'),pressed=(id,v)=>$(id).setAttribute('aria-pressed',v);
let current=sheets.find(s=>s.id===params.get('move'))||sheets[0],playing=!params.has('frame'),repeat=true,sequence=false,step=0,cursor=0,old=-1,time=0,sound=null,muted=true;
let groundPlay=params.get('series')==='1'&&recovery.includes(current.id);
const terminal=s=>s.id==='death'||!!s.end;
const oneWay=s=>s.id==='fall'||s.id==='rise'||terminal(s);
const list=()=>sheets.filter(s=>!$('filter').value||s.group===$('filter').value);
const view=document.createElement('canvas');view.width=1440;view.height=810;
function updateButtons(){
  $('play').innerHTML=svg(playing?'M5 4h5v16H5zm9 0h5v16h-5z':'M5 3l16 9L5 21z');
  $('play').ariaLabel=playing?'일시정지':'재생';
  for(const el of $('list').querySelectorAll('canvas'))el.style.transform=opts.flip?'scaleX(-1)':'';
  pressed('loop',repeat&&!oneWay(current)&&!groundPlay);pressed('all',sequence);
  $('loop').disabled=oneWay(current);
  $('endings').hidden=!terminal(current);
  for(const b of $('endings').children)b.setAttribute('aria-current',String(b.dataset.move===current.id));
  $('groundSet').hidden=!recovery.includes(current.id);
  pressed('groundPlay',groundPlay);
  $('groundPlay').textContent=groundPlay?'연속 재생 중 · 단일 동작으로 전환':'쓰러짐 → 호흡 → 기상 연속 재생';
  pressed('tired',opts.tired);
  const report=new URL('./silverback-report.html',q);
  if(opts.tired)report.searchParams.set('tired','1');
  if(q.searchParams.has('v'))report.searchParams.set('v',q.searchParams.get('v'));
  if(!playing){report.searchParams.set('move',current.id);report.searchParams.set('frame',step)}
  report.hash=current.id;$('detail').href=report.href;
  for(const k of ['boost','warp','fx','bones','paper','bare','flip','target'])pressed(k,opts[k]);
  const count=['boost','warp','fx'].filter(k=>opts[k]).length;
  $('onCount').textContent=opts.bones?'관절 검수 중':count+'/3 '+(count?'ON':'OFF');
  for(const k of ['boost','warp','fx'])$(k).disabled=opts.bones;
  $('trial').hidden=current.id!=='walk';
  $('target').hidden=!clips.get(current.id)[0].action;
  $('bare').hidden=['beat','catch','catch2','catch3'].includes(current.id);
  $('hint').hidden=!opts.bones;
  $('hint').textContent=(current.id==='walk'?'빨강 · 원자료의 측면 투영　':'')+'노랑 · 가까운 쪽　 파랑 · 먼 쪽　 초록 · 접지';
}
// Reveal the new motion only after an explicit choice. Auto-advance
// should leave the viewer free to read the reference text below.
function revealPlayer(){
 if(document.fullscreenElement)return;
 const box=$('player').getBoundingClientRect();
 if(box.bottom+scrollY<=innerHeight){
   if(scrollY>0)window.scrollTo({top:0,behavior:'instant'});
 }else if(box.top<0||box.bottom>innerHeight)$('player').scrollIntoView({block:'start',behavior:'instant'});
}
function choose(s){
 groundPlay=false;select(s,0,true);revealPlayer()
}
function buildList(){
 const box=$('list');box.replaceChildren();
 for(const s of list()){
  const b=document.createElement('button');
  b.className='mov';b.dataset.id=s.id;b.innerHTML='<canvas width="208" height="117" aria-hidden="true"></canvas><i>'+pad(s.idx+1)+'</i><span><strong>'+s.name+'</strong><small>'+s.group+' · '+(elapsed(s,s.n,opts.tired)/60).toFixed(1)+'초</small></span>';
  b.onclick=()=>choose(s);box.append(b);
  frame(view.getContext('2d'),s,s.end?.still??s.keys[2],{fx:false,tired:opts.tired});
  const thumb=b.firstChild.getContext('2d');b.firstChild.style.transform="scaleX(-1)";thumb.imageSmoothingQuality='high';thumb.drawImage(view,0,0,208,117);
 }
}
// Schedule the chest rhythm up to 46 ms ahead on the audio clock so
// dropped video frames don't merge two adjacent taps. The same exposure
// sheet drives the poses, dust and sound at every playback rate.
const queued=new Map(),taps=new Map();
let beatEpoch=null;
function stopAudio(looping=false){
 releaseBreath();
 for(const [key,node] of queued){
   // The last hind foot lands two exposures before the next gait cycle.
   // Its low resonance must decay across the seam instead of being cut.
   if(looping&&String(key).startsWith('step-'))continue;
   node.stop();queued.delete(key)
 }
 beatEpoch=null;
}
function rhythm(f){
 const rate=60*Number($('rate').value);
 const pad=!!clips.get(current.id)[0].action;
 const earth=current.id==='slam'||current.id==='chain';
 const breath=responseCues[current.id];
 const cues=breath||(earth?[current.hit-8,current.hit,current.hit+7]:pad?[current.hit-5,current.hit,current.hit+4]:pulse);
 for(const [i,k] of cues.entries()){
   // A jump to the second key of the return stroke lands exactly on
   // the first sound. It has been drawn while paused, never played.
   if(k<old||(k===old&&!pad&&!earth&&!breath)||elapsed(current,k,opts.tired)>elapsed(current,f,opts.tired)+.046*rate||queued.has(i))continue;
   const now=sound.currentTime,base=now-elapsed(current,f,opts.tired)/rate+.0075;
   // Keep one epoch for all ten taps, even during the quarter-speed
   // inspection. Only resync if the video clock has genuinely stalled.
   if(beatEpoch===null||Math.abs(base-beatEpoch)>.032)beatEpoch=base;
   const key=pad||earth||breath?current.id+'-'+i:i;
   if(!taps.has(key)){
     const data=breath?breathSample(sound.sampleRate,current.id,i):
                earth?earthSample(sound.sampleRate,current.id,i):
                pad?padSample(sound.sampleRate,current.id,i):drumSample(sound.sampleRate,i);
     const clip=sound.createBuffer(1,data.length,sound.sampleRate);
     clip.copyToChannel(data,0);taps.set(key,clip);
   }
   const src=sound.createBufferSource();src.buffer=taps.get(key);
   src.connect(sound.destination);
   src.start(Math.max(sound.currentTime,beatEpoch+elapsed(current,k,opts.tired)/rate));
   queued.set(i,src);
 }
}
function prepareQuiet(){
 if(opts.tired||muted||document.hidden){cancelWarmup();return}
 const rates=Array.from($('rate').options,o=>Number(o.value));
 warmBreath(sound,current,Number($('rate').value),rates)
}
function sample(f,force=false,realtime=false){
 step=clamp(Math.floor(f),0,current.n-1);
 // Slow displays may jump straight from the falling hands to the ring
 // spreading on the ground. Spend the next available exposure on contact,
 // then on the one-frame silhouette. Do not wind back the audio clock,
 // accumulate a queue of stale poses, or intercept a deliberate seek.
 if(realtime&&old>=0&&step>old+1&&current.hit!=null){
   const beats=contacts[current.id]||[{at:current.hit}];
   const cues=beats.flatMap(({at,type})=>opts.fx&&!opts.bones&&['body','floor'].includes(type)?[at,at+2]:[at]);
   const at=current.hit,missed=cues.find(n=>old<n&&step>n);
   if(missed!=null)step=missed;
   else if(opts.fx&&!opts.bones&&old<at+2&&step>at+2&&
       ['slam','chain','meteor','catch','catch2','catch3'].includes(current.id))step=at+2;
 }
 if(!opts.tired&&playing&&!muted&&!document.hidden&&(current.id==='idle'||current.id==='rest'))syncBreath(sound,current,f,Number($('rate').value));
 if(playing&&!muted&&(current.id==='beat'||current.id==='slam'||current.id==='chain'||responseCues[current.id]||clips.get(current.id)[0].action)&&step>=old&&step-old<10)rhythm(f);
 if(!force&&old===step)return;
 if(playing&&!muted&&step>old&&step-old<10){
   for(let i=max0(old+1);i<=step;i++)cue(i)
 }
 old=step;
 canvas.style.transform=opts.flip?'scaleX(-1)':'';
 const v=frame(ctx,current,step,opts);
 $('clock').textContent='F'+String(step).padStart(3,'0')+' / '+(current.n-1);
 $('slide').value=step;$('slide').style.setProperty('--pc',100*step/(current.n-1)+'%');
 for(const [i,b]of [...$('ticks').children].entries())b.setAttribute('aria-current',step>=current.keys[i]&&step<(current.keys[i+1]??current.n));
 return v
}
function select(s,f=0,go=playing){
 stopAudio();current=s;opts.lap=0;old=-1;cursor=clamp(f,0,s.n-1);playing=go;time=0;
 $('title').textContent=pad(s.idx+1)+'　'+s.name;
 $('method').textContent=opts.tired?'지침 · 게임 연출':method[s.kind];$('method').dataset.mode=opts.tired?2:s.kind;
 $('count').textContent=pad(s.idx+1)+' / '+sheets.length;
 $('quick').value=s.id;$('shortCount').textContent=pad(s.idx+1)+'/'+sheets.length;
 $('role').textContent=s.use;$('note').textContent=s.detail;
 $('explain').textContent=opts.tired?tiredLine(s):s.line;$('slide').max=s.n-1;
 $('ticks').replaceChildren();
 s.keys.forEach((k,i)=>{const b=document.createElement('button');b.innerHTML='<b>F'+String(k).padStart(3,'0')+'</b>'+s.notes[i];b.onclick=()=>{seek(k);revealPlayer()};$('ticks').append(b)});
 for(let el of $('list').children){
  const active=el.dataset.id===s.id;el.setAttribute('aria-current',active);
  if(active){
   const a=el.getBoundingClientRect(),b=$('list').getBoundingClientRect();
   if(a.top<b.top||a.bottom>b.bottom)$('list').scrollTop+=a.top-b.top-b.height*.4;
  }
 }
 q.searchParams.set('move',s.id);
 if(groundPlay&&recovery.includes(s.id))q.searchParams.set('series','1');else q.searchParams.delete('series');
 if(go)q.searchParams.delete('frame');else q.searchParams.set('frame',Math.floor(cursor));
 history.replaceState(null,'',q);
 prepareQuiet();sample(cursor,true);updateButtons()
}
function seek(f){
 stopAudio();playing=false;cursor=clamp(f,0,current.n-1);sample(cursor,true);updateButtons();
 if(q.searchParams.has('frame')&&+q.searchParams.get('frame')!==step){
   q.searchParams.delete('frame');history.replaceState(null,'',q)
 }
}
function toggle(){
 stopAudio();
 if(!playing&&(step===current.n-1||terminal(current)&&step>=(current.end?.still??lastStill)))cursor=0;
 playing=!playing;time=0;updateButtons();
 if(playing&&q.searchParams.has('frame')){q.searchParams.delete('frame');history.replaceState(null,'',q)}
}
function tick(now){
 if(!document.hidden&&playing){
   if(time)cursor=advance(current,cursor,Math.min(100,now-time)*.06*Number($('rate').value),opts.tired);
   if(cursor>=current.n){
    const ar=groundPlay?sheets.filter(s=>recovery.includes(s.id)):sequence?list():null;
    // A filtered one-move playlist is still a loop. Rebuilding it from
    // scratch would snap the stage and throw away the last stride.
    if(terminal(current)){sequence=false;seek(current.n-1)}
    else if(ar?.length>1)select(ar[(ar.indexOf(current)+1)%ar.length],0,true);
    else if((repeat&&!oneWay(current))||sequence){
      // A low refresh rate can skip the last contact entirely.
      if(!muted&&old>=current.n-10){
        const row=rowsFor(current,opts.tired);
        for(let k=old+1;k<current.n;k++)if(plants(row,k).length)cue(k);
      }
      stopAudio(true);
      if(lapDistance(clips.get(current.id)))opts.lap++;
      cursor%=current.n;old=-1
    }
    else seek(current.n-1)
   }
   sample(cursor,false,true)
 }
 time=now;requestAnimationFrame(tick)
}
const max0=x=>Math.max(0,x);
function cueBuffer(key,generate){
 if(!taps.has(key)){
   const wave=generate(),buffer=sound.createBuffer(1,wave.length,sound.sampleRate);
   buffer.copyToChannel(wave,0);taps.set(key,buffer);
 }
 const src=sound.createBufferSource();src.buffer=taps.get(key);
 src.connect(sound.destination);src.start();queued.set(key,src);
 src.onended=()=>{if(queued.get(key)===src)queued.delete(key)}
}
// Fast opposing teeth and a lower, shorter second click. No noise from
// this layer when the wrist retreats before the bite.
function jawSound(rate){
 const z=new Float32Array(Math.ceil(.16*rate));let seed=94,low=0;
 for(let i=0;i<z.length;i++){
   seed=Math.imul(seed,1664525)+1013904223|0;
   const t=i/rate,u=Math.max(0,t-.012),v=seed/2147483648;
   low+=(v-low)*.35;
   const bite=.46*Math.sin(2*Math.PI*(450-1510*t)*t)*Math.exp(-81*t)+.42*(v-low)*Math.exp(-224*t);
   const snap=t>.012?(.31*low+.26*Math.sin(860*u))*Math.exp(-51*u):0;
   z[i]=Math.tanh((bite+snap+.19*Math.sin(550*t)*Math.exp(-36*t))*1.32)*Math.min(1,t*4400)
 }
 return z
}
function cue(f){
 const s=current,a=rowsFor(s,opts.tired),g=a[f],beat=contacts[s.id]?.find(q=>q.at===f);
 const impact=!!beat||f===s.hit;
 if(g.wear&&g.wear.vent>.46&&(a[f-1]?.wear.vent||0)<=.46){
   const i=Math.floor(f/47)%2;
   cueBuffer('pant'+i,()=>breathSample(sound.sampleRate,'pant',i));
 }
 if(beat){
   const kind=beat.type;
   if(kind==='floor'||kind==='body')cueBuffer('earth-'+s.id,()=>earthSample(sound.sampleRate,'slam',1));
   else if(kind==='jaw')cueBuffer('jaw-snap',()=>jawSound(sound.sampleRate));
   else if(kind==='fist')cueBuffer('press-impact',()=>padSample(sound.sampleRate,'swipe',1));
   else cueBuffer('low-'+kind+(s.end?s.id:''),()=>stepSound(sound.sampleRate,{foot:kind==='settle',gain:s.id==='spent'?.61:kind==='settle'?.51:1.16,seed:61}));
   return;
 }
 const touches=plants(a,f);
 if(touches.length&&!impact){
   for(const p of touches)cueBuffer('step-'+s.id+'-'+f+'-'+p.j+'-'+Number(opts.tired),()=>stepSound(sound.sampleRate,p));
   return;
 }
 const prev=rowAt(a,f-1),foot=prev&&g.support.some((v,j)=>v&&!prev.support[j]);
 const soft=g.other?.plant?.strength;
 if(((g.action||g.slam)&&impact)||(!foot&&!impact&&!soft))return;
 const t=sound.currentTime,dt=impact?.32:soft?.074:.105;
 const osc=sound.createOscillator(),gain=sound.createGain();
 osc.type='sine';osc.frequency.setValueAtTime(impact?154:soft?131:93,t);
 osc.frequency.exponentialRampToValueAtTime(impact?33:40,t+dt);
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(impact?.53:.105*(soft||1),t+.003);
 gain.gain.exponentialRampToValueAtTime(.0001,t+dt);
 osc.connect(gain).connect(sound.destination);osc.start(t);osc.stop(t+dt+.01);
 {
  const data=sound.createBuffer(1,Math.floor(sound.sampleRate*dt),sound.sampleRate);
  const noise=data.getChannelData(0);let m=0;
  for(let i=0;i<noise.length;i++){m=m*.82+(Math.random()-.5)*.36;noise[i]=m*Math.exp(-i*6/noise.length)*(impact?1:soft?.23*soft:.3)}
  const src=sound.createBufferSource();src.buffer=data;src.connect(sound.destination);src.start(t)
 }
}
async function init(){
 await ready;$('loader').hidden=true;
 for(const group of new Set(sheets.map(s=>s.group)))$('filter').add(new Option(group,group));
 const situations={death:'기본',skid:'돌진',backfall:'뒤로 밀림',twist:'비틀림',bracefall:'버티기',spent:'탈진'};
 for(const s of sheets.filter(terminal)){
   const button=document.createElement('button');button.type='button';button.dataset.move=s.id;
   button.title=s.name;button.innerHTML='<small>'+pad(s.idx+1)+'</small>'+situations[s.id];
   button.onclick=()=>{
     if(!list().includes(s)){$('filter').value='';buildList()}
     choose(s)
   };
   $('endings').append(button)
 }
 for(const s of sheets)$('quick').add(new Option(pad(s.idx+1)+'　'+s.name,s.id));
 $('quick').onchange=()=>{
  const s=sheets.find(s=>s.id===$('quick').value);
  if(!list().includes(s)){$('filter').value='';buildList()}
  choose(s)
 };
 $('filter').onchange=()=>{buildList();choose(list()[0])};
 $('tired').onclick=()=>{
   opts.tired=!opts.tired;
   if(opts.tired)q.searchParams.set('tired','1');else q.searchParams.delete('tired');
   const offset=opts.lap;buildList();select(current,step,playing);opts.lap=offset;sample(step,true);
 };
 $('trial').onchange=()=>{opts.trial=Number($('trial').value);sample(step,true)};
 $('prev').onclick=()=>seek(step-1);$('next').onclick=()=>seek(step+1);
 $('play').onclick=canvas.onclick=toggle;
 $('slide').oninput=()=>seek(+$('slide').value);
 $('rate').onchange=()=>{stopAudio();prepareQuiet()};
 document.addEventListener('visibilitychange',()=>{time=0;if(document.hidden)stopAudio();prepareQuiet()});
 $('audio').onclick=async()=>{stopAudio();sound??=new AudioContext();await sound.resume();muted=!muted;prepareQuiet();pressed('audio',!muted);$('audio').textContent=muted?'소리':'소리 켬'};
 $('groundPlay').onclick=()=>{
   groundPlay=!groundPlay;sequence=false;
   if(groundPlay){$('filter').value='쓰러짐';buildList();select(sheets.find(s=>s.id==='fall'),0,true);revealPlayer()}
   else select(current,step,playing);
 };
 $('loop').onclick=()=>{if(groundPlay){groundPlay=false;q.searchParams.delete('series');history.replaceState(null,'',q);repeat=false}repeat=!repeat;sequence=false;updateButtons()};
 $('all').onclick=()=>{groundPlay=false;q.searchParams.delete('series');history.replaceState(null,'',q);sequence=!sequence;repeat=!sequence;if(sequence&&!playing)toggle();updateButtons();if(sequence)revealPlayer()};
 $('full').hidden=!document.fullscreenEnabled;
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('player').requestFullscreen();
 for(let k of ['boost','warp','fx','bones','paper','bare','flip','target'])$(k).onclick=()=>{opts[k]=!opts[k];sample(step,true);updateButtons()};
 $('copy').onclick=async()=>{
  const u=new URL(location.href);if(!playing)u.searchParams.set('frame',step);
  try{await navigator.clipboard.writeText(u.href);$('copy').textContent='복사됨';setTimeout(()=>$('copy').textContent='링크 복사',1300)}
  catch{prompt('동작 링크',u.href)}
 };
 document.addEventListener('keydown',e=>{
  if(e.target.matches('select,input')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'||(e.key===' '&&!e.target.closest('button'))){
   e.preventDefault();if(e.key===' ')toggle();else seek(step+(e.key==='ArrowRight'?1:-1))
  }
 });
 buildList();select(current,+params.get('frame')||0,playing);
 window.seek=(i,fx=true,bones=false)=>frame(ctx,sheets[Math.floor(i/1000)],i%1000,{fx,paper:bones,bones,tired:opts.tired});
 window.silver={sheets,clips,frame,select,sample,opts,rowsFor,elapsed,advance};
 requestAnimationFrame(tick)
}
init().catch(err=>{$('loader').hidden=false;$('loader').textContent='원화를 읽지 못했습니다. 새로고침해 주세요.';console.error(err)})
