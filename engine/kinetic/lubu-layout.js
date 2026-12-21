export const mountedUnit=1.64
export function PIECES(p){
 return !p.horse?{unit:2.15,pivot:[0,224]}:{unit:mountedUnit,pivot:p.horse.saddle}
}