// PixelLayer works in half-resolution rig coordinates. Paths below are authored
// on the final one-pixel grid, with one common palette for art and exports.
import {packed} from '../fighter-pixels.js?v=20261221_092647_codex';
import {local} from '../build.js?v=20261221_092647_codex';
export const ramp=str=>str.split(' ').map(packed);
export const steel=ramp('090e1a 171d2c 252e40 344158 465772 5d738e 7d96aa a7bdca e5f2f5');
export const blade=ramp('090e1a 1c243e 2c3b59 40577b 5a7496 7897b2 a4c0d3 d1e4e9 f9ffff');
export const brass=ramp('362233 70412f ab6434 dd9945 f6ca6c fff0b3');
export const cloth=ramp('280e24 4c162c 7c1d35 ad2841 db424c fb765d');
export const skin=ramp('331a29 603039 944536 c16a49 df8959 f3aa72 ffd297 ffe5b3');
export const hair=ramp('201622 41232a 6c3730 955136 c77e49 edab67');
export const dark=[steel[0],steel[1],steel[1],steel[2],steel[3],steel[4],steel[5],steel[6],steel[7]];
export const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
export function brush(layer,origin,tilt=0,transform=null){
  const world=transform||local(origin,1,tilt);
  const map=(x,y)=>{const [a,b]=world(x,y);return [a*.5,b*.5]};
  const fill=(c,...xy)=>layer.shape(0,xy,map,c,0);
  const plate=(c,...xy)=>layer.shape(2,xy,map,c,steel[0]);
  const line=(c,...xy)=>layer.shape(1,xy,map,c,0);
  const dot=(c,x,y)=>{const q=world(x,y);layer.line(...q,...q,c)};
  function stud(x,y,trim=brass){
    line(steel[0],x-1,y,x+1,y,x+1,y+1,x-1,y+1,x-1,y);
    line(trim[2],x,y-1,x+1,y);dot(trim[5],x,y);
  }
  function mail(x,y,w,h){
    for(let r=0;r<h;r+=3)for(let j=0;j<w-1;j+=4){
      const k=x+j+(r%2);
      line(steel[0],k,y+r,k+1,y+r+1,k+2,y+r);dot(steel[3+(r+j)%2],k+1,y+r);
    }
  }
  return {plate,fill,line,dot,stud,mail,world};
}
