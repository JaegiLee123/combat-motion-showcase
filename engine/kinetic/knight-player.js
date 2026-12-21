import {pixelPreview} from '../face-sampling.js?v=20261221_092647_codex';
import {battlements,stones} from './knight-stage.js?v=20261221_092647_codex';
import {loadKnight,idle,layout,faces,byId,clips as swordClips,shieldClips,halberdClips} from './knight-assets.js?v=20261221_092647_codex';
import {strikes} from './knight-score.js?v=20261221_092647_codex';
import {foley} from './knight-sound.js?v=20261221_092647_codex';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const on=key=>params.get(key)==='1',pad=n=>String(n).padStart(3,'0');
const pressed=(el,value)=>el.setAttribute('aria-pressed',String(value));
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d');
const bank=loadKnight(),{context:stage,present}=pixelPreview($('actor')),canvas=stage.canvas,sound=foley();
const face=Object.hasOwn(faces,params.get('face'))?params.get('face'):null;
const key=params.get('move')||params.get('skill');
const initial=Object.hasOwn(byId,key)?byId[key]:idle;
const kits={longsword:swordClips,shield:shieldClips,halberd:halberdClips};
const kitName=s=>s.kit||'longsword';
const first=!initial.kit&&['shield','halberd'].includes(params.get('kit'))?byId[params.get('kit')+'-'+initial.id]:initial;
let clips=kits[kitName(first)];
const state={clip:first,f:Math.max(0,Math.min(first.count-1,Math.trunc(+params.get('frame')||0))),
  play:!params.has('frame')&&!matchMedia('(prefers-reduced-motion: reduce)').matches,speed:1,
  fx:params.get('fx')!=='0',boost:params.get('boost')!=='0',impact:params.get('impact')!=='0',warp:params.get('warp')!=='0',
  reply:['guard','evade'].includes(params.get('outcome'))?params.get('outcome'):'yield',
  tour:on('tour'),open:on('open')||!!face,face,trio:on('trio'),flip:on('flip'),clear:on('clear')};
let last=0,elapsed=0,cell=make(layout.width,layout.height);
const options=()=>({open:state.open,face:state.open?state.face:null,flip:state.flip,fx:state.fx,
  boost:state.boost,impact:state.impact,warp:state.warp,reply:state.reply});
const formation=[[69,149],[282,77],[495,0]];
const positions=new Map();
// Net displacement stays in the sprites. Only preview playback follows it.
const travel=new Map();
function pan(s,f){
  if(!travel.has(s.id)){
    const dx=['rise','fall','idle'].includes(s.action||s.id)?0:bank.at(s,s.count-1).hip[0]-bank.at(s,0).hip[0];
    travel.set(s.id,Math.round(dx));
  }
  const t=f/(s.count-1);
  return Math.round(travel.get(s.id)*t*t*(3-2*t));
}
function camera(s){
  if(positions.has(s.id))return positions.get(s.id);
  const L=bank.layoutFor(s),[x,y]=L.pivot;
  if(['rise','fall'].includes(s.action||s.id))return s.kit==='halberd'?{w:558,center:213,pitch:503}:{w:528,center:224,pitch:470};
  let left=999,right=0,top=y;
  for(let f=0;f<s.count;f+=2){
    const p=bank.at(s,f),offset=pan(s,f);
    for(const q of [p.head,p.hip,p.blade.point,p.blade.pommel,...p.hands,...p.feet,...(p.shield?.rim||[]),...(p.pole?[p.pole.edge,p.pole.hook,p.pole.toe,p.pole.heel]:[])]){
      const border=q===p.blade.point?18:38;
      left=Math.min(left,q[0]-border-offset);
      right=Math.max(right,q[0]+border-offset);top=Math.min(top,q[1]-border);
    }
  }
  if(s.events.length)right=Math.max(452,Math.min(L.width,right+52),...s.events.map(e=>{
    const q=bank.frameInfo(s,e.frame).contact;
    if(e.kind==='canopy')top=Math.min(top,q[1]-73);
    return q?Math.min(575,q[0]+85)-Math.min(0,travel.get(s.id)):0;
  }));
  const w=Math.ceil(Math.max(432,(y-top+16)*432/222,right-left+52));
  const center=Math.round(x+(w-left-right)/2);
  const v={w,center,pitch:Math.ceil(right-left+25)};
  positions.set(s.id,v);return v;
}
function shadows(p,pivot,ox,y){
  const sx=flipX=>ox+(flipX-pivot[0])*(state.flip?-1:1);
  function shadow(x,w,h,alpha){
    stage.fillStyle='rgba(5,10,22,'+alpha+')';stage.beginPath();
    stage.ellipse(x,y,w,h,0,0,2*Math.PI);stage.fill();
  }
  shadow(sx(p.hip[0]-24*(p.prone||0)),79+30*(p.prone||0),6,.36);
  for(let i=0;i<2;i++){
    const [a,b]=p.feet[i];shadow(sx(a+(i?8:4)),24,2.4,.61*Math.max(0,1-(pivot[1]-b)/24));
  }
}
function draw(){
  const {trio,flip,f,open,clip:s}=state,idling=s.loop;
  const l=bank.layoutFor(s),moving=pan(s,f);
  const pole=s.kit==='halberd';
  const cam=state.tour?(pole?{w:638,center:191,pitch:580}:{w:590,center:194,pitch:564}):idling?{w:432,center:pole?146:161}:camera(s);
  const w=trio?idling&&!state.tour?(pole?871:680):cam.pitch*3+24:cam.w;
  const h=Math.round(w*248/432),y=Math.round(h*222/248);
  if(canvas.width!==w){canvas.width=w;canvas.height=h}
  if(cell.canvas.width!==l.width)cell=make(l.width,l.height);
  stage.imageSmoothingEnabled=false;stage.clearRect(0,0,w,h);
  const pivot=flip?l.width-l.pivot[0]:l.pivot[0];
  const middle=cam.center+(w-cam.w)/2;
  const team=trio?idling&&!state.tour?(pole?formation.map(([x,k],i)=>[x+61*i,k]):formation):[[middle-cam.pitch,-12],[middle,-6],[middle+cam.pitch,0]]:[[cam.center,0]];
  if(!state.clear&&(state.tour||travel.get(s.id)))stones(stage,w,h,y,flip?-moving:moving,Math.abs(travel.get(s.id)));
  let p;
  for(const [offset,delay] of team){
    const x=Math.round(flip?w-offset+moving:offset-moving);
    const tail=Math.min(1,(s.count-1-f)/Math.min(s.count*.38,30));
    const local=idling&&!state.tour?f+delay:Math.max(0,Math.round(f+delay*tail));
    p=bank.paint(cell,s,local,{...options(),training:!state.clear,recital:state.tour||!!travel.get(s.id)});
    if(!state.clear)shadows(p,l.pivot,x,y);
    stage.drawImage(cell.canvas,x-pivot,y-l.pivot[1]);
  }
  present();
  const phase=s.steps.findLast(([start])=>start<=f);
  const pass=s.events.some(e=>e.frame===phase[0]&&strikes.has(e.kind));
  $('phase').textContent=pass&&state.reply==='evade'?'통과':phase[1];
  $('counter').textContent=pad(f)+' / '+pad(s.count-1);
  $('frame').value=f;
  $('currentFace').textContent=open?faces[p.face]:'투구 닫힘';
  for(const btn of $('events').children)btn.setAttribute('aria-current',String(+btn.dataset.start===phase[0]));
}
function sync(){
  $('stage').classList.toggle('checker',state.clear);
  $('visor').textContent=state.open?'바이저 닫기':'바이저 열기';
  for(const [button,key] of [['visor','open'],['flip','flip'],['mat','clear'],['trio','trio']])pressed($(button),state[key]);
  pressed($('tour'),state.tour);$('tour').textContent=state.tour?'이어 보는 중':'이어 보기';
  pressed($('auto'),!state.face);
  $('fx').textContent=state.fx?'FX ON':'FX OFF';pressed($('fx'),state.fx);
  for(const key of ['boost','warp','impact']){
    pressed($(key),state.fx&&state[key]);
    $(key).disabled=!state.fx;
  }
  $('reply').value=state.reply;
  $('reply').hidden=!state.clip.events.some(e=>strikes.has(e.kind));
  $('fx').hidden=$('boost').hidden=$('impact').hidden=$('warp').hidden=!state.clip.effects;
  for(const btn of $('faces').children)pressed(btn,btn.dataset.face===(state.open?state.face:'closed'));
  draw();
}
function playing(active){
  state.play=active;last=performance.now();elapsed=0;
  $('play').textContent=active?'Ⅱ':'▶';$('play').setAttribute('aria-label',active?'일시 정지':'재생');
}
function seek(f){playing(false);const n=state.clip.count;state.f=(Math.floor(f)%n+n)%n;draw()}
function tick(now){
  if(state.play&&!document.hidden){
    elapsed+=Math.max(0,Math.min(160,now-last))*state.speed*layout.fps/1000;
    if(elapsed>=1){
      const jump=Math.floor(elapsed);elapsed-=jump;
      const prev=state.f,s=state.clip;
      state.f=(state.f+jump)%s.count;
      if(state.f<prev&&state.tour){
        const seq=filtered(),next=seq[(seq.indexOf(s)+1)%seq.length];
        choose(next.id,state.f,true);
      }else if(state.f<prev&&['rise','fall'].includes(s.action||s.id)){
        choose((s.kit?s.kit+'-':'')+((s.action||s.id)==='rise'?'fall':'rise'),state.f,true);
      }else{
        sound.play(s,prev,state.f,state.reply);draw();
      }
    }
  }
  last=now;requestAnimationFrame(tick);
}
function setFace(id){
  state.open=id!=='closed';state.face=state.open?id:null;sync();
}
for(const [key,name] of [['closed','닫힘'],...Object.entries(faces)]){
  const btn=document.createElement('button');btn.dataset.face=key;
  btn.append(bank.tile(key),document.createTextNode(name));
  btn.onclick=()=>setFace(key);$('faces').append(btn);
}
function choose(id,f=0,chain=false){
  const s=byId[id];
  if(!s)return;
  if(s.kit!==state.clip.kit)setList(s);
  if(!chain||state.tour){
    Object.assign(state,{fx:true,boost:true,warp:true,impact:true,reply:'yield'});
  }
  state.clip=s;state.f=f;
  if($('group').value&&$('group').value!==s.group)$('group').value='';
  const url=new URL(location.href);
  url.search='';url.searchParams.set('move',s.id);if(state.tour)url.searchParams.set('tour','1');
  if($('group').value)url.searchParams.set('group',$('group').value);
  history.replaceState(null,'',url);
  describe();playing(true);
  if(!chain&&innerWidth<=800)document.querySelector('.editor').scrollIntoView({block:'start'});
}
function describe(){
  const s=state.clip,l=bank.layoutFor(s);
  $('name').textContent=s.name;$('ord').textContent=String(clips.indexOf(s)+1).padStart(2,'0');
  $('frame').max=s.count-1;$('secs').textContent=(s.count/60).toFixed(2)+' s';
  $('description').textContent=s.description||'양발을 고정하고 두 손으로 검을 겨눈다. 호흡에 따라 검끝이 조금씩 움직인다.';
  $('spec').textContent='한 칸 '+l.width+' × '+l.height+' px · '+l.columns+'열 '+Math.ceil(s.count/l.columns)+'행';
  $('events').replaceChildren();$('marks').replaceChildren();
  for(const [frame,phase] of s.steps){
    const hit=s.events.some(e=>e.frame===frame);
    if(phase==='관성')continue;
    const btn=document.createElement('button');btn.textContent=hit||s.kit==='halberd'&&phase==='당기기'?phase+' F'+frame:phase;btn.dataset.start=frame;
    btn.dataset.hit=hit;btn.title='F'+pad(frame);btn.onclick=()=>seek(frame);$('events').append(btn);
    const mark=document.createElement('i');mark.style.left=100*frame/(s.count-1)+'%';if(hit)mark.className='hit';$('marks').append(mark);
  }
  list();sync();
}
const buttons=new Map();
function setList(s){
  const kit=kitName(s),group=$('group').value;
  clips=kits[kit];
  for(const k in kits)pressed($(k),kit===k);
  $('total').textContent='동작 '+clips.length+'종';
  const item={halberd:'할버드',shield:'한손검과 방패',longsword:'양손 롱소드'}[kit];
  $('actor').setAttribute('aria-label',item+'를 장비한 중세 기사');
  document.title='중세 기사 · '+item+' 모션 뱅크';
  $('group').replaceChildren(new Option('전체 동작',''));
  for(const name of new Set(clips.map(q=>q.group)))
    $('group').add(new Option(name+' · '+clips.filter(q=>q.group===name).length,name));
  if(group===s.group)$('group').value=group;
}
function switchKit(kit){
  if(typeof kit==='boolean')kit=kit?'shield':'longsword';
  const prev=state.clip;
  if(kit===kitName(prev)||!Object.hasOwn(kits,kit))return;
  const paired=kits[kit].find(s=>(s.action||s.id)===(prev.action||prev.id));
  const target=paired||kits[kit][0];
  if(!paired)state.f=0;
  setList(target);state.clip=target;
  describe();history.replaceState(null,'',link());
}
for(const key in kits)$(key).onclick=()=>switchKit(key);
setList(first);
if(params.get('group')===first.group)$('group').value=first.group;
const filtered=()=>clips.filter(s=>!$('group').value||s.group===$('group').value);
function list(){
  const visible=filtered(),nav=$('clips');nav.replaceChildren();$('clipCount').textContent=visible.length+'종';
  let lastGroup;
  for(const s of visible){
    if(s.group!==lastGroup){const h=document.createElement('h3');h.textContent=s.group;nav.append(h);lastGroup=s.group}
    const btn=buttons.get(s.id);pressed(btn,state.clip===s);nav.append(btn);
  }
  const b=buttons.get(state.clip.id);
  if(nav.contains(b))nav.scrollTop=Math.max(0,b.offsetTop-nav.offsetTop-nav.clientHeight*.38);
}
function neighbour(dir){
  const options=filtered(),i=options.indexOf(state.clip);
  choose(options[i<0?0:(i+dir+options.length)%options.length].id);
}
const all=[...clips,...Object.values(kits).filter(list=>list!==clips).flat()];
for(const s of all){
  const btn=document.createElement('button');btn.className='clip';btn.dataset.id=s.id;
  const thumb=make(136,96);
  const text=document.createElement('span'),small=document.createElement('small');small.className='frames';
  small.textContent=s.count+' F';text.append(s.name,small);btn.append(thumb.canvas,text);
  buttons.set(s.id,btn);btn.onclick=()=>choose(s.id);
}
function thumbnails(i=0){
  const s=all[i],l=bank.layoutFor(s),c=make(l.width,l.height);
  const dest=buttons.get(s.id).querySelector('canvas').getContext('2d');
  const f=s.focus||0,p=bank.paint(c,s,f,{fx:true});
  const pole=!!p.pole,w=pole?416:312,x=Math.max(0,Math.min(l.width-w,p.hip[0]-116));
  dest.drawImage(c.canvas,x,l.pivot[1]-(pole?284:216),w,pole?294:222,0,0,136,96);
  if(i+1<all.length)requestAnimationFrame(()=>thumbnails(i+1));
}
$('group').onchange=()=>{
  if(state.tour&&!filtered().includes(state.clip))choose(filtered()[0].id);
  else list();
};
$('tour').onclick=()=>{
  state.tour=!state.tour;
  if(state.tour)choose(filtered().includes(state.clip)?state.clip.id:filtered()[0].id);
  else{history.replaceState(null,'',link());sync()}
};
$('movePrev').onclick=()=>neighbour(-1);$('moveNext').onclick=()=>neighbour(1);
for(const key of ['fx','boost','impact','warp'])$(key).onclick=()=>{state[key]=!state[key];sync()};
$('reply').onchange=e=>{state.reply=e.target.value;draw()};
$('audio').onclick=()=>{
  const on=sound.toggle();pressed($('audio'),on);$('audio').textContent=on?'효과음 켬':'효과음 끔';
};
$('auto').onclick=()=>setFace(null);
$('visor').onclick=()=>setFace(state.open?'closed':null);
for(const [id,field] of [['flip','flip'],['trio','trio'],['mat','clear']]){
  $(id).onclick=()=>{state[field]=!state[field];sync()};
}
$('actor').onclick=$('play').onclick=()=>playing(!state.play);
$('prev').onclick=()=>seek(state.f-1);$('next').onclick=()=>seek(state.f+1);
$('frame').oninput=e=>seek(+e.target.value);
$('speed').onchange=e=>{state.speed=Number(e.target.value)};
document.addEventListener('keydown',e=>{
  if(e.target.matches('select,input')||e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();neighbour(e.key==='ArrowDown'?1:-1)}
  if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();playing(!state.play)}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(state.f+(e.key==='ArrowRight'?1:-1))}
});
function link(){
  const u=new URL(location.href);u.search='';u.searchParams.set('move',state.clip.id);
  for(const k of ['fx','boost','warp','impact'])if(!state[k])u.searchParams.set(k,'0');
  if(state.reply!=='yield')u.searchParams.set('outcome',state.reply);
  for(const k of ['open','trio','flip','clear','tour'])if(state[k])u.searchParams.set(k,'1');
  if($('group').value===state.clip.group)u.searchParams.set('group',state.clip.group);
  if(state.face)u.searchParams.set('face',state.face);
  if(!state.play)u.searchParams.set('frame',state.f);
  return u.href;
}
$('share').onclick=async()=>{
  const url=link();
  try{await navigator.clipboard.writeText(url);$('share').textContent='복사 완료';setTimeout(()=>$('share').textContent='링크 복사',1500)}
  catch{prompt('이 주소를 복사하세요',url)}
};
const png=canvas=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG 생성 실패'))));
async function save(id){
  const opt=options(),f=state.f,s=state.clip,l=bank.layoutFor(s);
  const name='knight-'+(s===idle?'':s.id+'-')+(opt.open?opt.face||'open':'closed')+(opt.flip?'-left':'-right');
  const btn=$(id);btn.disabled=true;
  try{
    $('message').textContent='에셋 준비 중…';
    await new Promise(r=>setTimeout(r,24));
    let data,file;
    if(id==='meta'){
      data=new Blob([JSON.stringify(bank.manifest(s,opt))],{type:'application/json'});file=name+'.json';
    }else if(id==='single'){
      const dst=make(l.width,l.height);bank.paint(dst,s,f,opt);data=await png(dst.canvas);file=name+'-F'+pad(f)+'.png';
    }else if(id==='heads'){
      data=await png(bank.expressions(opt.flip));file='knight-faces.png';
    }else{
      data=await png(bank.sheet(s,opt));file=name+'-'+(s===idle?'idle':'sheet')+'.png';
    }
    const url=URL.createObjectURL(data);
    Object.assign(document.createElement('a'),{download:file,href:url}).click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);$('message').textContent=file;
  }catch(e){$('message').textContent=e.message}
  finally{btn.disabled=false}
}
for(const id of ['sheet','single','meta','heads'])$(id).onclick=()=>save(id);
battlements($('ring'));describe();thumbnails();playing(state.play);$('loading').hidden=true;
window.knightRoom={bank,state,seek,playing,draw,sync,choose,link,layout,formation,switchKit,get catalog(){return clips}};
requestAnimationFrame(tick);
