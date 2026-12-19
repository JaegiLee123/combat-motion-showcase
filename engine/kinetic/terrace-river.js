// Reinforcements arrive in the moving camera. No camera cuts or portrait swaps.
import {take} from './silver-motion.js?v=20261219_224021_gemini';
import {rowsFor} from './silver-wear.js?v=20261219_224021_gemini';
import {pose,takeById} from './average-motion.js?v=20261219_224021_gemini';
import {drawing,mix,win,ramp,add,clamp} from './average-math.js?v=20261219_224021_gemini';
import {spinPose} from './terrace-brawl.js?v=20261219_224021_gemini';
const {round,max,min,sin,abs}=Math;
const frame=(i,x,y,side,g,mode='stand')=>({i,x,y,side,g,mode});
function keys(t,table){
 for(let j=1;j<table.length;j++){
   const [a,u]=table[j-1],[b,w]=table[j];
   if(t<=b)return round(mix(u,w,(t-a)/(b-a)))
 }
 return table.at(-1)[1]
}
// Final 8 bars: a missed bite, a running combination, three-sided
// pressure, a planted turn and two hands driven straight into the water.
export function river({ape,marks,s,chapters,e,N},first){
 const D=first-5649,y=ape[first-1].y;
 let x=ape[first-1].x;
 const chapter=(at,label)=>chapters.push([at+D,label]);
 chapters.find(q=>q[1]==='최후의 일격')[1]='낙하 강타';
 chapter(5649,'턱을 피하다');chapter(5811,'돌진 연계');chapter(6011,'포위 반격');
 chapter(6143,'올려치기');chapter(6244,'양손 강타');chapter(6369,'포효');
 function clip(start,end,id,stops){
   const rows=rowsFor(take(id),true);
   const table=[[start,0],...stops,[end,rows.length-1]];
   for(let t=start;t<=end;t++){
     const g=rows[keys(t,table)];
     ape[t+D]=frame(0,x+s*g.x,y,1,g,id==='chain'?'drive':'stand')
   }
   x=ape[end+D].x
 }
 clip(5649,5733,'miss',[[5670,30],[5681,39],[5685,43],[5702,67],[5714,89]]);
 clip(5734,5810,'swipe',[[5764,32],[5771,38],[5773,42],[5776,42],[5784,52]]);
 clip(5811,6010,'chain',[[5830,22],[5872,68],[5922,118],[5961,173],[5967,183],[5970,183]]);
 for(const t of [5841,5852,5862,5872,5883,5894,5906,5918]){
   const v=ape[t+D];e(t+D,'step',0,v.x+34,y,1,.8)
 }
 const idle=rowsFor(take('idle'),false);
 for(let t=6011;t<=6142;t++){
   const u=keys(t,[[6011,272],[6033,282],[6056,304],[6072,320],[6095,345],[6142,395]]);
   const {g,dir}=spinPose(idle[u-272],u);
   ape[t+D]=frame(0,x,y,dir,g,'sweep')
 }
 clip(6143,6243,'scoop',[[6178,35],[6185,40],[6187,44],[6191,44],[6197,55]]);
 clip(6244,6368,'slam',[[6277,43],[6288,50],[6290,53],[6294,53],[6312,68]]);
 for(const t of [5967,6060,6069,6290]){
   const v=ape[t+D];
   e(t+D,'land',0,v.x+(t===6060?-87:t===6069?88:74),y,v.side,t===6290?1.93:1.35,'hammer')
 }
 // An abbreviated close-mouthed display opens the story. The second
 // display has a full inhale, two voiced peaks and a long exhale.
 for(let f=0;f<=67;f++){
    const v=ape[f];
    ape[f]={...v,g:{...v.g,display:'warning',yell:0}}
 }
 for(let f=6369+D;f<N;f++){
    const v=ape[f],g=v.g,t=f-6369-D;
    const open=win(t,18,31,72,91)*(1-.36*win(t,42,49,51,57)-.09*sin(t*.31)**2);
    const rise=win(t,10,27,73,94),pitch=rise*(1.0+.095*sin(t*.24));
    const pose={...g,display:'call',voice:open,yell:open,face:open>.77?'roar':'strain',
      turn:g.turn*(1-rise),yaw:g.yaw-.20*pitch,
      head:add(g.head,1.8*rise,-7.1*pitch),chest:add(g.chest,0,-2.6*rise)};
    ape[f]={...v,x:x+g.x*s,g:pose}
 }
 for(const m of marks)if(m.f>=6369+D&&m.kind==='drum'){
    const v=ape[m.f];m.x=v.x+s*v.g.chest[0];m.y=y+s*v.g.chest[1]
 }
}
const impacts=[
 // entrant, first sight, hit, side, first contact, offensive approach, landing
 [31,1419,1522,1,7,'duck','sideFall'],
 [32,1627,1706,1,3,'frontKick','fly'],
 [33,1803,1902,-1,10,'push','faceFall'],
 [34,1976,2082,-1,6,'combo','fly'],
 [35,2237,2289,1,11,'guard','sideFall'],
 [36,2683,2761,1,13,'hook','fly'],
 [37,3264,3296,1,14,'guardLow','sideFall'],
 [38,3491,3571,1,16,'roundKick','faceFall'],
 [39,4238,4280,1,18,'duck','sideFall'],
 [40,5013,5076,1,19,'frontKick','fly'],
 [41,5591,5773,1,0,'slip','fly'],
 [42,5674,5778,1,41,'push','sideFall'],
 [43,5782,5872,1,0,'guardLow','fly'],
 [44,5870,5967,1,0,'combo','sideFall'],
 [45,5948,6056,1,0,'roundKick','fly'],
 [46,5968,6062,-1,0,'frontKick','sideFall'],
 [47,5988,6068,1,0,'hook','faceFall'],
 [48,6081,6187,1,0,'combo','fly'],
 [49,6177,6290,1,0,'punch','sideFall'],
 [50,6199,6295,1,49,'guardLow','fly']
];
export function reinforce({ape,marks,roster,signal,lens,N,e,step,run,act,write,s},first){
 const D=first-5649;
 for(const [i,time,contact,side,source,move,landing] of impacts){
   const at=time+(i>=41?D:0),h=contact+(i>=41?D:0);
   const d=-side,v=ape[h],y=v.y;
   const start=at-22,origin=lens[at].x+side*331.5,off=origin+side*79;
   roster[i].fill({...frame(i,off,y,d,pose('idle',0),'reserve'),hidden:true},0,start);
   write(i,at,at+7,(f,k)=>{
     const p=pose('startle',round(k*9));
     return frame(i,origin+d*p.x,y,d,{...p,expression:'startle'},'spot')
   });
   run(i,start,at-1,off,origin,y,d);
   for(let f=start;f<at;f++){
     const a=roster[i][f],p=a.g;
     a.mode='unaware';a.g={...p,id:'inbound-'+i,head:add(p.head,-7,0)}
   }
   signal[i]=at;
   const base=roster[source][h],sh=base.g.chest;
   const dx=source?base.x+base.side*sh[0]+side*({31:64,32:66,33:77,34:65,35:59,36:74,37:54,38:65,39:54,40:66,42:54,50:71}[i]):
     v.x+side*({41:138,43:77,44:81,45:121,46:121,47:92,48:127,49:99}[i]);
   const approach=takeById(move),when=approach.event||({duck:29,slip:31,guardLow:34}[move]||32);
   const duration=i===41?72:min(32,h-at-36);
   const entry=h-duration-7;
   let lead=dx-d*pose(move,approach.n-1).x;
   // The first runner in the last group evades the jaws, then closes.
   if(i===41){
     const X=ape[5681+D].x+155;
     step(i,at+8,5664+D,X,y,d);
     act(i,5665+D,5700+D,X,y,d,'slip',0,73,'close');
     step(i,5701+D,5723+D,dx,y,d);
     act(i,5724+D,h-8,dx,y,d,'hook',0,83,'close');
     const m=ape[5681+D];e(5681+D,'miss',i,m.x+s*m.g.mouth[0],y+s*m.g.mouth[1],1,.7,'jaw');
   }else{
     step(i,at+8,entry-1,lead,y,d);
     act(i,entry,h-8,lead,y,d,move,0,approach.n-1,'close')
   }
   // If there is room the front glove or foot arrives before the swat.
   if(!source&&[41,44,45,46,47,48,49].includes(i)){
     const which=i===41?'hook':move,leg=['frontKick','roundKick'].includes(which);
     const foot=leg?'foot':'back';
     const t=i===41?5724+D+15:entry+round((duration-1)*when/(approach.n-1));
     const a=roster[i][t],q=leg?a.g.feet[0]:a.g.arms[0][2];
     const point=a.x+d*(q[0]+(leg?0:10));
     if(abs(point-ape[t].x)<(ape[t].side===side?87:35))
        e(t,'counter',i,point,y+q[1],d,1,foot,{limb:0,move:which})
   }
   const fly=landing==='fly',n=takeById(landing).n-1;
   const rest=fly?'fallen1':landing==='faceFall'?'fallen3':'fallen2';
   const stop=h+(fly?90:64),land=h+(fly?44:33);
   write(i,h-7,stop,f=>{
     const poseKeys=fly?[[h-7,0],[h,16],[h+2,16],[h+6,23],[land,62],[stop,n]]:
       [[h-7,0],[h,13],[h+2,13],[h+15,30],[land,55],[stop,n]];
     const u=keys(f,poseKeys),p=pose(landing,u);
     return frame(i,dx+d*p.x,y,d,p,f>=land?'rest':fly&&u>20?'air':'stand')
   });
   const x0=roster[i][stop].x;
   write(i,stop+1,N-1,(f,k)=>frame(i,x0,y,d,pose(rest,round(k*(takeById(rest).n-1))),'rest'));
   const rx=source?dx+({37:28,39:28,42:29}[i]||45)*d:v.x+side*(abs(dx-v.x)-19);
   const ry=source?base.y+sh[1]+(i===37||i===39||i===42?-18:11):y-([44,49].includes(i)?46:74);
   const part=source?'relay':({41:'palm',43:'shoulder',44:'hammer',45:'spin2',46:'spin2',47:'spin2',48:'palm',49:'hammer'}[i]);
   e(h,source?'collision':'hit',i,rx,ry,side,source?1.16:1.68,part,source?{source}:{});
   e(land,'land',i,roster[i][land].x,y,side,fly?1.25:.91)
 }
}

