(()=>{
'use strict';
const $=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d',{alpha:false});
const rateButtons=[...document.querySelectorAll('[data-rate]')];
const query=new URL(location.href).searchParams,state={solo:query.get('take')==='red',fx:true,only:false,prev:false,lower:false,bones:false,guide:false};
const cues=[[[0,14,'첫 옆차기'],[40,58,'가드 아래로'],[80,114,'벽 앞 회피'],[124,149,'추격 발차기'],[181,205,'같은 준비 자세'],[224,252,'내려찍기']],[[0,6,'체중 이동'],[10,20,'한 걸음'],[26,37,'질주'],[50,60,'진입과 직선타'],[72,83,'높은 발차기'],[92,111,'가드 복귀']]];
const sound=new Audio();sound.preload='auto';sound.loop=true;
let running=false,rate=1,loud=false,pos=0,stamp=0,len=600,shown=-1,active=-1,saved=0;
function btn(k,on){$(k).setAttribute('aria-pressed',String(on))}
function refresh(force=false){
 const f=Math.floor(pos);
 if(f===shown&&!force)return;
 shown=f;
 Film.draw(g,f,state);
 const i=Math.floor(f/2);
 $('scrub').value=i;$('scrub').parentNode.style.setProperty('--at',100*i/(len/2-1)+'%');
 $('now').value='F'+String(i+1).padStart(3,'0');
 const sel=cues[+state.solo].reduce((index,c,n)=>i>=c[0]?n:index,0);
 if(sel!==active){[...$('chapters').children].forEach((b,n)=>b.classList.toggle('active',sel===n));active=sel}
}
function audio(){
 sound.pause();if(!running||!loud)return;
 sound.currentTime=pos/60;sound.playbackRate=rate;
 let task=sound.play();if(task)task.catch(e=>{if(e.name==='NotAllowedError'){loud=false;btn('sound',false)}});
}
function runningState(value){
 running=value;
 $('play').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(value?'M6 5h4v14H6zM14 5h4v14h-4z':'M7 4v16L20 12z')+'"/></svg>';
 $('play').setAttribute('aria-label',value?'일시정지':'재생');
 stamp=performance.now();audio();refresh(true)
}
function tick(now){
 if(running&&!document.hidden){
  const dt=Math.max(0,now-stamp);stamp=now;
  pos+=dt*.06*rate;
  if(pos>=len){pos%=len;if(loud)sound.currentTime=pos/60}
  if(loud&&!sound.paused&&Math.abs(sound.currentTime-pos/60)>.105)sound.currentTime=pos/60;
  refresh()
 }
 requestAnimationFrame(tick)
}
function jump(k,run=false){
 pos=2*Math.min(len/2-1,Math.max(k,0));runningState(run)
}
function next(dir){jump((Math.floor(pos/2)+dir+len/2)%(len/2))}
function enter(solo,at=0,run=true){
 state.solo=solo;len=solo?240:600;active=-1;
 $('name').textContent=solo?'레드':'반동';$('filmTitle').textContent=solo?'ONE TAKE':'REBOUND  /  09';
 $('duration').innerText='/ '+(len/2);$('scrub').max=len/2-1;
 btn('match',!solo);btn('study',solo);
 sound.pause();sound.src=TRACKS[+solo];
 for(let k of ['only','lower','guide','prev','bones','fx']){state[k]=k==='fx';btn(k,state[k]);$(k).hidden=solo&&(k==='only'||k==='lower'||k==='guide')}
 $('stats').textContent=(solo?'120장':'300장')+' · 30 fps 작화 · 60 fps 재생';
 canvas.setAttribute('aria-label',solo?'레드 단독 동작 재생':'반동 전투 재생');
 $('chapters').replaceChildren();$('points').replaceChildren();
 cues[+solo].forEach(([start,key,s])=>{
   const button=document.createElement('button'),pic=document.createElement('canvas'),time=document.createElement('small'),pin=document.createElement('i');
   pic.width=320;pic.height=180;Film.draw(pic.getContext('2d'),key*2,{solo,fx:false});
   time.textContent='F'+String(start+1).padStart(3,'0');button.append(pic,time,s);button.onclick=()=>jump(start,true);
   $('chapters').append(button);pin.style.left=start/(len/2-1)*100+'%';$('points').append(pin)
 });
 jump(at,run)
}
$('match').onclick=()=>enter(false);$('study').onclick=()=>enter(true);
$('play').onclick=canvas.onclick=()=>runningState(!running);
$('back').onclick=()=>next(-1);$('next').onclick=()=>next(1);
$('scrub').oninput=e=>jump(+e.target.value);
for(let k of ['only','lower','guide','prev','bones','fx'])$(k).onclick=()=>{state[k]=!state[k];btn(k,state[k]);refresh(true)};
rateButtons.forEach(b=>b.onclick=()=>{
 rate=+b.dataset.rate;
 for(const z of rateButtons)z.setAttribute('aria-pressed',String(z===b));
 audio()
});
$('sound').onclick=()=>{
 loud=!loud;btn('sound',loud);$('sound').title=loud?'소리 끄기':'소리 켜기';$('sound').setAttribute('aria-label',$('sound').title);audio()
};
$('full').onclick=async()=>{
 const x=$('player');if(document.fullscreenElement)return document.exitFullscreen();
 try{await x.requestFullscreen()}catch{x.classList.toggle('expanded')}
};
let timer;
$('copy').onclick=async()=>{
 runningState(false);
 let u=new URL(location.href);
 if(u.protocol==='file:')u=new URL('https://jaegilee123.github.io/combat-motion-showcase/engine/kinetic/rebound.html');
 u.search='';u.searchParams.set('v',9);if(state.lower)u.searchParams.set('lower','1');u.searchParams.set('take',state.solo?'red':'fight');u.searchParams.set('f',Math.floor(pos/2)+1);
 try{await navigator.clipboard.writeText(u.href);$('copy').textContent='링크 복사됨';clearTimeout(timer);timer=setTimeout(()=>$('copy').textContent='프레임 링크 ↗',1900)}
 catch{prompt('프레임 링크',u.href)}
};
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 const acts={' ':()=>runningState(!running),ArrowRight:()=>next(1),ArrowLeft:()=>next(-1),Home:()=>jump(0),Escape:()=>$('player').classList.remove('expanded')};
 if(acts[e.key]){e.preventDefault();acts[e.key]()}
});
document.addEventListener('visibilitychange',()=>{stamp=performance.now();if(document.hidden)sound.pause();else audio()});
const initial=Number(query.get('f'));
enter(state.solo,initial>0?initial-1:0,!(initial>0));
if(!state.solo&&query.get('lower')==='1')$('lower').click();
requestAnimationFrame(tick)
})();
