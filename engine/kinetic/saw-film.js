import {draw} from './saw-stage.js?v=20261221_092647_codex'
import {book} from './saw-motion.js?v=20261221_092647_codex'
import {programme} from './saw-book.js?v=20261221_092647_codex'
import {sound,cueList} from './saw-audio.js?v=20261221_092647_codex'
export {programme}
const font='"Malgun Gothic",sans-serif'
export function cut(c,i,f){
 const [id,on]=programme[i],clip=book(id,on),{s,frames}=clip,{rpm,speed}=frames[f].p
 draw(c,clip,f)
 const col=on?'#ffae57':'#bbcbd8'
 c.save();c.scale(c.canvas.width/960,c.canvas.height/540)
 let grad=c.createLinearGradient(0,450,0,540)
 grad.addColorStop(0,'#0b111900');grad.addColorStop(1,'#0b1018f7')
 c.fillStyle=grad;c.fillRect(0,450,960,90)
 const label=(msg,x,y,style,color)=>{c.fillStyle=color;c.font=style;c.fillText(msg,x,y)}
 c.textBaseline='middle'
 c.fillStyle='#10151ef2';c.fillRect(801,22,135,41);c.fillStyle=col;c.fillRect(801,22,4,41)
 label(on?'ON':'OFF',818,43,'bold 22px Consolas',col)
 for(let j=0;j<10;j++){c.fillStyle=j<rpm*10?col:'#40454a';c.fillRect(868+j*5.7,49-j,4,5+j)}
 c.fillStyle='#121820d3';c.fillRect(23,483,77,35)
 label(String(i+1).padStart(2,'0'),32,501,'bold 22px Consolas',col)
 label('/ '+programme.length,60,501,'bold 15px Consolas','#c8c4c1')
 label(s.name,113,499,'700 23px '+font,'#fff9f0')
 const caption=!on?'시동 OFF':speed>.03?'체인 회전':rpm>.05?'공회전':s.kind==='start'&&f<s.h?'시동 대기':'정지'
 c.textAlign='right'
 label('김평균   /   '+caption,933,501,'700 17px '+font,'#f7e4cb')
 const step=912/programme.length
 for(let j=0;j<programme.length;j++){c.fillStyle=j<i?'#e59d55':'#d5ddff42';c.fillRect(24+j*step,528,step-2,3)}
 c.fillStyle=col;c.fillRect(24+i*step,528,(step-2)*(f+1)/s.n,3)
 c.restore()
}
export function pcm(clip,opt={}){
 const arr=sound(clip,opt),data=new Uint8Array(Int16Array.from(arr,n=>Math.round(32767*n)).buffer)
 let out=''
 for(let i=0;i<data.length;i+=16384)out+=String.fromCharCode(...data.subarray(i,i+16384))
 return btoa(out)
}
export function parts(id,on){
 const clip=book(id,on),{s,frames}=clip
 return {s,on,cues:cueList(clip),pcm:pcm(clip)}
}