import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {dealLesson} from '../../lesson-study.js';
import {boardText} from '../../notation.js';
import {legalReplies} from '../../reply-weights.js';
import {madeCategory} from '../../runout.js';
import {answers} from '../turn/turn-responses.js';
import {mass,round,share} from '../turn/seated-evidence.js';

export const openers=['lj','btn'].map(pos=>'srp80-'+pos+'-bb-Ah6d3c-X-vs-R2-vs-R10p4');
export const prices=openers.flatMap(id=>[id+'-vs-R19p3',id+'-vs-R25p2']);
export const pair=['AsKs','AdKd'];
export const seat=id=>nodes[id].actor==='BB'?nodes[nodes[id].parent].actor:nodes[id].actor;
export const size=id=>Number(nodes[id].line[1].split('-').at(-1).slice(1));
export const byPrice=read=>prices.map(id=>[seat(id)+' '+size(id),read(id)]);
export const byHand=(ids,read)=>ids.flatMap(id=>pair.map(combo=>[
  [seat(id),prices.includes(id)?size(id):'',boardText(combo)].filter(Boolean).join(' '),read(id,combo),
]));

export function lesson(slug,id,hero,other,tags,text){
  const refs=[...new Set([...openers,...prices,...other])].filter(k=>k!==id);
  return dealLesson(id,hero,refs,{id:'ace-reprice-'+slug,
    tags:['Chip EV','翻牌','80bb','SRP','LJ','BTN','BB','過牌加注',...tags],...text});
}

// The opener's earlier actions alone determine reach. For a BB holding,
// first eliminate the IP hands that can no longer be dealt.
export function openingRange(id,bb){
  const [ip]=jointDeal(id);
  return bb?legalReplies(bb,ip.rows):ip.rows;
}
export function parts(id,accept,bb){
  return share(openingRange(id,bb),r=>accept(r.combo,madeCategory(nodes[id].board,r.combo)));
}
export function handMass(id,combo){
  return round(mass(openingRange(id).filter(r=>r.combo===combo)),6);
}

// Remove both cards once. Start with all BB actions including the smallest
// weights, then count only those that would call or jam at the named price.
export function blocked(id,combo,codes=['C','RAI'],keep=()=>true){
  const {actions,board}=nodes[id];
  // Board cards are already excluded. Using two of them here keeps the
  // complete reply range until legalReplies removes the opener’s cards.
  const rows=answers(id,board.slice(0,4));
  const live=new Set(legalReplies(combo,rows));
  let sum=0;
  for(const row of rows){
    if(live.has(row)||!keep(row.combo))continue;
    for(const [j,{code}] of actions.entries())if(codes.includes(code))sum+=row.reach*row.freq[j];
  }
  return round(sum,4);
}
