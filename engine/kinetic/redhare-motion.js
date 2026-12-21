import {buildRedHareRig} from './redhare-rig.js?v=20261221_092647_codex'
export const EXPRESSIONS=['normal','fierce','roar','bite','hurt','tired','front']
export const SHEETS=[
 ['idle','갈기를 세우다',100],['paw','땅 긁기',88,42],['walk','평보',128],['gallop','전력 질주',96],
 ['roar','앞발을 들고 울음',94,72],['leap','장애물 뛰어넘기',96,54],['kick','뒷발차기',71,32],
 ['snap_turn','방향 전환',94],['swim','강 건너기',96],['snort','거친 날숨',86],['collapse','몸 낮추기',73],['prone','엎드려 숨 고르기',86],['getup','다시 일어서기',78]
].map(([id,name,n,hit])=>({id,name,n,hit,travel:id==='walk'?134:id==='gallop'||id==='leap'?531:id==='swim'?90:0,group:['leap','kick','paw'].includes(id)?'공격':'표현'}))
export function sampleRedHarePose(s,f,opt={}){return buildRedHareRig(s,f,opt)}
