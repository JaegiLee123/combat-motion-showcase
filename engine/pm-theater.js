import {pmSound,pmAmbience} from './pm-audio.js?v=20261219_224021_gemini';

// Stop on the first contact drawing. On release give the first transfer of
// weight its own exposure. A scrub or manual slow replay always stays 1:1.
export function nightStop(b,sk,reply){
 if(reply==='evade')return 0;
 const leg=b.kind==='knee'||b.kind==='calf';
 if(reply==='guard')return leg?17:0;
 if(b.kind==='knee')return b.power===4?100:51;
 if(b.kind==='calf')return b.power===4?84:42;
 if(b.frame===sk.special?.[4]||b.extra==='high')return 67;
 return b.power===4?33:16;
}
export function nightTime(sk,f,advance,speed,outcome,enabled){
 let to=f+advance;
 if(!enabled)return to;
 const frame=Math.round(f);
 const close=b=>(b.kind==='knee'||b.kind==='calf')&&frame>=b.frame-6&&frame<b.frame+10;
 const hit=sk.beats.find(close)||sk.legPasses?.find(close);
 if(!hit)return to;
 const t=frame-hit.frame;
 const pass=outcome==='evade'||hit.reply==='pull';
 if(!pass&&outcome==='yield'&&hit.reply!=='block'&&speed===1&&t>=0){
  const scale=hit.power===4?[.57,.42,.49,.58,.66,.8,.91,1,1,1]:[.75,.66,.78,.9,1,1,1,1,1,1];
  to=f+advance*scale[t];
 }
 // Even at low refresh rates show the last gap, contact and initial recoil.
 for(const key of (pass?[-4,-2,-1,0,2]:[-3,-1,0,1,3])){
  if(t<key&&Math.round(to)>=hit.frame+key){
   if(Math.round(to)>hit.frame+key||key===0)return hit.frame+key;
  }
 }
 return to;
}

// Drive all transients from the frame the renderer actually exposes, never wall-clock time.
export function makeNightMix(juice){
 let last=null,bus,bed,until=0,cues=[];
 function off(){
  if(!bus)return;
  const now=juice.actx.currentTime;
  const out=bus;
  out.gain.setTargetAtTime(0,now,.009);
  if(bed)bed.stop(now+.045);
  setTimeout(()=>out.disconnect(),140);
  bus=bed=last=null;
 }
 let parallel;
 function step(sk,before,f,reply,other=null){
  const c=juice.actx;
  if(!c||c.state!=='running'||document.hidden)return;
  if(last!==sk||!bus||parallel!==other||bus.pmOutcome!==reply){
   off();last=sk;parallel=other;
   bus=c.createGain();bus.pmOutcome=reply;bus.gain.value=.82;bus.connect(c.destination);
   cues=[];
   for(const take of other?[sk,other]:[sk]){
    const side=take===sk?.75:-.75,split=sk.special?.[0]==='clash'?220:120;
    for(const e of take.foley)if((take===sk||e[0]>=split)&&(reply==='yield'||['dash','turn','slip'].includes(e[1])))
     cues.push(other&&e[0]>=split?[...e.slice(0,3),side]:e);
    for(const b of take.beats){
    if(take!==sk&&b.frame<split)continue;
    const avoid=reply==='evade',guard=reply==='guard'||b.reply==='block';
    if(!avoid&&!guard&&take.special?.[0]!=='clash'&&(b.frame===take.special?.[4]||b.extra==='high'))cues.push([b.frame,'finish',4,b.dir*.5]);
    const leg=b.kind==='calf'||b.kind==='knee';
    if(leg&&!avoid){
     cues.push([b.frame-6,b.kind==='calf'?'whip':'draw',guard?2:b.power,-b.dir*.71]);
     if(!guard&&b.extra!=='intercept')cues.push([b.frame+(b.kind==='calf'?10:6),b.kind==='calf'?'scuff':'air',b.power,b.dir*.46]);
    }else if(!avoid&&!guard&&b.extra!=='wind'&&!['pound','slam'].includes(b.kind))cues.push([b.frame-4,'slip',1,-b.dir*.41]);
    cues.push([b.frame,avoid?'slip':guard?'block':b.kind,b.power,other&&b.frame>=split?side:b.dir*.46]);
    }
   }
   if(other)bus.gain.value=.61;
  }
  const t=c.currentTime;
  if(!bed||t>until){
   bed=pmAmbience(c,bus,t,6,211+sk.count+f);until=t+5.74;
  }
  for(const [at,kind,power,side] of cues)if(before<at&&at<=f)pmSound(c,bus,kind,power,side,t,at+sk.count);
 }
 return {off,step};
}

const style=String.raw`
body.pm-only> :not(#pm){display:none!important}
html:has(body.pm-only){background:#09090f}
body.pm-only{margin:0;padding:0;display:block;background:radial-gradient(ellipse at 10% 0%,#31161d70,transparent 50%),radial-gradient(ellipse at 95% 20%,#29184477,transparent 56%),#09090f;color:#fcf8ff;min-height:100svh;overflow-x:hidden}
#pm{--red:#ff7558;--pur:#c4a4ff;width:min(1120px,calc(100% - 40px),max(740px,calc(200svh - 584px)));margin:0 auto;padding:20px 0 16px;font:600 14px/1.36 'Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:-.035em;color:#fcf9ff;word-break:keep-all}
#pm *{box-sizing:border-box}
#pm .pm-top,#pm .pm-head,#pm .pm-bar,#pm .pm-last,#pm .pm-notes{display:flex;align-items:center;justify-content:space-between}
#pm .pm-top{font:800 11px Arial,sans-serif;letter-spacing:.13em;color:#a5a0b2}
#pm .pm-top strong{font:italic 1000 13px 'Arial Black',Arial,sans-serif;color:white;letter-spacing:-.03em}
#pm .pm-top strong:before{content:"";display:inline-block;width:5px;height:12px;background:var(--red);transform:skewX(-22deg);box-shadow:7px 0 var(--red);margin:0 13px -1px 2px}
#pm .pm-top span{font:700 12px 'Malgun Gothic',sans-serif;letter-spacing:-.025em}
#pm .pm-head{position:relative;padding:12px 0 15px;gap:10px}
#pm .pm-side{display:flex;align-items:center;gap:12px;color:var(--red)}
#pm .pm-side:last-child{color:var(--pur)}
#pm .pm-side strong{color:white;letter-spacing:-.055em;line-height:1.14;font-size:clamp(18px,3.3vw,34px);font-weight:950}
#pm .pm-side span{font:italic 1000 17px 'Arial Black',Arial,sans-serif;letter-spacing:-.06em;padding:4px 8px;min-width:35px;text-align:center;background:#26171e;border:1px solid currentColor;clip-path:polygon(50% 0,100% 12%,95% 76%,50% 100%,5% 76%,0 12%);box-shadow:inset 0 0 14px #ff643726}
#pm .pm-side:last-child span{background:#221639;box-shadow:inset 0 0 14px #ab79ff38}
#pm .pm-vs{font:italic 1000 22px Arial,sans-serif;color:#858093;letter-spacing:-.07em;position:absolute;left:50%;transform:translateX(-50%)}
#pm #pmRing{position:relative;overflow:hidden;background:#0d0c17;isolation:isolate;outline:1px solid #ffffff15;aspect-ratio:2}
#pm #pmRing:after{content:"";position:absolute;top:0;left:0;width:100%;height:3px;background:linear-gradient(100deg,var(--red) 0%,#fe473e 49.5%,#0000 49.6% 50.4%,#975ef7 50.5%,var(--pur));pointer-events:none}
#pm .stage-camera-rig{width:100%!important;max-width:100%!important;height:auto!important;aspect-ratio:2}
#pm #stagePill,#pm #stageFxTag,#pm #juiceCallout,#pm #syncStageWrap{display:none!important}
#pm .pm-frame{background:#14141e;box-shadow:0 12px 40px #0004}
#pm input{appearance:none;-webkit-appearance:none;border:0;padding:0;position:relative;display:block;z-index:5;width:100%;height:20px;margin:-10px 0;background:linear-gradient(90deg,#ff7457 0%,#e382a0 calc(var(--pc) * .58),#d6acff var(--pc),#454458 var(--pc)) center/100% 4px no-repeat;cursor:pointer;touch-action:pan-y}
#pm input::-webkit-slider-thumb{appearance:none;background:#fff;border-radius:100%;height:12px;width:12px;box-shadow:0 0 6px #050312}
#pm input::-moz-range-thumb{border:0;background:#fff;border-radius:100%;height:12px;width:12px}
#pm .pm-bar{padding:7px 10px 6px;justify-content:flex-start;gap:5px;flex-wrap:wrap}
#pm button,#pm a{appearance:none;text-decoration:none;border:none;margin:0;border-radius:5px;padding:5px 10px;min-width:40px;height:38px;display:inline-flex;align-items:center;justify-content:center;background:transparent;cursor:pointer;color:#dfddeb;font:inherit;font-size:13px;white-space:nowrap;letter-spacing:-.025em;box-shadow:none;transition:background-color .12s}
#pm button[aria-pressed=true]{background:#282237;color:#dec6ff}
#pm button:hover,#pm a:hover{background-color:#39374a;color:white}
#pm button:focus-visible,#pm a:focus-visible{outline:2px solid #ffd7ae}
#pm svg{width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#pm #pmPlay{background:#eeeaf8;color:#100f19}
#pm #pmClock{font:700 12px Consolas,monospace;letter-spacing:.02em;color:#c3c0d4;margin:0 auto 0 4px;font-variant-numeric:tabular-nums}
#pm #pmSound{gap:6px}
#pm #pmSpeed{width:54px;font:bold 14px Arial}
#pm .pm-notes{gap:16px;min-height:52px;color:#d8d4e2;font-size:15px;padding:7px 0}
#pm .pm-notes b{color:var(--pur);margin-right:13px;font:900 12px Arial;letter-spacing:.07em}
#pm #pmFork{color:#ffe1ce;border:1px solid #754546;height:34px}
#pm #pmDouble{display:none}
#pm .pm-split #pmRing{display:grid;grid-template-columns:1fr 1fr;gap:2px;aspect-ratio:4}
#pm .pm-split #pmDouble{display:block;position:relative;cursor:pointer}
#pm #pmAlt{display:block;width:100%;height:auto;image-rendering:pixelated}
#pm .pm-split #pmDouble:after,#pm .pm-split .stage-screen:after{content:'A';position:absolute;right:8px;top:8px;padding:2px 6px;background:#18111dee;color:var(--red);font:900 13px Arial;border-left:2px solid;pointer-events:none;z-index:4}
#pm .pm-split .stage-screen:after{content:'B';color:var(--pur)}
#pm .pm-split #pmLoop{color:#a69db4;cursor:default}
#pm .pm-split .stage-screen{min-width:0}
#pm .pm-grid{display:grid;grid-template-columns:repeat(12,1fr);gap:6px}
#pm .pm-grid button{grid-column:span 3;height:auto;min-height:56px;flex-direction:column;align-items:flex-start;border-radius:2px;background:#161620;border-top:2px solid #333244;padding:8px 10px;gap:4px;font-size:15px;font-weight:850;white-space:normal;text-align:left;position:relative;overflow:hidden}
#pm .pm-grid button small{font:bold 10px Arial,sans-serif;color:#a3a2bc;letter-spacing:.11em;white-space:pre}
#pm .pm-grid button:nth-child(-n+4){grid-column:span 3;min-height:66px;background:linear-gradient(112deg,var(--shade),#161623);border-color:var(--edge);font-size:17px}
#pm .pm-grid button:nth-child(-n+4) small{color:var(--tone)}
#pm .pm-grid button svg{position:absolute;right:6%;width:39px;height:39px;color:var(--tone);stroke-width:1.65;opacity:.7}
#pm .pm-grid button[aria-current=true],#pm .pm-grid button:hover{background:linear-gradient(110deg,var(--edge),var(--shade));border-color:var(--tone);color:#fff}
#pm .pm-grid button[aria-current=true] svg{opacity:1;filter:drop-shadow(0 0 7px currentColor)}
#pm .pm-grid button[aria-current=true] small{color:#fff}
#pm .pm-grid button[aria-current=true]:after{content:'';position:absolute;bottom:0;right:0;width:11px;height:11px;background:var(--tone);clip-path:polygon(0 100%,100% 0,100% 100%)}
#pm [data-owner="0"]{--tone:#ff8461;--edge:#792e29;--shade:#341b24}
#pm [data-owner="1"]{--tone:#ceb4ff;--edge:#583695;--shade:#291f46}
#pm .pm-charge{pointer-events:none;display:block;position:absolute;top:0;height:4px;background:linear-gradient(90deg,#ff4431,#ffb26b,#ffefde);width:calc(var(--meter,0) * 49.5%);left:0;box-shadow:0 0 10px #ff735577;z-index:3}
#pm #pmRing[data-owner="1"] .pm-charge{left:auto;right:0;background:linear-gradient(-90deg,#9550f9,#e9caff,#afffff);box-shadow:0 0 10px #aa8aff88}
#pm #pmRing[data-owner="2"] .pm-charge{background:linear-gradient(90deg,#ff583b,#ffcd87,#fffcec,#b2fcff,#c17eff);left:50%;transform:translateX(-50%);width:calc(var(--meter) * 100%)}
#pm [data-owner="2"]{--tone:#ffe5ac;--edge:#8c542e;--shade:#37222c}
#pm .pm-grid button:nth-last-child(-n+2) small{color:var(--tone)}
#pm .pm-grid button:nth-last-child(-n+2){border-color:var(--edge);background-image:linear-gradient(100deg,var(--shade),transparent)}
#pm .pm-grid button:nth-last-child(-n+2)[aria-current=true]{border-color:var(--tone)}
#pm .pm-grid button:nth-last-child(-n+2)[aria-current=true] small{color:white}
#pm .pm-actions{display:flex;flex-shrink:0;gap:7px}
#pm #pmJump{color:var(--tone);background:var(--shade);border:1px solid var(--edge);height:34px;gap:4px}
#pm #pmJump[hidden]{display:none}
#pm #pmJump[aria-pressed=true],#pm #pmJump:hover{color:white;background:var(--edge)}
#pm #pmJump svg{width:15px;height:15px}
#pm #pmFork:hover{background:#38222d}
#pm .pm-last{color:#9490a7;font-size:12px;margin-top:5px}
#pm .pm-last a{height:32px;font-size:12px;color:#bbb7d0;padding-right:0}
@media(min-width:761px) and (max-width:940px){
 #pm .pm-grid button svg{width:27px;height:27px}
 #pm .pm-grid button:nth-child(-n+4){font-size:15px}
}
@media(max-width:760px){
 #pm{width:calc(100% - 24px);padding:16px 0}
 #pm .pm-head{padding:15px 0}
 #pm .pm-side{gap:6px}
 #pm .pm-side span{min-width:25px;font-size:14px;padding:4px}
 #pm .pm-vs{font-size:15px}
 #pm .pm-bar{display:grid;grid-template-columns:repeat(4,1fr);padding:9px 5px 5px;gap:3px}
 #pm .pm-bar button{font-size:13px;width:100%!important;padding:4px}
 #pm #pmClock{font-size:10px;margin:auto;white-space:nowrap}
 #pm .pm-grid{grid-template-columns:repeat(4,1fr);gap:5px}
 #pm .pm-grid button{grid-column:span 1;min-height:51px;padding:6px 4px;font-size:12px;letter-spacing:-.045em}
 #pm .pm-grid button:nth-child(n+5) small{letter-spacing:0;font-size:8px}
 #pm .pm-grid button:nth-last-child(-n+2){grid-column:span 1}
 #pm .pm-grid button:nth-child(-n+4){grid-column:span 2;padding:7px}
 #pm .pm-grid button:nth-child(-n+4){min-height:56px;font-size:14px}
 #pm .pm-grid button svg{width:28px;height:28px;right:7%}
 #pm .pm-grid button small{font-size:9px}
 #pm .pm-actions{flex-direction:column;gap:4px}
 #pm #pmJump{font-size:12px;padding:4px 7px}
 #pm #pmJump svg{width:13px;height:13px}
 #pm .pm-notes{font-size:13px;line-height:1.48;min-height:89px;gap:8px}
 #pm .pm-notes b{display:block;font-size:10px;margin-bottom:3px}
 #pm #pmFork{font-size:12px;padding:4px 7px;flex-shrink:0}
 #pm .pm-split #pmRing{grid-template-columns:1fr;aspect-ratio:1}
 #pm .pm-last{font-size:11px}
 #pm .pm-top span{font-size:11px}
}
@media(max-width:350px){
 #pm .pm-grid button svg{width:22px;height:22px}
 #pm .pm-grid button small{font-size:8px}
 #pm .pm-side strong{font-size:16px}
}
@media(max-height:540px) and (orientation:landscape){
 #pm{width:min(100%,calc(200svh - 106px));padding:0}
 #pm .pm-top,#pm .pm-head{display:none}
 #pm .pm-bar{display:flex;gap:1px;padding:7px 2px 1px}
 #pm .pm-bar button{width:auto!important;padding:3px 7px}
 #pm #pmClock{margin-right:auto}
 #pm .pm-split #pmRing{grid-template-columns:1fr 1fr;aspect-ratio:4}
}
`;

function icon(d){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'}
const chapters=[
 ['CALF KICK','카프 브레이크',0,'M4 4L13 6L16 15L21 17L21 19L12 19L9 11L3 10 M2 15L8 15 M4 18L9 18 M7 21L10 21'],
 ['COUNTER','잠금 해제',1,'M10 3L3 6L3 11Q3 16 10 21L9 15L13 11L10 8Z M15 4L21 6L21 11Q21 16 14 21L16 14L19 11L14 9Z'],
 ['KNEE','요격 니킥',0,'M3 18L13 7L17 9L9 21L7 19L10 13L5 20Z M8 5L17 2L21 10 M19 14L15 20'],
 ['HOOK','쌍철퇴',1,'M7 15L15 7L12 4L15 1L23 9L20 12L17 9L9 17Z M7 7Q-4 19 9 21Q15 22 21 15 M3 6L1 10'],
 ['RANGE','잽과 앞차기',1],['CAGE','철망 탈출',0],['SWITCH','두 번의 교차',1],
 ['READ','읽힌 필살기',0],['STEP A','한 걸음 더',0],['STEP B','반 박자 늦게',1],
 ['CLASH A','첫발에 돌진',0],['CLASH B','멈춘 뒤 반격',1]
];
export function theater({state,engine,juice,el,nightIds,togglePlay,chooseMotion,setPlayButtonUI,syncScrubberBounds,renderBeatChips,renderFrame}){
 const css=document.createElement('style');css.textContent=style;document.head.append(css);
 const root=document.createElement('div');root.id='pm';
 document.title='프라치스 vs 모랄레스 · 반 박자 필살기 편 | ONE FOR ALL';
 root.innerHTML=`
  <div class="pm-top"><strong>ONE FOR ALL</strong><span>반 박자　/　필살기 편　·　가상 대결</span></div>
  <div class="pm-head"><div class="pm-side"><span>S</span><strong>프라치스</strong></div><div class="pm-vs">VS</div><div class="pm-side"><strong>모랄레스</strong><span>SS</span></div></div>
  <div class="pm-frame">
   <div id="pmRing"><i class="pm-charge"></i><div id="pmDouble"><canvas id="pmAlt" width="800" height="400"></canvas></div></div>
   <input id="pmSeek" type="range" min="0" max="389" step="1" aria-label="장면 프레임">
   <div class="pm-bar">
    <button id="pmPlay"></button>
    <button id="pmPrev" aria-label="이전 프레임" title="이전 프레임 (←)"></button>
    <button id="pmNext" aria-label="다음 프레임" title="다음 프레임 (→)"></button>
    <output id="pmClock" aria-live="off"></output>
    <button id="pmSpeed" title="재생 속도 조절"></button>
    <button id="pmLoop" title="이어보기와 장면 반복 전환"></button>
    <button id="pmFx" title="타격 연출 전환"></button>
    <button id="pmSound" title="소리 전환"></button>
   </div>
  </div>
  <div class="pm-notes"><div><b id="pmIndex"></b><span id="pmDesc"></span></div><div class="pm-actions"><button id="pmJump" title="필살기 직전부터 느리게 보기"></button><button id="pmFork"></button></div></div>
  <div class="pm-grid" id="pmChapters"></div>
  <div class="pm-last"><span>전투력 기준 등급　·　60 FPS</span><a id="pmInspect">현재 프레임 자세히 보기 ↗</a></div>
 `;
 document.body.append(root);
 el('pmRing').append(document.querySelector('.stage-screen'));
 document.body.classList.add('pm-only');
 const get=k=>el('pm'+k),seek=get('Seek');
 const set=(k,x)=>{const e=get(k);if(e.textContent!==x)e.textContent=x};
 const pressed=(k,v)=>{const e=get(k);if(e.getAttribute('aria-pressed')!==String(v))e.setAttribute('aria-pressed',String(v))};
 get('Prev').innerHTML=icon('M6 5V19 M18 5L9 12L18 19Z');
 get('Next').innerHTML=icon('M18 5V19 M6 5L15 12L6 19Z');
 const pairs=[
  {a:nightIds.indexOf('duel-pra-mor-night-04'),b:nightIds.indexOf('duel-pra-mor-night-05'),split:120,cue:75},
  {a:nightIds.indexOf('duel-pra-mor-night-11'),b:nightIds.indexOf('duel-pra-mor-night-12'),split:220,cue:177}
 ];
 const pairFor=n=>[pairs[0].a,pairs[0].b].includes(n)?pairs[0]:pairs[1];
 let pair=pairs[1];
 let previous=null,replay=null;
 function clearReplay(){
  if(replay)state.speed=replay.speed;
  replay=null;
 }
 const band=root.querySelector('.pm-frame');
 function exit(){
  if(!previous)return;
  state.pmCompare=false;state.pmAltId=null;state.pmSplit=null;state.tour=previous.tour;state.speed=previous.speed;
  previous=null;band.classList.remove('pm-split');get('Loop').disabled=false;idx=-1;
 }
 function go(i,f=0,play=true){
  chooseMotion(nightIds[i]);state.frame=Math.min(f,engine.getSkillById(nightIds[i]).count-1);
  state.lastTriggeredBeatKey='';state.playing=play;setPlayButtonUI();
  juice.clearEffects();syncScrubberBounds();renderBeatChips();renderFrame();
 }
 for(const [i,[label,title,owner,art]] of chapters.entries()){
  const b=document.createElement('button');
  b.dataset.owner=owner;
  b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'　'+label+'</small>'+title+(art?icon(art):'');
  b.onclick=()=>{clearReplay();exit();go(i)};
  get('Chapters').append(b);
 }
 let idx=-1,running,sound;
 function display(){
  const n=nightIds.indexOf(state.skillId);if(n<0)return;
  const sk=engine.getSkillById(state.skillId),f=Math.min(sk.count-1,Math.round(state.frame));
  const cut=sk.special;
  if(replay&&(!cut||replay.id!==sk.id||f<replay.from||f>replay.end))clearReplay();
  if(replay){
   const slow=Math.abs(f-cut[4])<=6;
   state.speed=f<cut[3]?1:slow?.25:.5;
  }
  const meter=cut&&state.fx&&f<=cut[4]+8?Math.max(0,Math.min(1,(f-cut[2]+56)/56,(cut[4]+8-f)/8)):0;
  get('Ring').style.setProperty('--meter',meter.toFixed(3));
  if(get('Jump').getAttribute('aria-pressed')!==String(!!replay)){
   get('Jump').innerHTML=icon(replay?'M4 6L11 12L4 18Z M13 6L20 12L13 18Z':'M4 11A8 8 0 1 1 7 18 M4 4V11H10 M11 9L15 12L11 15Z')+(replay?'원래 속도':'필살기 다시');
   pressed('Jump',!!replay);
  }
  if(state.pmCompare){
   const alt=engine.getSkillById(state.pmAltId);
   engine.renderSkillFrame(get('Alt'),alt.id,Math.min(alt.count-1,f),{
    lead:0,outcome:state.outcome,fx:state.fx,stage:state.stage,koPreset:state.koPreset
   });
  }
  if(n!==idx){
   idx=n;seek.max=sk.count-1;
   for(const [i,b] of Array.from(get('Chapters').children).entries())b.setAttribute('aria-current',String(n===i||state.pmCompare&&i===pair.a));
   set('Index',state.pmCompare?'A  /  B':String(n+1).padStart(2,'0')+' / '+nightIds.length);
   set('Desc',state.pmCompare?(pair===pairs[0]?'120프레임부터 모랄레스의 두 번째 발이 달라진다.':'220프레임부터 모랄레스의 첫발을 보면 같은 니킥이 왜 갈리는지 보인다.'):sk.description);
   get('Jump').hidden=!sk.special||!!state.pmCompare;
   get('Ring').dataset.owner=get('Jump').dataset.owner=String(sk.special?.[1]??chapters[n][2]);
  }
  set('Fork',state.pmCompare?'비교 닫기':pairFor(n)===pairs[0]?'걸음 비교':'승부 비교');
  seek.value=f;seek.style.setProperty('--pc',100*f/(sk.count-1)+'%');
  set('Clock',String(f).padStart(3,'0')+' / '+(sk.count-1)+' F');
  get('Inspect').href=location.pathname+'?skill='+sk.id+'&frame='+f;
  if(running!==state.playing){
   running=state.playing;get('Play').innerHTML=icon(running?'M8 5V19 M16 5V19':'M6 4V20L20 12Z');
   get('Play').setAttribute('aria-label',running?'일시정지':'재생');
  }
  set('Loop',state.pmCompare?'동시 반복':state.tour?'이어보기':'장면 반복');pressed('Loop',!state.tour);
  set('Speed',state.speed+'×');set('Fx',state.fx?'효과 켬':'효과 끔');pressed('Fx',state.fx);
  if(sound!==state.audio){
   sound=state.audio;
   get('Sound').innerHTML=icon('M3 9H7L12 5V19L7 15H3Z '+(sound?'M16 8Q20 12 16 16 M19 5Q26 12 19 19':'M16 9L22 15 M22 9L16 15'))+(sound?'소리 켬':'소리 켜기');
   pressed('Sound',sound);
  }
 }
 get('Play').onclick=()=>{togglePlay();display()};
 get('Prev').onclick=()=>el('btnPrev').click();get('Next').onclick=()=>el('btnNext').click();
 seek.oninput=()=>{clearReplay();state.frame=+seek.value;state.playing=false;state.lastTriggeredBeatKey='';setPlayButtonUI();juice.clearEffects();renderFrame()};
 get('Jump').onclick=()=>{
  const sk=engine.getSkillById(state.skillId),cut=sk.special;
  if(!cut)return;
  if(replay){clearReplay();display();return}
  replay={id:sk.id,speed:state.speed,from:cut[2]-16,end:cut[4]+26};
  go(idx,replay.from);
 };
 get('Speed').onclick=()=>{clearReplay();state.speed=state.speed===1?.5:state.speed===.5?.25:1;display()};
 get('Loop').onclick=()=>{state.tour=!state.tour;state.tourSet='night';display()};
 get('Fx').onclick=()=>el('btnFx').click();
 get('Sound').onclick=()=>{el('btnAudio').click();display()};
 get('Double').onclick=get('Play').onclick;
 function compare(choice){
  clearReplay();
  if(previous){
   const prev=previous;exit();go(prev.idx,prev.f,prev.playing);return;
  }
  pair=choice;
  state.pmAltId=nightIds[pair.a];state.pmSplit=pair.split;
  previous={tour:state.tour,speed:state.speed,idx:nightIds.indexOf(state.skillId),f:Math.round(state.frame),playing:state.playing};
  band.classList.add('pm-split');get('Loop').disabled=true;
  state.speed=.5;state.tour=false;state.pmCompare=true;idx=-1;
  const hold=[pair.a,pair.b].includes(previous.idx)&&!previous.playing;
  go(pair.b,hold?previous.f:pair.cue,!hold);
 }
 get('Fork').onclick=()=>compare(pairFor(nightIds.indexOf(state.skillId)));
 el('singleStageWrap').addEventListener('click',display);
 document.addEventListener('keyup',display);
 const query=new URLSearchParams(location.search).get('compare');
 if(query==='1'||query==='clash')compare(pairs[query==='1'?0:1]);
 return display;
}
