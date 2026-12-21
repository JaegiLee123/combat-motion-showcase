import {createDuets,scenes as raw,defaultFX} from './duet-stage.js?v=ep13-impact3&build=20261221_092647_codex';
import {scenes as synced,tc,wordAt} from './duet-score.js?v=20261221_092647_codex';
import {captions} from './duet-captions.js?v=20261221_092647_codex';
import {exportTake} from './duet-export.js?v=ep13-impact1&build=20261221_092647_codex';
const $=s=>document.getElementById(s),press=(el,k)=>el.setAttribute('aria-pressed',!!k);
const q=new URLSearchParams(location.search),sync=q.get('raw')!=='1',scenes=sync?synced:raw,pad=n=>String(n).padStart(2,'0');
let lastSub,lastWord;
function syncView(s,f){
 const absolute=s.start+f,word=wordAt(absolute);
 const cue=captions.find(c=>c.id===word?.cue);
 $('tc').textContent=tc(absolute);
 if(cue!==lastSub){
  const panel=$('subtitles');panel.replaceChildren();
  $('cue').textContent=cue?'자막 '+pad(cue.id):'자막 사이';
  if(!cue)panel.textContent='·  ·  ·';
  for(const [text,n,row] of cue?.words||[]){
   const el=document.createElement('button');
   el.dataset.on=n;el.dataset.row=row;el.textContent=text;
   el.title=tc(n);el.disabled=n<s.start||n>=s.end;
   el.onclick=()=>seek(n-s.start);panel.append(el)
  }
  lastSub=cue
 }
 if(word!==lastWord){
  for(const el of $('subtitles').children){
   el.hidden=+el.dataset.row>0&&absolute<cue.words.find(w=>w[2]>0)[1];
   el.setAttribute('aria-current',+el.dataset.on===word?.f)
  }
  for(const el of $('matches').children)el.setAttribute('aria-current',+el.dataset.at+s.start===word?.f);
  lastWord=word
 }
}
const byId=id=>scenes.find(s=>s.id===id)||scenes[0],number=s=>pad(scenes.indexOf(s)+1);
const allFrames=scenes.reduce((sum,s)=>sum+s.count,0),time=n=>(n/60).toFixed(2);
const state={s:byId(q.get('scene')),f:0,play:!q.has('f'),speed:1,match:['kim','pro'].includes(q.get('match'))?q.get('match'):'all',
 fx:{...defaultFX},mirror:false,transparent:false,repeat:q.get('loop')==='1'};
const cx=$('stage').getContext('2d');
let app,stamp=0,acc=0,tm,paused=false;
const playlist=()=>scenes.filter(s=>state.match==='all'||(state.match==='pro')===s.pro);
const toast=text=>{clearTimeout(tm);$('toast').hidden=false;$('toast').textContent=text;tm=setTimeout(()=>$('toast').hidden=true,2400)};
const opts=()=>({...state.fx,mirror:state.mirror,transparent:state.transparent});
function show(){
 const {s,f,fx,transparent,mirror}=state;
 app.render(cx,s.id,f,opts());if(sync)syncView(s,f);
 const mark=s.marks.filter(([n])=>n<=f).at(-1);
 $('position').textContent=`${time(f)} / ${time(s.count)} s  ·  F${f}/${s.count-1}`;
 $('phase').textContent=mark[1];$('seek').value=f;
 for(const el of $('marks').children)el.setAttribute('aria-current',+el.dataset.at===mark[0]);
}
function switches(){
 const all=Object.values(state.fx),on=all.every(Boolean);
 $('fx').textContent=on?'FX ON':all.some(Boolean)?'FX 일부':'FX OFF';
 press($('fx'),on);press($('alpha'),state.transparent);press($('mirror'),state.mirror);
 for(const el of document.querySelectorAll('[data-fx]'))press(el,state.fx[el.dataset.fx]);
 $('repeat').textContent=state.repeat?'장면 반복':'연속 재생';press($('repeat'),state.repeat)
}
function playing(k){
 state.play=k;acc=0;stamp=performance.now();$('play').textContent=k?'Ⅱ':'▶';
 $('play').title=k?'일시정지 (스페이스)':'재생 (스페이스)'
}
function seek(f){playing(false);state.f=Math.min(state.s.count-1,Math.max(0,Math.floor(f)||0));show()}
function offset(n){
 const list=playlist();return list[(list.indexOf(state.s)+n+list.length)%list.length]
}
function urlFor(pause){
 const u=new URL(location.href);u.search='';
 if(!sync)u.searchParams.set('raw','1');
 if(q.get('v'))u.searchParams.set('v',q.get('v'));
 u.searchParams.set('scene',state.s.id);
 if(state.match!=='all')u.searchParams.set('match',state.match);
 if(pause)u.searchParams.set('f',state.f);
 if(state.repeat)u.searchParams.set('loop','1');
 return u
}
function select(id,at=0,run=true,initial=false){
 const s=byId(id);
 if(!playlist().includes(s)){state.match='all';buildList()}
 state.s=s;state.f=Math.max(0,Math.min(s.count-1,parseInt(at)||0));
 const enabled=!(initial&&q.get('fx')==='0');
 state.fx={stretch:enabled,warp:enabled,impact:enabled};
 state.mirror=false;state.transparent=false;
 $('num').textContent=number(s);$('name').textContent=s.title;
 $('source').textContent=`본편 ${s.source} · ${s.count}F`;$('note').textContent=s.note;
 $('seek').max=s.count-1;
 if(sync){
  lastSub=null;lastWord=null;
  $('matches').innerHTML=s.pins.map(p=>`<button data-at="${p.at}" title="본편 ${tc(p.frame)}"><b>${p.word}</b> → ${p.action} <small>F${p.at}</small></button>`).join('')
 }
 const hot=f=>s.events.some(e=>e.f===f);
 $('marks').innerHTML=s.marks.map(([f,t])=>`<button data-at="${f}" class="${hot(f)?'hit':''}"><b>F${f}</b>${t}</button>`).join('');
 $('notches').innerHTML=Array.from(new Set([...s.marks.map(m=>m[0]),...s.events.map(e=>e.f)])).map(f=>`<i class="${hot(f)?'fire':''}" style="left:${100*f/(s.count-1)}%"></i>`).join('');
 const panel=$('list');
 for(const el of panel.querySelectorAll('button')){
  const active=el.dataset.id===s.id;el.setAttribute('aria-current',active);
  if(active){
   const a=el.getBoundingClientRect(),b=panel.getBoundingClientRect();
   if(a.top<b.top||a.bottom>b.bottom)panel.scrollTop+=a.top-b.top-b.height*.43
  }
 }
 if(!initial)history.replaceState(null,'',urlFor(false));
 switches();show();playing(run)
}
function buildList(){
 const list=playlist(),root=$('list');root.replaceChildren();
 for(const el of document.querySelectorAll('[data-match]'))press(el,el.dataset.match===state.match);
 $('counter').textContent=`${list.length}개 · ${time(list.reduce((n,s)=>n+s.count,0))}초`;
 let side=null;
 for(const s of list){
  if(side!==s.pro){
   const group=document.createElement('div');group.className='group';side=s.pro;
   group.textContent=(side?'오타니':'김평균')+' (배트)  ×  김평균 (단검)';root.append(group)
  }
  const el=document.createElement('button');
  el.className='item';el.dataset.id=s.id;
  el.innerHTML=`<canvas width="240" height="135"></canvas><span><strong>${number(s)}  ${s.title}</strong><small>${s.source} · ${time(s.count)}s · ${s.count}F</small></span>`;
  root.append(el);
 }
 const pending=Array.from(root.querySelectorAll('.item'));
 const next=()=>{
  const el=pending.shift();if(!el?.isConnected)return;
  const s=byId(el.dataset.id),thumbnail=sync?(s.events.find(e=>['strip','jam','lift','miss','smash','check','thrust','pass','fall'].includes(e.kind))?.f??0):[84,133,55,58,58,42,54,118,386,28,108,139,62,52,216,219][scenes.indexOf(s)];
  app.render(el.querySelector('canvas').getContext('2d'),s.id,thumbnail,defaultFX);
  if(pending.length)requestAnimationFrame(next)
 };
 requestAnimationFrame(next)
}
function pump(now){
 if(state.play&&!document.hidden){
  acc+=Math.max(0,Math.min(100,now-stamp))*.06*state.speed;
  if(acc>=1){
   state.f+=Math.floor(acc);acc%=1;
   if(state.f>=state.s.count){
    state.f%=state.s.count;
    if(!state.repeat){select(offset(1).id,state.f);requestAnimationFrame(pump);return}
   }
   show()
  }
 }
 stamp=now;requestAnimationFrame(pump)
}
function connect(){
 $('total').textContent=`전용 공방 ${scenes.length}장면 · ${time(allFrames)}초 · 60fps`;
 for(const el of document.querySelectorAll('[data-match]'))el.querySelector('b').textContent=scenes.filter(s=>el.dataset.match==='all'||s.pro===(el.dataset.match==='pro')).length;
 if(!sync){
  $('captions').remove();$('compare').remove();
  $('legend').textContent='원동작은 자막 편집 전의 60fps 공방입니다. 본편 시각은 분과 초로 표시합니다.';
  $('mode').textContent='자막 싱크 보기 ↗';$('mode').href='?'
 }else{
  $('total').textContent='자막 싱크 · '+$('total').textContent;
  $('matches').onclick=e=>{const el=e.target.closest('[data-at]');if(el)seek(+el.dataset.at)}
 }
 $('list').onclick=e=>{const el=e.target.closest('[data-id]');if(el)select(el.dataset.id)};
 $('marks').onclick=e=>{const el=e.target.closest('[data-at]');if(el)seek(+el.dataset.at)};
 for(const el of document.querySelectorAll('[data-match]'))el.onclick=()=>{state.match=el.dataset.match;buildList();select(playlist()[0].id)};
 $('seek').oninput=e=>seek(+e.target.value);
 $('prev').onclick=()=>seek(state.f-1);$('next').onclick=()=>seek(state.f+1);
 $('up').onclick=()=>select(offset(-1).id);$('dn').onclick=()=>select(offset(1).id);
 $('play').onclick=$('stage').onclick=()=>playing(!state.play);
 $('repeat').onclick=()=>{state.repeat=!state.repeat;switches();history.replaceState(null,'',urlFor(!state.play))};
 $('rate').onchange=e=>state.speed=+e.target.value;
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.querySelector('.viewer').requestFullscreen();
 $('mirror').onclick=()=>{state.mirror=!state.mirror;switches();show()};
 $('alpha').onclick=()=>{state.transparent=!state.transparent;switches();show()};
 $('fx').onclick=()=>{const set=!Object.values(state.fx).every(Boolean);for(const k in state.fx)state.fx[k]=set;switches();show()};
 for(const el of document.querySelectorAll('[data-fx]'))el.onclick=()=>{
  const k=el.dataset.fx;state.fx[k]=!state.fx[k];switches();show()
 };
 $('share').onclick=async()=>{
  const url=urlFor(!state.play).href;
  try{await navigator.clipboard.writeText(url);toast(state.play?'장면 재생 링크를 복사했습니다':'현재 프레임 링크를 복사했습니다')}
  catch{window.prompt('링크 복사',url)}
 };
 $('planRows').innerHTML=scenes.map(s=>`<button data-id="${s.id}"><strong>${number(s)}  ${s.title}　·　${time(s.count)}초</strong><span>본편 ${s.source}　/　${s.count}F　/　${s.pro?'오타니':'김평균'} vs 단검 김평균</span><span>${s.note}</span><small>${s.marks.map(([n,t])=>'F'+n+' '+t).join(' → ')}</small></button>`).join('');
 $('plan').onclick=()=>{paused=state.play;playing(false);$('planBox').showModal()};
 $('closePlan').onclick=()=>$('planBox').close();
 $('planBox').onclose=()=>playing(paused);
 $('planRows').onclick=e=>{const el=e.target.closest('button');if(el){paused=true;$('planBox').close();select(el.dataset.id)}};
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||$('planBox').open||e.target.tagName==='SELECT')return;
  const run={Space:'play',ArrowRight:'next',ArrowLeft:'prev',ArrowUp:'up',ArrowDown:'dn'}[e.code];
  if(run){e.preventDefault();$(run).click()}
 });
 for(const key of ['zip','still','json'])$(key).onclick=async()=>{
  playing(false);const text=$('zip').textContent;$('zip').disabled=true;
  try{await exportTake(app,key,state.s,state.f,{...opts(),solo:$('side').value},label=>$('zip').textContent=label)}
  catch(err){console.error(err);toast('저장에 실패했습니다. 다시 시도해 주세요.')}
  finally{$('zip').disabled=false;$('zip').textContent=text}
 }
}
try{
 app=await createDuets(scenes);buildList();connect();select(state.s.id,q.get('f'),state.play,true);
 $('loading').remove();window.duetRoom={...app,state,select,seek,playing};requestAnimationFrame(pump)
}catch(err){$('loading').textContent='공방을 불러오지 못했습니다. 페이지를 새로고침해 주세요.';console.error(err)}
