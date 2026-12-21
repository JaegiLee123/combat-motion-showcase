import {weapon} from './dex-kit.js?v=20261221_092647_codex'
import {book,catalog,gear} from './dex-motion.js?v=20261221_092647_codex'
import {ready,draw,defaultFX} from './dex-stage.js?v=20261221_092647_codex'
import {byId,programme} from './dex-motion.js?v=20261221_092647_codex'
const script=id=>Object.prototype.hasOwnProperty.call(byId,id)?byId[id]:null
import {sound,rate,cueList} from './dex-audio.js?v=20261221_092647_codex'
const $=id=>document.getElementById(id),query=new URLSearchParams(location.search),c=$('scene').getContext('2d',{willReadFrequently:true})
const state={id:script(query.get('move'))?.id||'g17-fire',reply:'live',f:Number(query.get('frame'))||0,fx:{...defaultFX},playing:!query.has('frame'),speed:1,alpha:false,mirror:false,cycle:false,audio:false}
if(query.get('fx')==='0')for(const k in state.fx)state.fx[k]=false
let clip,player,src,origin=0,at=0,cursor=0,last=-1,valid=false
const pad=(n,k=2)=>String(n).padStart(k,'0')
const opt=()=>({...state.fx,transparent:state.alpha,withEffects:state.alpha,mirror:state.mirror})
const press=(key,v)=>$(key).setAttribute('aria-pressed',String(v))
const clock=()=>performance.now()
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
 c.drawImage(frame(f,state.reply),0,0,960,540)
 $('engine').textContent=clip.s.g.name
 $('rpm').textContent=clip.s.beats.some(e=>f>=e.frame&&f<e.frame+4)?'발사':'60 FPS'
 $('seek').value=f;$('seek').style.setProperty('--pos',100*f/(n-1)+'%')
 $('clock').value=pad(f,3)+' / '+pad(n-1,3)+' F'
 last=f
}
function restart(){
 src?.stop();src=null
 if(state.audio&&state.playing){
  const key=[state.id,state.reply,state.fx.impact].join('/')
  if(!stems.has(key)){
   let w=sound(clip,opt()),buf=player.createBuffer(1,w.length,rate);buf.copyToChannel(w,0);stems.set(key,buf)
  }
  src=player.createBufferSource();src.buffer=stems.get(key);src.playbackRate.value=state.speed;src.connect(player.destination)
  src.start(0,state.f/60)
 }
 origin=clock();at=state.f
 $('play').textContent=state.playing?'일시정지':'재생'
}
function choose(id,reply="live",f=0,reset=true){
 if(reply==='advance'&&script(id)?.j!==1)reply='live'
 if(reset){state.fx={...defaultFX};state.mirror=state.alpha=false;}
 clip=book(id,reply);Object.assign(state,{id,reply,f:Math.max(0,Math.min(clip.s.n-1,Math.floor(f)))})
 const s=clip.s
 $('no').textContent=pad(groups.flatMap(x=>x[1]).indexOf(s.id)+1);$('title').textContent=s.name
 const walking=s.j===1
 $('travel').hidden=!walking
 $('travel').textContent=reply==='advance'?'제자리 반복 보기':'한 번 전진 보기'
 $('guide').textContent=walking&&reply!=='advance'?'제자리 반복 · 바닥이 발에 맞춰 흐릅니다. 한 번 전진을 선택하면 도착한 자리에서 멈춥니다.':s.line
 $('seek').max=s.n-1;$('cue').hidden=s.h==null;$('cue').style.left=100*s.h/(s.n-1)+'%'
 for(let key in state.fx)$(key).checked=state.fx[key]
 $('scene').classList.toggle('alpha',state.alpha)
 for(let key of ['audio','alpha','mirror','cycle'])press(key,state[key])
 document.documentElement.style.setProperty('--warm',s.g.color)
 for(const g of gear)press('gear-'+g.id,s.kind===g.id)
 for(const el of $('nav').children)el.hidden=el.dataset.kind!==s.kind
 for(const el of document.querySelectorAll('.item'))el.classList.toggle('active',el.dataset.id===id)
 const params=new URLSearchParams({move:id})
 if(reply==='advance')params.set('travel','advance')
 if(query.has('v'))params.set('v',query.get('v'))
 history.replaceState(null,'','?'+params)
 show();restart()
}
function run(now){
 if(valid&&state.playing){
  const tick=at+Math.round(Math.max(0,(now||clock())-origin)*.06*state.speed)
  if(tick>=clip.s.n){
   if(state.cycle){
    cursor=(cursor+1)%programme.length
    choose(programme[cursor])
    const el=document.querySelector('.item.active')
    $('nav').scrollTop=el.offsetTop-$('nav').offsetTop-58
   }else if(state.reply==='advance')seek(clip.s.n-1)
   else{state.f=0;show();restart()}
  }else if(tick!==last){
   // A late display refresh must still present the moment of contact.
   const missed=clip.s.beats.find(e=>e.frame>last&&e.frame<tick&&tick-e.frame<=2)
   state.f=missed?missed.frame:tick;show()
  }
 }
 requestAnimationFrame(run)
}
function seek(n){
 state.playing=false;state.f=Math.max(0,Math.min(clip.s.n-1,n));show();restart()
}
function toggle(){state.playing=!state.playing;if(state.playing&&state.f===clip.s.n-1)state.f=0;restart()}
const groups=gear.map(g=>[g.name,catalog.filter(s=>s.kind===g.id).map(s=>s.id)])
function makeCard(g){
 const btn=document.createElement('button')
 btn.id='gear-'+g.id;btn.style.setProperty('--gun',g.color)
 const v=document.createElement('canvas');v.width=160;v.height=80
 const t=book(g.id+'-fire'),p=t.get(t.s.h),ctx=v.getContext('2d')
 const scale=[5.4,2.97,3.09,2.58][p.i]
 ctx.translate([82,50,50,44][p.i],[48,53,48,51][p.i]);ctx.scale(scale,scale)
 ctx.rotate(-.10)
 weapon(ctx,{...p,pitch:0,grip:[0,0]})
 btn.innerHTML='<b>'+g.kind+'</b><span>'+g.name+'</span>'
 btn.append(v);$('guns').append(btn)
 btn.onclick=()=>{state.cycle=false;state.playing=true;choose(g.id+'-'+state.id.split('-')[1]);$('nav').scrollTop=0}
}
async function init(){
 await ready;gear.forEach(makeCard)
 const travel=document.createElement('button')
 travel.id='travel';travel.hidden=true
 travel.onclick=()=>{state.playing=true;state.cycle=false;choose(state.id,state.reply==='advance'?'live':'advance',0,false)}
 $('mirror').after(travel)
 if(query.get('travel')==='advance')state.reply='advance'
 for(const [title,ids] of groups){
  let head=document.createElement('h2');head.dataset.kind=script(ids[0]).kind;head.textContent=title;$('nav').append(head)
  for(const id of ids){
   let s=script(id),el=document.createElement('button')
   el.className='item';el.dataset.id=id;el.dataset.kind=s.kind
   el.innerHTML='<b>'+pad(groups.flatMap(x=>x[1]).indexOf(s.id)+1)+'</b>'+s.name+'<i>'+(s.n/60).toFixed(2)+'s</i>'
   el.onclick=()=>{state.playing=true;state.cycle=false;choose(id)}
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
  if(state.cycle){state.playing=true;state.alpha=false;cursor=0;choose(programme[0])}
 }
 $('reset').onclick=()=>{state.speed=1;$('speed').value='1';state.cycle=false;choose(state.id)}
 for(const k of ['alpha','mirror'])$(k).onclick=()=>{state[k]=!state[k];choose(state.id,state.reply,state.f,false)}
 for(const k in state.fx)$(k).onchange=()=>{state.fx[k]=$(k).checked;show();if(k==='impact')restart()}
 window.addEventListener('keydown',e=>{
  if(e.target.matches('select,input'))return
  if(['ArrowLeft','ArrowRight','Space'].includes(e.code)){
   e.preventDefault();if(e.code==='Space')toggle();else seek(state.f+(e.code==='ArrowLeft'?-1:1))
  }
 })
 choose(state.id,state.reply,state.f,false);valid=true;$('wait').remove()
 window.dexRoom={state,book,catalog,gear,programme,draw,cueList,choose,seek}
 run()
}
init().catch(e=>{$('wait').textContent='장면을 불러오지 못했습니다.';console.error(e)})