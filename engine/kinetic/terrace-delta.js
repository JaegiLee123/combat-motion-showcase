// The mill reach. One stage coordinate system for supports, props and impacts.
// Times here are relative to the end of the first fifty encounters.
import {clamp,ramp} from './average-math.js?v=20261219_224021_gemini';
const {sin,cos,exp,min,max,sqrt}=Math;
export const START=6369,extra=4320,water=186,bank=114,high=108;
export const mill={pier:6248,raft:6460,end:7130,ledge:7576,edge:8314,stop:9910,
  wheel:8220,gate:8736,rope:8347.1844538};
export const gravity=9.81*(123/1.744)/3600;
const fall=Math.sqrt(2*(water-bank)/gravity);
export const raftY=t=>bank+min(water-bank,.5*gravity*clamp(t-1080,0,fall)**2);
export function bed(x,t){
 if(x<mill.pier)return water;
 if(x<mill.raft)return bank;
 if(x<mill.end)return raftY(t);
 if(x>=mill.ledge&&x<mill.edge)return high;
 return water
}
// A log slung under the mill gantry. Its travel reverses on the slap.
// The same bob position is used by the collision sheet and the renderer.
export function logAt(t){
 const x=7429,y=-119,r=255;
 const u=t-1577;
 const a=u<0?-.39*sin((u+40)*.0353)*ramp(t,1492,1577):-.39*cos(u*.029)+.89*sin(u*.029);
 const theta=u<0?a:a*exp(-.0084*u);
 return {x:x+r*sin(theta),y:y+r*cos(theta),a:theta,pivot:[x,y],r}
}
export const millTurn=t=>{const n=max(0,t-2784);return n*.0018+1.4*(1-exp(-n/346))+.016*min(n,452)};
export const surge=t=>mill.gate+min(1030,max(0,t-3854)*8.2);
export const lift=t=>ramp(t,3836,3868);
export const reel=[0,172,386,590,720,900,1024,1130,1241,1440,1560,1692,1820,1930,2050,2160,2340,2540,2740,2880,3070,3201,3316,3440,3620,3761,3854,4040,4190,4320];

