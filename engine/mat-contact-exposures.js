// Exposure sheet in editor front-to-back order. The renderer paints back to front.
const parts={"RAG":[0,256],"RAF":[0,65536],"RAU":[0,16384],"RBG":[0,1024],"RBF":[0,32768],"RBU":[0,8192],"RH":[0,16],"RT":[0,1048576],"RC":[0,2097152],"RAS":[0,128],"RAT":[0,4096],"RBS":[0,512],"RBT":[0,2048],"BAG":[1,256],"BAF":[1,65536],"BAU":[1,16384],"BBG":[1,1024],"BBF":[1,32768],"BBU":[1,8192],"BH":[1,16],"BT":[1,1048576],"BC":[1,2097152],"BAS":[1,128],"BAT":[1,4096],"BBS":[1,512],"BBT":[1,2048]};
const orders={
 AE_guard:'RAG RAF RAU RH RC RT RAS RAT BAG BAF BAU BH BC BT BAS BAT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 AE_contact:'BAG BAF RAG RAF BH RH BAU RAU BC BT RC RT BAS BAT RAS RAT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 AE_resist:'BAG BAF BH RAG RAF RH BAU RAU RC RT BC BBS BBT BT BAS BAT RAS RAT RBG RBF RBU RBS RBT BBG BBF BBU',
 AE_edge:'RAG RAF BAG BAF RH BH RAU BAU RC RAS RAT RT BC BBS BBT BT BAS BAT RBG RBF RBU RBS RBT BBG BBF BBU',
 AE_fall:'BAG BAF RAG RAF RH BH RAU BAU BAS RC RT RAS RAT BC BAT BT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 A_low:'BAG BAF RAG RAF BH RH BAU RAU BAS RC RT RAS RAT BC BT BAT BBS BBT RBG RBF RBU RBS RBT BBG BBF BBU',
 A_react:'RAG RAF BAG BAF BH RH RAU BAU BAS RC RT RAS RAT BC BT BAT BBS BBT RBG RBF RBU RBS RBT BBG BBF BBU',
 A_turn_start:'RAG RAF RAU RH RAS BAG BAF BH BAU RC RT RAT BAS BC BT BAT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 A_turn_edge:'RH RAG RAF RAU RAS RC RT BAG BAF BH BAU RAT BAS BC BT BAT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 A_turn_far:'RH RAG RAF RAU BAG BAF BH BAU RC RAS RT RAT BAS BC BT BAT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 A_hold:'RAG RAF RAU RH BH BBG BBF BAG BAF BAU RC RT RAS RAT BC BT BAS BAT BBU RBG RBF RBU RBS RBT BBS BBT',
 A_clear:'BH RH BBG BBF BAG BAF RAG RAF RAU BAU BAS RC RT RAS RAT BC BT BAT RBG RBF RBU RBS RBT BBU BBS BBT',
 DE_guard:'RAG RAF RAU RH RC RT RAS RAT BAG BAF BAU BH BC BT BAS BAT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 DE_touch:'BAG BAF RAG RAF RH BH RAU BAU RC RT BAS BAT BC BT RAS RAT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 DE_lower:'RAG RAF RAU RH BAG BAF BH BAU RC RT RAS RAT BAS BAT BC BT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 D_ready:'RAG RAF RAU RH BAG BAF BH BAU RC RT RAS RAT BAS BAT BC BT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 D_roll_begin:'RAG RAF RH BAG BAF BH RAU BAU RAS RC RT RAT BAS BC BT BAT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 D_roll_edge:'BAS BC BT BAT BH BAG BAF RH RAG RAF RAU BAU RAS RC RT RAT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
 D_roll_land:'BH BBG BAG BAF RAG RAF RH RAU BAU BAS RAS RC RT BC BT RAT BAT RBG RBF RBU RBS RBT BBF BBU BBS BBT',
 D_hold:'RAG RAF RAU RH BH BAG BAF RBG RBF BAU RAS RC RT RAT BAS BC BT BAT RBU RBS RBT BBG BBF BBU BBS BBT',
 D_clear:'BAG BAF BH RH RAG RAF RAU BAU BAS RAS RC RT RAT BC BT BAT RBG RBF RBU RBS RBT BBG BBF BBU BBS BBT',
};
const passes=Object.fromEntries(Object.entries(orders).map(([id,row])=>[id,row.split(' ').reverse().map(k=>parts[k])]));
const clips={
 'arm-triangle-entry':[[15,"AE_guard"],[19,"AE_contact"],[37,"AE_resist"],[42,"AE_edge"],[52,"AE_fall"],[59,"A_low"]],
 'arm-triangle':[[13,"A_low"],[23,"A_react"],[33,"A_turn_start"],[41,"A_turn_edge"],[48,"A_turn_far"],[99,"A_hold"],[122,"A_clear"]],
 'darce-choke-entry':[[13,"DE_guard"],[31,"DE_touch"],[52,"DE_lower"],[59,"D_ready"]],
 'darce-choke':[[26,"D_ready"],[38,"D_roll_begin"],[45,"D_roll_edge"],[52,"D_roll_land"],[103,"D_hold"],[126,"D_clear"]],
};
export function contactLayers(id,f){
 const row=clips[id]?.find(([end])=>f<=end);
 return row?passes[row[1]]:undefined;
}

// Each pair is local yaw and pitch in degrees for one exposure in flight.
const flights={
 'arm-triangle/RA':[24,[[0.0,0.0],[3.6,-0.55],[12.89,-1.98],[25.58,-3.94],[39.42,-6.06],[52.11,-8.02],[61.4,-9.45],[65.0,-10.0],[53.33,-7.41],[31.67,-2.59],[20.0,0.0]]],
 'arm-triangle/RB':[34,[[0.0,0.0],[4.15,-0.66],[14.87,-2.38],[29.52,-4.72],[45.48,-7.28],[60.13,-9.62],[70.85,-11.34],[75.0,-12.0],[72.85,-11.36],[67.19,-9.66],[59.18,-7.25],[50.0,-4.5],[40.82,-1.75],[32.81,0.66],[27.15,2.36],[25.0,3.0]]],
 'darce-choke/RB':[27,[[0.0,0.0],[1.18,-0.2],[4.46,-0.76],[9.46,-1.62],[15.8,-2.71],[23.1,-3.96],[30.97,-5.31],[39.03,-6.69],[46.9,-8.04],[54.2,-9.29],[60.54,-10.38],[65.54,-11.24],[68.82,-11.8],[70.0,-12.0],[69.29,-11.75],[67.32,-11.04],[64.32,-9.97],[60.52,-8.61],[56.14,-7.05],[51.42,-5.36],[46.58,-3.64],[41.86,-1.95],[37.48,-0.39],[33.68,0.97],[30.68,2.04],[28.71,2.75],[28.0,3.0]]],
 'darce-choke/BB':[32,[[0.0,0.0],[1.82,-0.28],[6.76,-1.04],[14.04,-2.16],[22.88,-3.52],[32.5,-5.0],[42.12,-6.48],[50.96,-7.84],[58.24,-8.96],[63.18,-9.72],[65.0,-10.0],[63.85,-9.66],[60.74,-8.75],[56.14,-7.41],[50.57,-5.78],[44.5,-4.0],[38.43,-2.22],[32.86,-0.59],[28.26,0.75],[25.15,1.66],[24.0,2.0]]],
};
export function footExposure(id,foot,f){
 const flight=flights[id+'/'+foot];
 return flight?.[1][f-flight[0]]??[0,0];
}
