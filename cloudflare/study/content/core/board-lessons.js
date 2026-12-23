import {buttonLessons} from './board-button.js';
import {blindLessons} from './board-blind.js';
import {openerLessons} from './board-opener.js';
import {callerLessons} from './board-caller.js';
import {openerButtonLessons} from './opener-btn-basics.js';
import {buttonFieldLessons} from './opener-btn-families.js';
import {warLessons} from './board-war.js';
import {threebetLessons} from './board-threebet.js';
import {outOfPositionLessons} from './board-out-of-position.js';

export const boardLessons=[
  ...buttonLessons(),
  ...blindLessons(),
  ...openerLessons(),
  ...callerLessons(),
  ...openerButtonLessons(),
  ...buttonFieldLessons(),
  ...warLessons(),
  ...threebetLessons(),
  ...outOfPositionLessons(),
];
