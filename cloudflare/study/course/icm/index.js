import {seriesByKey} from '../../catalog.js';
import {shortOpening} from './short-opening.js';
import {cutoffRebuild} from './cutoff-rebuild.js';
import {middleDepth} from './mid-depth.js';
import {lateDepth} from './late-depth.js';
import {utgDepth} from './utg-depth.js';
import {buttonDepth} from './button-depth.js';
import {byDepth} from './equal-depth.js';
import {shortest} from './short-stack.js';
import {shortChoices} from './short-choices.js';
import {coverage} from './coverage.js';
import {coverShoves} from './cover-shoves.js';
import {facingShoves} from './facing-shoves.js';
import {decisions} from './decisions.js';
import {defendOpen} from './defend-open.js';
import {latePosition} from './late-position.js';
import {aceKingJam} from './ace-king-jam.js';
import {bigBlind} from './big-blind.js';
import {tournamentStage} from './tournament-stage.js';
import {blindShort} from './blind-short.js';
import {blindTen} from './blind-ten.js';
import {limpDepth} from './limp-depth.js';
import {blindEqual} from './blind-equal.js';
import {blindUnequal} from './blind-unequal.js';
import {isolation} from './isolation.js';
import {buttonTwelve} from './button-twelve.js';
import {shortResponses} from './short-responses.js';
import {aceFourbet} from './ace-fourbet.js';
import {earlyThree} from './early-threebet.js';
import {coverThree} from './cover-threebet.js';
import {bigBlindFive} from './bb-fivebet.js';
import {reshoveEquity} from './reshove-equity.js';
import {facingThree} from './button-vs-three.js';
import {buttonReturns} from './button-returns.js';
import {cutoffReturns} from './cutoff-returns.js';
import {againstSmall} from './against-small.js';
import {fourBet} from './four-bet.js';
import {squeeze} from './squeeze.js';
import {thirdPlayer} from './third-player.js';

const opening=seriesByKey.get('approach-open-ace').list.map(({id})=>({
  id,unit:'core-icm-rfi',pilot:true,sources:id==='approach-open-ace'?['core-bubble-early']:[],
}));

export const lessons=[
  ...opening,shortOpening,buttonDepth,cutoffRebuild,utgDepth,middleDepth,lateDepth,...byDepth,...shortest,...shortChoices,
  ...coverage,...coverShoves,...facingShoves,...decisions,
  ...defendOpen,...latePosition,...bigBlind,aceKingJam,...tournamentStage,
  ...blindShort,...blindTen,...blindEqual,limpDepth,...blindUnequal,...isolation,
  ...buttonTwelve,...shortResponses,facingThree,reshoveEquity,aceFourbet,earlyThree,coverThree,bigBlindFive,...buttonReturns,...cutoffReturns,
  ...againstSmall,...fourBet,...squeeze,...thirdPlayer,
];
