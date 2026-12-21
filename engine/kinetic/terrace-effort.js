import {config,solve} from './terrace-energy.js?v=20261221_092647_codex';
import {story} from './terrace-score.js?v=20261221_092647_codex';
export {config};
export const simulate=(settings=config)=>solve(story.physical,settings);
export const stats=story.stats;
