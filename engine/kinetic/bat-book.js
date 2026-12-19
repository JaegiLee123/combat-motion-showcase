// Equipment for the existing fighter. IDs are the animation contract for the duel.
export const profile=Object.freeze({actor:'kr_avg_male',kit:'bat_civilian',heightCm:174.4,massKg:75,propCm:84,propKg:.88,fps:60});
export const groups=['대표 동작','공격과 회수','대치와 이동','밀착과 방어'];
export const catalog=[
["wild-casting","대각 풀스윙",78,24,"hit","어깨 뒤로 감았다가 한 번에 내려친다. 뒤꿈치가 돌아가며 무게가 앞발에 남는다."],
["whiff-overrotate","헛스윙과 과회전",84,24,"miss","상대가 숙이자 배트가 머리 위를 지난다. 33프레임 동안 두 손이 뒤따라간다."],
["deadzone-jam","품 안에서 걸리기",88,24,"jam","달려든 상대와 손잡이가 부딪친다. 두 팔이 몸에 묶이며 한 발 밀려난다."],
["forearm-fracture","팔 막기와 반동",82,24,"guard","전완이 먼저 받아낸다. 배트가 튀고 상대는 한쪽 팔을 안으며 물러난다."],
["disarm-drop","비틀림과 배트 낙하",118,64,"drop","상대가 배럴을 붙잡는다. 두 손이 풀리고 배트가 회전하다 바닥에 튄다."],
["backstep-panic","벽에 걸린 뒷걸음",92,31,"wall","물러서며 짧게 휘두른다. 두 번째로 감는 순간 뒤쪽 철망에 막힌다."],
["horizontal","수평 풀스윙",76,24,"hit","골반이 먼저 열리고 배럴이 수평으로 뒤따른다."],
["reach","한 손으로 뻗기",82,28,"hit","윗손을 놓고 한 손으로 길게 따라간 뒤 반대 손으로 다시 받는다."],
["choke","짧게 쥔 스윙",63,22,"hit","두 손을 배트 중간으로 옮긴다. 짧은 궤도로 치고 바로 걷어들인다."],
["push","배럴로 밀기",68,22,"push","끝을 앞으로 내밀어 상대를 밀어낸다. 뒷발을 따라 붙여 자세를 세운다."],
["low-miss","빗나간 내려치기",86,24,"miss","상대가 빠져나간 뒤 배트 끝이 무릎 아래까지 떨어진다. 허리부터 다시 세운다."],
["follow","추격과 두 번째 스윙",122,66,"hit","첫 헛손질의 관성을 버틴 뒤 한 걸음 따라붙어 다시 휘두른다."],
["fading","지친 풀스윙",94,30,"hit","숨이 찬 상태에서 시동이 늦고 회수도 길어진다. 끝에서 배트가 처진다."],
["ready","어깨 위 대기",98,0,"idle","두 손으로 그립을 감싸고 배트를 뒷어깨에 걸친다. 숨을 고르며 무게중심을 옮긴다."],
["walk","거리 좁히기",64,0,"walk","양손을 뒷어깨에 붙여 들고 한 걸음씩 다가간다. 보폭에 맞춰 배트 끝이 살짝 흔들린다."],
["run","추격 달리기",34,0,"run","두 손을 그대로 쥐고 몸을 기울여 달린다. 배트 끝은 머리 뒤에 두고 착지 충격을 팔꿈치로 받는다."],
["back","간격 벌리기",62,0,"back","뒷발을 먼저 빼고 앞발을 끌어와 다시 선다."],
["feint","위협과 멈칫",62,0,"feint","앞발을 찍으며 어깨를 들고 손을 짧게 내보이다 멈춘다."],
["hesitate","페인트에 얼어붙기",83,0,"read","두 번 움찔한 뒤 세 번째에는 늦게 반응해 뒤로 물러난다."],
["fatigue","호흡과 그립 풀림",96,0,"rest","호흡이 어깨에서 손끝까지 내려간다. 한 손으로 손잡이를 다시 조인다."],
["lock","밀착에서 버티기",92,22,"bind","상대가 파고들어 두 팔을 누른다. 한 번 밀어내고도 공간이 나지 않는다."],
["bodyhit","회수 중 피격",84,39,"counter","허공을 친 뒤 몸통에 충격이 온다. 상체가 먼저 접히고 뒷발이 밀린다."],
["cover","무장 해제 후 방어",78,0,"cover","배트를 놓친 뒤 두 팔을 얼굴 옆에 모으고 물러난다."],
["down","무릎 꺾임과 바닥 방어",180,42,"down","주저앉으며 양팔로 균형을 잡는다. 등이 닿고 나면 팔꿈치와 손이 차례로 바닥에 내려온다."]
].map(([id,name,n,h,kind,text],i)=>({id,name,n,h,kind,text,index:i,group:groups[i<6?0:i<13?1:i<20?2:3],uid:'sig-batciv-'+id,
 choice:['hit','push','guard'].includes(kind)&&id!=='follow'}));
export const lookup=id=>catalog.find(s=>s.id===id||s.uid===id);
export const programme=['wild-casting','forearm-fracture','whiff-overrotate','deadzone-jam','disarm-drop','backstep-panic','ready','walk','run','feint','horizontal','reach','choke','push','back','hesitate','low-miss','follow','fatigue','fading','lock','bodyhit','cover','down'];
