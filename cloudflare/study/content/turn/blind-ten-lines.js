import {boardText} from '../../notation.js';

export const flop='iso-Th8d7c',called=flop+'-vs-R6';
export const cards=['2s','Kd','9s','7s'],turns=cards.map(c=>called+'-C-'+c);
export const [blank,king,nine,paired]=turns;
export const first='c30-SB-Th8d7c',direct=first+'-vs-R6-C-';
export const twoKing=[blank,king];
export const pairOfTurns=(label,ids,read)=>ids.map((id,i)=>[boardText(i?'Kd':'2s')+' '+label,read(id)]);
