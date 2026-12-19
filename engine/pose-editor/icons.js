const paths={
  help:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.6 9a2.6 2.6 0 0 1 5 .9c0 1.8-2.7 2.1-2.7 4M12 17h.01',
  folder:'M3 7V5h6l2 2h10v12H3V7Z',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',
  external:'M14 4h6v6m0-6-9 9M11 6H5v13h13v-6',search:'M16.4 16.4 21 21M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  undo:'m8 5-5 5 5 5m-5-5h10c4.5 0 6.5 2.7 6.5 7',redo:'m16 5 5 5-5 5m5-5H11c-4.5 0-6.5 2.7-6.5 7',
  bones:'M6 17 11 7l7 8M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm5-12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm7 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  onion:'M14 5a7 7 0 1 0 0 14m7-7a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
  fit:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',pointer:'m5 3 4.8 17 3-7 7-3L5 3Z',timeline:'M3 5h18v14H3zM7 5v14m5-14v14m5-14v14',
  prev:'M5 5v14m14-14L8 12l11 7V5Z',next:'M19 5v14M5 5l11 7-11 7V5Z',play:'m7 4 13 8-13 8V4Z',pause:'M8 5v14m8-14v14',key:'m12 3 9 9-9 9-9-9 9-9Z',
  copy:'M8 8h12v13H8zM4 16H3V3h12v1',paste:'M9 5H5v16h14V5h-4M9 3h6v4H9z',layers:'m12 3 10 5-10 5L2 8l10-5Zm-9 10 9 5 9-5m-18 5 9 4 9-4',
  restore:'M3 5v6h6m-5.5-.5a8 8 0 1 1 .6 5',close:'m5 5 14 14M19 5 5 19',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',upload:'M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5'
};
export function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.65','stroke-linecap':'round','stroke-linejoin':'round',class:'icon','aria-hidden':'true'}))svg.setAttribute(k,v);
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[name]);svg.append(path);return svg;
}
