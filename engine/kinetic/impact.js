import {moves,pose,clamp} from './impact-motion.js?v=20261219_224021_gemini';
import {draw} from './impact-art.js?v=20261219_224021_gemini';

const $=id=>document.getElementById(id);
const params=new URL(location.href).searchParams;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const bool=(k,d)=>params.has(k)?params.get(k)==='1':d;
let m=moves.find(a=>a.kind===params.get('move'))||moves[0];
const opt={boost:bool('boost',true),warp:bool('warp',true),fx:bool('fx',!reduced),compare:bool('compare',false),cycle:bool('cycle',true)};
const basic={boost:false,warp:false,fx:false};
let f=Math.max(0,Math.min(m.n-1,Math.round(Number(params.get('f'))||0)));
let playing=!params.has('f')&&!reduced, rate=Number(params.get('speed'));
if(![.125,.25,.5,1].includes(rate))rate=1;
$('rate').value=String(rate);
const pad=(n,size=2)=>String(n).padStart(size,'0');
let carry=0,last=0,timer=0,sound=false,ctx,master;
function notice(t,copy=''){
 clearTimeout(timer);
 const box=$('toast');box.textContent=t;box.hidden=false;
 if(copy){const input=document.createElement('input');input.value=copy;input.readOnly=true;box.append(input);input.select()}
 timer=setTimeout(()=>box.hidden=true,copy?14000:1800);
}
// Oscillator pitch drop, short filtered transient and reflected low-frequency tail.
function sfx(whoosh){
 if(!sound||!ctx)return;
 const time=ctx.currentTime,heavy=m.kick;
 const layer=(type,start,end,volume,duration,delay=0,mode='bandpass',q=1)=>{
  const t=time+delay,env=ctx.createGain();
  let src,node;
  if(type==='noise'){
   src=ctx.createBufferSource();
   const len=Math.ceil(duration*ctx.sampleRate),buf=ctx.createBuffer(1,len,ctx.sampleRate),data=buf.getChannelData(0);
   for(let j=0;j<len;j++)data[j]=Math.random()*2-1;
   src.buffer=buf;node=ctx.createBiquadFilter();node.type=mode;node.Q.value=q;src.connect(node);
  }else{node=src=ctx.createOscillator();src.type=type}
  node.frequency.setValueAtTime(start,t);node.frequency.exponentialRampToValueAtTime(end,t+duration*.74);
  env.gain.setValueAtTime(.0001,t);
  env.gain.linearRampToValueAtTime(volume,t+(whoosh?duration*.56:.003));
  env.gain.exponentialRampToValueAtTime(.0001,t+duration);
  node.connect(env);env.connect(master);src.start(t);src.stop(t+duration+.004);
 };
 if(whoosh){layer('noise',330,4200,.27,heavy?.22:.155);return}
 layer('sine',heavy?151:205,heavy?32:46,.83,.39);
 layer('triangle',347,62,.36,.14);
 layer('noise',5300,580,.6,.095,0,'lowpass');
 layer('noise',1200,104,.44,.42,.016);
 layer('noise',1250,140,.18,.56,.081);
 layer('sine',90,38,.2,.44,.055)
}
$('sound').onclick=async()=>{
 try{
  if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-11;limiter.ratio.value=5;
   master=ctx.createGain();master.connect(limiter);limiter.connect(ctx.destination);
  }
  await ctx.resume();sound=!sound;master.gain.value=sound?.68:0;
  $('sound').setAttribute('aria-pressed',String(sound));
 }catch{notice('이 브라우저에서는 효과음을 켤 수 없습니다.')}
};
function resize(){
 const px=Math.min(1800,Math.max(720,Math.round($('screen').clientWidth*Math.min(devicePixelRatio||1,2)/2)*2));
 for(const el of [$('source'),$('screen')])if(el.width!==px){el.width=px;el.height=px/2}
}
function thumb(el,v){
 el.width=234;el.height=162;
 const g=el.getContext('2d'),p=pose(v,v.peak).a;
 g.scale(1.38,1.38);g.translate(-(v.kick?80:78),-28);
 g.lineCap='round';g.lineJoin='round';
 function line(a,b,c,w=8){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
 for(const j of [1,0]){
  const color=j?'#7f858a':'#f9ead7';
  line(p.roots[j],p.knees[j],color,9);line(p.knees[j],p.ankles[j],color,8);
  line(p.ankles[j],p.toePts[j],color,6);
  line(p.shoulders[j],p.elbows[j],color);line(p.elbows[j],p.fists[j],color,7)
 }
 line(p.hip,p.head,'#fff1dd',11);g.fillStyle='#fff1dd';g.beginPath();g.arc(...p.head,10.5,0,Math.PI*2);g.fill();
 const pt=v.kick?p.toePts[0]:p.fists[0];
 g.translate(...pt);g.rotate(v.angle);
 for(let j=-1;j<=1;j++){line([7,0],[24,12*j],'#ff6238',3)}
}
function sync(){
 $('screens').classList.toggle('split',opt.compare);
 $('reference').hidden=!opt.compare;
 for(const k in opt)$(k).setAttribute('aria-pressed',String(opt[k]));
 $('cycle').querySelector('span').textContent=opt.cycle?'전체 이어보기':'한 동작 반복';
 $('now').innerHTML='<b>'+pad(m.i+1)+'</b>'+m.name;
 for(let i=0;i<moves.length;i++)$('moves').children[i].setAttribute('aria-pressed',String(m.i===i));
 $('seek').max=m.n-1;
 $('marker').parentElement.style.setProperty('--hit',100*m.peak/(m.n-1)+'%');
 $('playIcon').setAttribute('d',playing?'M5 4h5v16H5zm9 0h5v16h-5z':'M6 4l14 8-14 8z');
 $('play').setAttribute('aria-label',playing?'일시정지':'재생');
 resize();
}
function paint(){
 const q=draw($('screen'),m,f,opt);
 if(opt.compare)draw($('source'),m,f,basic);
 $('seek').value=f;
 $('line').style.setProperty('--pos',100*f/(m.n-1)+'%');
 $('time').innerHTML='<b>F'+pad(f,3)+'</b> / '+pad(m.n-1,3);
 const phase=q.elapsed<-22?'대치':q.elapsed<-3?'장전':q.elapsed<0?'발산':q.elapsed<=q.h?'충돌':q.age<16?'반동':'회수';
 $('state').textContent=phase;
 $('state').classList.toggle('hit',phase==='충돌')
}
function go(id,at=0,play=true){
 m=moves[(id+moves.length)%moves.length];
 f=Math.max(0,Math.min(m.n-1,at));playing=play;
 last=0;carry=0;sync();paint();
}
function pauseAt(n){go(m.i,n,false)}
function toggle(){go(m.i,f,!playing)}
for(const [i,v] of moves.entries()){
 const b=document.createElement('button');b.innerHTML='<canvas aria-hidden="true"></canvas><span><b>'+pad(i+1)+'</b>'+v.name+'</span>';
 thumb(b.firstChild,v);b.onclick=()=>{opt.cycle=false;go(i)};
 $('moves').appendChild(b);
}
for(const k in opt)$(k).onclick=()=>{opt[k]=!opt[k];sync();paint()};
$('prev').onclick=()=>pauseAt(f-1);
$('next').onclick=()=>pauseAt(f+1);
$('peak').onclick=()=>pauseAt(m.peak);
$('play').onclick=toggle;$('screens').onclick=toggle;
$('seek').oninput=ev=>pauseAt(Number(ev.target.value));
$('rate').onchange=ev=>{rate=Number(ev.target.value)};
$('full').onclick=async()=>{
 const lab=$('lab');
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(lab.classList.contains('expanded'))lab.classList.remove('expanded');
 else try{await lab.requestFullscreen()}catch{lab.classList.add('expanded')}
 resize();paint()
};
$('copy').onclick=async()=>{
 const u=new URL(location.href);u.search='';
 u.searchParams.set('move',m.kind);
 if(!playing)u.searchParams.set('f',f);
 for(const key in opt)u.searchParams.set(key,+opt[key]);
 if(rate!==1)u.searchParams.set('speed',rate);
 try{await navigator.clipboard.writeText(u.href);notice('장면 링크를 복사했습니다.')}
 catch{notice('링크 복사 ',u.href)}
};
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='SELECT'||e.target.closest('#toast'))return;
 if(e.key==='Escape'){$('lab').classList.remove('expanded');resize();paint();return}
 const code=e.code;
 if(!['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyH'].includes(code))return;
 e.preventDefault();
 if(code==='Space')toggle();
 if(code==='KeyH')pauseAt(m.peak);
 if(code==='ArrowLeft'||code==='ArrowRight')pauseAt(f+(code==='ArrowLeft'?-1:1));
 if(code==='ArrowUp'||code==='ArrowDown')go(m.i+(code==='ArrowUp'?-1:1))
});
function tick(now){
 if(playing&&!document.hidden){
  carry+=last?clamp((now-last)/1000*10)*6*rate:0;
  last=now;
  if(carry>=1){
   const n=Math.floor(carry);carry-=n;
   let end=f+n;
   if(f<m.peak-6&&end>=m.peak-6)sfx(true);
   // Present the impact drawing even if a WebView drops the release frame.
   if(f<m.peak&&end>=m.peak){end=m.peak;sfx(false)}
   if(end>=m.n)go(m.i+(opt.cycle?1:0),0,true);
   else{f=end;paint()}
  }
 }
 requestAnimationFrame(tick)
}
document.addEventListener('visibilitychange',()=>{last=0});
addEventListener('resize',()=>{resize();paint()});
window.impactLab={moves,go,pose,draw,get state(){return {index:m.i,f,playing,rate,sound,...opt}}};
$('error').hidden=true;
sync();paint();requestAnimationFrame(tick);
