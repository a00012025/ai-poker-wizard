import {attack,defend} from './core-blinds.js';
import {opener,caller,blinds} from './core-position.js';
import {inPosition,outOfPosition,four} from './core-reraised.js';
import {aceDry,aceWet} from './single-ace.js';
import {king,broad,jack,small} from './high-boards.js';
import {pairHigh,pairLow,trips} from './paired.js';
import {mono} from './suits.js';
import {run,gap1,gap2} from './connected.js';
import {report,short,width,deep} from './srp-reports.js';
import {equity,suit,size,lead} from './reading-ranges.js';
import {xr,reopen} from './check-raises.js';
import {middleNines} from './nine-check-raise.js';
import {sb,sbdeep} from './small-blind.js';
import {field,fielddepth} from './field-reports.js';
import {openseat,fieldraise} from './middle-seats.js';
import {flat,facing} from './late-caller.js';
import {high,low} from './blind-lines.js';
import {blindPaired} from './blind-paired.js';
import {blindNines} from './blind-high-draws.js';
import {blindLimped} from './blind-limped.js';
import {blinddepth,blind3} from './blind-depths.js';
import {h3,three20} from './button-3bet.js';
import {three30,threeBroadway,three80,splitTurn,flushTurn} from './ip-overpairs.js';
import {three25,blindHighCards,three40} from './short-3bet.js';
import {three60,pairedDepths,threeback,checkedThree} from './playing-out.js';
import {four50,fourseat,lowFour} from './four-openers.js';
import {fourblind,foursize,fourLines,fourPair,fourPrice,fourFlush} from './facing-four.js';
import {bvb40,bvbFirstBet,bvb50} from './blind-four.js';
import {withFlopReport} from './evidence.js';

export const lessons=[
  attack,defend,
  opener,caller,blinds,
  inPosition,outOfPosition,four,
  aceDry,aceWet,
  king,broad,jack,small,
  pairHigh,pairLow,trips,
  mono,
  run,gap1,gap2,
  report,short,width,deep,
  equity,suit,size,lead,
  xr,reopen,middleNines,
  sb,sbdeep,
  field,fielddepth,
  openseat,fieldraise,
  flat,facing,
  high,blindPaired,blindNines,low,blindLimped,
  blinddepth,blind3,
  h3,three20,
  three30,threeBroadway,three80,splitTurn,flushTurn,
  three25,blindHighCards,three40,
  three60,pairedDepths,threeback,checkedThree,
  four50,fourseat,fourblind,lowFour,
  foursize,fourLines,fourPair,fourPrice,fourFlush,
  bvb40,bvbFirstBet,bvb50,
].map(withFlopReport);
