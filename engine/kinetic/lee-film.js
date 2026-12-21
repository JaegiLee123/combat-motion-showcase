import {draw} from './lee-stage.js?v=20261221_092647_codex'
import {book} from './lee-motion.js?v=20261221_092647_codex'
import {programme} from './lee-motion.js?v=20261221_092647_codex'
import {sound,cueList} from './lee-audio.js?v=20261221_092647_codex'
export {programme}
const font='"Malgun Gothic",sans-serif'
export function cut(c,i,f){
 const id=programme[i],clip=book(id),{s}=clip,on=s.kind==='rod'
 draw(c,clip,f)
 const col=on?'#ffc54c':'#ffe8a3'
 c.save();c.scale(c.canvas.width/960,c.canvas.height/540)
 let grad=c.createLinearGradient(0,450,0,540)
 grad.addColorStop(0,'#0b111900');grad.addColorStop(1,'#0b1018f7')
 c.fillStyle=grad;c.fillRect(0,450,960,90)
 const label=(msg,x,y,style,color)=>{c.fillStyle=color;c.font=style;c.fillText(msg,x,y)}
 c.textBaseline='middle'
 c.fillStyle='#20151bf0';c.fillRect(803,22,133,41);c.fillStyle=col;c.fillRect(803,22,4,41)
 c.textAlign='center'
 label(on?'쌍절곤':'맨손',871,42,'700 21px '+font,col)
 c.textAlign='left'
 c.fillStyle='#121820d3';c.fillRect(23,483,77,35)
 label(String(i+1).padStart(2,'0'),32,501,'bold 22px Consolas',col)
 label('/ 20',60,501,'bold 15px Consolas','#c8c4c1')
 label(s.name,113,499,'700 23px '+font,'#fff9f0')
 c.textAlign='right'
 label('이소룡',932,499,'700 20px '+font,'#ffe3aa')
 for(let j=0;j<programme.length;j++){c.fillStyle=j<i?'#e59d55':'#d5ddff42';c.fillRect(24+j*45.6,528,43,3)}
 c.fillStyle=col;c.fillRect(24+i*45.6,528,43*(f+1)/s.n,3)
 c.restore()
}
export function pcm(clip,opt={}){
 const arr=sound(clip,opt),data=new Uint8Array(Int16Array.from(arr,n=>Math.round(32767*n)).buffer)
 let out=''
 for(let i=0;i<data.length;i+=16384)out+=String.fromCharCode(...data.subarray(i,i+16384))
 return btoa(out)
}
export function parts(id){
 const clip=book(id),{s,frames}=clip
 return {s:{id,name:s.name,n:s.n,h:s.h,kind:s.kind},cues:cueList(clip),pcm:pcm(clip)}
}