export {unlock,wave,trigger} from './bat-audio.js?v=20261219_224021_gemini';
export function cues({s,marks,swings}){
 const events=marks.map(({frame,type,power})=>[frame,type,power]);
 for(const f of swings)events.push([f-6,'arc',s.kind==='press'?.33:.69]);
 const steps={walk:[0,32],back:[0,31],run:[0,17],rush:[2,18,35,52,69,86],late:[21,44,133,208,254,337,421,506,578],
  cross:[14,24,32,42,54,78],drop:[15,40,57],press:[11,78],bind:[16,39,66],strip:[18,42,71],feint:[16,38],chase:[19,34,54]};
 for(const f of steps[s.kind]||[])events.push([f,'step',.44]);
 if(s.kind==='late')events.push([39,'arc',.64]);
 return events.sort((a,b)=>a[0]-b[0])
}
