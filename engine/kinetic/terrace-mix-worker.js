// Keep score synthesis off the animation thread, including on mobile.
import {score} from './terrace-sound.js?v=20261221_092647_codex';
const song=score();
postMessage(song,song.map(c=>c.buffer));
close();
