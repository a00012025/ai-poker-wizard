import {fourBlindLessons} from './tiny-blinds-four.js';
import {fiveBlindLessons} from './tiny-blinds-five.js';
import {earlyBlindLessons} from './tiny-blinds-early.js';
import {sixBlindLessons} from './tiny-blinds-six.js';
import {lateBlindLessons} from './tiny-blinds-late.js';
import {lateFoldLessons} from './tiny-blinds-folds.js';
import {buttonBlinds} from './tiny-blinds-button.js';
import {lastBlindLessons} from './tiny-blinds-last.js';

export const tinyBlinds=[...fourBlindLessons(),...fiveBlindLessons(),...sixBlindLessons(),...earlyBlindLessons(),...lateBlindLessons(),...lateFoldLessons(),...lastBlindLessons(),...buttonBlinds()];
