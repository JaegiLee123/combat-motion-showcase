import {config,solve} from './terrace-energy.js?v=20261219_224021_gemini';
import {story} from './terrace-score.js?v=20261219_224021_gemini';
export {config};
export const simulate=(settings=config)=>solve(story.physical,settings);
export const stats=story.stats;
