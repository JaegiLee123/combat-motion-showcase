// Keep score synthesis off the animation thread, including on mobile.
import {score} from './terrace-sound.js?v=20261219_224021_gemini';
const song=score();
postMessage(song,song.map(c=>c.buffer));
close();
