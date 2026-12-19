import '../viewer-compat.js?v=20261219_224021_gemini';
import {studio,clips as drills} from './motion.js?v=20261219_224021_gemini';
import {exercises} from './exchanges.js?v=20261219_224021_gemini';
import {director} from './stage.js?v=20261219_224021_gemini';

const $=id=>document.getElementById(id),pad=(n,d=2)=>String(n).padStart(d,'0');
const start=new URL(location.href).searchParams;
const exchanges=start.get('set')==='exchanges';
const clips=exchanges?exercises(drills):drills;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let c,frame=0,playing=false,carry=0,last=0,autoplay=true,fx=!reduced,audio=null,sound=false;
let view;
function drum(type,p){
 if(!sound||!audio)return;
 const ctx=audio,t=ctx.currentTime,heavy=type==='floor'||type==='down';
 const out=ctx.createGain();out.connect(ctx.destination);out.gain.value=.38*p;
 const oscillator=ctx.createOscillator(),env=ctx.createGain();
 oscillator.frequency.setValueAtTime(heavy?129:217,t);
 oscillator.frequency.exponentialRampToValueAtTime(heavy?34:57,t+.12);
 env.gain.setValueAtTime(.001,t);env.gain.linearRampToValueAtTime(.7,t+.004);
 env.gain.exponentialRampToValueAtTime(.001,t+.26);
 oscillator.connect(env).connect(out);oscillator.start(t);oscillator.stop(t+.27);
 const buffer=ctx.createBuffer(1,Math.ceil(.21*ctx.sampleRate),ctx.sampleRate),samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.exp(-(heavy?4:10)*i/samples.length);
 const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter();noise.buffer=buffer;
 filter.type='lowpass';filter.frequency.value=heavy?1100:3100;
 noise.connect(filter).connect(out);noise.start(t);noise.onended=()=>setTimeout(()=>out.disconnect(),180);
}
function status(){
 $('play').textContent=playing?'정지':'재생';
 for(const [k,b] of [['auto',autoplay],['audio',sound],['fx',fx]])$(k).setAttribute('aria-pressed',b)
}
function show(){
 view.draw(c,frame,fx);
 $('time').textContent=pad(frame,3)+' / '+pad(c.length-1,3);
 $('seek').value=frame;
 const mark=c.beats.findIndex(([t])=>t<=frame&&frame<t+5);
 $('phase').textContent=mark>=0?'강조 '+pad(mark+1):!playing?'F '+pad(frame,3):'';
 $('phase').hidden=!$('phase').textContent;
}
function play(on){playing=on;carry=0;last=0;status();show()}
function go(n,f=0,run=playing){
 c=clips[(n+clips.length)%clips.length];
 frame=Math.min(c.length-1,Math.max(0,Math.round(f)||0));
 $('group').textContent=(exchanges?'대치  /  '+(c.length/60).toFixed(1)+'초  /  ':'MOTION  /  ')+c.group;$('count').textContent=pad(c.i+1)+' — '+pad(clips.length);
 $('name').textContent=c.title;$('note').textContent=c.note;$('seek').max=c.length-1;
 $('stops').replaceChildren(...c.beats.map(([t])=>{const b=document.createElement('b');b.style.left=t/(c.length-1)*100+'%';return b}));
 [...$('choices').children].forEach((b,i)=>b.setAttribute('aria-current',i===c.i));
 play(run)
}
function seek(f){frame=Math.min(c.length-1,Math.max(0,Math.trunc(f)));play(false)}
function tick(now){
 if(playing){
  carry+=last?Math.min(85,now-last)*.06*Number($('rate').value):0;last=now;
  if(carry>=1){
   const until=frame+Math.floor(carry),hit=c.beats.find(([t])=>frame<t&&t<=until);
   if(hit){frame=hit[0];carry=0;drum(hit[1],hit[2]);show()}
   else if(until>=c.length){go(autoplay?c.i+1:c.i,0,true)}
   else{frame=until;carry%=1;show()}
  }
 }
 requestAnimationFrame(tick)
}
async function boot(){
 if(exchanges){
  document.title='로봇 대치 5종 · 대련실';
  document.querySelector('header b').textContent='대련실 / 02';
  document.querySelector('aside h2').innerHTML='로봇 대치 <span>5</span>';
  $('switchSet').href='./index.html';$('switchSet').textContent='개별 동작 10종 ↗';
 }
 view=director($('stage'),await studio());
 for(const clip of clips){
  const b=document.createElement('button');
  b.innerHTML='<small>'+pad(clip.i+1)+'</small>'+clip.title+'<em>'+clip.group+'</em>';
  b.onclick=()=>{autoplay=false;go(clip.i,0,true)};$('choices').appendChild(b)
 }
 $('play').onclick=$('stage').onclick=()=>play(!playing);
 $('prev').onclick=()=>seek(frame-1);$('next').onclick=()=>seek(frame+1);
 $('peak').onclick=()=>seek(c.peak);
 $('seek').oninput=ev=>seek(+ev.target.value);
 $('auto').onclick=()=>{autoplay=!autoplay;status()};
 $('fx').onclick=()=>{fx=!fx;status();show()};
 $('audio').onclick=async()=>{
  audio??=new AudioContext();await audio.resume();sound=!sound;status()
 };
 $('share').onclick=async()=>{
  const url=new URL(location.href);url.search=exchanges?'?set=exchanges':'';url.searchParams.set('clip',c.i+1);url.searchParams.set('f',frame);if(!fx)url.searchParams.set('fx',0);
  try{await navigator.clipboard.writeText(url.href);$('share').textContent='복사됨';setTimeout(()=>$('share').textContent='링크 복사',1300)}
  catch{prompt('이 프레임의 링크',url.href)}
 };
 window.addEventListener('keydown',e=>{
  if(e.target.matches('select,input')||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='Space')play(!playing);
  else if(e.key==='ArrowLeft')seek(frame-1);
  else if(e.key==='ArrowRight')seek(frame+1);
  else if(e.key==='ArrowUp'||e.key==='ArrowDown')go(c.i+(e.key==='ArrowUp'?-1:1),0,true);
  else return;e.preventDefault()
 });
 document.addEventListener('visibilitychange',()=>{last=0});
 const slot=Number(start.get('clip'));
 if(start.has('fx'))fx=start.get('fx')!=='0';
 autoplay=!start.has('clip');
 go(Number.isInteger(slot)&&slot>0&&slot<=clips.length?slot-1:0,Number(start.get('f')),!start.has('f')&&!reduced);
 window.kineticLab={view,clips,go,seek,play,get state(){return {id:c.id,frame,playing,autoplay,fx}}};
 $('retry').hidden=true;
 requestAnimationFrame(tick)
}
boot().catch(e=>{$('note').textContent='동작 데이터를 불러오지 못했어요.';$('retry').hidden=false;console.error(e)});
