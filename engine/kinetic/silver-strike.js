// These four game actions use the same anatomical chains as the gait.
// Their load transfer, shoulder excursion and contact timing are authored.
import {curve,ramp,win,clamp,mix,R} from './silver-motion.js?v=20261219_224021_gemini';
const contact={swipe:42,rake:39,ram:40,scoop:44};
// World offsets for the shoulder check. The checking step and the
// shorter recovery need different toe paths. The driving heel stays
// down for the entire hit stop, then peels off before the toes.
// Each channel is [frame, value, optional tangent per frame].
export function ramStep(f,j){
 const step=keys=>curve(f,keys);
 if(j)return [
   step([[28,0],[32,7.4,4.5],[36,29.8,5.2],[39,38],
     [55,38],[62,15,-4.3],[68,0]]),
   step([[28,0],[30,5.7,3.2],[33,11.6],[36,8.3,-2.1],[38,2.7,-3],[39,0],
     [55,0],[57,6.1,3.3],[60,11.4],[64,7.4,-1.55],[67,2,-2.1],[68,0]]),
   step([[28,0],[31,15],[34,10,-3.2],[37,-1,-2.6],[38,-2.6],[39,0],
     [55,0],[58,16],[63,6,-1.8],[67,4,-2],[68,0]])
 ];
 return [
   step([[43,0],[45,1.9,1.05],[49,10.1,2.32],[52,14.7,.45],[54,15],
     [69,15],[73,12.6,-1.52],[79,2.9,-1.33],[84,0]]),
   step([[43,0],[44,2.1,2.8],[46,8.5,2.5],[48,10.7],[51,5.8,-2.1],[53,1.7,-1.95],[54,0],
     [69,0],[72,6.7,2.55],[75,10.5],[80,6.3,-1.32],[83,1.6,-1.5],[84,0]]),
   step([[43,0],[44,8.3,9.1],[46,21.6],[48,15,-6.5],[51,-5,-2.7],[52,-6],[54,0],
     [69,0],[73,17],[78,9,-1.74],[83,3,-2],[84,0]])
 ];
}
export function action(id,f,tilt){
 const hit=contact[id];if(!hit)return;
 const t=f-hit;
 const load=win(t,-30,-14,-9,-3);
 const drive=win(t,-9,0,3,id==='ram'?20:18);
 const sink=win(t,3,9,12,26);
 const lift=id==='scoop'?win(t,-4,8,15,30):0;
 const raise=id==='rake'?win(t,-23,-10,-7,3):0;
 const pullback=id==='swipe'?win(t,-25,-12,-8,-2):0;
 const shoulder=id==='ram'?win(t,-12,0,3,19):0;
 return {id,hit,t,load,drive,sink,lift,raise,pullback,shoulder,tilt};
}
export function follow(g,head){
 const {drive,sink,lift,raise,pullback,shoulder,load}=g.action;
 // Tuck the muzzle behind the presenting shoulder, or look along
 // the rising glove. Only the head follows the contact a beat late.
 head[0]+=1.8*load-1.8*drive-2.35*shoulder-6*lift;
 head[1]+=1.7*sink-1.4*raise-2.8*lift-1.5*drive+1.35*shoulder;
 g.turn=.49*pullback+.22*raise+.31*shoulder+.12*sink;
 g.yaw+=(-10*shoulder+3.4*sink-1.9*pullback-4.2*lift)*R;
 g.face='watch';
}
export function prop(g,f,j,s,p){
 const {id,drive,load,raise,sink,lift,pullback,shoulder,hit}=g.action;
 const near=!j;
 if(id==='swipe'){
   s[0]+=near?15*drive-8*pullback+5*sink:-3*drive+5*pullback;
   s[1]+=near?2.5*drive-3*pullback:1.7*drive;
 }else if(id==='rake'){
   s[0]+=near?-4.8*drive:6*raise-2*drive-4.8*sink;
   s[1]+=near?1.9*load:-6.2*raise-1.8*drive;
 }else if(id==='ram'){
   s[0]+=near?35*shoulder+2*load:-7*shoulder;
   s[1]+=near?1.5*shoulder:4*drive;
 }else{
   s[0]+=near?12*drive+9*lift:4*load-6*lift;
   s[1]+=near?3.9*lift-2*drive:2*lift;
 }
 const pin=1-ramp(-p[1],16.36,19);
 const anchor=(j?70:39)+(id==='ram'&&f>=hit-4&&f<(j?65:53)?38:0);
 p[0]=mix(p[0],anchor-g.x,pin);
 if(pin===1)p[1]=-16;
}
export function fist(a,j,l){
 const fore=Math.atan2(l[2][1]-l[1][1],l[2][0]-l[1][0])/R;
 const roll=a.id==='rake'&&j?-12*a.raise+12*a.drive:a.id==='scoop'&&!j?-12*a.drive-10*a.lift:
    !j?5*a.drive+13*a.pullback:0;
 return mix(67,clamp(fore+roll+9,-114,121),ramp(-l[2][1],16.36,44));
}
