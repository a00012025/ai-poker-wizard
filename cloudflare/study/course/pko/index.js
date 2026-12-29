import {price,cover,bubble} from './basics.js';

import {opening,defence,fourBet} from './deep.js';
import {middleOpen,middleDefend} from './thirty.js';
import {twentyOpen,twentyDefence,twentyReturn} from './twenty.js';
import {blindJam,blindLimp} from './equal-blinds.js';
import {reraise,bubbleSmall,rarePush} from './reraises.js';
import {defendBig,squeeze} from './big-blind.js';
import {coldFour,buttonCall} from './cold-four.js';
import {smallPair,limpBack} from './limps.js';
import {pressure,lastSixteen} from './blind-levels.js';
import {earlyReturn,buttonThree} from './small-three.js';
import {lastDeep,buttonFlat} from './last-deep.js';
import {effective,shortCutoff} from './short-big.js';
import {bubbleEarly,bubbleMiddle} from './bubble-seats.js';
import {buttonCover,bubbleReturn} from './short-button.js';
import {shortBlinds} from './short-blinds.js';
import {fourLeft} from './final-button.js';
import {lastFive,leaderJam} from './final-short.js';
import {earlyPair,lateSize} from './final-open.js';
import {middleAce,shortest} from './final-middle.js';
import {leaderButton,smallLimp} from './final-big.js';
import {blindCalling,buttonPots} from './final-calls.js';
import {queenPressure,blindPairs} from './final-pressure.js';
import {tenBack,seventeenBack} from './final-backs.js';
import {shortField,secondPush,samePrice,fourPots} from './five-handed.js';
import {cutoffCall} from './cutoff-call.js';

export const lessons=[
  price,opening,defence,fourBet,
  middleOpen,middleDefend,twentyOpen,twentyDefence,twentyReturn,
  blindJam,blindLimp,
  cover,reraise,defendBig,earlyReturn,
  buttonThree,coldFour,buttonCall,squeeze,
  bubbleSmall,rarePush,cutoffCall,
  lastDeep,buttonFlat,
  smallPair,limpBack,pressure,lastSixteen,effective,
  bubble,bubbleEarly,bubbleMiddle,shortCutoff,
  buttonCover,bubbleReturn,shortBlinds,
  fourLeft,lastFive,leaderJam,
  earlyPair,lateSize,middleAce,shortest,
  leaderButton,smallLimp,queenPressure,blindPairs,
  tenBack,seventeenBack,blindCalling,buttonPots,
  shortField,secondPush,samePrice,fourPots,
];
