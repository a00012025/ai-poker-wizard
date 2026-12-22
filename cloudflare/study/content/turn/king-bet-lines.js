import nodes from '../../data.js';
import {boardText} from '../../notation.js';

// Always pair the 9 and ace at one depth, then switch depth. Responses
// after another bet are available at one depth per line, never both.
const depths=[50,80];
const turns=id=>['9c','Ac'].map(card=>id+'-C-'+card);
export const buttonFlops=depths.map(d=>'srp'+d+'-utg-btn-Ks7d2h');
export const buttonCalls=buttonFlops.map(id=>id+'-vs-R2p35');
export const barrels=buttonCalls.flatMap(turns);
export const stabs=barrels.map(id=>id+'-X');
export const buttonPrices=barrels.slice(2).map(id=>id+'-vs-R3p9');

export const coFlops=depths.map(d=>'srp'+d+'-co-bb-Ks7d2h-X');
export const blindPrices=coFlops.map(id=>id+'-vs-R2');
export const coPrices=blindPrices.map(id=>id+'-vs-R7p55');
export const raised=coPrices.flatMap(turns);
export const checks=raised.map(id=>id+'-X');
export const sevenPrices=checks.slice(0,2).map(id=>id+'-vs-R7');

const card=id=>boardText(nodes[id].board.slice(-2));
export const byDepth=(ids,read)=>ids.map(id=>[nodes[id].depth+'bb '+card(id),read(id)]);
export const byCard=(hands,ids,read)=>hands.flatMap(h=>ids.map(id=>[boardText(h)+' · '+card(id),read(id,h)]));
