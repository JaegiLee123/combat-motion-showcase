import {loadBoxer,layout} from './boxing-assets.js?v=20261221_092647_codex';
import {clips,byId} from '../tyson-score.js?v=20261221_092647_codex';
import {faces,tysonTiles as tiles} from '../tyson-art.js?v=20261221_092647_codex';
import {pose} from '../tyson-motion.js?v=20261221_092647_codex';
import {impact,wake,burst,flecks} from '../tyson-fx.js?v=20261221_092647_codex';
export {clips,faces,byId,layout};
export const loadTyson=()=>loadBoxer({slot:'tyson',fighter:'tyson',portrait:'art/signature-heads.png',
 clips,byId,faces,tiles,pose,impact,wake,burst,flecks});
