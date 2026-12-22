import {checkDown} from './seated-evidence.js';
import {boardText} from '../../notation.js';

// Three distinct single-raised pots. A checked turn is published only if
// somebody at that seat has enough reach for a physical strategy row.
export const utgFlop='srp80-utg-bb-As7d2c-X';
export const probe=utgFlop+'-X-4h';
export const delay=probe+'-X';
export const delayedPrice=delay+'-vs-R2';

export const buttonFlops=['srp50-utg-btn-As7d2c','srp80-utg-btn-As7d2c'];
export const buttonPrices=buttonFlops.map(id=>id+'-vs-R2p35');
export const barrels=buttonPrices.map(id=>id+'-C-4h');
export const stabs=barrels.map(id=>id+'-X');
export const secondPrice=barrels[1]+'-vs-R3p9';

export const cutoffFlops=['srp50-co-bb-As7d2c-X','srp80-co-bb-As7d2c-X'];
export const blindPrices=cutoffFlops.map(id=>id+'-vs-R2');
export const cutoffPrices=blindPrices.map(id=>id+'-vs-R7p55');
export const raised=cutoffPrices.map(id=>id+'-C-4h');
export const stops=raised.map(id=>id+'-X');
export const checkedPrice=stops[0]+'-vs-R7';
export const rareProbe=cutoffFlops[0]+'-X-4h';

export const pocketAboveSeven=r=>['88','99','TT','JJ','QQ','KK'].includes(r.key);

export function callValues(id,hands){
  return hands.flatMap(c=>checkDown([id],c).map(([,value],i)=>
    [boardText(c)+(i?' 原解':' 免費攤牌'),value]));
}
