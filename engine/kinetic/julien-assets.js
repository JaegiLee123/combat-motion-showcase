import {loadBoxer,layout} from './boxing-assets.js?v=20261221_092647_codex';
import {clips,byId} from '../julien-score.js?v=20261221_092647_codex';
import {faces,julienTiles as tiles} from '../julien-art.js?v=20261221_092647_codex';
import {pose,hitPoint} from '../julien-motion.js?v=20261221_092647_codex';
import {impact,wake,burst,flecks,julienDrawing} from '../julien-fx.js?v=20261221_092647_codex';
export {clips,faces,byId,layout};
export const loadJulien=()=>loadBoxer({slot:'julien',fighter:'julien_kang',portrait:'art/julien-kang.png',
 clips,byId,faces,tiles,pose,boostDrawing:julienDrawing,impact,wake,burst,flecks,hitPoint});
