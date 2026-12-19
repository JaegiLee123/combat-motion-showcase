// Actor, first sight, contact, flank, reach (or contact with a prop),
// exit, approach actions. Times in this file are local to the mill.
import {pose,takeById} from './average-motion.js?v=20261219_224021_gemini';
import {mix,ramp,clamp,add,win} from './average-math.js?v=20261219_224021_gemini';
import {aim,perch} from './terrace-brawl.js?v=20261219_224021_gemini';
import {mill,water,high,bank,bed,raftY,logAt,surge} from './terrace-delta.js?v=20261219_224021_gemini';
const {round,abs,min,max,sin,PI}=Math;
const fights=[
 [51,-19,124,1,129,'fly',[53,'combo']],
 [52,17,218,-1,130,'sideFall',[81,'hook'],[153,'frontKick']],
 [53,50,130,1,-51,'faceFall',[101,'guard']],
 [54,120,224,-1,-52,'fly',[180,'duck']],
 [55,223,322,1,71,'fly',[284,'guardLow']],
 [56,310,354,1,76,'sideFall'],
 [57,383,462,1,92,'fly',[431,'guard']],
 [58,437,533,1,121,'sideFall',[492,'push']],
 [59,635,673,1,78,'fly'],
 [60,676,943,1,117,'fly',[752,'frontKick'],[846,'hook'],[903,'guard']],
 [61,692,949,-1,119,'sideFall',[782,'combo'],[876,'push']],
 [62,739,955,1,141,'faceFall',[815,'punch'],[881,'duck']],
 [63,964,1080,1,93,'sideFall',[1030,'hook']],
 [64,994,1086,1,-63,'fly',[1051,'guardLow']],
 [65,1102,1196,1,99,'fly',[1154,'slip']],
 [66,1123,1202,1,-65,'faceFall',[1170,'guard']],
 [67,1234,1308,1,81,'sideFall'],
 [68,1318,1394,1,97,'fly',[1357,'punch']],
 [69,1412,1577,1,126,'sideFall',[1488,'combo']],
 [70,1472,1588,1,'log','faceFall',[1542,'duck']],
 [71,1523,1596,1,'log','sideFall'],
 [72,1593,1744,-1,121,'fly',[1660,'roundKick']],
 [73,1822,1876,1,82,'sideFall'],
 [74,1858,1905,1,77,'sideFall'],
 [75,1931,2016,1,92,'fly',[1981,'guard']],
 [76,1998,2091,1,95,'sideFall',[2058,'punch']],
 [77,2098,2387,1,119,'fly',[2190,'push'],[2276,'frontKick'],[2351,'duck']],
 [78,2127,2479,-1,102,'faceFall',[2221,'hook'],[2318,'punch'],[2428,'frontKick']],
 [79,2180,2603,1,79,'fly',[2254,'combo'],[2320,'roundKick'],[2430,'guard'],[2517,'combo']],
 [80,2599,2695,1,93,'sideFall',[2656,'guardLow']],
 [81,2645,2701,1,-80,'faceFall'],
 [82,2708,2820,1,'wheel','faceFall',[2770,'frontKick']],
 [83,2734,2826,1,'wheel','sideFall'],
 [84,2957,3001,1,84,'fly'],
 [85,2983,3013,1,-84,'sideFall'],
 [86,3042,3271,-1,'latch','fly'],
 [87,3068,3240,1,135,'fly',[3134,'frontKick'],[3199,'combo']],
 [88,3245,3325,1,73,'sideFall',[3294,'push']],
 [89,3328,3374,1,79,'fly'],
 [90,3376,3660,1,117,'fly',[3471,'combo'],[3551,'frontKick']],
 [91,3410,3666,-1,118,'sideFall',[3500,'push'],[3580,'hook']],
 [92,3443,3672,1,134,'faceFall',[3529,'roundKick'],[3602,'punch']],
 [93,3669,3796,1,134,'fly',[3738,'hook']],
 [94,3713,3802,1,-93,'sideFall',[3764,'guardLow']],
 [95,3766,3896,1,'flood','fly',[3832,'frontKick']],
 [96,3803,3902,1,'flood','faceFall',[3864,'guardLow']],
 [97,3950,4114,1,79,'sideFall',[4019,'push']],
 [98,4101,4148,1,74,'fly'],
 [99,4128,4230,1,96,'fly',[4191,'combo']],
 [100,4136,4236,1,-99,'sideFall',[4201,'guard']]
];
const ko={fly:'fallen1',sideFall:'fallen2',faceFall:'fallen3'};
const frame=(i,x,y,side,g,mode='stand')=>({i,x,y,side,g,mode});
export function pack({F,N,roster,ape,marks,e,signal,s,footwork,lens,map}){
 const A=t=>ape[F+t];
 const table=(t,seq)=>{
   for(let j=1;j<seq.length;j++){
     const [a,p]=seq[j-1],[b,q]=seq[j];if(t<=b)return round(mix(p,q,(t-a)/(b-a)))
   }
   return seq.at(-1)[1]
 };
 map.props=[];map.arrivals=[];
 for(const [i,at,h,side,reach,style,...actions] of fights){
   const path=roster[i]=Array(N),d=-side;
   const write=(n,a,b,fn)=>{for(let f=a;f<=b;f++)roster[n][f]=fn(f,(f-a)/max(1,b-a))};
   const put=(a,b,fn)=>write(i,a+F,b+F,(f,k)=>fn(f-F,k));
   const step=(a,b,l,r,y,dir=d)=>{
      if(b-a<2)throw Error('short transition '+i+' at '+a+'-'+b);
      footwork({roster,write,e:(f,...args)=>{if(f>=F+at+8)e(f-F,...args)}},i,F+a,F+b,l,r,y,dir)
   };
   const v=A(h),origin=lens[F+at].x+side*331.5;
   const source=typeof reach==='number'&&reach<0?-reach:0;
   const member=source?roster[source][F+h]:null;
   const obstacle=typeof reach==='string';
   const X=reach==='log'?logAt(h).x+43:reach==='wheel'?mill.wheel+(i===82?-44:19):
      reach==='flood'?surge(h)+12:reach==='latch'?v.x-69:
      member?member.x+side*({53:62,54:59,64:61,66:61,81:61,85:65,94:68,100:68}[i]):v.x+side*reach;
   const y=bed(X,h),start=at-22,off=origin+side*79;
   const inbound=bed(origin,at);
   path.fill({...frame(i,off,inbound,d,pose('idle',0),'reserve'),hidden:true},0,F+start);
   put(at,at+7,(t,k)=>{
     const g=pose('startle',round(k*9));
     return frame(i,origin+d*g.x,inbound,d,{...g,expression:'startle'},'spot')
   });
   step(start,at-1,off,origin,inbound);
   for(let t=start;t<at;t++){
      const a=path[F+t];
      a.mode='unaware';a.g={...a.g,id:'inbound-'+i,head:add(a.g.head,-9,0)}
   }
   signal[i]=F+at;
   map.arrivals.push([i,F+at,F+h,style]);
   const fly=style==='fly',rest=ko[style],n=takeById(style).n-1;
   const land=h+(fly?44:33),stop=h+(fly?90:64);
   const exit=d;
   put(h-7,stop,t=>{
     const u=table(t,fly?[[h-7,0],[h,16],[h+2,16],[h+7,24],[land,62],[stop,n]]:
       [[h-7,0],[h,13],[h+3,13],[h+15,30],[land,55],[stop,n]]);
     const p=pose(style,u);
     return frame(i,X+exit*p.x,y,exit,p,t>=land?'rest':fly&&u>20?'air':'stand')
   });
   // Rest states stay in the map. A falling beam also carries earlier KOs.
   const endX=path[F+stop].x,last=takeById(rest).n-1;
   const body=frame(i,endX,bed(endX,Math.max(1110,stop+last)),exit,pose(rest,last),'rest');
   put(stop+1,min(stop+last,N-F-1),t=>frame(i,endX,bed(endX,t),exit,pose(rest,t-stop-1),'rest'));
   path.fill(body,min(F+stop+last+1,N));
   const moves=[];
   for(let [contact,id] of actions){
      const seq=takeById(id),peak=seq.event||32;
      const counter=['hook','combo','frontKick','roundKick','push','punch'].includes(id);
      const j=id==='roundKick'?1:0,leg=id==='frontKick'||id==='roundKick';
      const victim=A(contact),g=pose(id,peak),ext=leg?g.feet[j]:g.arms[j][2];
      const close=victim.side===side;
      const target=counter?victim.x+side*(i===82?28:close?55:18):X-side*3;
      const x=counter?target-d*(g.x+ext[0]+(leg?0:11)):target;
      const a=contact-15,b=contact+14;
      put(a,b,t=>{
        const u=table(t,[[a,0],[contact-4,peak-8],[contact,peak],[contact+1,peak],[b,seq.n-1]]);
        const p=pose(id,u);
        return frame(i,x+d*p.x,y,d,p,'close')
      });
      moves.push([a,b]);
      if(counter){
        const part=leg?'foot':id==='push'?'shove':'back';
        e(contact,'counter',i,target,y+ext[1],d,leg?1.19:1.05,part,
          {limb:j,move:id,weakHit:!!victim.weak})
      }
   }
   if(reach==='latch'){
      const a=3112,b=3250;
      put(a,b,t=>{
        let p=pose('cling',table(t,[[a,0],[3135,33],[3149,46],[3214,74],[3235,99],[b,145]]));
        const g=A(t),grip=win(t,3131,3141,3223,3239),hang=win(t,3128,3140,3223,3243);
        const pts=[0,1].map(j=>perch(g,1,s,j));
        const x=mix(X+p.x,pts[0][0]-19+3*sin(.27*t),hang);
        const Y=y+hang*min(0,pts[0][1]-y-p.chest[1]+6);
        for(let j=0;j<2;j++)p=aim(p,j,[pts[j][0]-x,pts[j][1]-Y],grip,'latch'+t);
        if(hang>0)p={...p,support:[false,false]};
        return {...frame(i,x,Y,1,p,'hang'),grip:grip===1?pts:null}
      });
      const q=perch(A(3142),1,s,0);
      moves.push([a,b]);e(3142,'counter',i,...q,1,.85,'cling');
   }
   // Write the two endpoint poses first. Footwork can now pin both
   // supporting soles even when a fighter retreats between two attacks.
   let from=at+8;
   for(const [a,b] of [...moves,[h-7,h-7]]){
     const L=path[F+from-1].x,R=path[F+a].x;
     step(from,a-1,L,R,y);from=b+1
   }
   for(let t=start;t<=min(N-F-1,max(stop,1110));t++){
     const q=path[F+t];
     if(q.mode==='hang')continue;
     const floor=bed(q.x,t);
     if(floor!==q.y)path[F+t]={...q,y:floor}
   }
   // Match the hip arc across each lip, using the neighbouring strides
   // as the last and first planted frames. No instant elevation changes.
   path.fill({...path[F+start],mode:'reserve',hidden:true},0,F+start);
   for(let t=start+1;t<h-7;t++){
      const p=path[F+t],last=path[F+t-1];
      if(abs(p.y-last.y)<34||p.mode==='hang')continue;
      const up=p.y<last.y;
      const a=max(start,t-(up?27:2)),b=min(t+(up?2:27),h-8);
      const left=path[F+a],right=path[F+b];
      for(let u=a+1;u<b;u++){
        const v=path[F+u],k=(u-a)/(b-a);
        const Y=mix(left.y+left.g.hip[1],right.y+right.g.hip[1],k)-.096*(u-a)*(b-u)-v.g.hip[1];
        path[F+u]={...v,y:min(Y,max(left.y,right.y)),g:{...v.g,support:[false,false]}}
      }
      if(b>=at+8)e(b,'land',i,right.x,right.y,d,.83);t=b
   }
   e(land,'land',i,path[F+land].x,path[F+land].y,side,fly?1.18:.81);
   if(obstacle){
      const point=reach==='log'?[logAt(h).x+24,logAt(h).y]:reach==='wheel'?[X,y-63]:
        reach==='latch'?[X+21,y-78]:[X-14,y-38];
      e(h,'hazard',i,...point,reach==='latch'?-1:1,1.55,reach==='wheel'?'paddle':reach);
      map.props.push([F+h,i,reach,...point])
   }else if(source){
      const cx=member.x+side*26;
      e(h,'collision',i,cx,y-68,side,1.08,'relay',{source})
   }else{
      const move=v.g.id,part=move==='swipe'||move==='scoop'?'palm':move==='spin'?'spin2':move==='rake'?'far':
        move==='ram'||move==='charge'||move==='chain'&&v.g.f<120?'shoulder':'hammer';
      const q=v.g.pads[part==='far'?1:0];
      const point=part==='shoulder'||part==='hammer'?[X-side*25,y-(part==='hammer'?45:76)]:
         [v.x+v.side*s*q[0],v.y+s*q[1]];
      e(h,'hit',i,...point,side,1.56,part)
   }
 }
}
