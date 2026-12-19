import {loadPlayer,MOVE} from '../player.js?v=20261219_224021_gemini';
import {currentSkillId,entryTrackId,ROUTES,routeName} from '../skill-library.js?v=20261219_224021_gemini';
import {BASE_IDS,DEFAULTS} from '../wardrobe.js?v=20261219_224021_gemini';
import {signatureId,signatureNames,FIRST_SIGNATURE_FACE} from '../signature-looks.js?v=20261219_224021_gemini';
import {idleFrameRate} from '../idle-pose.js?v=20261219_224021_gemini';
import {duelFaces} from '../silverback-duel.js?v=20261219_224021_gemini';
import {fightId,fightMove,fightFrameFor,mergeFightDraft} from '../duel-sequence.js?v=20261219_224021_gemini';
import {splitTrackId,specialTrackId} from './special.js?v=20261219_224021_gemini';
import {boxingGuards} from './boxing-guards.js?v=20261219_224021_gemini';
import {isMountedTrack,mountedFrame,poundingTrack,splashFrames} from './pounding-timeline.js?v=20261219_224021_gemini';
import {chestTiming,chestTrack} from './chest-timeline.js?v=20261219_224021_gemini';
import {detailParts} from '../fighter-pixels.js?v=20261219_224021_gemini';
import {addRangeKeys,applyPoseFrame,editAt,expandLayers,getTrack,keyEditAt,layerLabels,poseDifference,publishedCel,readPoseTrack,saveTrack,setRangeBlend} from './runtime.js?v=20261219_224021_gemini';
import {applyDepthRange,clearRange,copyPart,overrideChannel,pastePartRange,setFlipRange,setSizeRange} from './range-edits.js?v=20261219_224021_gemini';
import {createPoseStage} from './stage.js?v=20261219_224021_gemini';
import {icon} from './icons.js?v=20261219_224021_gemini';

const $=id=>document.getElementById(id);
const copy=structuredClone;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const clean=n=>Math.round(n*100)/100;
const fmt=f=>'F '+String(f).padStart(3,'0');
document.querySelectorAll('[data-icon]').forEach(el=>el.replaceWith(icon(el.dataset.icon)));
const jointNames={move:'선수 전체',head:'머리',hip:'몸통',shoulders:'어깨',elbows:'팔꿈치',hands:'손목 · 글러브',roots:'골반',knees:'무릎',feet:'발'};
const sizeNames={head:'머리',hip:'몸통',shoulders:'위팔',elbows:'아래팔',hands:'글러브',roots:'허벅지',knees:'정강이',feet:'발'};
const partNames={...sizeNames,shoulders:'팔 전체',elbows:'아래팔과 손',roots:'다리 전체',knees:'정강이와 발'};
const groups=['basic',...ROUTES];
const groupTitle=id=>id==='basic'?'기본 자세':routeName(id);
const st={id:'armbar',f:72,who:0,joint:'head',bones:false,onion:false,original:false,zoom:1,playing:false,tab:'joint'};
let player,stage,track,clip,scene,clipboard,partClipboard,transaction,dragLayer,activeLayer;
let scope='single',rangeStart=0,rangeEnd=0,lastCustomRange=null,loopRange=false;
let raf=0,lastPlay=0,carry=0,toastTimer=0;
const baseFrames=new Map(),historyByMove=new Map(),options=new Map(),motions=new Map();
const lastFrameByPart=new Map();
const sourceId=()=>clip?.sourceId??st.id;
const sourceFrame=f=>clip.sourceId?f-clip.count:f;
let face=0;
const scoped=(id=st.id)=>specialTrackId(motions.get(id)?.duelLabels?duelFaces[0]:face,id);
const performer=()=>st.id===fightId?(face===19?0:1):clip?.duelLabels?duelFaces.indexOf(face):motions.get(sourceId())?.role==='defender'?1:0;
const available=(s,owner)=>s?.duelLabels?duelFaces.includes(owner):!s?.onlyFace||s.onlyFace===owner;
const motionName=s=>s.duelLabels?.[duelFaces.indexOf(face)]??s.ko;
function setFace(next){
 face=next;
 if(face)$('special-face').value=String(face);
 $('special-picker').hidden=!face;
 $('standard-tab').setAttribute('aria-pressed',String(!face));
 $('special-tab').setAttribute('aria-pressed',String(Boolean(face)));
}
function selectLibrary(next){
 if(next===face)return;
 pause();end();const enteringFight=duelFaces.includes(next)&&!duelFaces.includes(face);
 const opening=next&&!face,id=enteringFight?fightId:opening?'idle':st.id,f=enteringFight||opening?0:st.f;
 setFace(next);list();choose(id,f);
}
function status(msg='이 브라우저에 저장됨',failure=false){
  $('status').lastElementChild.textContent=msg;$('status').classList.toggle('failed',failure);
}
function tell(msg){clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=false;toastTimer=setTimeout(()=>{$('toast').hidden=true},2700)}
function currentHistory(){
  const id=scoped();
  if(!historyByMove.has(id))historyByMove.set(id,{undo:[],redo:[]});
  return historyByMove.get(id);
}
function raw(f){
  if(!baseFrames.has(f))baseFrames.set(f,player.editorFrame(sourceId(),sourceFrame(f),player.wardrobe.choices,0,Boolean(face)));
  return baseFrames.get(f);
}
function currentEdit(f){return editAt(track,f,clip.count,scoped())}
function at(f){return applyPoseFrame(raw(f),currentEdit(f))}
function key(){
  const existing=track.keys[st.f];
  const result=track.keys[st.f]??=copy(keyEditAt(track,st.f,clip.count,scoped())??{joints:{}});
  const row=track.overrides?.[st.f];
  if((!existing||result.sampled)&&row?.blend!==undefined)result.localKey=row.blendSpan?.slice()??[st.f,st.f];
  delete result.sampled;
  return result;
}
const hasEdits=t=>Object.keys(t.keys).length>0||Object.keys(t.overrides??{}).length>0;
function frameSpan(){return scope==='single'?[st.f,st.f]:[rangeStart,rangeEnd]}
function scopeName(){
  const [a,b]=frameSpan();
  return a===b?fmt(a):fmt(a)+'–'+String(b).padStart(3,'0')+' · '+(b-a+1)+'프레임';
}
function nextKeyEnd(){
  const next=Object.keys(track.keys).map(Number).find(f=>f>st.f);
  return next===undefined?clip.count-1:next-1;
}
function setScope(mode,a,b){
  pause();
  if(mode==='all'){a=0;b=clip.count-1}
  if(mode==='range'&&a===undefined)[a,b]=lastCustomRange??[st.f,nextKeyEnd()];
  if(mode!=='single'){
    rangeStart=clamp(Math.round(a),0,clip.count-1);
    rangeEnd=clamp(Math.round(b),rangeStart,clip.count-1);
    if(mode==='range')lastCustomRange=[rangeStart,rangeEnd];
  }
  scope=mode;updateRangeControls();inspector();
}
function updateRangeControls(){
  for(const mode of ['single','range','all'])$('scope-'+mode).setAttribute('aria-pressed',String(scope===mode));
  const multi=scope!=='single';$('range-tools').hidden=!multi;
  $('range-start').value=rangeStart;$('range-end').value=rangeEnd;
  $('range-loop').disabled=rangeStart===rangeEnd;$('range-loop').checked=loopRange;
  const band=$('range-band');band.hidden=!multi;
  const total=Math.max(1,clip.count-1);
  band.style.left=100*rangeStart/total+'%';band.style.right=100*(1-rangeEnd/total)+'%';
  $('clear-range').disabled=!Object.keys(track.overrides??{}).some(f=>+f>=rangeStart&&+f<=rangeEnd);
  if(multi){
    const modes=new Set();
    for(let f=rangeStart;f<=rangeEnd;f++)modes.add(track.overrides?.[f]?.blend);
    const first=track.overrides?.[rangeStart]?.blend;
    $('range-blend').value=modes.size>1?'mixed':first===undefined?'default':first?'on':'off';
  }
  updateKeyButton();
  scopeLabels();
}
function scopeLabels(){
  const label=(scope==='single'?'현재 프레임에 적용 · ':'적용 구간 · ')+scopeName();
  document.querySelectorAll('[data-scope-label]').forEach(el=>{el.textContent=label});
  const depthButton=$('depth-apply');
  depthButton.textContent=scope==='single'?'여기부터 '+fmt(nextKeyEnd())+'까지 순서 유지':'현재 순서를 구간에 적용';
  depthButton.title=scope==='single'?'현재 순서를 다음 편집점 바로 전까지 이어 씁니다. 타임라인에서 범위를 바꿀 수 있어요.':fmt(st.f)+'의 순서를 '+scopeName()+'에 적용';
}
function begin(){if(st.original)setOriginal(false);if(!transaction)transaction=copy(track)}
function end(){
  if(!transaction)return;
  let prev=transaction;transaction=null;
  if(JSON.stringify(prev)===JSON.stringify(track))return;
  if(st.id===fightId){
   const latest=getTrack(scoped());
   track=mergeFightDraft(prev,track,latest);prev=latest;
  }
  try{track=saveTrack(scoped(),track,clip.count);status()}
  catch(err){track=prev;status('저장 실패',true);tell('편집을 저장할 수 없습니다. '+err.message);refresh();return}
  if(st.id==='armbar-entry'||st.id===fightId)baseFrames.clear();
  const h=currentHistory();h.undo.push(prev);if(h.undo.length>80)h.undo.shift();h.redo=[];
  updateOption();refresh();thumbnails();return true;
}
function change(fn){pause();begin();fn();return end()}
function undo(which){
  pause();end();const h=currentHistory(),other=which==='undo'?'redo':'undo';
  if(!h[which].length)return;
  const next=h[which].at(-1);
  try{saveTrack(scoped(),next,clip.count)}catch(e){tell(e.message);return}
  h[which].pop();h[other].push(track);track=next;
  if(st.id==='armbar-entry'||st.id===fightId)baseFrames.clear();
  status();refresh();updateOption();thumbnails();
}
function skillEdited(id){
  return hasEdits(getTrack(scoped(id)))||(motions.get(id)?.entryFrames&&hasEdits(getTrack(scoped(entryTrackId(id)))));
}
function updateOption(){
  const b=options.get(sourceId());if(!b)return;
  b.querySelector('.edited').textContent=skillEdited(sourceId())?'◆':'';
}
function address(){
  const u=new URL(location.href);u.searchParams.set('move',sourceId());u.searchParams.set('frame',st.f);
  if(face){u.searchParams.set('tab','special');u.searchParams.set('face',face);}else{u.searchParams.delete('tab');u.searchParams.delete('face');}
  if(clip.sourceId)u.searchParams.set('part','entry');else u.searchParams.delete('part');
  history.replaceState(history.state,'',u);
}
function list(){
  const nav=$('moves'),fragment=document.createDocumentFragment(),query=$('search').value.trim().toLowerCase(),filter=$('base').value;
  options.clear();let count=0;
  for(const group of groups){
    if(filter&&filter!==group)continue;
    const rows=[...motions].filter(([id,s])=>!s.sourceId&&(id===fightId||!s.duelLabels&&!s.solo)&&available(s,face)&&(s.base??'basic')===group&&(!query||(motionName(s)+' '+id+' '+groupTitle(group)+(id===fightId?' '+fightMove.poses.map(p=>p[1]).join(' '):'')+(s.entryFrames?' 진입':'')).toLowerCase().includes(query)));
    if(duelFaces.includes(face))rows.sort(([a],[b])=>Number(b===fightId)-Number(a===fightId));
    if(!rows.length)continue;
    const h=document.createElement('p');h.className='group-name';h.textContent=groupTitle(group);fragment.append(h);
    for(const [id,s] of rows){
      const b=document.createElement('button');b.type='button';b.className='move-option';b.dataset.move=id;
      const dot=document.createElement('i'),star=document.createElement('span');star.className='edited';star.title='편집한 동작';star.textContent=skillEdited(id)?'◆':'';
      b.append(dot,document.createTextNode(motionName(s)),star);b.classList.toggle('current',id===sourceId());
      b.setAttribute('aria-current',id===sourceId()?'true':'false');b.onclick=()=>choose(id);
      fragment.append(b);options.set(id,b);count++;
    }
  }
  if(!count){const p=document.createElement('p');p.className='no-match';p.textContent='일치하는 동작이 없습니다.';fragment.append(p)}
  nav.replaceChildren(fragment);$('count').textContent=count;
}
function jointOptions(){
  const select=$('joint');select.replaceChildren();
  for(const j of ['move','head','hip'])select.add(new Option(jointNames[j],j));
  for(const i of [0,1]){
    const g=document.createElement('optgroup');g.label=i?'뒷쪽 팔다리 · B':'앞쪽 팔다리 · A';
    for(const name of ['shoulders','elbows','hands','roots','knees','feet'])g.append(new Option((i?'B':'A')+' · '+jointNames[name],name+'/'+i));
    select.append(g);
  }
}
function jointPoint(){
  const p=scene.poses[st.who],parts=st.joint.split('/');
  return st.joint==='move'?p.hip:parts.length===1?p[parts[0]]:p[parts[0]][Number(parts[1])];
}
function inspector(){
  $('joint').value=st.joint;
  for(const b of document.querySelectorAll('[data-who]'))b.setAttribute('aria-pressed',String(+b.dataset.who===st.who));
  const pos=jointPoint();
  $('x').value=clean(pos[0]);$('y').value=clean(pos[1]);
  const canRotate=/^(head|hip|hands\/[01]|feet\/[01])$/.test(st.joint);
  $('rotate-section').hidden=!canRotate;
  if(canRotate){
    const angle=currentEdit(st.f)?.angles?.[st.who+'/'+st.joint]??0;
    const shown=scene.poses[st.who].mirrored?-angle:angle;
    $('angle').value=clean(shown);$('deg').value=clean(shown);
  }
  const part=st.joint.split('/')[0],p=scene.poses[st.who];
  const supported=Object.hasOwn(sizeNames,part);
  $('size-section').hidden=!supported;$('part-section').hidden=!supported;
  if(supported){
    const percent=Math.round((p.partScales?.[st.joint]??1)*100);
    $('size').value=percent;$('size-percent').value=percent;
    $('size-section').querySelector('h2 label').textContent=sizeNames[part]+' 크기';
    $('part-heading').textContent=partNames[part]+' 복사';
    const match=partClipboard?.part.joint.split('/')[0]===part;
    $('part-paste').disabled=!match;
    $('part-source').hidden=!partClipboard;
    if(partClipboard)$('part-source').textContent='복사한 부위 · '+partClipboard.label+(match?'':' · 같은 부위를 선택하세요.');
  }
  const flip=$('flip');
  flip.checked=Boolean(p.mirrored);flip.indeterminate=false;
  if(scope!=='single'){
    const first=Boolean(currentEdit(rangeStart)?.flip?.[st.who]);
    flip.checked=first;
    for(let f=rangeStart+1;f<=rangeEnd;f++)if(Boolean(currentEdit(f)?.flip?.[st.who])!==first){
      flip.checked=false;flip.indeterminate=true;break;
    }
  }
}
function select(who,path){
  if(!player||clip.solo&&who!==0)return;pause();st.who=who;st.joint=path;
  showPanel('joint');draw();inspector();
}
function move(who,path,dx,dy){
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||(!dx&&!dy))return;
  if(scene.poses[who].mirrored&&path!=='move'&&path!=='hip')dx=-dx;
  const id=who+'/'+path,current=currentEdit(st.f)?.joints?.[id]??[0,0];
  const value=[clean(current[0]+dx),clean(current[1]+dy)];
  if(!overrideChannel(track,st.f,'joints',id,value))key().joints[id]=value;
  draw();inspector();
}
function rotate(value){
  if(!Number.isFinite(value))return;
  const id=st.who+'/'+st.joint,angle=clamp(value,-180,180)*(scene.poses[st.who].mirrored?-1:1);
  if(!overrideChannel(track,st.f,'angles',id,angle))(key().angles??={})[id]=angle;
  draw();inspector();
}
function setZoom(value){st.zoom=clamp(value,1,3);$('zoom').textContent=Math.round(st.zoom*100)+'%';draw()}
function draw(){
  scene=at(st.f);
  stage.render({...st,frame:st.f,scene:st.original?raw(st.f):scene,historyFrame:clip.solo||scene.trail?(st.original?raw:at):null,previous:st.onion&&!st.original&&st.f>0&&!st.playing?at(st.f-1):null});
}
function setOriginal(on){
  st.original=on;$('original').setAttribute('aria-pressed',String(on));
  $('stage-hint').lastChild.textContent=on?'기본 원화를 보는 중입니다.':'움직일 관절을 잡아 끌어보세요.';
  draw();
}
function showPanel(tab){
  st.tab=tab;
  $('joints-tab').setAttribute('aria-pressed',String(tab==='joint'));$('depth-tab').setAttribute('aria-pressed',String(tab==='depth'));
  $('joint-panel').hidden=tab!=='joint';$('depth-panel').hidden=tab!=='depth';
  if(tab==='depth'&&scene)depthPanel();
}
function depthPanel(){
  const allLayers=expandLayers(scene).reverse(),layers=scene.solo?allLayers.filter(([who])=>who===0):allLayers;
  const selected=layers.findIndex(([who,mask])=>activeLayer===who+'/'+mask);
  const place=(from,to)=>{
    if(from===to||from<0||to<0||to>=layers.length)return;
    change(()=>{
      const reordered=layers.slice();reordered.splice(to,0,reordered.splice(from,1)[0]);
      const order=scene.solo?[...allLayers.filter(([who])=>who===1).reverse(),...reordered.reverse()]:reordered.reverse();
      if(scope==='single'&&!track.overrides?.[st.f]?.layers)key().layers=order;
      else applyDepthRange(track,...frameSpan(),{...scene,layers:order});
    });
  };
  $('layer-first').disabled=selected<=0;$('layer-last').disabled=selected<0||selected===layers.length-1;
  $('layer-first').onclick=()=>place(selected,0);$('layer-last').onclick=()=>place(selected,layers.length-1);
  const out=document.createDocumentFragment();
  layers.forEach(([who,mask],index)=>{
    const row=document.createElement('div');row.className='layer-row'+(who?' blue':'');row.draggable=true;
    row.classList.toggle('selected',index===selected);row.tabIndex=0;
    const activate=()=>{activeLayer=who+'/'+mask;depthPanel();$('layers').children[index]?.focus({preventScroll:true})};
    row.onclick=e=>{if(!e.target.closest('button'))activate()};
    row.onkeydown=e=>{if(e.target===row&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();activate()}};
    const grip=document.createElement('span');grip.className='handle';grip.textContent='⠿';
    const dot=document.createElement('i');dot.className='dot';const label=document.createElement('strong');label.textContent=(who?'파랑 ':'빨강 ')+layerLabels[mask];
    row.append(grip,dot,label);
    for(const [offset,direction,name] of [[-1,'up','앞으로'],[1,'down','뒤로']]){
      const btn=document.createElement('button');btn.disabled=index+offset<0||index+offset>=layers.length;
      btn.title=name;btn.setAttribute('aria-label',label.textContent+' '+name);btn.append(icon(direction));btn.onclick=()=>{activeLayer=who+'/'+mask;place(index,index+offset)};row.append(btn);
    }
    row.ondragstart=e=>{dragLayer=index;activeLayer=who+'/'+mask;e.dataTransfer.setData('text/plain',String(index));e.dataTransfer.effectAllowed='move'};
    row.ondragover=e=>{if(dragLayer!=null){e.preventDefault();row.classList.add('over')}};
    row.ondragleave=()=>row.classList.remove('over');
    row.ondrop=e=>{e.preventDefault();row.classList.remove('over');if(dragLayer!=null)place(dragLayer,index);dragLayer=null};
    row.ondragend=()=>{dragLayer=null;document.querySelectorAll('.layer-row.over').forEach(x=>x.classList.remove('over'))};
    out.append(row);
  });$('layers').replaceChildren(out);
}
function updateKeyButton(){
  const button=$('key'),multi=scope!=='single',keyed=Object.hasOwn(track.keys,st.f);
  button.lastElementChild.textContent=multi?(scope==='all'?'전체 편집점 추가':'구간 편집점 추가'):keyed?'편집점 삭제':'편집점 추가';
  button.title=multi?scopeName()+'의 각 자세를 편집점으로 저장':keyed?'이 프레임의 편집점 삭제':'현재 자세를 편집점으로 표시';
}
function timeline(){
  $('scrubber').value=st.f;$('frame').value=st.f;$('stage-frame-number').textContent=fmt(st.f);
  if(st.id===fightId)$('fight-scene').value=String(fightMove.poses.findLast(([f])=>f<=st.f)[0]);
  if(scope==='single')updateKeyButton();
  const connected=track.overrides?.[st.f]?.blend??track.interpolate;
  $('reset-frame').disabled=!Object.hasOwn(track.keys,st.f)&&!track.overrides?.[st.f]&&!(connected&&Object.keys(track.keys).length);
  $('prev').disabled=st.f===0;$('next').disabled=st.f===clip.count-1;
  document.querySelectorAll('#poses button,#key-list button').forEach(b=>b.classList.toggle('current',+b.dataset.frame<=st.f&&st.f<=+(b.dataset.end??b.dataset.frame)));
  if(scope==='single')scopeLabels();
}
function markers(){
  const ticks=$('ticks'),keys=$('key-list');ticks.replaceChildren();keys.replaceChildren();
  keys.classList.toggle('dense',Object.keys(track.keys).length>24);
  function tick(f,isBase){const b=document.createElement('b');b.style.left=(f/(clip.count-1)*100)+'%';if(isBase)b.className='original';ticks.append(b)}
  for(const [f] of clip.poses??[])tick(f,true);
  const frames=Object.keys(track.keys).map(Number);
  if(boxingGuards[scoped()]&&!Object.hasOwn(track.keys,0))frames.unshift(0);
  for(const f of frames){
    const original=!Object.hasOwn(track.keys,f);
    if(!original)tick(f,false);
    const b=document.createElement('button');b.textContent=(original?'◇ ':'◆ ')+fmt(f);b.dataset.frame=f;b.onclick=()=>go(f);keys.append(b);
  }
  const spans=[];
  for(const f of Object.keys(track.overrides??{}).map(Number)){
    const blend=track.overrides[f].blend;
    const last=spans.at(-1);
    if(last&&f===last[1]+1&&blend===last[2])last[1]=f;else spans.push([f,f,blend]);
  }
  const total=Math.max(1,clip.count-1);
  for(const [a,b,blend] of spans){
    const mark=document.createElement('i');mark.className='saved-span';
    mark.classList.toggle('cut',blend===false);
    mark.style.left=100*a/total+'%';mark.style.width=100*(b-a)/total+'%';ticks.append(mark);
    const button=document.createElement('button');button.className='range-marker';
    button.textContent='▰ '+fmt(a)+(a===b?'':'–'+b)+(blend===undefined?'':blend?' 연결':' 끊기');
    button.title='구간 편집 보기';button.dataset.frame=a;button.dataset.end=b;
    button.onclick=()=>{go(a);setScope(a===b&&blend===undefined?'single':'range',a,b);timeline()};keys.append(button);
  }
  $('blend').checked=track.interpolate;
}
function thumbnails(){
  let poses=clip.poses?.length?clip.poses:[[0,'시작'],[Math.floor(clip.count/2),'중간'],[clip.count-1,'마지막']];
  if(poses.length>5){
    const hitIdx=poses.findIndex(([f])=>f===clip.hit);
    const group=new Set([0,poses.length-1,Math.floor((poses.length-1)*.25),Math.floor((poses.length-1)*.5),hitIdx>=0?hitIdx:Math.floor((poses.length-1)*.75)]);
    poses=[...group].sort((a,b)=>a-b).map(i=>poses[i]);
  }
  if(st.id==='armbar')poses=clip.poses.filter((_,i)=>i<5);
  const strip=$('poses');strip.replaceChildren();
  for(const [f,title] of poses){
    const b=document.createElement('button'),c=document.createElement('canvas'),cap=document.createElement('span'),num=document.createElement('b');
    c.width=224;c.height=112;player.render(c,0,sourceId(),sourceFrame(f),{fx:false});
    num.textContent=String(f).padStart(3,'0');cap.append(num,document.createTextNode(title));b.append(c,cap);
    b.dataset.frame=f;b.classList.toggle('current',f===st.f);b.title=title+' · '+fmt(f);b.onclick=()=>go(f);strip.append(b);
  }
}
function refresh(){
  draw();inspector();if(st.tab==='depth')depthPanel();markers();updateRangeControls();timeline();
  const h=currentHistory();$('undo').disabled=!h.undo.length;$('redo').disabled=!h.redo.length;$('paste').disabled=!clipboard;
}
function choose(id,f){
  const legacy=motions.get(id);
  if(duelFaces.includes(face)&&legacy&&id!==fightId&&(legacy.duelLabels||legacy.solo)){
   f=fightFrameFor(legacy,clamp(Number.isFinite(f)?f:0,0,legacy.count-1));id=fightId;
  }
  if(!available(motions.get(id),face)){id='idle';f=0;}
  if(!motions.has(id))return;pause();end();
  if(clip)lastFrameByPart.set(st.id,st.f);
  const old=options.get(sourceId());old?.classList.remove('current');old?.setAttribute('aria-current','false');
  if(st.original)setOriginal(false);
  st.id=id;clip={...motions.get(id),ko:motionName(motions.get(id))};track=getTrack(scoped());baseFrames.clear();st.zoom=1;
  player.wardrobe.choices.forEach((look,i)=>{
   const owner=id===fightId?[19,16][i]:clip.duelLabels?duelFaces[i]:i===performer()?face:0;
   Object.assign(look,DEFAULTS[i],owner?{face:owner,gear:0}:{});
  });
  if(face)st.who=performer();
  $('fight-jump').hidden=id!==fightId;
  for(const b of document.querySelectorAll('[data-who]'))b.lastChild.textContent=(id===fightId?['실버백 고릴라','타이슨']:['빨강','파랑'])[+b.dataset.who];
  document.querySelector('[data-who="1"]').disabled=Boolean(clip.solo);
  $('partner-control').hidden=clip.actor===undefined;
  const initialFrame=id==='armbar'?72:(clip.hit??clip.poses?.[0]?.[0]??0);
  st.f=clamp(Number.isFinite(f)?Math.round(f):initialFrame,0,clip.count-1);
  scope='single';rangeStart=rangeEnd=st.f;lastCustomRange=null;loopRange=false;activeLayer=null;
  const b=options.get(sourceId());b?.classList.add('current');b?.setAttribute('aria-current','true');
  const source=motions.get(sourceId());
  $('category').textContent=[face&&signatureNames[face-FIRST_SIGNATURE_FACE],groupTitle(clip.base??'basic'),clip.form].filter(Boolean).join('  /  ');
  $('watch-entry').hidden=$('clip-parts').hidden=!source.entryFrames;
  $('entry-part').setAttribute('aria-pressed',String(Boolean(clip.sourceId)));$('main-part').setAttribute('aria-pressed',String(!clip.sourceId));
  $('move-title').textContent=clip.ko;$('dojo').href=source.base?'../#skills/'+(source.slug??sourceId()):'../#'+sourceId();
  if(location.protocol==='file:'){
   const game=new URL(location.pathname,location.href);$('dojo').href=game.href;$('dojo').querySelector('span').textContent='게임으로 돌아가기';
  }else if(face){
   const dojo=new URL($('dojo').href);dojo.searchParams.set('face',face);dojo.searchParams.set('slot',performer());$('dojo').href=dojo.href;
  }
  $('frame').max=$('scrubber').max=clip.count-1;$('total').textContent='/ '+(clip.count-1);$('zoom').textContent='100%';
  $('range-start').max=$('range-end').max=clip.count-1;
  $('ruler').replaceChildren(...Array.from({length:6},(_,i)=>{const s=document.createElement('span');s.textContent=Math.round(i*(clip.count-1)/5);return s}));
  refresh();stage.resetView();thumbnails();address();
}
function go(frame){
  if(!Number.isFinite(frame))return;pause();end();st.f=clamp(Math.round(frame),0,clip.count-1);
  draw();inspector();if(st.tab==='depth')depthPanel();timeline();address();
}
function pause(){
  if(!st.playing)return;st.playing=false;cancelAnimationFrame(raf);$('play').replaceChildren(icon('play'));$('play').setAttribute('aria-label','재생');
  draw();inspector();if(st.tab==='depth')depthPanel();address();
}
// Keep the demonstration clock separate from the editable frame and its saved keys.
function entryPreview(){
  const dialog=$('entry-preview'),slider=$('entry-seek'),play=$('entry-play');
  let source,cursor=0,ticket=0,previous=0;
  function paint(){
    const f=Math.floor(cursor);
    player.render($('entry-canvas'),0,source.id,f,{fx:false});
    slider.value=f;
    $('entry-frame').textContent=f<0?'진입 '+fmt(f+source.entryFrames):'본편 '+fmt(f);
  }
  function stop(){
    cancelAnimationFrame(ticket);ticket=0;
    play.textContent=cursor>=source.count-1?'다시 보기':'재생';
  }
  function start(){
    if(cursor>=source.count-1)cursor=-source.entryFrames;
    paint();previous=performance.now();play.textContent='일시정지';
    function advance(now){
      const f=Math.floor(cursor);
      cursor=Math.min(source.count-1,cursor+Math.min(100,now-previous)*.06*Number($('speed').value));
      previous=now;
      if(Math.floor(cursor)!==f)paint();
      if(cursor>=source.count-1){stop();return}
      ticket=requestAnimationFrame(advance);
    }
    ticket=requestAnimationFrame(advance);
  }
  function open(initial){
    source=motions.get(sourceId());if(!source.entryFrames)return;
    pause();end();cursor=clamp(initial??-source.entryFrames,-source.entryFrames,source.count-1);
    $('entry-title').textContent=source.ko+' · 진입부터 보기';
    slider.min=-source.entryFrames;slider.max=source.count-1;
    dialog.showModal();start();
  }
  $('watch-entry').onclick=()=>open();
  $('close-entry').onclick=()=>dialog.close();
  $('edit-entry-frame').onclick=()=>{
    const f=Math.floor(cursor);dialog.close();
    choose(f<0?entryTrackId(source.id):source.id,f<0?f+source.entryFrames:f);
  };
  slider.oninput=()=>{cursor=slider.valueAsNumber;stop();paint()};
  play.onclick=()=>{if(ticket)stop();else start()};
  dialog.addEventListener('close',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)stop()});
  return open;
}
function togglePlayback(){
  if(st.playing){pause();return}end();
  const [start,endFrame]=scope!=='single'&&loopRange&&rangeStart!==rangeEnd?frameSpan():[0,clip.count-1];
  if(st.f<start||st.f>=endFrame){st.f=start;draw();timeline()}
  st.playing=true;lastPlay=performance.now();carry=0;
  $('play').replaceChildren(icon('pause'));$('play').setAttribute('aria-label','정지');
  function next(now){
    if(!st.playing)return;
    const fps=face&&st.id==='idle'?idleFrameRate({face}):60;
    carry+=Math.min(100,now-lastPlay)*fps/1000*Number($('speed').value);lastPlay=now;
    if(carry>=1){const n=Math.floor(carry);carry-=n;st.f=start+(st.f-start+n)%(endFrame-start+1);draw();timeline()}
    raf=requestAnimationFrame(next);
  }raf=requestAnimationFrame(next);
}
function copyPose(){pause();clipboard=st.original?raw(st.f):scene;$('paste').disabled=false;tell(fmt(st.f)+' 전체 자세를 복사했습니다.')}
function clearFramePose(){
  const row=track.overrides?.[st.f];
  clearRange(track,st.f,st.f,'all');
  if(row?.blend!==undefined){
    const restored={blend:row.blend};
    if(row.blendSpan)restored.blendSpan=row.blendSpan;
    (track.overrides??={})[st.f]=restored;
  }
}
function pastePose(){
  if(clipboard)change(()=>{
    const local=key().localKey;
    clearFramePose();const cel=poseDifference(raw(st.f),clipboard);
    if(local)cel.localKey=local;
    track.keys[st.f]=cel;
  });
}
function copySelection(){
  if(st.joint==='move')return;
  pause();
  const part=copyPart(st.original?raw(st.f):scene,st.who,st.joint);
  const side=st.joint.split('/')[1],name=partNames[st.joint.split('/')[0]];
  const label=(st.who?'파랑 ':'빨강 ')+(side===undefined?'':side==='0'?'A ':'B ')+name+' · '+fmt(st.f);
  partClipboard={part,label};inspector();tell(label+' 복사됨');
}
function pasteSelection(){
  if(!partClipboard||$('part-paste').disabled||st.joint==='move')return;
  const bounds=frameSpan();
  change(()=>pastePartRange(track,...bounds,st.who,st.joint,partClipboard.part,raw,currentEdit));
  tell(scopeName()+'에 '+partNames[st.joint.split('/')[0]]+' 붙여넣음');
}
function previewTarget(){
  const [a,b]=frameSpan();if(st.f<a||st.f>b)go(a);
}
function sizeInput(percent,finish){
  if(st.joint==='move'||!Number.isFinite(percent)){inspector();return}
  previewTarget();pause();begin();
  setSizeRange(track,...frameSpan(),st.who,st.joint,clamp(Math.round(percent),25,300)/100);
  draw();inspector();if(finish)end();
}
function rangeEvents(){
  $('scope-single').onclick=()=>setScope('single');
  $('scope-range').onclick=()=>setScope('range');
  $('scope-all').onclick=()=>setScope('all');
  function boundary(start,value){
    if(!Number.isFinite(value)){updateRangeControls();return}
    const f=clamp(Math.round(value),0,clip.count-1);
    setScope('range',start?f:Math.min(rangeStart,f),start?Math.max(rangeEnd,f):f);
  }
  $('range-start').onchange=e=>boundary(true,e.target.valueAsNumber);
  $('range-end').onchange=e=>boundary(false,e.target.valueAsNumber);
  $('range-in').onclick=()=>boundary(true,st.f);$('range-out').onclick=()=>boundary(false,st.f);
  $('range-next').onclick=()=>setScope('range',st.f,nextKeyEnd());
  $('range-loop').onchange=e=>{pause();loopRange=e.target.checked};
  $('range-blend').onchange=e=>{
    const mode=e.target.value,value=mode==='default'?null:mode==='on';
    if(change(()=>setRangeBlend(track,...frameSpan(),value,clip.count)))tell(scopeName()+' · '+e.target.selectedOptions[0].textContent);
  };
  $('clear-range').onclick=()=>change(()=>clearRange(track,...frameSpan(),'all'));
  $('depth-apply').onclick=()=>{
    const source=st.original?raw(st.f):scene;
    if(scope==='single')setScope('range',st.f,nextKeyEnd());
    change(()=>applyDepthRange(track,...frameSpan(),source));tell(scopeName()+'에 앞뒤 순서 적용됨');
  };
  $('size').oninput=e=>sizeInput(e.target.valueAsNumber,false);$('size').onchange=end;
  $('size-percent').onchange=e=>sizeInput(e.target.valueAsNumber,true);
  $('size-reset').onclick=()=>sizeInput(100,true);
  $('part-copy').onclick=copySelection;$('part-paste').onclick=pasteSelection;
  $('flip').onchange=e=>{
    const flipped=e.target.checked;previewTarget();
    change(()=>setFlipRange(track,...frameSpan(),st.who,flipped));
  };
}
function files(){
  const menu=$('file-menu');
  function toggle(open){menu.hidden=!open;$('file').setAttribute('aria-expanded',String(open))}
  $('file').onclick=()=>toggle(menu.hidden);document.addEventListener('click',e=>{if(!e.target.closest('.file-wrap'))toggle(false)});
  $('export').onclick=()=>{
    end();const tracks={};
    for(const owner of [0,...signatureNames.map((_,i)=>FIRST_SIGNATURE_FACE+i)])for(const move of motions.keys()){
      const meta=motions.get(move);
      if(!available(meta,owner)||meta.duelLabels&&owner!==duelFaces[0])continue;
      const id=specialTrackId(owner,move),t=getTrack(id);if(hasEdits(t)||t.interpolate)tracks[id]=t;
    }
    const extended=Object.values(tracks).some(t=>Object.keys(t.overrides??{}).length||Object.values(t.keys).some(k=>k.scales||k.flip));
    const rangeKeys=Object.values(tracks).some(t=>Object.values(t.keys).some(k=>k.sampled||k.localKey)||Object.values(t.overrides??{}).some(v=>v.blend!==undefined));
    const separateCloth=Object.values(tracks).some(t=>[...Object.values(t.keys),...Object.values(t.overrides??{})]
      .some(c=>c.layers?.some(([,mask])=>mask&(detailParts.trunk|detailParts.shorts))));
    const hasSpecial=face||Object.keys(tracks).some(id=>splitTrackId(id).face);
    const pack={format:'cornerwork-poses',version:hasSpecial?5:separateCloth?4:rangeKeys?3:extended?2:1,move:scoped(),frame:st.f,tracks};
    if(st.id===fightId)pack.editorFace=face;
    if(pack.move===poundingTrack)pack.splashFrames=splashFrames;
    if(isMountedTrack(pack.move))pack.poundTiming='heavy';
    if(pack.move===chestTrack)pack.chestTiming=chestTiming;
    const url=URL.createObjectURL(new Blob([JSON.stringify(pack,null,2)],{type:'application/json'})),link=document.createElement('a');
    link.href=url;link.download='cornerwork-poses.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toggle(false);
  };
  $('import').onclick=()=>{toggle(false);$('upload').click()};
  $('reset-move').onclick=()=>{
    toggle(false);
    if(!hasEdits(track)&&!track.interpolate){tell('이 동작은 기본 원화입니다.');return}
    if(confirm(clip.ko+'의 편집점과 구간 적용을 모두 초기화할까요? 실행 취소로 되돌릴 수 있습니다.'))change(()=>{track={keys:{},interpolate:false}});
  };
  $('upload').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    const snapshots=new Map();
    try{
      if(file.size>32*1024*1024)throw Error('파일 크기가 너무 큽니다.');
      const pack=JSON.parse(await file.text());
      if(pack.format!=='cornerwork-poses'||![1,2,3,4,5].includes(pack.version)||!pack.tracks||typeof pack.tracks!=='object'||Array.isArray(pack.tracks))throw Error('모션 스튜디오 편집 파일을 선택하세요.');
      const tracks=Object.entries(pack.tracks);
      const active=tracks.filter(([id])=>{const source=splitTrackId(id).move.replace(/-entry$/,'');return currentSkillId(source)===source});
      if(tracks.length&&!active.length){tell('종료된 기술의 편집본만 들어 있습니다.');return}
      const rows=active.map(([id,t])=>{const owner=splitTrackId(id),meta=motions.get(owner.move);if(!meta||!available(meta,owner.face)||meta.duelLabels&&owner.face!==duelFaces[0])throw Error('해당 선수에 없는 동작이 들어 있습니다.');return [id,readPoseTrack(id,t,meta.count),meta.count]});
      if(rows.some(([id,t])=>{const old=getTrack(id);return (hasEdits(old)||old.interpolate)&&JSON.stringify(old)!==JSON.stringify(t)})&&!confirm('파일에 들어 있는 같은 동작의 편집본을 교체할까요?'))return;
      pause();end();
      for(const [id,t,count] of rows){const old=getTrack(id);saveTrack(id,t,count);snapshots.set(id,old)}
      for(const [id,old] of snapshots){historyByMove.set(id,{undo:[old],redo:[]})}
      const selected=splitTrackId(pack.move),move=currentSkillId(selected.move);
      if(motions.has(move))setFace(move===fightId&&duelFaces.includes(pack.editorFace)?pack.editorFace:selected.face);
      const timing={...pack.tracks[pack.move],...pack};
      let frame=Number.isInteger(pack.frame)?mountedFrame(pack.move??'',pack.frame,timing):st.f;
      if(Number.isInteger(pack.frame)&&pack.move===chestTrack&&timing.chestTiming!==chestTiming)frame=3*pack.frame;
      list();choose(motions.has(move)?move:st.id,frame);tell(active.length===tracks.length?'편집 파일을 불러왔습니다.':'사용 중인 기술의 편집본을 불러왔습니다.');
    }catch(err){for(const [id,t] of snapshots)saveTrack(id,t,motions.get(splitTrackId(id).move).count);tell('가져오기 실패 · '+err.message)}
  };
}
function events(){
  $('standard-tab').onclick=()=>selectLibrary(0);
  $('special-tab').onclick=()=>selectLibrary(Number($('special-face').value));
  $('special-face').onchange=e=>selectLibrary(Number(e.target.value));
  $('search').oninput=list;$('base').onchange=list;
  for(const [button,entry] of [['entry-part',true],['main-part',false]]){
    $(button).onclick=()=>{const id=entry?entryTrackId(sourceId()):sourceId();if(id!==st.id)choose(id,lastFrameByPart.get(id))};
  }
  $('undo').onclick=()=>undo('undo');$('redo').onclick=()=>undo('redo');$('play').onclick=togglePlayback;
  $('partner').onchange=e=>{st.partner=e.target.checked;draw();stage.resetView()};
  $('prev').onclick=()=>go(st.f-1);$('next').onclick=()=>go(st.f+1);$('scrubber').oninput=e=>go(+e.target.value);$('frame').onchange=e=>go(e.target.valueAsNumber);
  $('bones').onclick=()=>{st.bones=!st.bones;$('bones').setAttribute('aria-pressed',st.bones);draw()};
  $('onion').onclick=()=>{st.onion=!st.onion;$('onion').setAttribute('aria-pressed',st.onion);draw()};
  $('original').onclick=()=>setOriginal(!st.original);
  $('zoom-in').onclick=()=>setZoom(st.zoom+.25);$('zoom-out').onclick=()=>setZoom(st.zoom-.25);$('fit').onclick=()=>stage.resetView();
  $('key').onclick=()=>{
    if(scope==='single'){change(()=>{if(Object.hasOwn(track.keys,st.f))delete track.keys[st.f];else key()});return}
    let added=0;
    const saved=change(()=>{added=addRangeKeys(track,...frameSpan(),clip.count,scoped())});
    if(saved)tell(scopeName()+' · 편집점 '+added+'개 추가됨');
    else if(!added)tell('선택한 모든 프레임에 이미 편집점이 있습니다.');
  };
  $('reset-frame').onclick=()=>change(()=>{
    clearFramePose();delete track.keys[st.f];
    if((track.overrides?.[st.f]?.blend??track.interpolate)&&Object.keys(track.keys).length){
      const cel=copy(publishedCel(scoped(),st.f)??{joints:{}});
      const row=track.overrides?.[st.f];
      if(row?.blend!==undefined)cel.localKey=row.blendSpan?.slice()??[st.f,st.f];
      track.keys[st.f]=cel;
    }
  });
  $('blend').onchange=e=>change(()=>{track.interpolate=e.target.checked});
  $('copy').onclick=copyPose;$('paste').onclick=pastePose;
  $('joints-tab').onclick=()=>showPanel('joint');$('depth-tab').onclick=()=>{pause();showPanel('depth')};
  function pick(who,joint){st.bones=true;$('bones').setAttribute('aria-pressed','true');select(who,joint)}
  $('joint').onchange=e=>pick(st.who,e.target.value);
  document.querySelectorAll('[data-who]').forEach(b=>{b.onclick=()=>pick(+b.dataset.who,st.joint)});
  ['x','y'].forEach((id,k)=>{$(id).onchange=e=>{const n=e.target.valueAsNumber;if(!Number.isFinite(n)){inspector();return}const diff=n-jointPoint()[k];change(()=>move(st.who,st.joint,k?0:diff,k?diff:0))}});
  $('angle').oninput=e=>{pause();begin();rotate(+e.target.value)};$('angle').onchange=end;
  $('deg').onchange=e=>{if(Number.isFinite(e.target.valueAsNumber))change(()=>rotate(e.target.valueAsNumber));else inspector()};
  $('help').onclick=()=>{pause();$('guide').showModal()};$('close-help').onclick=()=>$('guide').close();
  rangeEvents();files();document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('storage',e=>{if(!transaction&&(e.key===null||e.key?.startsWith('cornerwork.pose-track.v1.'))){baseFrames.clear();track=getTrack(scoped());historyByMove.delete(scoped());list();refresh();thumbnails();status()}});
  window.addEventListener('body-rig-change',()=>{if(face){baseFrames.clear();refresh();stage.resetView();thumbnails();}});
  document.addEventListener('keydown',e=>{
    if($('guide').open||$('entry-preview').open)return;
    if(e.key==='Escape'){$('file-menu').hidden=true;$('file').setAttribute('aria-expanded','false');pause();return}
    if(e.target.closest('input,select,textarea,[contenteditable=true]'))return;
    const ctrl=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
    if(ctrl&&['z','y','c','v'].includes(k)){
      e.preventDefault();
      if(k==='c'){if(e.shiftKey)copySelection();else copyPose()}
      else if(k==='v'){if(e.shiftKey)pasteSelection();else pastePose()}
      else undo(k==='y'||e.shiftKey?'redo':'undo');
      return;
    }
    if(e.key===' '){if(e.target.closest('button,a'))return;e.preventDefault();togglePlayback();return}
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(dir&&e.target===$('pose')&&st.bones){e.preventDefault();const step=e.shiftKey?5:1;change(()=>move(st.who,st.joint,dir[0]*step,dir[1]*step));return}
    if(['ArrowLeft',',','ArrowRight','.'].includes(e.key)){e.preventDefault();go(st.f+(['ArrowLeft',','].includes(e.key)?-1:1))}
  });
}
async function start(){
  player=await loadPlayer();
  // Match the reference pair without touching the wardrobe saved in the game.
  player.wardrobe.choices.forEach((look,i)=>Object.assign(look,DEFAULTS[i]));
  const url=new URL(location.href),picked=Number(url.searchParams.get('face'));
  const baseParam=url.searchParams.get('base');
  const baseIdx=baseParam?BASE_IDS.indexOf(baseParam):-1;
  if(baseIdx>=0)player.wardrobe.choices[0].base=baseIdx;
  for(const [id,s] of Object.entries(player.moves)){
    if(id==='tackle'||!Number.isInteger(s.count))continue;
    motions.set(id,{...MOVE[id],...s,ko:s.ko??MOVE[id]?.ko??id,poses:s.poses??MOVE[id]?.poses});
    if(s.entryFrames){
      motions.set(entryTrackId(id),{sourceId:id,base:s.base,form:s.form,ko:s.ko+' · 진입',count:s.entryFrames,
        poses:s.entryPoses??[[0,'대치'],[Math.floor(s.entryFrames/2),'매트로 이동'],[s.entryFrames-1,'본편 직전']]});
    }
  }
  $('base').add(new Option('모든 종목',''));for(const id of groups)$('base').add(new Option(groupTitle(id),id));
  signatureNames.forEach((name,i)=>$('special-face').add(new Option(name,FIRST_SIGNATURE_FACE+i)));
  $('special-face').value=String(signatureId({face:picked})?picked:19);
  setFace(url.searchParams.get('tab')==='special'?Number($('special-face').value):0);
  for(const [f,label] of fightMove.poses)$('fight-scene').add(new Option(fmt(f)+' · '+label,String(f)));
  $('fight-scene').onchange=e=>go(Number(e.target.value));
  jointOptions();list();
  stage=createPoseStage($('pose'),player,{select,begin,move,end,zoom:setZoom});
  const requested=currentSkillId(url.searchParams.get('move')??url.hash.slice(1));
  st.partner=$('partner').checked=url.searchParams.get('partner')==='1';
  const id=url.searchParams.get('part')==='entry'&&motions.has(entryTrackId(requested))?entryTrackId(requested):requested;
  const f=url.searchParams.get('frame');
  let initial=f!==null&&/^-?\d+$/.test(f)?Number(f):undefined;
  if(id==='silverback-pose-chest'&&initial>=0&&initial<49)initial*=3;
  choose(motions.has(id)?id:duelFaces.includes(face)?fightId:face?'idle':'armbar',initial);
  events();$('loading').hidden=true;status('자동 저장 준비됨');
  if(url.searchParams.get('play')==='1')togglePlayback();
  const openPreview=entryPreview();
  if(Number(f)<0&&clip.entryFrames)openPreview(Number(f));
  const selected=options.get(sourceId()),nav=$('moves');if(selected){if(nav.scrollHeight>nav.clientHeight)nav.scrollTop=selected.offsetTop-nav.offsetTop-nav.clientHeight*.48;else nav.scrollLeft=selected.offsetLeft-nav.clientWidth*.4}
}
start().catch(err=>{console.error(err);$('loading').textContent='편집기를 열 수 없습니다. '+err.message;status('불러오기 실패',true)});
