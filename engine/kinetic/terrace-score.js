// Keep the approved twenty-person sequence intact. The extended cut inserts
// encounters in world time, then accounts for the time spent breathing.
import {extend} from './terrace-hundred.js?v=20261219_224021_gemini';
import {bed,mill,START} from './terrace-delta.js?v=20261219_224021_gemini';
import {perform} from './terrace-fatigue.js?v=20261219_224021_gemini';
import * as source from './terrace-base.js?v=20261219_224021_gemini';
import {assemble} from './terrace-pursuit.js?v=20261219_224021_gemini';
import {solve} from './terrace-energy.js?v=20261219_224021_gemini';
export {size,gravity,TOP,LOW,WEST,EAST,LIP,EDGE,experiment,deck,stones,groups} from './terrace-base.js?v=20261219_224021_gemini';

export const floorAt=(x,f)=>x>=mill.pier?bed(x,f-START):source.floorAt(x,f);
export const nearest=(x,y,f)=>x>=mill.pier?bed(x,f-START):source.nearest(x,y,f);
function compile(){
 const rest=new Set();
 for(let pass=0;pass<=5;pass++){
   const film=assemble(source,rest);
   const stats=solve(film);
   const failure=film.clashes.find(c=>stats[c.bid].empty&&!rest.has(c.id));
   if(failure){rest.add(failure.id);continue}
   for(const c of film.clashes){
     if(stats[c.retry].empty||stats[c.retry].weak)throw Error('insufficient recovery '+c.id);
     if(stats[c.bid].empty!==!!c.delay)throw Error('strength mismatch '+c.id)
   }
   const full=extend(film,source.footwork);
   return perform(full,solve(full))
 }
 throw Error('unstable cut')
}
export const story=compile();
export const {N,roster,marks,people,lens,signal,chapters,map,thumbs,journey,clashes,stamp,sourceTime}=story;
export const noticed=(i,f)=>i>0&&f>=signal[i];
export const shot=f=>roster.map(path=>path[Math.max(0,Math.min(N-1,Math.round(f)))]);

