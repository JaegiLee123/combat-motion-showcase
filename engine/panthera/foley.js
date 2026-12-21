// One score item per message. Transfer channel ownership to the player.
import {soundtrack} from './sound.js?v=20261221_092647_codex';
self.onmessage=({data})=>{
 const [left,right]=soundtrack(data.scene,data.warp);
 self.postMessage({scene:data.key,tracks:[left,right]},[left.buffer,right.buffer])
};
