export function mount(room,{catalog,lookup,programme,book,groups,draw,ready,defaultFX,unlock,trigger,cues,wave},preview){
const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q));
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
const ic={
 play:'M6 3v18l15-9Z',pause:'M5 4h5v16H5zm9 0h5v16h-5z',
 prev:'M5 4h2v16H5zm14 0L8 12l11 8z',next:'M17 4h2v16h-2zm-12 0v16l11-8z',
 full:'M3 3h7v2H5v5H3zM14 3h7v7h-2V5h-5zM3 14h2v5h5v2H3zm16 0h2v7h-7v-2h5z',
 sound:'M2 9h4l6-5v16l-6-5H2zm13 0 1-2q5 5 0 10l-1-2q3-3 0-6zm3-4 1-2q8 9 0 18l-1-2q6-7 0-14z',
 quiet:'M2 9h4l6-5v16l-6-5H2zm13 0 1.5-1.5L19 10l2.5-2.5L23 9l-2.5 2.5 2.5 2.5-1.5 1.5L19 13l-2.5 2.5L15 14l2.5-2.5z'
};
const url=new URLSearchParams(location.search),entry=lookup(url.get('move')||url.get('skill'));
const temporary=['outcome','fx','frame','view'].some(k=>url.has(k));
const ctx=$('screen').getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const defaults=()=>({stretch:!reduced,warp:!reduced,impact:!reduced});
const state={id:(entry||catalog[0]).id,group:'전체',mode:'auto',view:'both',mirror:false,sound:false,
 tour:url.has('tour')?url.get('tour')==='1':!entry,playing:!url.has('frame')&&!reduced,speed:1,f:0,fx:defaults()};
const manual={fx:defaults(),view:'both'};
if(temporary){
 if(['guard','yield','evade'].includes(url.get('outcome')))state.mode=url.get('outcome');
 if(url.get('fx')==='0')for(const k in state.fx)state.fx[k]=false;
 if(['solo','silhouette'].includes(url.get('view')))state.view=url.get('view');
}
const press=(e,on)=>e.setAttribute('aria-pressed',String(on));
let clip,events,clock,elapsed=0,last=-1,dirty=true;
function options(){return {...state.fx,solo:state.view==='solo',silhouette:state.view==='silhouette',mirror:state.mirror}}
function render(){
 draw(ctx,clip,state.f,options());
 $('counter').textContent=String(state.f).padStart(3,'0')+' / '+String(clip.s.n-1).padStart(3,'0')+' F';
 $('scrub').value=state.f;$('scrub').style.setProperty('--progress',state.f/(clip.s.n-1)*100+'%');
 dirty=false
}
function update(){
 $('play').innerHTML=svg(state.playing?ic.pause:ic.play);
 $('sound').innerHTML=svg(state.sound?ic.sound:ic.quiet);press($('sound'),state.sound);press($('tour'),state.tour);
 $('bug').hidden=!state.tour;
 for(const e of all('[data-mode]'))press(e,state.mode===e.dataset.mode);
 for(const e of all('[data-view]'))press(e,e.dataset.view==='mirror'?state.mirror:state.view===e.dataset.view);
 for(const e of all('[data-fx]'))press(e,state.fx[e.dataset.fx]);
 $('fxAll').textContent=Object.values(state.fx).some(Boolean)?'모두 끄기':'모두 켜기';
 $('decision').hidden=!clip.s.choice||state.view==='solo';
 for(const row of all('.item')){row.classList.toggle('active',row.dataset.id===state.id);press(row,row.dataset.id===state.id)}
 dirty=true
}
function path(share=false){
 const a=new URL(location.href);a.search='';a.hash='';
 if(!state.tour||share)a.searchParams.set('move',state.id);
 if(share&&!state.playing)a.searchParams.set('frame',state.f);
 if(share&&state.mode!=='auto')a.searchParams.set('outcome',state.mode);
 if(share&&state.view!=='both')a.searchParams.set('view',state.view);
 if(share&&!Object.values(state.fx).some(Boolean))a.searchParams.set('fx','0');
 return a.href
}
function load(f=0){
 clip=book(state.id,state.mode);events=cues(clip);
 const s=clip.s;
 state.f=Math.max(0,Math.min(s.n-1,Math.floor(f)||0));last=state.f-1;
 $('scrub').max=s.n-1;$('name').textContent=s.name;$('desc').textContent=s.text;
 $('bug').children[0].textContent=String(programme.indexOf(s.id)+1).padStart(2,'0');
 $('bug').children[1].textContent=s.name;
 $('mark').hidden=!s.h;$('mark').style.left=100*s.h/(s.n-1)+'%';
 update();render()
}
function choose(id,tour=false,auto=false){
 Object.assign(state,{id,tour,mode:'auto',view:manual.view,fx:{...manual.fx},playing:true});
 if(!auto){clock=null;elapsed=0}
 load();history.replaceState(null,'',path());
 const a=document.querySelector('.item.active');
 if(a&&auto){
  const r=a.getBoundingClientRect(),b=$('list').getBoundingClientRect();
  if(r.top<b.top||r.bottom>b.bottom)$('list').scrollTop+=r.top-b.top-80
 }
}
function pauseAt(f){
 state.playing=false;elapsed=0;last=state.f=Math.max(0,Math.min(clip.s.n-1,f));update();render()
}
function tick(now){
 const delta=clock==null?0:Math.min(110,now-clock);clock=now;
 if(state.playing&&!document.hidden){
  elapsed+=delta*.06*state.speed;
  const frames=Math.floor(elapsed);elapsed-=frames;
  state.f+=frames;
  if(state.f>=clip.s.n){
   const extra=state.f-clip.s.n;
   if(state.tour)choose(programme[(programme.indexOf(state.id)+1)%programme.length],true,true);
   state.f=extra;last=-1
  }
  if(state.sound&&state.view!=='silhouette')for(const [f,k,g]of events)if(f>last&&f<=state.f)trigger(k,g);
  if(last!==state.f||dirty)render();last=state.f
 }else if(dirty)render();
 requestAnimationFrame(tick)
}
const previews=new Map();
function thumbnail(s,node){
 const dest=node.getContext('2d');dest.imageSmoothingEnabled=false;
 if(previews.has(s.id)){dest.drawImage(previews.get(s.id),0,0);return}
 const film=document.createElement('canvas');film.width=480;film.height=270;
 const sample=book(s.id),f=preview?.(s)??(s.id==='disarm-drop'?47:s.id==='down'?125:s.id==='walk'?8:s.id==='run'?30:s.h||Math.floor(s.n*.25));
 draw(film.getContext('2d'),sample,f,{impact:false,stretch:false,warp:false});
 if(preview){
  dest.drawImage(film,78,45,313,198,0,0,node.width,node.height)
 }else if(['idle','walk','run'].includes(s.kind)){
  const cx=s.kind==='idle'?219:210;
  dest.drawImage(film,cx-152,47,304,194,0,0,node.width,node.height)
 }else{
  const x=s.h&&s.kind!=='down'?103:128;
  dest.drawImage(film,x,47,480-2*x,193,0,0,node.width,node.height)
 }
 previews.set(s.id,node)
}
let queue=0;
function fill(){
 const tab=state.group;for(const e of all('[data-tab]'))press(e,e.dataset.tab===tab);
 const list=$('list');list.replaceChildren();const cards=[];
 for(const s of catalog.filter(k=>tab==='전체'||k.group===tab)){
  const e=document.createElement('button');e.className='item';e.dataset.id=s.id;
  e.innerHTML='<canvas width="160" height="102" aria-hidden="true"></canvas><span><b>'+s.name+'</b><small>'+s.group+'　·　'+s.n+' F</small></span>';
  e.onclick=()=>choose(s.id);list.append(e);cards.push([s,e.firstChild])
 }
 list.scrollTop=0;update();const generation=++queue;
 const advance=()=>{if(queue!==generation||!cards.length)return;thumbnail(...cards.shift());requestAnimationFrame(advance)};
 advance()
}
async function start(){
 await ready;
 for(const key of ['prev','next','full'])$(key).innerHTML=svg(ic[key]);
 $('loading').hidden=true;
 for(const group of ['전체',...groups]){
  const e=document.createElement('button');e.dataset.tab=group;
  e.textContent=group.split('과 ')[0].replace('대표 동작','대표').replace('대치와 이동','이동');
  e.onclick=()=>{state.group=group;fill()};$('tabs').append(e)
 }
 load(+url.get('frame'));fill();
 $('play').onclick=()=>{state.playing=!state.playing;clock=null;update()};
 $('screen').onclick=()=>$('play').click();
 $('prev').onclick=()=>pauseAt(state.f-1);$('next').onclick=()=>pauseAt(state.f+1);
 $('scrub').oninput=e=>pauseAt(+e.target.value);
 $('speed').onchange=e=>state.speed=+e.target.value;
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('player').requestFullscreen?.();
 $('sound').onclick=async()=>{await unlock();state.sound=!state.sound;update()};
 $('tour').onclick=()=>{if(!state.tour){state.group='전체';fill()}choose(state.id,!state.tour)};
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(path(true));$('copy').textContent='복사됨';setTimeout(()=>$('copy').textContent='링크 복사',1400)}
  catch{prompt('공유 링크',path(true))}
 };
 for(const e of all('[data-mode]'))e.onclick=()=>{state.mode=e.dataset.mode;load(state.playing?0:state.f)};
 for(const e of all('[data-view]'))e.onclick=()=>{
  if(e.dataset.view==='mirror')state.mirror=!state.mirror;
  else manual.view=state.view=e.dataset.view;
  update()
 };
 for(const e of all('[data-fx]'))e.onclick=()=>{const k=e.dataset.fx;manual.fx[k]=state.fx[k]=!state.fx[k];update()};
 $('fxAll').onclick=()=>{const v=!Object.values(state.fx).some(Boolean);for(const k in state.fx)manual.fx[k]=state.fx[k]=v;update()};
 document.addEventListener('keydown',e=>{
  if(e.target.matches('input,select,textarea')||e.metaKey||e.ctrlKey)return;
  const k={ArrowLeft:'prev',ArrowRight:'next',Space:'play'}[e.code];
  if(k){e.preventDefault();$(k).click()}
 });
 window[room]={catalog,programme,book,draw,choose,state,pauseAt,cues,wave,render};
 requestAnimationFrame(tick)
}
start().catch(e=>{$('loading').innerHTML='<button onclick="location.reload()">원화 다시 불러오기</button>';console.error(e)});

}
