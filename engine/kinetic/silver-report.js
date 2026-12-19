import {ready,paintApe,oval,line,poly} from './silver-art.js?v=20261219_224021_gemini';
import {clips} from './silver-motion.js?v=20261219_224021_gemini';
import {sheets,method,contacts,recovery} from './silver-index.js?v=20261219_224021_gemini';
import {rowsFor,tiredLine,elapsed} from './silver-wear.js?v=20261219_224021_gemini';
const query=new URL(location.href).searchParams,tired=query.get('tired')==='1';
function showcase(id,frameNum,wear=tired){
 const url=new URL('./silverback.html',location.href);
 if(query.has('v'))url.searchParams.set('v',query.get('v'));
 if(id)url.searchParams.set('move',id);
 if(wear)url.searchParams.set('tired','1');
 if(frameNum!=null)url.searchParams.set('frame',frameNum);
 return url.href
}
import {frame} from './silver-stage.js?v=20261219_224021_gemini';
const pad=i=>String(i).padStart(2,'0'),make=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el};
const transitions=[
 '경계와 호흡 → 너클 보행 → 네발 질주. 시선이 먼저 향하고 뒷발이 바뀌는 구간부터 속도를 붙인다.',
 '가까운 손으로 몸을 받치다가 뒷발로 무게를 옮길 때 제동할지, 다시 지면을 밀어 전력으로 달릴지 결정한다.',
 '중간에 목표가 사라지면 급제동으로 잇는다. 접촉 가능한 거리에 남으면 어깨 밀치기 또는 지면 강타를 고른다.',
 'F32와 F37에 두 손을 짚고 F52에 마지막 뒷발이 닿는다. 네 점으로 버틴 뒤 몸을 낮추고 F112부터 보폭을 키운다.',
 'F43·F92·F160에 콧김이 각각 가장 세다. 두 번째는 입을 다물고 코로만 짧게 내쉰다.',
 '일어선 동안은 발만 바닥을 지지한다. 마지막 박자 뒤 손이 땅에 닿을 때 다음 돌진을 허용한다.',
 'F39에 먼 손으로 제동하고 F50에 가까운 손을 짚는다. 턱을 한 번 더 벌린 뒤 F82부터 처음 디딘 자리로 돌아온다.',
 '먼 손을 짚은 채 가슴이 먼저 돈다. 공이 되돌아올 때 가까운 손은 가슴 밑을 지나 F81에 바닥을 다시 짚는다.',
 '공을 비스듬히 내리누른 뒤 팔꿈치를 몸통 쪽으로 당긴다. 가까운 손은 처음 짚은 자리에서 움직이지 않는다.',
 '공이 멀어질 때 뒷발을 거둔다. 공이 돌아오면 한 발씩 물러나 F68에 먼 발, F84에 가까운 발이 제자리로 돌아온다.',
 '올라가는 공을 눈으로 따라간다. 양손을 위아래로 벌려 균형을 잡은 뒤 먼 손부터 차례로 땅을 짚는다.',
 'F53~56에 두 주먹을 고정한다. 어깨가 눌렸다 펴지면 가까운 손은 F85에, 먼 손은 F99에 처음 짚은 자리로 돌아온다.',
 '뒷발을 모았다가 수직으로 뛰어오른다. 내려오는 동안 이미 팔을 낮춰 착지 뒤 회복으로 이어진다.',
 '먼저 짚은 손을 축으로 골반이 나아간다. F72와 F75에 뒷발을 차례로 모으고 그 자리에서 다시 뛰어오른다.',
 '착지 전 정점은 짧게 스친다. 무게를 전부 싣는 마지막 구간에는 방향을 바꾸지 않는다.',
 'F27에 발목을 쥐고 F44에 뒷발이 뜬다. F102에 등이 닿는다. 상대는 F162부터 손을 짚고 일어나 F196과 F211에 발을 디딘다.',
 'F41에 먼 어깨가 밀리고 F45에 가까운 어깨가 압력을 받는다. 먼 손은 F75에, 가까운 손은 F87에 내려놓는다.',
 'F41에 뒷발을 옮긴다. F53에 한 손, F64에 다른 손으로 몸을 받친 뒤 F68에 마지막 발을 디뎌 물러선 자리에 선다.',
 '입을 벌리고 세 번 숨을 내쉰다. 어깨는 가슴보다 늦게 들리고 손가락에 힘이 실린다. 점차 잦아드는 숨소리는 합성했다.',
 'F130에서 두 손을 그대로 짚고 제동을 마친다. 강타 뒤 F215와 F229에 차례로 손을 거둬 다음 돌진을 준비한다.',
 '마지막 질주 보폭에서 발구름으로 이어진다. 지면을 떠난 뒤에는 수평 속도를 유지한다.',
 '일으켜 세운 뒤 머리를 넘어갈 때 손을 풀지 않는다. 접촉 후 반대편으로 손을 거둔다.',
 '첫 바퀴는 34프레임, 두 번째는 23프레임이다. 놓은 뒤 24프레임 동안 상대가 독립적으로 날아간다.',
 '거리 좁히기와 입 벌리기가 한 동작이다. F42부터 F62까지 손목이 턱 안쪽을 따라간다.',
 'F36에 문 손을 F58까지 놓지 않는다. F59에 분리되고 F83에 등이 닿는다.',
 'F34에 누르고 F47에 등이 닿는다. F72에 물고 F95에 놓으면 F104에 다시 떨어진다.',
 'F32에 턱 앞까지 온 손이 F33부터 빠진다. F39에 허공에서 닫힌 턱에는 명중 효과가 없다.',
 'F21에 고개가 젖혀진다. F35와 F47에 몸이 두 번 가라앉고, 두 번째엔 반대 손이 받친다.',
 'F46에 주저앉는다. 고개를 한 번 턴 뒤 팔을 뻗는다.',
 '끝 자세는 엎드린 호흡과 기상의 첫 자세에 이어진다.',
 '필요한 길이만큼 반복한 뒤 기상 첫 장으로 연결한다.',
 '바닥에서 시작해 네 발 경계 자세로 끝난다.',
 'F49에 어깨가 닿는다. F68에 마지막 숨을 내쉬고 F106부터 눈꺼풀과 손끝, 호흡이 모두 멈춘다.',
 ...sheets.filter(s=>s.end).map(s=>s.end.cue)
];
const src=make(1440,810);
function tile(s,f,w,h,diagram=false){
 const el=make(w,h),c=el.getContext('2d');
 const vapour=!diagram&&(s.id==='idle'||s.id==='rest');
 const v=frame(src.getContext('2d'),s,f,{tired,fx:vapour,paper:diagram,bones:diagram});
 // Fit the complete pose. The old fixed forward bias left less than
 // two document pixels behind the extended heel in the leap study.
 const {g,z,centre,bag}=v;
 const ends=[];
 const add=(p,r)=>ends.push(p[0]-r,p[0]+r);
 add(g.head,36);add(g.hip,40);add(g.chest,32);
 for(const p of [...g.pads,...g.arms.flat()])add(p,19);
 for(const p of [...g.feet,...g.legs.flat()])add(p,22);
 if(g.other){
   add(g.other.head,12);
   for(const p of [...g.other.arms.flat(),...g.other.legs.flat(),...g.other.feet])add(p,6)
 }
 if(bag)add([bag.x],17);
 const min=centre+Math.min(...ends)*z,max=centre+Math.max(...ends)*z;
 const sw=Math.min(1440,Math.max(max-min+70,810*w/h));
 const l=Math.max(0,Math.min(1440-sw,(max+min-sw)*.5));
 el.dataset.crop=[l,l+sw].join(',');el.dataset.frame=f;
 el.setAttribute('aria-label',s.name+' F'+f+(diagram?' 관절':' 자세'));
 c.imageSmoothingQuality='high';c.translate(w,0);c.scale(-1,1);
 c.fillStyle=diagram?'#eaece5':'#163c35';c.fillRect(0,0,w,h);
 const k=Math.min(w/sw,h/810);
 c.drawImage(src,l,0,sw,810,(w-sw*k)*.5,(h-810*k)*.5,sw*k,810*k);
 return el;
}
function study(s,f,w,diagram=false){
 const link=document.createElement('a');
 link.href=showcase(s.id,f);
 link.setAttribute('aria-label',s.name+' F'+f+' 열기');
 link.append(tile(s,f,w,508,diagram));
 return link
}
function contactChart(s,small=false){
 const w=small?338:696,x=small?74:105,span=w-x-(small?5:13);
 const el=make(w*2,small?242:204),c=el.getContext('2d');
 c.scale(2,2);c.font='bold '+(small?13:12)+'px "Malgun Gothic",sans-serif';c.textBaseline='middle';
 el.className=small?'support smallChart':'support';const rows=clips.get(s.id),dx=span/s.n;
 const labels=['가까운 손','먼 손','가까운 발','먼 발'],ranges=[];
 for(let j=0;j<4;j++){
   const y=j*22+16;c.fillStyle='#203a37';c.fillText(labels[j],0,y);
   c.fillStyle='#dee3db';c.fillRect(x,y-6,span,12);
   c.fillStyle=j%2?'#6a9d91':'#245e53';
   let first=null;const segments=[];
   for(let i=0;i<=rows.length;i++){
     if(rows[i]?.support[j])first??=i;
     else if(first!==null){
       c.fillRect(x+first*dx,y-6,(i-first)*dx,12);
       segments.push('F'+first+'–'+(i-1));first=null
     }
   }
   ranges.push(labels[j]+' '+(segments.join(', ')||'접지 없음'))
 }
 const beats=contacts[s.id]?.map(p=>p.at)??(s.hit!=null?[s.hit]:[]);
 for(let i of new Set([...s.keys,...beats]))line(c,[[x+i*dx,4],[x+i*dx,94]],beats.includes(i)?'#be5018':'#ac7627',beats.includes(i)?2:1.5);
 if(beats.length)ranges.push('접촉 '+beats.map(k=>'F'+k).join(', '));
 if(small){
   c.font='bold 12px Consolas,monospace';c.fillStyle='#425c55';c.fillText('F0',x,106);
   c.textAlign='right';c.fillText('F'+(s.n-1),x+span,106);
   if(s.hit!=null){c.fillStyle='#983611';c.textAlign='center';c.fillText('접촉 F'+beats.join(' · '),x+span*.5,106)}
 }
 el.setAttribute('role','img');el.setAttribute('aria-label',ranges.join('. '));
 return el;
}
function article(s,idx){
 const el=document.createElement('article');el.id=s?.id||'start';
 const top='<div class="rule"><strong>///　ONE FOR ALL　 /　 SILVERBACK</strong><span>FIELD NOTES　　 X – '+pad(idx)+'</span></div>';
 const bottom='<footer><span>GORILLA GORILLA GORILLA　 /　 MOTION STUDY</span><span>'+pad(idx+1)+'　 /　 '+pad(sheets.length+1)+'</span></footer>';
 if(!s){
  el.className='cover';el.innerHTML=top+
   '<h1>실버백 <i>전투 설계서　/　X</i></h1><div class="headline">220kg 수컷 우두머리 · 일반과 지침 모션 각 '+sheets.length+'종</div>'+
   '<div class="still"></div><h2>어떤 고릴라를 관찰했나</h2>'+
   '<p>교토시 동물원의 서부로랜드고릴라 수컷 MT. 측정 당시 24세, 체중 185.2kg이다. 폭 15cm의 수평 보 위를 스스로 걸은 5회 기록이다. X는 게임 특별 등급이며 UFC 전적이나 인간 선수 순위와 직접 비교하지 않는다.</p>'+
   '<table><tr><th>보행 표본</th><th>한 주기 거리</th><th>주기 시간</th><th>평균 속도</th><th>넓적다리 + 정강이</th></tr><tr><td>MT · 5회</td><td>1.00 ± 0.07m</td><td>1.67 ± 0.07초</td><td>0.60 ± 0.06m/s</td><td>0.683m</td></tr></table>'+
   '<div class="cols"><div><h2>관찰한 움직임</h2><p>세 개체의 평균 지지 시간은 앞다리 67.4%, 뒷다리 65.0%다. 같은 쪽 손은 발이 닿은 뒤 약 52.5% 주기가 지나 바닥에 닿는다. 이 값은 느린 보행 집단의 평균이다.</p></div>'+
   '<div><h2>게임에 옮긴 움직임</h2><p>기존 실버백 원화의 낮은 골반과 세운 등, 긴 팔을 유지한다. 실측 좌표는 보행 위상과 굽힘에 반영했다. 돌진 속도와 점프 높이, 잡기와 타격은 게임을 위해 설계했다.</p></div></div>'+
   '<div class="tail"><b>읽는 순서</b>　02–05 이동　06–08 표현　09–13 공격　14–16 도약　17 잡기　18–20 반응<br>21–22 연계　23–24 발목 잡기　25–27 깨물기　28 회피　29–30 피격　31–33 회복　34–39 사망</div>'+
   '<h2>근거와 이용 조건</h2><div class="source"><a href="https://doi.org/10.1002/ajpa.70400">Ito 등 · 관절각과 보행</a>　/　<a href="https://doi.org/10.1038/s41598-025-21780-2">보행 위상과 지면 반력</a>　/　<a href="https://doi.org/10.1038/s41598-021-86261-8">Wright 등 · 산악고릴라 가슴 두드리기</a><br><a href="https://doi.org/10.5281/zenodo.21784326">Ito &amp; Ogihara · Kinematics of knuckle-walking in western lowland gorillas</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a><br>MT1–5의 19개 3차원 지점을 측면으로 투영하고 진행 방향·주기·바닥·원화 비율을 조정했다.</div>'+bottom;
  const labels=el.querySelectorAll('th');
  el.querySelectorAll('td').forEach((td,i)=>td.dataset.label=labels[i].textContent);
  el.querySelector('.still').append(study(sheets[4],28,906),study(sheets[0],22,657,true));
 }else{
  const rows=rowsFor(s,tired),a=rows.filter(g=>!g.support.some(Boolean));
  const chainLink=recovery.includes(s.id)?'　<a href="'+showcase('fall')+'&series=1">쓰러짐부터 기상까지 ↗</a>':'';
  const source=s.kind===0?'MT 보행 좌표를 평지와 원화 체형에 맞춰 변환한 100프레임 주기.':s.kind===1?'관찰한 행동을 바탕으로 키 포즈와 박자를 설계했다.':'게임을 위해 그린 동작이다. 실제 동물의 속도나 힘을 나타내지 않는다.';
  el.innerHTML=top+'<h1><i>'+pad(idx)+'</i>　'+s.name+'</h1><div class="row"><span>'+s.group+'　 /　 '+(tired?'지침 · 게임 연출':method[s.kind])+'</span><span>60 fps　 ·　 '+s.n+' F　 ·　 '+(elapsed(s,s.n,tired)/60).toFixed(2)+'초</span></div><div class="still"></div><h2>다섯 개의 기준 자세</h2><div class="grid"></div>'+
    '<div class="cols"><div><h2>전투에서의 선택</h2><p>'+s.use+'</p></div><div><h2>실루엣과 관절</h2><p>'+s.detail+'</p></div></div>'+
    '<h2>접지 시간표</h2><small>색이 찬 구간은 지면 지지, 세로선은 기준 프레임, 짙은 주황색은 충격 시점이다. '+(a.length?'공중 구간은 F'+a[0].f+'–'+a.at(-1).f+'이다.':'항상 한 지점 이상 바닥에 닿는다.')+'</small><div class="chart"></div>'+
    '<div class="tail"><b>'+(s.end||s.id==='death'?'마지막 동작':'연결과 회복')+'</b>　'+transitions[idx-1]+'<br><a href="'+showcase(s.id,undefined,!tired)+'"><b>'+(tired?'일반':'지침')+' 재생 ↗</b></a>　'+tiredLine(s)+'</div><div class="source" style="margin-top:12px">'+source+' <a href="'+showcase(s.id)+'">재생 ↗</a>'+chainLink+'</div>'+bottom;
  const k=s.end||s.id==='death'?s.keys[4]:s.id==='run'?s.keys[0]:s.id==='chain'?s.keys[3]:s.id==='slam'?s.hit:s.keys[2];
  el.querySelector('.still').append(study(s,k,904),study(s,k,658,true));
  s.keys.forEach((f,i)=>{const a=document.createElement('a');a.href=showcase(s.id,f);
   a.innerHTML='<b>F'+String(f).padStart(3,'0')+'</b>'+s.notes[i];
   a.prepend(tile(s,f,s.id==='catch'?402:362,319));el.querySelector('.grid').append(a)
  });
  const play=document.createElement('a');play.href=showcase(s.id);
  play.className='playFull';play.textContent='전체 재생';el.querySelector('.grid').append(play);
  el.querySelector('.chart').append(contactChart(s),contactChart(s,true));
 }
 document.getElementById('book').append(el);document.getElementById('toc').add(new Option(s?pad(idx)+'　'+s.name:'실측 정보와 출처',el.id));
}
await ready;article(null,0);sheets.forEach((s,i)=>article(s,i+1));
const toc=document.getElementById('toc'),watch=document.getElementById('watch');
const articles=Array.from(document.querySelectorAll('article')),params=new URL(location.href).searchParams;
function active(el){
 toc.value=el.id;
 const s=sheets.find(s=>s.id===el.id);
 const f=params.get('move')===el.id&&params.has('frame')?Number(params.get('frame')):null;
 const back=s&&Number.isInteger(f)&&f>=0&&f<s.n;
 watch.href=showcase(s?.id,back?f:undefined);
 watch.textContent=back?'F'+f+' 보기':'동작 보기';
}
function goto(){
 const dest=articles.find(a=>a.id===location.hash.slice(1))||articles[0];
 dest.scrollIntoView({block:'start'});active(dest)
}
toc.onchange=()=>{history.replaceState(null,'','#'+toc.value);goto()};
let raf=false;
function track(){
 if(raf)return;
 raf=true;
 requestAnimationFrame(()=>{
  raf=false;
  const y=document.querySelector('nav').getBoundingClientRect().bottom+Math.min(innerHeight*.28,190);
  const current=articles.find(el=>el.getBoundingClientRect().bottom>y)||articles.at(-1);
  if(current.id!==toc.value)active(current)
 })
}
document.getElementById('loading').hidden=true;
window.addEventListener('scroll',track,{passive:true});window.addEventListener('hashchange',goto);
goto();window.bookReady=true;
