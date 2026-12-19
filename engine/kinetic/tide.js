import {draw,camera} from './tide-art.js?v=20261219_224021_gemini';
import {last,reels,get,tracks,hits,foam} from './tide-cels.js?v=20261219_224021_gemini';
const $=id=>document.getElementById(id),screen=$('screen'),g=screen.getContext('2d',{alpha:false});
const query=new URLSearchParams(location.search);
let frame=0,previous=0,fraction=0,playing=true,loop=false,index=-1,fx=query.get('fx')!=='0',sound=false,rate=1;
let ctx,master,noise;
function audio(){
 if(ctx)return;
 ctx=new (window.AudioContext||window.webkitAudioContext)();
 master=ctx.createGain();master.gain.value=.47;
 const limiter=ctx.createDynamicsCompressor();
 master.connect(limiter);limiter.connect(ctx.destination);
 noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
 const v=noise.getChannelData(0);
 let seed=19993;
 for(let i=0;i<v.length;i++){seed=(seed*16807)%2147483647;v[i]=seed/1073741824-1}
}
function tone(from,to,life,amp,offset=0,mode=0){
 const start=ctx.currentTime+offset,node=mode?ctx.createBufferSource():ctx.createOscillator();
 const band=mode?ctx.createBiquadFilter():node;
 if(mode){node.buffer=noise;band.type=mode===1?'bandpass':'lowpass';node.connect(band)}
 const env=ctx.createGain();
 band.frequency.setValueAtTime(from,start);band.frequency.exponentialRampToValueAtTime(to,start+life);
 env.gain.setValueAtTime(.0001,start);env.gain.exponentialRampToValueAtTime(amp,start+.004);
 env.gain.exponentialRampToValueAtTime(.0001,start+life);
 band.connect(env);env.connect(master);node.start(start);node.stop(start+life+.01)
}
const events=new Map();
function at(t,fn){if(!events.has(2*t))events.set(2*t,[]);events.get(t*2).push(fn)}
for(const [t,id,,,angle,w] of hits){
 at(t-3,()=>tone(390,3650,.14,.31,0,1));
 at(t,()=>{
  tone(170/w,36,.18*w,.71);tone(5300,690,.108*w,.6,0,2);
  tone(1250,130,.32*w,.53,.014,1);
  if(w>1.05){tone(72,27,.51*w,.54,.024);tone(1900,151,.55,.18,.078,2)}
 })
}
for(const [t,,,,v]of foam)at(t,()=>{
 tone(4900,470,.31*Math.sqrt(v),.18*v,0,1);
 if(v>1){tone(680,150,.44,.45,0,2);tone(3400,960,.67,.3,.07,1)}
});
for(const t of [9,27,54,89,124,143,192,257,298])at(t,()=>tone(3100,170,.36,.46,0,1));
for(const t of [242,245,247,249,252,255])at(t,()=>{tone(142,59,.13,.41);tone(2150,430,.1,.22,0,2)});
at(279,()=>tone(1300,170,.78,.28,0,1));at(311,()=>{tone(119,28,.96,.94);tone(8400,280,.96,.63,.012,2)});
function pushAudio(t){if(sound)for(const fn of events.get(t)||[])fn()}
const red=[21,41,76,150,196,271,306];
for(const [i,[t,name]] of reels.entries()){
 const btn=document.createElement('button'),thumb=document.createElement('canvas');
 thumb.width=376;thumb.height=188;draw(thumb.getContext('2d'),red[i]*2,false);
 const span=document.createElement('span'),em=document.createElement('em');
 em.textContent='0'+(i+1);span.append(em,name);btn.append(thumb,span);
 btn.onclick=()=>seek(t*2,true);$('chapters').append(btn)
}
const accents=[...new Set(hits.map(e=>e[0]*2))];
for(const t of accents){
 const mark=document.createElement('i');mark.style.left=(100*t/last)+'%';$('marks').append(mark)
}
function paint(){
 let n=0;while(n+1<reels.length&&frame>=reels[n+1][0]*2)n++;
 if(index!==n){
  index=n;Array.from($('chapters').children).forEach((b,i)=>b.setAttribute('aria-current',String(i===n)))
 }
 draw(g,frame,fx);
 $('cursor').value=frame;
 $('progress').style.setProperty('--t',(frame*100/last)+'%');
 $('read').textContent='F'+String(frame).padStart(3,'0')+(innerWidth>435?'  /  '+last:'')
}
function seek(n,play=false){
 frame=Math.max(0,Math.min(last,Math.floor(Number(n)||0)));previous=0;fraction=0;playing=play;
 $('glyph').setAttribute('d',play?'M5 4h5v16H5zm9 0h5v16h-5z':'M6 4v16l14-8z');
 $('play').setAttribute('aria-label',play?'일시정지':'재생');
 paint()
}
function resize(){
 const w=innerWidth<650&&innerHeight>innerWidth?1040:1600;
 if(screen.width!==w){screen.width=w;screen.height=w/2}
 paint()
}
function tick(now){
 if(playing&&!document.hidden&&previous){
  fraction+=Math.min(100,now-previous)*.06*rate;
  if(fraction>=1){
   while(fraction>=1){
    frame++;fraction--;
    if(loop&&frame>=(reels[index+1]?.[0]*2||last+1))frame=reels[index][0]*2;
    if(frame>last)frame=0;
    pushAudio(frame)
   }
   paint()
  }
 }
 previous=now;requestAnimationFrame(tick)
}
$('play').onclick=screen.onclick=()=>seek(frame,!playing);
$('next').onclick=()=>seek(frame+1);
$('prev').onclick=()=>seek(frame-1);
$('cursor').oninput=e=>seek(e.target.value);
$('rate').onchange=e=>{rate=+e.target.value;previous=0};
function showFx(){$('effects').setAttribute('aria-pressed',String(fx));$('effects').textContent=fx?'FX':'원화'}
$('effects').onclick=()=>{fx=!fx;showFx();paint()};
$('repeat').onclick=()=>{
 loop=!loop;$('repeat').setAttribute('aria-pressed',String(loop));
 $('repeat').textContent=loop?'↻ 선택 장면 반복':'↻ 전체 반복'
};
$('audio').onclick=async()=>{
 try{
  audio();await ctx.resume();sound=!sound;master.gain.value=sound?.47:0;
  $('wave').setAttribute('d',sound?'M16 9q3 3 0 6m3-9q6 6 0 12':'m16 10 5 5m0-5-5 5');
  $('audio').setAttribute('aria-pressed',String(sound));
  if(sound&&!playing)pushAudio(frame)
 }catch{$('audio').textContent='음소거'}
};
$('wide').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if($('player').classList.contains('full')){$('player').classList.remove('full');return}
 try{await $('player').requestFullscreen()}catch{$('player').classList.add('full')}
};
$('copy').onclick=async()=>{
 const url=new URL(location.href);url.search='';url.searchParams.set('f',frame);url.searchParams.set('fx',fx?1:0);
 try{await navigator.clipboard.writeText(url.href);$('copy').textContent='복사 완료';setTimeout(()=>$('copy').textContent='현재 프레임 링크 복사',1200)}
 catch{prompt('현재 프레임 공유',url.href)}
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')$('player').classList.remove('full');
 if(e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return;
 const key={ArrowRight:'next',ArrowLeft:'prev',' ':'play'}[e.key];
 if(key){e.preventDefault();$(key).click()}
 if(e.key.toLowerCase()==='h')seek(accents.find(t=>t>frame)??accents[0])
});
document.addEventListener('visibilitychange',()=>{previous=0});
window.addEventListener('resize',resize);
showFx();resize();
const scene=Math.floor(+query.get('scene'))-1;
seek(query.has('f')?query.get('f'):(reels[scene]?.[0]*2||0),!query.has('f'));
window.tide={seek,draw,camera,get,tracks,hits,last,reels,get state(){return {frame,playing,index,fx,rate,loop,sound}}};
$('retry').hidden=true;requestAnimationFrame(tick);
