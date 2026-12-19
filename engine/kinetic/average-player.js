import {sheets,clips,pose,cast,extra,FPS} from './average-motion.js?v=20261219_224021_gemini';
import {paintKim,paintPartner,partner} from './average-art.js?v=20261219_224021_gemini';
import {program,scenes,ready,frame,crowdAt} from './average-stage.js?v=20261219_224021_gemini';
import {inspect} from './average-inspector.js?v=20261219_224021_gemini';
import {advance} from './silver-wear.js?v=20261219_224021_gemini';
const $=id=>document.getElementById(id),ctx=$('stage').getContext('2d');
const query=new URLSearchParams(location.search),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let current=program.find(s=>s.id===query.get('move'))||scenes[0];
let repeat=false,filterName='전체',sectionName='모두';
let playing=!query.has('frame')&&!reduce,pos=0,clock=0,lap=0,last=-1,sequence=false;
const options={boost:!reduce,warp:!reduce,fx:!reduce,bones:query.get('bones')==='1',flip:false,wide:(current.id==='crowd'||current.lineup)&&query.get('wide')==='1',pan:current.id==='crowd'||current.lineup?Math.max(-1,Math.min(1,+query.get('pan')||0)):0,bg:'forest',tired:false,layer:'both'};
const pad=n=>String(n).padStart(3,'0');
const pressed=(el,v)=>el.setAttribute('aria-pressed',String(!!v));
function button(label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b
}
const rows=new Map(),modes=new Map(),groups=new Map();
const filterGroup=s=>s.ape?'실버백':s.group;
const linked=scenes.filter(s=>s.ape),sections=new Map();
const subsection=s=>s.section||(s.id.startsWith('catch')?'잡기':'물기');
function filter(name,sub='모두'){
 filterName=name;sectionName=sub;
 $('sections').hidden=name!=='실버백';$('filters').classList.toggle('paired',name==='실버백');
 groups.forEach((b,k)=>pressed(b,k===name));
 sections.forEach((b,k)=>pressed(b,k===sub));
 rows.forEach((b,s)=>b.hidden=(name!=='전체'&&filterGroup(s)!==name)||(sub!=='모두'&&subsection(s)!==sub));
 $('list').scrollTop=0
}
function branch(s){
 $('pairTools').hidden=!(s.ape||s.relay);$('branches').replaceChildren();
 if(s.relay){
   const t=document.createElement('strong');t.textContent='한 지면 · 100명';
   $('branches').append(t,...[[86,'들림'],[110,'교차'],[133,'착지'],[199,'저지'],[316,'가드'],[457,'주저앉기']].map(([f,k])=>button(k,()=>seek(f))));
 }
 if(!s.ape)return;
 const relatives=linked.filter(v=>v.ape===s.ape);
 const title=document.createElement('strong');
 title.textContent=s.ape.name+'　'+(s.lineup?'100명':'1명');
 $('branches').append(title);
 for(const v of relatives){
   const b=button(v.lineup?(v.id==='vs-standfast'?'100인 가드':v.id==='vs-wave'?'100인 피격':'100인'):relatives.length>1?v.section:'처음부터',()=>select(v));
   if(relatives.length>1)pressed(b,v===s);
   $('branches').append(b)
 }
}
function build(){
 if(location.pathname.endsWith('/marketing/combat-motion-bank/engine/kinetic/average.html')){
   const link=document.createElement('a');
   link.href='../../../../output/pdf/kr_avg_male_motion_52.zip';
   link.download='';link.textContent='단독 52종 내려받기';
   link.style.color='var(--mint)';const combined=link.cloneNode(true);
   combined.href='../../../../output/pdf/kr_avg_male_silverback_57.zip';
   combined.textContent='연동 57종 + 연속 공방 내려받기';
   $('cancel').parentElement.append(link,combined);
   const menu=document.querySelector('nav span'),home=document.createElement('a');
   home.href='../../../../output/pdf/ufc_fighters.ko.html#kr_avg_male';home.textContent='선수 도감 ↗';menu.replaceChildren(home)
 }
 for(const s of scenes.slice(0,4)){
   const b=button(s.name,()=>select(s));modes.set(s,b);$('modes').append(b)
 }
 const relay=scenes.find(s=>s.relay),route=button('100인 연속 공방',()=>{filter('전체');select(relay)});
 route.id='relay';$('modes').append(route);modes.set(relay,route);
 const match=button('실버백 연동 '+linked.length+'종',()=>{filter('실버백');select(linked.find(v=>v.id==='vs-swipe'))});
 $('modes').append(match);match.id='pairs';
 for(const sec of ['모두',...new Set(linked.map(subsection))]){
   const b=button(sec,()=>filter('실버백',sec));$('sections').append(b);sections.set(sec,b)
 }
 for(const k of ['전체','걷기','달리기','쓰러짐','타격','방어','소품','신호','접촉','회피','반응','바닥','회복','연결','실버백']){
   const b=button(k,()=>filter(k));groups.set(k,b);$('filters').append(b)
 }
 const lineup=[...sheets,...scenes.slice(4).filter(s=>!s.ape&&!s.relay),...linked.filter(v=>v.encounter),...linked.filter(v=>!v.encounter)];
 for(const [i,s] of lineup.entries()){
   const b=button('',()=>select(s)),a=document.createElement('canvas');
   b.className='row';a.width=140;a.height=110;
   const box=document.createElement('div'),k=document.createElement('small'),label=document.createElement('strong');
   k.textContent=(i<sheets.length?String(i+1).padStart(2,'0')+'　':'')+(s.ape?'실버백 · '+subsection(s):s.group);label.textContent=s.name;
   box.append(k,label);
   const duration=document.createElement('em');duration.textContent=(s.n/FPS).toFixed(1)+'s';
   b.append(a,box,duration);b.dataset.move=s.id;rows.set(s,b);$('list').append(b);
   const c=a.getContext('2d');
   if(s.ape||s.frames||s.relay)frame(c,s,s.ape?s.thumb??s.keys[2]:s.id==='flyRecover'?44:42,{fx:false,warp:false,boost:false});
   else{
     const g=pose(s.id,s.thumb??s.event??(s.rows?s.keys[Math.floor(s.keys.length*.44)]:0));
     const lying=Math.abs(g.tilt)>=65,zoom=lying?.88:s.air?.54:.63;
     c.translate(70-(lying?g.head[0]*.15:0),lying?80:101);c.scale(zoom,zoom);paintKim(c,g);
   }
 }
 $('count').textContent='단독 '+sheets.length+'  ·  연동 '+linked.length;
 filter('전체');
}
function controls(){
 $('play').textContent=playing?'Ⅱ':'▶';
 $('play').setAttribute('aria-label',playing?'일시 정지':'재생');
 $('camera').hidden=current.id!=='crowd'&&!current.lineup;
 pressed($('pairs'),!!current.ape);pressed($('repeat'),repeat);
 $('layer').value=options.layer;
 $('measure').hidden=!options.bones;
 $('pan').value=options.pan*1000*(options.flip?-1:1);
 pressed($('wide'),options.wide);pressed($('focus'),!options.wide&&!options.pan);
 $('fatigue').hidden=!(current.ape||current.id==='crowd');
 pressed($('tour'),sequence);
 for(const b of document.querySelectorAll('[data-toggle]'))pressed(b,options[b.dataset.toggle]);
 $('fxCount').textContent=(options.bones?0:['boost','warp','fx'].filter(k=>options[k]).length)+'/3';
}
function render(force=false){
 const f=Math.min(current.n-1,Math.floor(pos));
 if(!force&&last===f)return;
 last=f;
 inspect(frame(ctx,current,f,{...options,lap}),options);
 $('scrub').value=f;
 $('counter').textContent=pad(f)+' / '+pad(current.n-1);
 if($('captions').childElementCount){
   $('captions').hidden=['clear','green'].includes(options.bg);
   $('captions').style.direction=options.flip?'rtl':'ltr';
 }
 for(const b of $('keys').children)b.classList.toggle('active',Number(b.dataset.f)===f);
}
function url(paused=false){
 const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('move',current.id);
 if(query.has('v'))u.searchParams.set('v',query.get('v'));
 if(current.id==='crowd'||current.lineup){
   if(options.wide)u.searchParams.set('wide','1');
   else if(options.pan)u.searchParams.set('pan',options.pan)
 }
 if(options.bones)u.searchParams.set('bones','1');
 if(paused)u.searchParams.set('frame',Math.floor(pos));return u
}
function choose(s,f=0,go=true){
 current=s;branch(s);pos=Math.min(Math.max(0,Math.floor(f)||0),s.n-1);lap=clock=0;playing=go;
 $('scrub').max=s.n-1;$('title').textContent=s.name;$('line').textContent=s.line;
 $('captions').replaceChildren();$('captions').hidden=true;
 if(s.group==='나란히'){
   const desc=s.id==='fallen'?['반듯이','옆으로','엎드려']:s.id==='walk'?['평소 걸음','눈치 보기','성큼성큼']:['가벼운 뜀','전력 질주','허둥지둥'];
   desc.forEach((v,i)=>{const b=document.createElement('b');b.textContent='0'+(i+1)+'　'+v;$('captions').append(b)})
 }
 $('keys').replaceChildren();
 for(const f of [...new Set([0,...s.keys])]){
   const b=button('F'+pad(f),()=>seek(f));b.dataset.f=f;$('keys').append(b)
 }
 rows.forEach((b,k)=>pressed(b,s===k));modes.forEach((b,k)=>pressed(b,s===k));
 history.replaceState(null,'',url(!go));
 controls();render(true)
}
function select(s){
 sequence=false;repeat=false;options.tired=false;options.wide=false;options.pan=0;options.layer='both';
 if(s.ape&&filterName==='실버백'&&sectionName!=='모두'&&sectionName!==subsection(s))filter('실버백');
 choose(s,0,true);
 if($('player').getBoundingClientRect().top<0)$('player').scrollIntoView({block:'start'})
}
function seek(f){
 playing=false;pos=Math.min(current.n-1,Math.max(0,f));clock=0;
 render(true);controls();history.replaceState(null,'',url(true))
}
function toggle(){
 if(!playing&&pos>=current.n-1)pos=0;
 playing=!playing;clock=0;controls();history.replaceState(null,'',url(!playing))
}
function tick(ms){
 if(playing&&!document.hidden){
   const dt=clock?Math.min(150,ms-clock)*.06*Number($('rate').value):0;
   pos=current.ape?advance(current.ape,pos,dt,options.tired):pos+dt;
   if(pos>=current.n){
     if(sequence){
       const seq=filterName==='실버백'?linked.filter(s=>sectionName==='모두'||subsection(s)===sectionName):[...sheets,...scenes.slice(4),scenes[2]];
       options.layer='both';options.wide=false;options.pan=0;options.tired=false;
       const s=seq[(seq.indexOf(current)+1)%seq.length];choose(s);
       const b=rows.get(s);
       if(b&&!b.hidden)$('list').scrollTop=b.offsetTop-$('list').offsetTop;
     }else if(current.entry!==current.exit&&!repeat){
       pos=current.n-1;playing=false;controls()
     }else{lap++;pos%=current.n}
   }
   render();clock=ms;
 }else clock=0;
 requestAnimationFrame(tick)
}
async function init(){
 await ready;
 build();choose(current,Number(query.get('frame')),playing);
 if(rows.has(current)){
   filter(filterGroup(current));
   const active=rows.get(current);
   $('list').scrollTop=active.offsetTop-$('list').offsetTop
 }
 $('loader').hidden=true;
 const camera=(pan,wide)=>{
   options.pan=pan;options.wide=wide;controls();render(true);history.replaceState(null,'',url(!playing))
 };
 $('pan').oninput=e=>camera(+e.target.value/1000*(options.flip?-1:1),false);
 $('wide').onclick=()=>camera(0,true);
 $('focus').onclick=()=>camera(0,false);
 $('coords').parentElement.ontoggle=()=>render(true);
 $('play').onclick=$('stage').onclick=toggle;
 $('scrub').oninput=e=>seek(+e.target.value);
 $('prev').onclick=()=>seek(Math.floor(pos)-1);$('next').onclick=()=>seek(Math.floor(pos)+1);
 $('top').onclick=()=>{filter('전체');if(matchMedia('(max-width:865px)').matches)$('player').scrollIntoView()};
 $('tour').onclick=()=>{sequence=!sequence;if(sequence){if(filterName!=='실버백')filter('전체');if(!playing)toggle()}controls()};
 $('repeat').onclick=()=>{repeat=!repeat;if(repeat){sequence=false;if(!playing)toggle()}controls()};
 $('layer').onchange=e=>{options.layer=e.target.value;render(true)};
 $('bg').onchange=e=>{options.bg=e.target.value;render(true)};
 $('full').hidden=!document.fullscreenEnabled;
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('player').requestFullscreen();
 $('copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(url(!playing).href);$('copy').textContent='복사됨';setTimeout(()=>$('copy').textContent='링크 복사',1400)}
   catch{prompt('동작 링크',url(!playing).href)}
 };
 for(const b of document.querySelectorAll('[data-toggle]'))b.onclick=()=>{
   const k=b.dataset.toggle;options[k]=!options[k];controls();render(true);history.replaceState(null,'',url(!playing))
 };
 document.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.target.matches('button,summary,select,input'))return;
   if(e.key===' '){toggle();e.preventDefault()}
   if(['ArrowRight','ArrowLeft'].includes(e.key)){seek(Math.floor(pos)+(e.key==='ArrowRight'?1:-1));e.preventDefault()}
 });
 document.addEventListener('visibilitychange',()=>clock=0);
 const {install}=await import('./average-export.js?v=20261219_224021_gemini');
 install($,()=>({s:current,f:Math.floor(pos),o:{...options},pause:()=>seek(Math.floor(pos))}));
 window.average={sheets,scenes,clips,program,pose,cast,extra,paintKim,paintPartner,partner,crowdAt,frame,options,
   select:id=>select(program.find(s=>s.id===id)),seek,get state(){return {id:current.id,f:last,lap,playing}}};
 requestAnimationFrame(tick)
}
init().catch(err=>{$('loader').hidden=false;$('loader').textContent='동작을 읽지 못했습니다. 새로고침해 주세요.';console.error(err)})

