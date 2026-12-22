import {bubbleOpening} from './bubble-opening.js';
import {bubbleShort} from './bubble-short.js';
import {bubbleBigBlind} from './bubble-big-blind.js';
import {bubbleDefence} from './bubble-defence.js';
import {bubbleReraises} from './bubble-reraises.js';
import {bubbleSqueeze} from './bubble-squeeze.js';
import {bubbleBlinds} from './bubble-blinds.js';

export const bubbleLessons=[
  ...bubbleOpening,
  ...bubbleShort,
  ...bubbleBigBlind,
  ...bubbleDefence,
  ...bubbleReraises,
  ...bubbleSqueeze,
  ...bubbleBlinds,
];
