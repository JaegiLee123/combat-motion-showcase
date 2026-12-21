// Frame numbers are authored at 60 Hz; the signed action id lives with its
// score so the menu, export and choreography cannot silently drift apart.
const score=[
  ["high","sig-knight-high","상단 장전","자세와 지휘",112,"","어깨 뒤로 검을 눕혀 큰 베기를 준비한다."],
  ["low","sig-knight-low","멧돼지 엄니 자세","자세와 지휘",104,"","중심을 낮추고 무릎 앞에서 올려 벨 준비를 한다."],
  ["window","sig-knight-window","창가 자세","자세와 지휘",102,"","눈 옆으로 손잡이를 들고 검끝으로 앞을 겨눈다."],
  ["long","sig-knight-long","긴 가드","자세와 지휘",94,"","앞발 위에 중심을 싣고 검을 길게 뻗어 거리를 잰다."],
  ["rally","sig-knight-rally","집결 신호","자세와 지휘",126,"","머리 위로 칼을 세우고 앞으로 내밀어 동료를 부른다."],
  ["advance","sig-knight-advance","앞으로 한 걸음","발놀림",58,"","앞발이 먼저 가고 뒷발이 따라붙는다."],
  ["withdraw","sig-knight-withdraw","거리 벌리기","발놀림",54,"","뒷발을 뒤로 빼면서 상대를 계속 겨눈다."],
  ["rush","sig-knight-rush","중갑 질주","발놀림",50,"","세 번 발을 딛고 낮은 칼끝을 들어 돌파를 준비한다."],
  ["duck","sig-knight-duck","숙여 피하기","발놀림",59,"24:avoid","날을 옆으로 누이며 상체를 빠르게 낮춘다."],
  ["slip","sig-knight-slip","상체 뒤로 피하기","발놀림",64,"28:avoid","앞발을 거두고 턱을 뒤로 빼며 간발의 차로 피한다."],
  ["cleave","sig-knight-cleave","정수리 내려베기","베기",88,"37:heavy","검을 들어 올리고 앞발이 멈추는 순간 몸무게를 실어 내린다."],
  ["diagonal","sig-knight-diagonal","어깨 사선베기","베기",75,"30:cut","어깨 뒤에서 앞쪽 허리로 가로지른다."],
  ["return","sig-knight-return","반대날 되베기","베기",69,"26:rise","검의 방향을 반대로 틀어 아래에서 얼굴 높이로 걷어 올린다."],
  ["level","sig-knight-level","허리 수평베기","베기",80,"33:sweep","뒷발과 골반부터 돌려 수평으로 길게 훑는다."],
  ["reap","sig-knight-reap","하단 쓸어베기","베기",89,"41:low","보폭을 벌리며 무릎 아래로 칼을 보낸다."],
  ["draw","sig-knight-draw","당겨 베기","베기",72,"30:draw","앞쪽에 날을 걸고 뒤로 물러나며 짧게 긋는다."],
  ["charge","sig-knight-charge","돌진 가르기","베기",94,"48:heavy","두 걸음으로 거리를 지우고 착지에 맞춰 베어 넘긴다."],
  ["point","sig-knight-point","중단 찌르기","찌르기와 근접",65,"27:thrust","검끝이 먼저 길을 열고 상체와 앞발이 뒤따른다."],
  ["highpoint","sig-knight-highpoint","상단 꿰뚫기","찌르기와 근접",73,"33:thrust","낮게 모은 손을 끌어올려 윗선을 찌른다."],
  ["stop","sig-knight-stop","돌진 저지","찌르기와 근접",69,"25:stop","뒷발에 중심을 남기고 전진을 받아낸다."],
  ["feint","sig-knight-feint","거짓 베기 후 찌르기","찌르기와 근접",94,"51:thrust","위로 베는 척하다가 빈틈을 향해 검끝을 돌린다."],
  ["pommel","sig-knight-pommel","자루 끝 치기","찌르기와 근접",74,"32:pommel","칼날을 어깨 너머로 넘기고 자루 끝으로 밀어낸다."],
  ["roof","sig-knight-roof","머리 위 받아내기","막기와 반격",79,"32:block","경사진 검으로 무게를 받고 무릎을 굽혀 충격을 흘린다."],
  ["bind","sig-knight-bind","검 맞대고 버티기","막기와 반격",104,"29:block,64:bind","검을 세워 힘을 받고 한 차례 더 밀어낸다."],
  ["beat","sig-knight-beat","칼날 쳐내기","막기와 반격",61,"25:parry","아래에서 짧게 튕겨 진입선을 비운다."],
  ["riposte","sig-knight-riposte","흘리고 되찌르기","막기와 반격",99,"27:parry,56:thrust","검을 비껴내고 상대가 회복하기 전에 앞으로 뻗는다."],
  ["counter","sig-knight-counter","물러서며 반격","막기와 반격",105,"27:avoid,60:cut","후퇴로 한 박자를 흘리고 다시 들어와 내려벤다."],
  ["cross","sig-knight-cross","교차 두 번 베기","연속 검술",104,"34:cut,58:rise","첫 사선베기의 관성을 살려 반대날로 곧장 올라온다."],
  ["breaker","sig-knight-breaker","방어선 돌파","연속 검술",125,"31:parry,56:sweep,87:heavy","앞을 쳐내고 수평으로 열어 어깨 위에서 크게 내린다."],
  ["press","sig-knight-press","전진 삼연격","연속 검술",130,"35:low,61:rise,91:thrust","하단을 걷고 위로 베어 올린 뒤 마지막 한 걸음을 찌른다."],
  ["flinch","sig-knight-flinch","흉갑 피격","피격과 회복",70,"22:chest","흉갑에서 충격이 시작돼 어깨와 투구가 차례로 밀린다."],
  ["crush","sig-knight-crush","방어 무너짐","피격과 회복",92,"32:break","칼로 받은 큰 힘에 팔이 밀리고 한쪽 무릎을 꿇는다."],
  ["winded","sig-knight-winded","거친 숨 고르기","피격과 회복",148,"","허리를 숙이고 검끝을 바닥 가까이 내린 채 두 번 호흡한다."],
  ["fall","sig-knight-fall","뒤로 쓰러지기","피격과 회복",98,"22:chest,59:ground","중심을 잃고 엉덩이, 등, 투구 순으로 바닥에 닿는다."],
  ["rise","sig-knight-rise","쓰러진 뒤 기상","피격과 회복",124,"","팔꿈치와 앞발에 체중을 옮겨 일어선다."],
  ["salute","sig-knight-salute","검례","마무리",126,"","두 손으로 코앞에 검을 세우고 경례한 뒤 중단으로 돌아온다."],
  ["triumph","sig-knight-triumph","승리의 검","마무리",134,"","한 발을 앞으로 내딛고 투구 너머로 검을 들어 올린다."],
];
function describe([id,skill,name,group,count,marks,description]){
  const events=marks?marks.split(',').map(token=>{
    const [f,kind]=token.split(':');return {frame:+f,kind};
  }):[];
  const focus=events[0]?.frame??Math.floor(count*.5);
  const steps=[[0,'준비'],[Math.floor(focus*.55),events.length?'장전':'중심 이동']];
  const terms={avoid:'회피',ground:'착지',chest:'피격',break:'가드 붕괴',block:'받기',parry:'쳐내기',bind:'밀어내기',
    catch:'방패 받기',deflect:'흘리기',lower:'하단 방어',canopy:'상단 방어',brace:'압박',collapse:'붕괴',
    bash:'방패 치기',push:'밀치기',rim:'윗테 타격',ram:'충돌',
    bar:'자루 밀기',pick:'뒷부리',hook:'걸기',drag:'낮은 걸기'};
  for(const {frame,kind} of events){
    steps.push([frame,terms[kind]||'타점'],[frame+5,kind==='avoid'?'거리 확보':'관성']);
  }
  if(!events.length)steps.push([focus,name]);
  if(!['fall','rush'].includes(id))steps.push([Math.round(count*.82),id==='rise'?'기립':'정돈']);
  if(id==='ram')steps.splice(0,steps.length,[0,'준비'],[9,'방패 세우기'],[17,'박차기'],[26,'충돌'],[31,'하중 흡수'],[49,'정돈']);
  return {id,skill,name,group,count,description,events,focus,steps,loop:false,effects:!!events.length||id==='rush'};
}
export const actions=score.map(describe);
export const boardStops=new Set(['catch','deflect','lower','canopy','brace','collapse']);
export const boardHits=new Set(['bash','push','rim','ram']);
export const blocks=new Set(['block','parry','bind','break',...boardStops]);
export const strikes=new Set(['cut','heavy','rise','sweep','thrust','stop','low','draw','pommel','bar','hook','pick','drag',...boardHits]);

// The paired clips keep the same beats so the player can change kit mid-frame.
const variants={
  idle:["방패 중단 대기","방패로 앞쪽을 가리고 오른손 검을 낮춰 호흡한다."],
  high:["방패 뒤 상단 장전","윗몸을 돌려 방패 뒤에서 칼을 머리 위로 모은다."],
  low:["방패 뒤 하단 장전","방패를 세우고 칼끝은 앞무릎 옆으로 내린다."],
  window:["방패 곁 눈높이 겨누기","검끝을 눈높이로 올리며 방패는 몸통 앞쪽에 남긴다."],
  long:["방패 옆 긴 가드","검과 방패를 엇갈리게 내밀어 간격을 잰다."],
  rally:["집결 신호","왼팔은 빈틈을 막고 검만 높이 세워 동료를 부른다."],
  rush:["방패 질주","칼을 옆으로 붙이고 방패를 세워 세 걸음 전진한다."],
  roof:["검으로 윗선 받기","방패로 가슴을 가리며 비스듬히 든 검의 강한 쪽으로 받는다."],
  bind:["칼날 묶고 밀기","방패를 옆구리에 붙이고 손잡이 쪽으로 상대 검을 눌렀다가 밀어낸다."],
  beat:["방패로 쳐내기","방패를 비틀어 들어오는 공격을 바깥으로 걷어낸다.","25:deflect"],
  riposte:["막고 되찌르기","앞선 공격을 방패로 흡수하고 한손검으로 반격한다.","27:catch,56:thrust"],
  breaker:["방패로 길 열기","방패로 걷어내고 수평으로 휩쓴 뒤 위에서 강하게 내려벤다.","31:deflect,56:sweep,87:heavy"],
  crush:["방패 밀려 무릎 꿇기","앞팔을 접으며 무릎까지 밀린 뒤 방패를 다시 세운다.","32:collapse"],
  salute:["검방 경례","왼손 방패를 낮추고 검을 눈 앞에 세워 인사한다."],
  triumph:["승리의 검","한 발 전진해 검을 높이 올리며 방패를 활짝 연다."]
};
const shieldOnly=[
  ["wall","방패벽 유지","방패 방어",124,"32:catch,76:catch","팔꿈치를 받치고 두 번의 충돌을 무릎으로 흡수해 방패벽을 지킨다."],
  ["canopy","머리 위 덮기","방패 방어",94,"42:canopy","방패를 투구 위로 기울인다. 위에서 찍은 힘으로 두 무릎이 먼저 접힌다."],
  ["shin","무릎 아래 막기","방패 방어",80,"33:lower","앞발을 접고 방패 아래 끝으로 낮은 공격을 받아낸다."],
  ["brace","꿇어앉아 버티기","방패 방어",118,"45:brace","뒷무릎을 바닥 가까이 낮추고 어깨를 방패 안으로 넣어 긴 압박을 견딘다."],
  ["withdrawal","후퇴 엄호","방패 방어",112,"26:catch,65:catch","방패를 앞에 둔 채 두 번 밀려나며 발을 다시 모은다."],
  ["march","방패벽 전진","방패 방어",100,"28:catch,70:push","첫 공격을 받아내고 두 발로 거리를 좁혀 방패를 밀어 넣는다."],
  ["bash","방패 앞면 치기","방패 공세",68,"30:bash","방패를 가슴 가까이 당긴 뒤 왼쪽 어깨와 앞발을 함께 내보낸다."],
  ["ram","방패 돌진","방패 공세",66,"26:ram","방패를 올려 어깨 앞에 고정한다. 뒷발로 차고 아홉 프레임 안에 파고들어 몸통으로 들이받는다."],
  ["rim","윗테 올려치기","방패 공세",74,"32:rim","방패를 비스듬히 눕혔다가 일어서며 위쪽 테를 먼저 보낸다."],
  ["answer","비껴 막고 찌르기","방패 연계",98,"27:deflect,56:thrust","방패로 공격선을 흘리고 반대쪽 틈으로 한손검을 길게 뻗는다."],
  ["surge","밀치고 교차 베기","방패 연계",124,"31:push,60:cut,89:rise","방패로 거리를 열고 머리 위에서 허리 아래까지 벤 뒤 반대날로 올려 벤다."],
  ["reversal","막기부터 끝내기까지","방패 연계",147,"30:catch,58:bash,84:thrust,111:heavy","방패로 받고 앞면으로 되밀어 찌른다. 검을 머리 위로 거두고 깊게 내려벤다."]
];
export function shieldSet(idle){
  const list=[idle,...score.map(([id,skill,name,g,n,marks,desc])=>{
    const [title,text,events=marks]=variants[id]||[name,desc];
    return describe([id,skill,title,g,n,events,text]);
  }),...shieldOnly.map(([id,name,g,n,marks,desc])=>describe([id,null,name,g,n,marks,desc]))];
  return list.map(action=>{
    const id='shield-'+action.id,skill='sig-knight-'+id;
    if(action===idle)action={...idle,name:variants.idle[0],description:variants.idle[1]};
    return {...action,id,skill,kit:'shield',action:action.id,source:{...action,skill}};
  });
}
// Paired body timing for the first 38 actions. The pole has a separate
// two-hand motion track even when the corresponding footwork is shared.
const poleScore=[
  ["idle","할버드 중단 대기","기본 자세",240,"","앞손으로 균형을 잡고 뒷손으로 끝을 받쳐 창끝을 작게 고른다."],
  ["high","도끼날 상단 장전","자세와 지휘",112,"","두 팔을 따로 벌리며 날을 머리 위에 싣는다."],
  ["low","낮은 창끝 경계","자세와 지휘",104,"","앞무릎을 낮춰 창끝으로 발밑 공간을 지킨다."],
  ["window","눈높이 겨누기","자세와 지휘",102,"","얼굴 아래로 자루를 당기고 앞손 너머로 창끝을 맞춘다."],
  ["long","긴 자루로 거리 재기","자세와 지휘",94,"","뒷손을 자루 끝으로 옮겨 긴 거리를 확인한다."],
  ["rally","할버드 집결 신호","자세와 지휘",126,"","창끝을 수직으로 올린 뒤 전진 방향으로 내린다."],
  ["advance","창끝 유지하며 전진","발놀림",58,"","앞발을 먼저 디디고 두 손으로 창끝의 흔들림을 잡는다."],
  ["withdraw","뒤로 간격 벌리기","발놀림",54,"","창끝을 남겨 두고 뒷발부터 물러선다."],
  ["rush","할버드 질주","발놀림",50,"","무게중심 가까이 잡고 달리다 사정거리에서 다시 자루를 뽑는다."],
  ["duck","자루 낮춰 숙이기","발놀림",59,"24:avoid","무릎을 접고 자루를 몸과 함께 낮춘다."],
  ["slip","뒤로 흘려 빼기","발놀림",64,"28:avoid","창날을 위로 비켜 세우고 턱을 공격선 밖으로 뺀다."],
  ["cleave","도끼날 내려찍기","도끼날",88,"37:heavy","앞손이 길을 열고 뒷손이 축을 당겨 도끼날을 크게 찍는다."],
  ["diagonal","사선 쪼개기","도끼날",75,"30:cut","어깨 바깥으로 든 날을 대각선으로 끌어내리고 허리에서 제동한다."],
  ["return","아래에서 걷어 올리기","도끼날",69,"26:rise","낮은 창끝을 비틀어 세우고 무릎을 펴며 반대로 걷어 올린다."],
  ["level","골반 돌려 가로치기","도끼날",80,"33:sweep","몸 옆으로 날을 감았다가 골반 회전으로 수평선을 따라 벤다."],
  ["reap","발밑 쓸기","도끼날",89,"41:low","낮은 자세로 길게 디디고 땅 위로 도끼날을 훑는다."],
  ["draw","뒷갈고리 당기기","도끼날",72,"30:hook","자루를 돌려 갈고리를 걸고 뒷발에 무게를 옮기며 당긴다."],
  ["charge","달려들어 쪼개기","도끼날",94,"48:heavy","마지막 보폭에서 도끼날을 들고 착지에 맞춰 찍는다."],
  ["point","가슴 높이 찌르기","찌르기와 근접",65,"27:thrust","앞손으로 선을 잡고 뒷손으로 밀어 창끝이 가장 먼저 닿는다."],
  ["highpoint","상단 올려 찌르기","찌르기와 근접",73,"33:thrust","낮게 실은 무게를 밀어 올려 창끝을 위로 보낸다."],
  ["stop","밀고 오는 상대 저지","찌르기와 근접",69,"25:stop","자루를 옆구리에 대고 첫 충격을 앞발과 허리로 흡수한다."],
  ["feint","날을 보이고 찌르기","찌르기와 근접",94,"51:thrust","도끼날을 들었다가 중간에 멈추고 낮은 틈으로 찌른다."],
  ["pommel","자루 뒤끝 치기","찌르기와 근접",74,"32:pommel","가까이 붙었을 때 긴 날을 비우고 반대쪽 쇠끝으로 친다."],
  ["roof","가로 자루로 받기","막기와 반격",79,"32:block","두 손을 벌리고 앞손 바로 위의 자루로 공격을 받는다."],
  ["bind","자루로 얽어 밀기","막기와 반격",104,"29:block,64:bind","비스듬히 받아낸 뒤 무게를 앞발에 싣고 바깥으로 민다."],
  ["beat","창날 걷어내기","막기와 반격",61,"25:parry","낮은 쪽에서 위로 튕겨 상대 무기의 선을 바꾼다."],
  ["riposte","막고 곧장 찌르기","막기와 반격",99,"27:parry,56:thrust","받아 흘린 뒤 뒷손을 밀어 창끝으로 반격한다."],
  ["counter","뒤로 피하고 찍기","막기와 반격",105,"27:avoid,60:cut","한 박자 물러서서 날을 들어 올린 뒤 전진하며 찍는다."],
  ["cross","찍고 걷어 올리기","연속 공방",104,"34:cut,58:rise","첫 타의 관성을 허리에서 잡고 도끼날을 돌려 거꾸로 올린다."],
  ["breaker","쳐내고 가른 뒤 내려찍기","연속 공방",125,"31:parry,56:sweep,87:heavy","자루로 진입을 걷고 가로로 가른 뒤 날의 무게로 내려찍는다."],
  ["press","하단 쓸기와 연속 찌르기","연속 공방",130,"35:low,61:rise,91:thrust","하단을 훑고 위로 걷어 올려 마지막 보폭으로 찌른다."],
  ["flinch","흉갑 피격","피격과 회복",70,"22:chest","반동으로 창끝이 뒤늦게 들리고 몸을 수습하며 내려온다."],
  ["crush","자루가 밀려 무릎 꿇기","피격과 회복",92,"32:break","팔을 접어 바깥으로 밀리는 무게를 받으며 무릎을 댄다."],
  ["winded","자루를 짚고 숨 고르기","피격과 회복",148,"","자루 밑을 바닥에 세우고 어깨로 두 번 깊이 호흡한다."],
  ["fall","할버드를 쥔 채 넘어지기","피격과 회복",98,"22:chest,59:ground","엉덩이와 등이 닿고 무거운 도끼날이 따라 내려오며 멎는다."],
  ["rise","자루를 거두며 기상","피격과 회복",124,"","땅에 닿은 날을 들고 팔꿈치와 앞발로 몸을 세운다."],
  ["salute","할버드 세워 경례","마무리",126,"","앞손을 올리고 아랫손을 당겨 날을 수직으로 세운다."],
  ["triumph","승리의 할버드","마무리",134,"","앞발을 내딛고 한껏 벌린 두 손으로 날을 치켜든다."],
  ["set","자루 박고 버티기","자루 운용",102,"42:stop","긴 끝을 지면에 고정하고 창끝이 밀리는 순간 무릎을 접어 버틴다."],
  ["short","짧게 고쳐 잡기","자루 운용",84,"","자루를 허리 뒤로 빼며 두 손을 날에 가깝게 옮긴다."],
  ["shaft","자루로 밀쳐내기","자루 운용",70,"31:bar","비껴 든 나무 자루의 가운데로 밀고 체중을 뒤로 회수한다."],
  ["pick","뒷부리 찍기","뒷부리와 갈고리",90,"41:pick","손목과 팔뚝을 함께 돌려 뾰족한 뒷부리로 내리찍는다."],
  ["snare","걸고 한 걸음 당기기","뒷부리와 갈고리",104,"38:hook","갈고리가 걸리면 자루를 당기면서 발을 뒤로 옮겨 거리를 줄인다."],
  ["ankle","낮게 걸어 빼기","뒷부리와 갈고리",99,"41:drag","창끝을 낮추고 발밑에서 갈고리로 안쪽을 당긴다."],
  ["double","두 번 뻗어 찌르기","할버드 연계",101,"29:thrust,58:thrust","짧게 찌른 뒤 절반만 거두고 두 번째 보폭에 깊이 뻗는다."],
  ["bill","갈고리에서 창끝으로","할버드 연계",112,"34:hook,73:thrust","끌려오는 힘을 멈추고 날을 돌려 열린 선을 다시 찌른다."],
  ["breach","자루 밀기와 내려찍기","할버드 연계",122,"29:bar,76:heavy","자루로 상대를 밀어낸 뒤 날을 높게 장전해 길게 내리친다."],
  ["tempest","걸기와 쪼개기 삼연격","할버드 연계",151,"34:thrust,68:hook,111:heavy","긴 찌르기 뒤 자루를 돌려 걸고 뒷발로 끌어낸 다음 크게 쪼갠다."],
];
export function halberdSet(idle){
  const cue={heavy:'내려찍기',cut:'사선 찍기',sweep:'가로치기',low:'하단 쓸기',rise:'걷어 올리기',
    thrust:'찌르기',stop:'저지',pommel:'뒤끝 치기',bar:'자루 밀기',pick:'뒷부리 찍기',
    hook:'걸기',drag:'낮게 걸기',parry:'걷어내기',bind:'밀기',block:'받기'};
  return poleScore.map(([id,name,group,count,marks,text])=>{
    const skill='sig-knight-halberd-'+id;
    const source=id==='idle'?{...idle,skill,name,group,description:text}:describe([id,skill,name,group,count,marks,text]);
    source.steps=source.steps.map(([frame,label])=>{
      const hit=source.events.find(e=>e.frame===frame);
      return [frame,hit?cue[hit.kind]||label:label];
    });
    for(const {kind,frame} of source.events){
      if(kind==='hook'||kind==='drag')source.steps.push([frame+11,'당기기']);
      if(kind==='heavy'||kind==='pick')source.steps.push([frame-10,'높이 들기']);
    }
    if(id==='pommel')source.steps.push([24,'자루 돌리기']);
    if(id==='winded')source.steps.push([34,'자루 짚기']);
    if(id==='set')source.steps.push([28,'땅에 고정']);
    if(id==='fall')source.steps.push([73,'정지']);
    if(id==='rise')source.steps.push([29,'날 들기']);
    source.steps.sort((a,b)=>a[0]-b[0]);
    return {...source,kit:'halberd',id:'halberd-'+id,action:id,source};
  });
}
export const actionLayout={width:576,height:352,pivot:[206,315],fps:60,columns:8};
