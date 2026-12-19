import {plays,fps} from './score.js?v=20261219_224021_gemini';
import {init,defaults} from './stage.js?v=20261219_224021_gemini';
import {soundtrack,rate} from './sound.js?v=20261219_224021_gemini';
const $=id=>document.getElementById(id);
const make=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
const screen=$('screen'),ctx=screen.getContext('2d',{alpha:false}),args=new URLSearchParams(location.search);
const num=n=>String(n).padStart(2,'0');
const on=(id,v)=>$(id).setAttribute('aria-pressed',String(v));
const icon=(id,svg)=>$(id).querySelector('use').setAttribute('href','#'+svg+'-i');
const labels={air:'헛손질',bluff:'위협 돌진',swat:'앞발 타격',hook:'걸어 당기기',rake:'할퀴기',wrap:'끌어안기',ram:'어깨 충돌',kick:'뒷발 밀기',bite:'물기',check:'발 걷어내기',catch:'물린 발',block:'막기'};
const rows=[],fx=defaults();let current,render,playing=!args.has('frame'),frame=0,origin=0,start=0,rateX=1,loop=false,sound=true,node=null,audio=null;
function silence(){
 if(node){node.stop();node.disconnect();node=null}
}
let worker=null;
const prepared=new Map(),queue=new Set();
const soundKey=(scene,warp=fx.warp)=>scene.id+(warp?'@hit':'@clean');
function audioReady(scene,tracks){
 queue.delete(scene);prepared.set(scene,tracks);
 for(const id of prepared.keys()){
  if(prepared.size<=4)break;
  if(id!==soundKey(current))prepared.delete(id)
 }
 if(soundKey(current)===scene&&playing&&audio&&sound&&!document.hidden)playTrack()
}
function warm(scene,warp=fx.warp){
 const key=soundKey(scene,warp);
 if(prepared.has(key)||queue.has(key))return;
 if(worker){queue.add(key);worker.postMessage({scene,warp,key})}
 else if(audio&&sound&&scene===current)audioReady(key,soundtrack(scene,warp))
}
function initSound(){
 try{
  worker=new Worker(new URL('./foley.js?detail4',import.meta.url),{type:'module'});
  worker.onmessage=({data})=>audioReady(data.scene,data.tracks);
  worker.onerror=()=>{
   worker.terminate();worker=null;queue.clear();
   if(current)warm(current)
  }
 }catch{worker=null}
}
function playTrack(){
 if(!playing||!sound||!audio||audio.state!=='running'||document.hidden)return;
 const channels=prepared.get(soundKey(current));
 if(!channels){warm(current);return}
 silence();
 const buffer=audio.createBuffer(2,current.n*rate/fps,rate);
 channels.forEach((v,i)=>buffer.copyToChannel(v,i));
 const time=origin/fps+Math.max(0,performance.now()-start)*.001*rateX;
 if(time>=buffer.duration)return;
 node=audio.createBufferSource();node.buffer=buffer;node.playbackRate.value=rateX;
 node.connect(audio.destination);node.start(0,time);
 screen.dataset.audio=current.id;screen.dataset.clock=fx.warp?'hit':'clean'
}
function sync(){
 silence();start=performance.now();origin=frame;playTrack()
}
function paint(){
 const {t}=render(ctx,current,frame,fx);
 const progress=frame/(current.n-1);
 $('time').textContent=(frame/fps).toFixed(2)+' / '+(current.n/fps).toFixed(2)+'s';
 $('frame').textContent='F'+String(frame).padStart(3,'0');
 $('seek').value=frame;
 document.querySelector('.scrub').style.background='linear-gradient(to right,#ffe166 '+100*progress+'%,#494b44 '+100*progress+'%)';
 screen.dataset.frame=frame;screen.dataset.source=t;screen.dataset.scene=current.id;
}
function status(){
 icon('play',playing?'pause':'play');$('play').setAttribute('aria-label',playing?'일시정지':'재생');
 $('resume').hidden=playing||frame!==0
}
let review=null;
function leaveReview(){
 if(!review)return;
 rateX=review.rate;loop=review.loop;
 $('rate').value=review.value;on('repeat',loop);
 $('range').hidden=true;on('detail',false);review=null;
 $('detail-label').textContent=current.focus[2];
 screen.dataset.detail='off'
}
function reviewWindow(){
 if(review){leaveReview();jump(frame,playing);return}
 const [a,b,label]=current.focus;
 review={rate:rateX,value:$('rate').value,loop,a,b};
 on('detail',true);on('repeat',false);loop=false;
 $('detail-label').textContent=label+' · 해제';
 $('range').hidden=false;$('range').style.left=(a/current.n*100)+'%';
 $('range').style.width=((b-a)/current.n*100)+'%';
 screen.dataset.detail='on';rateX=.5;$('rate').value='.5';jump(a,true)
}
function seekTo(f,run=false){leaveReview();jump(f,run)}
function jump(f,run=false){
 playing=run;frame=Math.max(0,Math.min(current.n-1,f));status();paint();sync()
}
function reset(){
 leaveReview();Object.assign(fx,defaults());for(const k in fx)on(k,fx[k])
}
function choose(n,f=0,run=true,scroll=false){
 reset();
 n=(plays.length+n)%plays.length;current=plays[n];
 const [a,b,subject]=current.focus;
 $('detail-label').textContent=subject;
 $('detail').title=subject+' · F'+a+'–'+(b-1)+' 구간 느리게 반복 (D)';
 $('detail').setAttribute('aria-label',subject+' 구간 0.5배속 반복');
 $('place').textContent=current.place;
 $('terrain-label').textContent=current.highlight[1];
 $('terrain').title=current.highlight[1]+' 구간부터 재생 (G)';
 $('title').textContent=current.title;$('summary').textContent=current.log;$('num').textContent=num(n+1);
 $('seek').max=current.n-1;$('marks').replaceChildren();$('beats').replaceChildren();
 for(let e of current.events){
  let marker=document.createElement('i');marker.style.left=e.f/(current.n-1)*100+'%';$('marks').append(marker);
  let b=document.createElement('button'),t=document.createElement('span');
  t.textContent=(e.f/fps).toFixed(2)+'s';
  b.append(t,(e.side?'사자 ':'호랑이 ')+labels[e.type]);b.title='F'+e.f+'에서 정지';
  b.onclick=()=>seekTo(e.f);$('beats').append(b)
 }
 rows.forEach((el,j)=>el.setAttribute('aria-current',j===n?'true':'false'));
 const target=rows[n],list=$('chapters');
 if(innerWidth>960){
  if(target.offsetTop<list.scrollTop||target.offsetTop+target.offsetHeight>list.scrollTop+list.clientHeight)
   list.scrollTop=target.offsetTop-8
 }else if(scroll)$('stage').scrollIntoView({behavior:'smooth',block:'start'});
 let link=new URL(location.href);link.searchParams.set('scene',current.id);link.searchParams.delete('frame');link.searchParams.delete('detail');link.hash='';
 history.replaceState(null,'',link);
 warm(current);jump(f,run);
 const chosen=n;
 setTimeout(()=>{if(current.index===chosen&&playing&&worker)warm(plays[(chosen+1)%plays.length],true)},730)
}
function tick(t){
 if(playing&&!document.hidden){
  const pos=Math.floor(origin+Math.max(0,t-start)*fps*.001*rateX);
  if(review&&pos>=review.b)jump(review.a,true);
  else if(pos>=current.n){
   if(loop)jump(0,true);else choose(current.index+1);
  }else if(pos!==frame){frame=pos;paint()}
 }
 requestAnimationFrame(tick)
}
function register(){
 $('play').onclick=()=>jump(frame,!playing);
 document.querySelector('.movie').onclick=$('play').onclick;
 $('prev').onclick=()=>choose(current.index-1);
 $('terrain').onclick=()=>seekTo(current.highlight[0],true);
 $('detail').onclick=reviewWindow;
 $('next').onclick=()=>choose(current.index+1);
 $('forward').onclick=()=>seekTo(frame+1);$('back').onclick=()=>seekTo(frame-1);
 $('seek').oninput=e=>seekTo(+e.target.value);
 $('rate').onchange=e=>{const v=e.target.value;leaveReview();e.target.value=v;rateX=+v;sync()};
 $('repeat').onclick=()=>{if(review){leaveReview();loop=false;sync()}loop=!loop;on('repeat',loop)};
 $('reset').onclick=()=>{reset();jump(0,true)};
 async function listen(){
  if(!sound||audio?.state==='running')return;
  if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
  try{await audio.resume();$('unlock').hidden=audio.state==='running';sync()}catch{}
 }
 $('unlock').onclick=async e=>{e.stopPropagation();await listen()};
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sound,#unlock'))listen()},{capture:true});
 document.addEventListener('keydown',e=>{if(e.code!=='KeyM')listen()},{capture:true});
 $('sound').onclick=async()=>{
  sound=!sound;on('sound',sound);icon('sound',sound?'sound':'silent');
  $('unlock').hidden=!sound||audio?.state==='running';
  if(sound)await listen();
  $('sound').title=sound?'효과음 끄기':'효과음 켜기';$('sound').setAttribute('aria-label',$('sound').title);
  sync()
 };
 $('full').onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen();
  try{await $('stage').requestFullscreen()}catch{$('stage').classList.toggle('blow')}
 };
 for(const k in fx)$(k).onclick=()=>{fx[k]=!fx[k];on(k,fx[k]);paint();if(k==='warp')sync()};
 window.addEventListener('keydown',e=>{
  if(e.target.matches('select')||e.altKey||e.metaKey||e.ctrlKey)return;
  const keys={Space:'play',ArrowLeft:'back',ArrowRight:'forward',KeyF:'full',KeyG:'terrain',KeyD:'detail',KeyM:'sound'};
  if(e.code==='Escape')$('stage').classList.remove('blow');
  if(keys[e.code]){e.preventDefault();$(keys[e.code]).click()}
 });
 document.addEventListener('visibilitychange',()=>sync());
}
async function boot(){
 const photos=await Promise.all(['faces','turns','clearing','limbs','pelt','trunk','falls','crag','plain','scrub','pads'].map(async p=>{
  const a=new Image();a.src=new URL('./'+p+'.png',import.meta.url).href+'?detail4';await a.decode();return a
 }));
 initSound();render=init(photos,make);
 for(const s of plays){
  let row=document.createElement('button');row.className='row';
  row.innerHTML='<canvas width="224" height="126" aria-hidden="true"></canvas><div class="info"><div class="sub"><span class="idx">'+num(s.index+1)+'</span>'+s.place+'<span class="dur">'+(s.n/fps).toFixed(1)+'s</span></div><strong>'+s.title+'</strong></div>';
  row.onclick=()=>choose(s.index,0,true,true);
  $('chapters').append(row);rows.push(row)
 }
 let id=args.get('scene')||location.hash.slice(1),idx=Math.max(0,plays.findIndex(s=>s.id===id));
 choose(idx,Math.trunc(+args.get('frame')||0),playing);
 if(args.get('detail')==='1'&&!args.has('frame'))reviewWindow();
 register();$('load').hidden=true;requestAnimationFrame(tick);
 const tmp=make(768,432),q=tmp.getContext('2d');let n=0;
 function poster(){
  let s=plays[n],g=rows[n].querySelector('canvas').getContext('2d');
  render(q,s,s.poster,defaults());
  g.imageSmoothingQuality='high';g.drawImage(tmp,0,0,224,126);
  if(++n<plays.length)requestAnimationFrame(poster);
  else document.documentElement.dataset.ready='yes'
 }
 requestAnimationFrame(poster)
}
boot().catch(error=>{$('load').textContent='장면을 열 수 없습니다. 새로고침해 주세요.';console.error(error)})

