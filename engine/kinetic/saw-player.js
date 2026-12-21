import {book,catalog} from './saw-motion.js?v=20261221_092647_codex'
import {ready,draw,defaultFX} from './saw-stage.js?v=20261221_092647_codex'
import {script,programme} from './saw-book.js?v=20261221_092647_codex'
import {sound,rate,cueList} from './saw-audio.js?v=20261221_092647_codex'
const $=id=>document.getElementById(id),query=new URLSearchParams(location.search),c=$('scene').getContext('2d',{willReadFrequently:true})
const state={id:script(query.get('move'))?.id||'ready',on:query.get('engine')!=='off',f:Number(query.get('frame'))||0,fx:{...defaultFX},playing:!query.has('frame'),speed:1,compare:query.has('compare'),alpha:false,mirror:false,cycle:false,audio:false}
if(query.get('fx')==='0')for(const k in state.fx)state.fx[k]=false
let clip,player,src,origin=0,at=0,cursor=0,last=-1,valid=false
const pad=(n,k=2)=>String(n).padStart(k,'0')
const opt=()=>({...state.fx,transparent:state.alpha,mirror:state.mirror})
const press=(key,v)=>$(key).setAttribute('aria-pressed',String(v))
const clock=()=>player&&state.audio?player.currentTime*1000:performance.now()
const cache=new Map(),stems=new Map()
function frame(k,on){
 const key=[k,on,state.id,state.alpha,state.mirror,...Object.values(state.fx)].join('/')
 if(cache.has(key))return cache.get(key)
 const canvas=document.createElement('canvas');canvas.width=480;canvas.height=270
 draw(canvas.getContext('2d',{willReadFrequently:true}),book(state.id,on),k,opt())
 if(cache.size>=235)cache.delete(cache.keys().next().value)
 cache.set(key,canvas);return canvas
}
function show(){
 const f=state.f,n=clip.s.n,p=clip.frames[f].p
 c.clearRect(0,0,960,540);c.imageSmoothingEnabled=false
 if(state.compare){
  if(!state.alpha){c.fillStyle='#0e151b';c.fillRect(0,0,960,540)}
  for(let i=0;i<2;i++){
   c.save();c.beginPath();c.rect(i*480,0,480,540);c.clip()
   const k=state.id==='fall'?1.13:state.alpha?1.65:1.46,w=480*k,h=270*k
   const x=i*480+(480-w)/2+(state.alpha?22:0)
   c.drawImage(frame(f,i===0),x,(540-h)/2,w,h)
   c.fillStyle=i?'#dae6ef':'#ffb45b';c.font='bold 22px Consolas';c.fillText(i?'OFF':'ON',i*480+23,33);c.restore()
  }
  c.fillStyle='#15171e';c.fillRect(478,0,4,540)
 }else c.drawImage(frame(f,state.on),0,0,960,540)
 $('engine').textContent=state.on?'ON':'OFF';$('engine').style.color=state.on?'#ffb45b':'#d1dfec'
 $('rpm').textContent=(state.compare?'선택 음향 · ':'')+(p.speed>.03?'체인 회전':p.rpm>.05?'공회전':'정지')
 $('seek').value=f;$('seek').style.setProperty('--pos',100*f/(n-1)+'%')
 $('clock').value=pad(f,3)+' / '+pad(n-1,3)+' F'
 last=f
}
function restart(){
 src?.stop();src=null
 if(state.audio&&state.playing){
  const key=[state.id,state.on,state.alpha].join('/')
  if(!stems.has(key)){
   let w=sound(clip,opt()),buf=player.createBuffer(1,w.length,rate);buf.copyToChannel(w,0);stems.set(key,buf)
  }
  src=player.createBufferSource();src.buffer=stems.get(key);src.playbackRate.value=state.speed;src.connect(player.destination)
  src.start(0,state.f/60)
 }
 origin=clock();at=state.f
 $('play').textContent=state.playing?'일시정지':'재생'
}
function choose(id,on,f=0,reset=true){
 if(reset){state.fx={...defaultFX};state.mirror=state.alpha=false;if(!state.cycle)state.compare=false}
 clip=book(id,on);Object.assign(state,{id,on,f:Math.max(0,Math.min(clip.s.n-1,Math.floor(f)))})
 const s=clip.s
 $('no').textContent=pad(groups.flatMap(x=>x[1]).indexOf(s.id)+1);$('title').textContent=s.name
 $('guide').textContent=s.line+(s.id==='cold'&&state.on?' ON에서는 두 번째 당김에 시동이 걸린다.':'')
 $('seek').max=s.n-1;$('cue').hidden=s.h==null;$('cue').style.left=100*s.h/(s.n-1)+'%'
 for(let key in state.fx)$(key).checked=state.fx[key]
 $('scene').classList.toggle('alpha',state.alpha)
 for(let key of ['compare','audio','alpha','mirror','cycle'])press(key,state[key])
 press('on',on);press('off',!on)
 for(const el of document.querySelectorAll('.item'))el.classList.toggle('active',el.dataset.id===id)
 const params=new URLSearchParams({move:id})
 if(!on)params.set('engine','off')
 if(state.compare)params.set('compare','1')
 history.replaceState(null,'','?'+params)
 show();restart()
}
function run(){
 if(valid&&state.playing){
  const tick=at+Math.floor(Math.max(0,clock()-origin)*.06*state.speed)
  if(tick>=clip.s.n){
   if(state.cycle){
    cursor=(cursor+1)%programme.length
    const [id,on]=programme[cursor];choose(id,!!on)
    const el=document.querySelector('.item.active')
    $('nav').scrollTop=el.offsetTop-$('nav').offsetTop-58
   }else{state.f=0;show();restart()}
  }else if(tick!==last){state.f=tick;show()}
 }
 requestAnimationFrame(run)
}
function seek(n){
 state.playing=false;state.f=Math.max(0,Math.min(clip.s.n-1,n));show();restart()
}
function toggle(){state.playing=!state.playing;if(state.playing&&state.f===clip.s.n-1)state.f=0;restart()}
const groups=[
 ['시동과 무게',['ready','start','cold','rev','check']],
 ['발놀림',['walk','run','stop','back']],
 ['회전과 반동',['probe','slash','swing','wood','bind','buck']],
 ['버티기와 회피',['rush','roar','evade','lock']],
 ['이탈과 회복',['drop','fall','tired']]]
async function init(){
 await ready
 for(const [title,ids] of groups){
  let head=document.createElement('h2');head.textContent=title;$('nav').append(head)
  for(const id of ids){
   let s=script(id),el=document.createElement('button')
   el.className='item';el.dataset.id=id
   el.innerHTML='<b>'+pad(groups.flatMap(x=>x[1]).indexOf(s.id)+1)+'</b>'+s.name+'<i>'+(s.n/60).toFixed(2)+'s</i>'
   el.onclick=()=>{state.playing=true;state.cycle=false;choose(id,id==='cold'?false:id==='start'?true:state.on)}
   $('nav').append(el)
  }
 }
 $('play').onclick=toggle;$('scene').onclick=toggle;$('prev').onclick=()=>seek(state.f-1);$('next').onclick=()=>seek(state.f+1)
 $('speed').onchange=()=>{state.speed=+$('speed').value;restart()}
 $('seek').oninput=e=>seek(+e.target.value);$('cue').onclick=()=>seek(clip.s.h)
 $('audio').onclick=async()=>{
  if(!player)player=new AudioContext({sampleRate:rate})
  await player.resume();state.audio=!state.audio;press('audio',state.audio);$('audio').textContent=state.audio?'소리 끄기':'소리 켜기';restart()
 }
 $('cycle').onclick=()=>{
  state.cycle=!state.cycle;press('cycle',state.cycle)
  if(state.cycle){state.playing=true;state.alpha=false;cursor=0;choose('ready',true)}
 }
 $('reset').onclick=()=>{state.speed=1;$('speed').value='1';state.alpha=state.mirror=state.compare=state.cycle=false;choose(state.id,true)}
 for(const k of ['on','off','compare','alpha','mirror'])$(k).onclick=()=>{
  if(k==='on'||k==='off')state.on=k==='on';else state[k]=!state[k]
  choose(state.id,state.on,state.f,false)
 }
 for(const k in state.fx)$(k).onchange=()=>{state.fx[k]=$(k).checked;show()}
 window.addEventListener('keydown',e=>{
  if(e.target.matches('select,input'))return
  if(['ArrowLeft','ArrowRight','Space'].includes(e.code)){
   e.preventDefault();if(e.code==='Space')toggle();else seek(state.f+(e.code==='ArrowLeft'?-1:1))
  }
 })
 choose(state.id,state.on,state.f,false);valid=true;$('wait').remove()
 window.sawRoom={state,book,catalog,programme,draw,cueList,choose,seek}
 run()
}
init().catch(e=>{$('wait').textContent='장면을 불러오지 못했습니다.';console.error(e)})