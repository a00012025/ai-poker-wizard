import {jointDeal} from '../../deal-mass.js';
import {boardText} from '../../notation.js';

export const cutoff='srp50-co-bb-Ks7d2h-X';
export const early='srp80-utg-bb-Ks7d2h-X';
export const blindNine=cutoff+'-X-9c',blindAce=cutoff+'-X-Ac';
export const cutoffNine=blindNine+'-X',cutoffAce=blindAce+'-X';
export const deepNine=early+'-X-9c',deepAce=early+'-X-Ac';
export const earlyNine=deepNine+'-X',earlyAce=deepAce+'-X';
export const buttonNine=[20,30,50].map(depth=>'c'+depth+'-BTN-Ks7d2h-X-X-9c-X');
export const buttonPrices=buttonNine.map((id,i)=>id+'-vs-'+['R4p55','R1p15','R7p6'][i]);

export const seat=(id,pos)=>jointDeal(id).find(p=>p.pos===pos);
export const runouts=(ids,read,name='轉')=>ids.map((id,i)=>[name+(i?' A☘️':' 9☘️'),read(id)]);
export function sameCards(ids,cards,read){
  return cards.flatMap(c=>runouts(ids,id=>read(id,c),boardText(c)+' ·'));
}
