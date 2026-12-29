import {nines} from './nines.js';
import {heartsChecks,heartsBarrels} from './turn-hearts.js';
import {fourSpades,kingTen} from './four-flush.js';
import {connected} from './connected.js';
import {kings} from './kings.js';
import {paired} from './paired.js';
import {smallBlindFour} from './small-blind-four.js';
import {cutoffFour} from './cutoff-four.js';
import {hijackRaised} from './hijack-raised.js';
import {hijackSeven} from './hijack-seven.js';
import {hijackAce} from './hijack-ace.js';
import {bigBlindThree} from './big-blind-three.js';
import {sevenSuit} from './seven-suit.js';
import {sevenRaised} from './seven-raised.js';
import {sevenLead} from './seven-lead.js';
import {deepRaise} from './deep-raise.js';
import {outOfPosition} from './out-of-position.js';
import {raisedKings} from './raised-kings.js';
import {jackHigh} from './blind-jack.js';
import {tenHigh} from './blind-ten.js';
import {blindBarrels} from './blind-barrels.js';
import {blindChecks} from './blind-checks.js';
import {aceBarrels} from './ace-barrels.js';
import {kingBarrels} from './king-barrels.js';
import {probeDefence} from './probe-defence.js';
import {highChecks} from './high-checks.js';
import {rebuild} from './rebuild.js';
import {probe,barrel,reraised} from './low-connected.js';

export const lessons=[
  probe,...highChecks,...probeDefence,...blindChecks,...kingTen,...heartsChecks,
  barrel,...sevenLead,...sevenSuit,...paired,...kings,...fourSpades,
  ...connected,...heartsBarrels,...nines,...aceBarrels,...kingBarrels,
  ...outOfPosition,...blindBarrels,...tenHigh,...jackHigh,
  reraised,...sevenRaised,...raisedKings,...deepRaise,...hijackRaised,
  rebuild,...bigBlindThree,...hijackAce,...hijackSeven,...cutoffFour,...smallBlindFour,
];
