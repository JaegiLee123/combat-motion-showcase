import {startBoxingRoom} from './boxing-player.js?v=20261221_092647_codex';
import {loadTyson as load,clips,faces,layout} from './tyson-assets.js?v=20261221_092647_codex';
startBoxingRoom({slot:'tyson',fighter:'tyson',load,clips,faces,layout});
