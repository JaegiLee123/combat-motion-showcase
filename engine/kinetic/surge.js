import {draw} from './surge-art.js?v=20261219_224021_gemini';
import {end,hits,swishes,dust,chapters,actor,view} from './surge-motion.js?v=20261219_224021_gemini';
const $=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d',{alpha:false});
let fx=true,sound=false,playing=true,loop=false,rate=1,at=0,carry=0,last=0,chapter=0,ac,master,noise;
const frames=Array.from(new Set(hits.map(h=>h.f)));
const params=new URLSearchParams(location.search);
const bounds=f=>Math.max(0,Math.min(end,Math.floor(Number(f)||0)));
function initAudio(){
 if(ac)return;
 ac=new (window.AudioContext||window.webkitAudioContext)();
 master=ac.createGain();master.connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
 const channel=noise.getChannelData(0);
 for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1
}
function voice(from,to,duration,vol,delay=0,filter=0){
 const t=ac.currentTime+delay,env=ac.createGain();
 const src=filter?ac.createBufferSource():ac.createOscillator();
 const osc=filter?ac.createBiquadFilter():src;
 if(filter){osc.type=filter===1?'bandpass':'lowpass';src.buffer=noise;src.connect(osc)}
 osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+duration);
 env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(vol,t+.006);env.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.connect(env);env.connect(master);src.start(t);src.stop(t+duration+.02)
}
function cue(f){
 if(!sound)return;
 const e=hits.find(h=>h.f===f);
 if(e||f===768){
  const w=e?e.special:3;
  voice(e?.guard?290:145,38,.26+w*.093,.66);
  voice(6000,430,.13,.47,0,1);voice(1750,80,.22+w*.09,.55,.009,2);
  if(w){voice(81,29,.6,.36,.047);voice(2800,100,.67,.29,.067,1)}
 }else if(swishes.includes(f))voice(540,4900,.19,.33,0,1);
 else if(dust.some(d=>d.f===f&&d.n>=1)){voice(960,90,.31,.37,0,2);voice(102,41,.16,.28)}
}
const badge=[76,179,332,381,499,734];
chapters.forEach(([from,name],i)=>{
 const el=document.createElement('button'),tile=document.createElement('canvas');
 tile.width=360;tile.height=180;
 draw(tile.getContext('2d'),badge[i],false);
 el.append(tile);const text=document.createElement('span'),n=document.createElement('b');
 n.textContent='0'+(i+1);text.append(n,name);el.append(text);
 el.onclick=()=>seek(from,true);$('cuts').append(el);
});
for(const f of frames){const m=document.createElement('i');m.style.left=100*f/end+'%';$('markers').append(m)}
function paint(){
 const i=chapters.reduce((a,[start],i)=>at>=start?i:a,0);
 if(chapter!==i||!$('cuts').children[i].hasAttribute('aria-current')){
  chapter=i;Array.from($('cuts').children).forEach((btn,j)=>btn.setAttribute('aria-current',String(j===i)))
 }
 draw(g,at,fx);
 $('count').value='F'+String(at).padStart(3,'0')+(innerWidth>490?' / '+end:'');
 $('time').value=at;$('bar').style.width=at/end*100+'%';
}
function seek(f,play=false){
 at=bounds(f);playing=play;last=0;carry=0;
 $('play').setAttribute('aria-label',playing?'일시정지':'재생');
 $('glyph').setAttribute('d',playing?'M6 4h4v16H6zm8 0h4v16h-4z':'M6 4v16l14-8z');
 paint();
}
const toggle=()=>seek(at,!playing);
$('play').onclick=canvas.onclick=toggle;
$('prev').onclick=()=>seek(at-1);$('next').onclick=()=>seek(at+1);
$('hit').onclick=()=>seek(frames.find(f=>f>at)??frames[0]);
$('time').oninput=e=>seek(e.target.value);
$('speed').onchange=e=>{rate=Number(e.target.value);last=0};
$('fx').onclick=()=>{fx=!fx;$('fx').setAttribute('aria-pressed',String(fx));paint()};
$('loop').onclick=()=>{
 loop=!loop;$('loop').setAttribute('aria-pressed',String(loop));
 $('loop').textContent=loop?'↻ 선택 장면 반복':'↻ 전체 반복';
};
$('audio').onclick=async()=>{
 try{
  initAudio();await ac.resume();sound=!sound;master.gain.value=sound?.54:0;
  $('wave').setAttribute('d',sound?'M16 9q3 3 0 6m3-9q6 6 0 12':'m16 10 5 5m0-5-5 5');
  $('audio').setAttribute('aria-pressed',String(sound));
  if(sound&&frames.includes(at))cue(at)
 }catch{$('audio').textContent='재생 불가'}
};
$('wide').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if($('stage').classList.contains('full')){$('stage').classList.remove('full');return}
 try{await $('stage').requestFullscreen()}catch{$('stage').classList.add('full')}
};
$('share').onclick=async()=>{
 const url=new URL(location.href);url.searchParams.set('f',at);url.searchParams.set('fx',Number(fx));
 try{await navigator.clipboard.writeText(url.href);$('share').textContent='복사 완료';setTimeout(()=>$('share').textContent='현재 프레임 링크 복사',1300)}
 catch{prompt('현재 프레임 공유',url.href)}
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')$('stage').classList.remove('full');
 if(e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return;
 const action={ArrowRight:'next',ArrowLeft:'prev',h:'hit',' ':'play'}[e.key];
 if(action){e.preventDefault();$(action).click()}
});
function tick(now){
 if(playing&&!document.hidden&&last){
  carry+=Math.min(100,now-last)*.06*rate;
  if(carry>=1){
   while(carry>=1){
    at++;carry--;
    if(loop&&at>=(chapters[chapter+1]?.[0]??end+1))at=chapters[chapter][0];
    if(at>end)at=0;
    cue(at)
   }
   paint()
  }
 }
 last=now;requestAnimationFrame(tick)
}
function resize(){
 const w=innerWidth<760&&innerHeight>innerWidth?960:1440;
 if(canvas.width!==w){canvas.width=w;canvas.height=w/2}
 paint()
}
document.addEventListener('visibilitychange',()=>{last=0});
window.addEventListener('resize',resize);
if(params.get('fx')==='0')$('fx').click();
seek(params.get('f'),!params.has('f'));resize();
window.surgeLab={seek,draw,actor,view,hits,chapters,end,get state(){return {at,rate,playing,chapter,fx,loop,sound}}};
$('error').hidden=true;requestAnimationFrame(tick);
