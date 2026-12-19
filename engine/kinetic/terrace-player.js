import {ready,draw} from './terrace-stage.js?v=20261219_224021_gemini';
import {thumbs as millFrames,chapters,N,experiment,stamp,clashes} from './terrace-score.js?v=20261219_224021_gemini';
import {score,hz} from './terrace-sound.js?v=20261219_224021_gemini';
const $=id=>document.getElementById(id);
const icons={
 play:'M6 3 21 12 6 21Z',pause:'M5 3H10V21H5ZM14 3H19V21H14Z',
 prev:'M5 5V19M19 5 9 12 19 19Z',next:'M19 5V19M5 5 15 12 5 19Z',
 start:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 audio:'M3 9h4l5-4v14l-5-4H3ZM16 9l5 6M16 15l5-6',
 on:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14'
};
function icon(id,key,label){
 const b=$(id);
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
 if(label)b.setAttribute('aria-label',label);
 b.title=b.getAttribute('aria-label')
}
const options={wide:false,ids:false,bones:false,hud:true,boost:true,warp:true,fx:true};
const params=new URLSearchParams(location.search),compare=params.get('fx')==='0'||matchMedia('(prefers-reduced-motion: reduce)').matches;
if(compare)options.warp=options.boost=options.fx=false;
options.wide=params.get('wide')==='1';options.ids=params.get('ids')==='1';
const pad=(n,l=2)=>String(n).padStart(l,'0');
const clock=f=>pad(Math.floor(f/3600))+':'+pad(Math.floor(f/60)%60);
const ctx=$('screen').getContext('2d',{alpha:false}),player=$('player');
$('seek').max=N-1;
let current=Math.max(0,Math.min(N-1,parseInt(params.get('frame'),10)||0));
let playing=false,rate=1,zero=0,chapter=-1,raf,ac,buffer,voice,loud=false;
const cuts=[];
const fxKeys=['boost','warp','fx'];
function toggles(){
 for(const key in options)$(key).setAttribute('aria-pressed',options[key]);
 $('muteFX').textContent=fxKeys.some(k=>options[k])?'효과 끄기':'효과 켜기'
}
function resize(){
 const w=$('screen').clientWidth;
 const width=w<620?864:w<840?1152:1440;
 if(ctx.canvas.width!==width){
   ctx.canvas.width=width;ctx.canvas.height=width*9/16;
   paint(current)
 }
}
function paint(f){
 current=Math.max(0,Math.min(N-1,Math.floor(f)));
 draw(ctx,current,options);
 $('seek').value=current;
 $('seek').style.setProperty('--pos',current/(N-1)*100+'%');
 $('clock').innerHTML=clock(current)+' <span>/ '+clock(N)+'</span>';
 $('index').textContent='F'+pad(current,4);
 const n=chapters.findLastIndex(([k])=>k<=current);
 if(n!==chapter){
   chapter=n;
   cuts.forEach((b,i)=>b.setAttribute('aria-current',n===i));
   $('now').textContent=pad(n+1)+'　'+chapters[n][1]
 }
}
function audioSync(){
 if(voice){voice.stop();voice.disconnect();voice=null}
 if(!playing||!loud||!buffer)return;
 voice=ac.createBufferSource();voice.buffer=buffer;
 voice.playbackRate.value=rate;voice.connect(ac.destination);
 voice.start(0,current/60)
}
function tick(now){
 if(!playing)return;
 const raw=Math.floor((now-zero)*.06*rate);
 if(raw>=N){
   zero+=N/(.06*rate);paint(raw%N);audioSync()
 }else if(raw!==current&&raw>=0)paint(raw);
 raf=requestAnimationFrame(tick)
}
function state(on){
 playing=on;cancelAnimationFrame(raf);
 zero=performance.now()-current/(.06*rate);
 if(playing)raf=requestAnimationFrame(tick);
 icon('play',playing?'pause':'play',playing?'일시 정지':'재생');
 audioSync()
}
function seek(n,play=false){paint(n);state(play)}
function play(){state(!playing)}
async function expand(){
 if(player.classList.contains('expanded'))return player.classList.remove('expanded');
 if(document.fullscreenElement)return document.exitFullscreen();
 try{await player.requestFullscreen()}catch{player.classList.add('expanded')}
}
let prepared;
function soundtrack(){
 if(!prepared)prepared=new Promise(resolve=>{
   const path=new URL('./terrace-mix-worker.js',import.meta.url);
   if(experiment)path.searchParams.set('experiment','stones');
   try{
     const worker=new Worker(path,{type:'module'});
     worker.onmessage=e=>resolve(e.data);
     worker.onerror=e=>{e.preventDefault();worker.terminate();resolve(score())}
   }catch{resolve(score())}
 });
 return prepared
}
async function sound(){
 if($('audio').disabled)return;
 if(!ac){
   ac=new AudioContext();
   await ac.resume();
   $('audio').disabled=true;
   const pair=await soundtrack();
   $('audio').disabled=false;
   buffer=ac.createBuffer(2,pair[0].length,hz);pair.forEach((samples,i)=>buffer.copyToChannel(samples,i))
 }else await ac.resume();
 loud=!loud;
 icon('audio',loud?'on':'audio',loud?'소리 끄기':'소리 켜기');
 $('audio').setAttribute('aria-pressed',loud);
 state(playing)
}
function save(){
 const a=document.createElement('a'),s=document.createElement('canvas');
 s.width=1920;s.height=1080;draw(s.getContext('2d'),current,options);
 a.href=s.toDataURL();a.download='ravine-'+pad(current,4)+'.png';a.click()
}
function setup(){
 for(const key of ['prev','next','start','expand','audio'])icon(key,key);
 const original=[24,310,477,683,839,1329,1517,2081,2212,2576,2696,3083,3262,3555,3922,4137].map(stamp).concat([5679,5956,6061,6195,6284,10724]);
 const thumbs=chapters.map(([at],i)=>{
   if(millFrames[at])return millFrames[at];
   for(const c of clashes)if(c.kind==='vault'){
      if(at===c.retry-4)return c.zero+122;
      if(at===c.release-4)return c.release+14;
      if(at===c.end+1)return c.end+34;
      if(at===c.end+78)return c.end+120
   }
   const b=clashes.find(c=>c.start===at||c.retry-4===at);
   if(b)return b.delay&&at===b.start?b.bid+36:b.impact-1;
   return original.find(f=>f>=at&&f<(chapters[i+1]?.[0]??N))??at
 });
 const toggle=$('stones');
 toggle.setAttribute('aria-pressed',experiment);
 if(experiment){$('variant').textContent='협곡 편　/　돌 던지기 실험';toggle.textContent='맨손전으로 복귀'}
 toggle.onclick=()=>{
   const url=new URL(location.href);
   for(const k of ['frame','wide','ids','fx'])url.searchParams.delete(k);
   if(experiment)url.searchParams.delete('experiment');
   else url.searchParams.set('experiment','stones');
   location.assign(url.href)
 };
 chapters.forEach(([at,title],i)=>{
   const b=document.createElement('button');
   b.innerHTML='<canvas width="272" height="153"></canvas><small>'+clock(at)+'</small><b>'+title+'</b>';
   b.addEventListener('click',()=>seek(at,true));cuts.push(b);$('cuts').append(b);
   if(i){
     const mark=document.createElement('i');mark.style.left=100*at/(N-1)+'%';$('ticks').append(mark)
   }
 });
 const thumb=i=>{
   draw(cuts[i].firstChild.getContext('2d'),thumbs[i],{hud:false,fx:true,boost:true,warp:true});
   if(i+1<cuts.length)requestAnimationFrame(()=>thumb(i+1))
 };
 for(const k in options)$(k).onclick=()=>{
   options[k]=!options[k];toggles();paint(current)
 };
 $('muteFX').onclick=()=>{
   const on=!fxKeys.some(k=>options[k]);fxKeys.forEach(k=>options[k]=on);
   toggles();paint(current)
 };
 $('play').onclick=$('screen').onclick=play;
 $('prev').onclick=()=>seek(current-1);
 $('next').onclick=()=>seek(current+1);
 $('start').onclick=()=>seek(0,true);
 $('seek').oninput=e=>seek(+e.target.value);
 $('speed').onchange=e=>{rate=+e.target.value;state(playing)};
 $('audio').onclick=sound;$('expand').onclick=expand;$('snap').onclick=save;
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;
   const cmd={Space:play,KeyF:expand,ArrowLeft:()=>$('prev').click(),ArrowRight:()=>$('next').click(),
     Escape:()=>player.classList.remove('expanded'),KeyM:sound,Home:()=>seek(0)}[e.code];
   if(cmd){e.preventDefault();cmd()}
 });
 let suspended=false;
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){suspended=playing;state(false)}
   else if(suspended){suspended=false;state(true)}
 });
 toggles();resize();paint(current);$('loading').hidden=true;
 new ResizeObserver(resize).observe(ctx.canvas);
 window.terrace={draw,seek,options,chapters,get frame(){return current},get playing(){return playing},get rate(){return rate}};
 requestAnimationFrame(()=>thumb(0));
 setTimeout(soundtrack,450);
 state(!params.has('frame')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
}
ready.then(setup).catch(e=>{$('loading').textContent='불러오지 못했습니다. 새로고침해 주세요.';console.error(e)});

