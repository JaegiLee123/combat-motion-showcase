import {actors} from './catalog.js?v=20261221_092647_codex';

const icons = {
  glass:'M19 19l-4.2-4.2 M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0',
  star:'M12 2.6l2.9 6 6.6.9-4.8 4.7 1.2 6.6-5.9-3.1-5.9 3.1 1.2-6.6-4.8-4.7 6.6-.9z',
  recent:'M3 12a9 9 0 1 0 2.4-6.1L3 8m0-5v5h5m4-1v5l3 2',
  arrow:'M5 12h14m-6-6 6 6-6 6', go:'M9 6l6 6-6 6', close:'M6 6l12 12M6 18 18 6',
  clips:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  link:'M8.5 15.5l7-7M7 10l-2 2a5 5 0 0 0 7 7l2-2M17 14l2-2a5 5 0 0 0-7-7l-2 2',
  sort:'M4 5h16M4 12h11M4 19h6', play:'M7 4v16l13-8z',
  lab:'M9 3h6M10 3v6L4 19a1.4 1.4 0 0 0 1 2h14a1.4 1.4 0 0 0 1-2L14 9V3M7 14h10',
  down:'M6 9l6 6 6-6'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`;
const tabs={all:'전체',fighters:'격투가',people:'인물',kim:'김평균',animals:'동물',robots:'로봇',saved:'즐겨찾기',recent:'최근 본 항목'};
const pages={all:'캐릭터',scenes:'대결 장면',lab:'실험실'};
const scenes=[
 ['김평균 vs 김평균','배트와 단검 · 자막 싱크 15장면','kinetic/duets.html?match=kim&scene=cross',['bat_civilian','dagger_civilian']],
 ['오타니 vs 김평균','배트와 단검 · 자막 싱크 6장면','kinetic/duets.html?match=pro&scene=read',['ohtani','dagger_civilian']],
 ['실버백 vs 김평균 100명','무너진 돌다리','kinetic/terrace.html?rev=9',['silverback','kr_avg_male']],
 ['호랑이 vs 사자','야생 도감','panthera/index.html?scene=vault&v=4',['tiger','lion']],
 ['김단군 vs 치타','사바나','savanna/index.html?scene=wild-brace',['dangun','cheetah']],
 ['프라치스 vs 모랄레스','UFC 336','../prates_vs_morales_showcase.html',['carlos_prates','michael_morales']],
 ['오타니 vs 김평균','양손 배럴 풀스윙','../all_characters_showcase.html?char=ohtani&target=kr_avg_male&skill=sig-ohtani-barrel-swing',['ohtani','kr_avg_male']],
 ['로봇 대치','대련실','kinetic/index.html?set=exchanges'],
 ['포위 돌파','1 대 10','kinetic/surge.html'],
 ['쇄도','1 대 10','kinetic/tide.html']
];
const labs=[
 ['대련실','타격과 대응','kinetic/index.html'],['KO 갤러리','승인된 쓰러짐 자세','../qa/ko_gallery.html'],
 ['스틱맨 타격','임팩트 비교','kinetic/impact.html'],['레드','스틱맨 동작실','kinetic/red.html'],
 ['반동','REBOUND 09','kinetic/rebound.html'], ['피벗','PIVOT 01','kinetic/pivot.html'],
 ['리코일','RECOIL 04','kinetic/recoil.html'], ['실버백 전투 설계서','캐릭터 연구','kinetic/silverback-report.html'],
 ['호랑이와 사자','야생 도감 관찰 기록','panthera/field-notes.html']
];
const aliases={
 kr_avg_male:'일반인 맨손 평균남성',bat_civilian:'야구방망이 야구배트 김평균배트 방망이를든김평균',
 musashi_one:'무사시 일도류 검객 사무라이 미야모토 검술 musashi miyamoto katana',
 musashi_two:'무사시 이도류 이천일류 사무라이 쌍검 미야모토 musashi miyamoto dual',
 lubu_foot:'여포 여봉선 방천화극 삼국지 呂布 lu bu lubu',
 lubu_ride:'기마여포 적토마 삼국지 방천화극 呂布 lu bu lubu red hare',
 redhare:'적토마 말 삼국지 여포 관우 redhare red hare horse 赤兎馬',
 dex_g17:'덱스 덱스권총 글록17 glock g17 dex pistol 김진영',
 dex_870:'덱스 덱스샷건 레밍턴870 산탄총 remington shotgun dex 김진영',
 dex_ak:'덱스 덱스소총 칼라시니코프 에이케이 ak47 ak-47 rifle dex 김진영',
 dex_awm:'덱스 덱스저격총 에땁 에이더블유엠 awm sniper dex 김진영',
 bruce_nunchaku:'이소룡쌍절곤 이소룡 쌍절봉 쌍절곤 bruce lee nunchaku',bruce_lee:'이소룡맨손 브루스리 bruce lee',
 saw_civilian:'김평균전기톱 전기톱든김평균 엔진톱 체인톱 chainsaw',
 dagger_civilian:'칼든김평균 칼을든김평균 김평균단검 나이프 knife', baekdu:'호랑이 이족 백두산 tiger',
 silverback:'은등고릴라 gorilla', kangaroo:'캥거루 캉가루',sunbear:'태양곰 곰',tiger:'범 네발',chimp:'chimpanzee',
 julien_kang:'줄리엔강 줄리엔 강 롱가드 복싱 클린치 julien kang',
 tyson:'마이크타이슨 전성기 피카부 가젤훅 복싱 헤비급 mike tyson',
 ohtani:'오타니쇼헤이 쇼헤이오타니 야구 투수 타자 배트 방망이 shohei', choi:'최홍만',dangun:'김단군'
};
const byId=new Map(actors.map(a=>[a.id,a]));
const normalize=s=>s.toLowerCase().replace(/[\s_.·\-]/g,'');
const portrait=a=>`./engine/library/portraits/${a.id}.png?v=${a.image}`;
const value=(s)=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const isWild=a=>a.href.includes('wild.html');
const route=(a,m)=>{
  if(!m)return a.href;
  const url=new URL(m[3]||a.href,location.href);
  url.searchParams.set((m[3]||a.href).startsWith('?')?'skill':'move',m[0]);
  return url.href;
};
const read=key=>{
  try {const a=JSON.parse(localStorage.getItem('motion.'+key));if(Array.isArray(a))return a.filter(id=>byId.has(id))}catch{}
  return [];
};
const save=(key,items)=>{try{localStorage.setItem('motion.'+key,JSON.stringify(items))}catch{}};
const params=new URLSearchParams(location.search);
const owns=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
let tab=params.get('tab'),order=params.get('sort')==='name'?'name':'default';
if(!owns(tabs,tab)&&!owns(pages,tab))tab='all';
let recent=read('recent'),saved=read('saved');
const mainTab=()=>owns(pages,tab)?tab:'all';
const isActors=()=>mainTab()==='all';
const $=sel=>document.querySelector(sel);
const el=document.createElement('div');el.id='library';document.body.append(el);
el.innerHTML=`
<header><div class="bound mast">
 <a class="brand" href="./all_characters_showcase.html" aria-label="모션 뱅크 홈">
  <svg viewBox="0 0 44 32" aria-hidden="true"><path d="M0 29 15 3h8L8 29zm12 0L27 3h8L20 29zm12 0L36.5 7H44L31.8 29Z"/></svg>MOTION<span>BANK</span>
 </a>
 <nav aria-label="검수실">${Object.entries(pages).map(([id,n])=>`<a href="?tab=${id}" data-tab="${id}">${n}</a>`).join('')}</nav>
 <div class="shortcuts">${['saved','recent'].map((id,i)=>`<a data-tab="${id}" href="?tab=${id}" aria-label="${tabs[id]}" title="${tabs[id]}">${icon(i?'recent':'star')}<span>${i?'최근 본 항목':tabs[id]}</span></a>`).join('')}</div>
</div></header>
<main class="bound">
 <div class="tools">
  <h1><span></span> <output aria-live="polite"></output></h1>
  <label class="search">${icon('glass')}<input type="search" id="find" aria-label="이름 또는 동작 검색" maxlength="96" autocomplete="off" spellcheck="false"><kbd>/</kbd></label>
 </div>
 <div class="strip">
   <nav id="groups" aria-label="캐릭터 종류">${Object.keys(tabs).slice(0,6).map(id=>`<a data-tab="${id}" href="?tab=${id}">${tabs[id]}<small></small></a>`).join('')}</nav>
   <label class="sort">${icon('sort')}<select aria-label="정렬 순서"><option value="default">기본순</option><option value="name">가나다순</option></select>${icon('down')}</label>
 </div>
 <section id="cards" aria-label="캐릭터 목록"></section>
 <div id="blank" hidden><span></span><button>전체 보기</button></div>
</main>
<dialog id="details" aria-labelledby="actorName">
 <div class="drawerTop"><div><h2 id="actorName"></h2><p></p></div><button class="dialogClose" aria-label="닫기">${icon('close')}</button></div>
 <div class="jumps"></div>
 <label class="search">${icon('glass')}<input id="moveSearch" aria-label="동작 목록 검색" type="search" placeholder="동작 찾기" autocomplete="off"></label>
 <div class="moves"></div>
</dialog>
`;
const grid=$('#cards'),find=$('#find'),details=$('#details'),moveSearch=$('#moveSearch'),sort=$('select');
sort.value=order;
find.value=params.get('q')||'';
const summary=a=>{
  const n=a.move.length;
  if(a.id==='julien_kang')return '동작 '+n+' · 표정 16';
  if(a.id==='tyson')return '동작 '+n+' · 표정 17';
  if(a.id==='ohtani')return '동작 '+n+' · 표정 14';
  if(a.id==='tiger'){
    const fight=a.move.filter(m=>m[3]).length;
    return '동작 '+(n-fight)+' · 공방 '+fight;
  }
  if(a.id==='kr_avg_male')return '동작·장면 '+n;
  if(a.id==='baekdu')return '이족형 · 기술 '+n;
  if(isWild(a))return (n===4?'기본 동작 ':'장면별 동작 ')+n;
  if(a.href.startsWith('?'))return n?'전용 기술 '+n:'공용 동작';
  return '동작 '+n;
};
function syncUrl(){
 const url=new URL(location.href);
 for(const [key,v] of [['tab',tab!=='all'?tab:''],['q',find.value.trim()],['sort',order!=='default'?order:'']]){
   if(v)url.searchParams.set(key,v);else url.searchParams.delete(key);
 }
 history.replaceState(history.state,'',url);
}
function search(a){
 const words=find.value.toLowerCase().trim().split(/\s+/).map(normalize).filter(Boolean);
 const key=normalize(a.name+' '+a.id+' '+(aliases[a.id]||'')+' '+(a.tag||''));
 if(words.every(w=>key.includes(w))||key.includes(words.join('')))return {a};
 const matches=a.move.filter(m=>{
   const text=normalize(m[0]+' '+m[1]);
   return words.every(w=>key.includes(w)||text.includes(w));
 });
 return matches.length?{a,matches}:null;
}
function subset(rows,id){
 if(id==='recent')return recent.map(key=>rows.find(x=>x.a.id===key)).filter(Boolean);
 if(id==='saved')return rows.filter(x=>saved.includes(x.a.id));
 return id==='all'?rows:rows.filter(x=>x.a.category===id);
}
function tile({a,matches},index){
 const favorite=saved.includes(a.id),first=matches?.[0],text=first?first[1]:summary(a);
 return `<article data-character="${a.id}" class="actor ${a.category}">
 <a class="entry" href="${route(a,first)}" data-open="${a.id}" aria-label="${value(a.name+' · '+text)}">
  <div class="portrait"><img alt="" ${index>17?'loading="lazy"':''} src="${portrait(a)}" draggable="false"></div>
  <div class="info"><h2>${value(a.name)}</h2><p class="${first?'hit':''}">${value(text)}</p></div>
 </a>
 <button type="button" class="pin" aria-label="${value(a.name)} 즐겨찾기" aria-pressed="${favorite}" title="즐겨찾기">${icon('star')}</button>
 <button type="button" class="show" title="동작 목록" aria-label="${value(a.name)} 동작 목록">${icon('clips')}</button>
 </article>`;
}
function extraTile([title,sub,href,cast]){
 return `<a class="extra" href="./engine/${href}">
  ${cast?`<div class="cast">${cast.map(k=>`<img alt="" src="${portrait(byId.get(k))}">`).join('')}</div>`:icon(tab==='lab'?'lab':'play')}
  <div><p>${sub}</p><h2>${title}</h2></div>${icon('arrow')}</a>`;
}
function render(){
 const library=isActors(),special=['saved','recent'].includes(tab);
 document.title=(library?special?tabs[tab]:'캐릭터 도감':pages[tab])+' · 모션 뱅크';
 $('h1 span').textContent=library?special?tabs[tab]:'캐릭터 도감':pages[tab];
 $('.strip').hidden=!library;
 find.placeholder=library?'캐릭터, 동작 검색':'제목 검색';
 for(const node of el.querySelectorAll('[data-tab]')){
   const id=node.dataset.tab,active=node.closest('.mast nav')?id===mainTab():id===tab;
   if(active)node.setAttribute('aria-current','page');else node.removeAttribute('aria-current');
 }
 let results;
 grid.className=library?'actors':'extras';
 grid.setAttribute('aria-label',$('h1 span').textContent);
 if(library){
   const rows=actors.map(search).filter(Boolean);
   for(const t of el.querySelectorAll('#groups a'))t.querySelector('small').textContent=subset(rows,t.dataset.tab).length;
   results=subset(rows,tab);
   if(order==='name')results.sort((x,y)=>x.a.name.localeCompare(y.a.name,'ko'));
   else if(find.value&&tab!=='recent')results.sort((x,y)=>Number(!!x.matches)-Number(!!y.matches));
   grid.innerHTML=results.map(tile).join('');
 }else{
   results=(tab==='scenes'?scenes:labs).filter(x=>normalize(x[0]+x[1]).includes(normalize(find.value)));
   grid.innerHTML=results.map(extraTile).join('');
 }
 $('h1 output').textContent=results.length;
 $('#blank').hidden=!!results.length;
 if(!results.length)$('#blank span').textContent=!find.value&&special?(tab==='saved'?'카드의 별을 누르면 여기에 모입니다.':'캐릭터를 열면 이곳에 최근 본 순서로 표시됩니다.'):'검색 결과가 없습니다.';
 syncUrl();
}
let current,matched,noticeTimer;
function moves(){
 const q=normalize(moveSearch.value);
 const list=current.move.filter(m=>normalize(m[0]+m[1]).includes(q));
 $('.moves').innerHTML=list.map((m,i)=>{
   const group=current.id==='tiger'&&(!i||list[i-1][3]!==m[3])
     ? '<h3>'+(m[3]?'사자전 · 단독 동작과 투명 시트':'설산 · 기본 동작')+'</h3>':'';
   return group+`<a data-open="${current.id}" class="${matched?.includes(m)?'found':''}" href="${route(current,m)}">
  <span>${value(m[1])}</span><small>${m[2]} F</small>${icon('go')}</a>`}).join('')||`<p>${current.move.length?'일치하는 동작이 없습니다.':'공방에서 공용 기술을 선택하세요.'}</p>`;
}
function show(a){
 current=a;matched=search(a)?.matches;
 $('#actorName').textContent=a.name;
 $('.drawerTop p').textContent=summary(a);
 const duel=a.link||(a.id==='cheetah'?'./engine/savanna/index.html':['tiger','lion'].includes(a.id)?'./engine/panthera/index.html':'');
 $('.jumps').innerHTML=`<a data-open="${a.id}" href="${a.href}">${a.href.startsWith('?')?'공방 열기':'도감 열기'} ${icon('arrow')}</a>
 ${duel?`<a data-open="${a.id}" href="${duel}">공방 보기</a>`:''}<button class="copy">${icon('link')} 링크 복사</button>`;
 moveSearch.value='';
 moveSearch.closest('label').hidden=!a.move.length;
 moves();
 details.showModal();document.body.classList.add('dialogOpen');
 $('.moves').scrollTop=0;
 $('.moves .found')?.scrollIntoView({block:'nearest'});
}
async function copy(){
 const url=new URL(current.href,location.href).href;
 try{
   await navigator.clipboard.writeText(url);
   $('.copy').textContent='복사 완료';
   clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('.copy').innerHTML=icon('link')+' 링크 복사',1700);
 }catch{window.prompt('캐릭터 주소 복사',url)}
}
function switchTo(id){
 if(!isActors()||!owns(tabs,id)||id===tab||['saved','recent'].includes(id)||tab==='saved'||tab==='recent')find.value='';
 tab=id;render();window.scrollTo(0,0);
}
function visit(e){
 const id=e.target.closest('[data-open]')?.dataset.open;
 if(!id)return;
 recent=[id,...recent.filter(k=>k!==id)].slice(0,24);save('recent',recent);
}
el.addEventListener('auxclick',visit);
el.addEventListener('click',e=>{
 const t=e.target;
 visit(e);
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const item=t.closest('[data-character]'),page=t.closest('a[data-tab]');
 if(page){e.preventDefault();switchTo(page.dataset.tab);return}
 if(t.closest('.dialogClose')||t===details&&
    (e.clientX<details.getBoundingClientRect().left||e.clientX>details.getBoundingClientRect().right||e.clientY<details.getBoundingClientRect().top||e.clientY>details.getBoundingClientRect().bottom))details.close();
 if(t.closest('.copy'))copy();
 if(!item)return;
 const id=item.dataset.character;
 if(t.closest('.pin')){
   const pinned=saved.includes(id);
   saved=pinned?saved.filter(k=>k!==id):[...saved,id];save('saved',saved);
   if(tab==='saved')render();else item.querySelector('.pin').setAttribute('aria-pressed',String(!pinned));
 }
 if(t.closest('.show'))show(byId.get(id));
});
details.addEventListener('close',()=>document.body.classList.remove('dialogOpen'));
find.addEventListener('input',render);
moveSearch.addEventListener('input',moves);
sort.onchange=()=>{order=sort.value;render()};
$('#blank button').onclick=()=>{find.value='';switchTo('all')};
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.matches('input,select')){
   e.preventDefault();(details.open?moveSearch:find).focus();
 }
 if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input')){
   const area=e.target===find?grid:$('.moves');
   if(area.children.length===1)area.querySelector('a')?.click();
 }
});
window.addEventListener('pageshow',e=>{if(e.persisted){recent=read('recent');saved=read('saved');render()}});
render();
