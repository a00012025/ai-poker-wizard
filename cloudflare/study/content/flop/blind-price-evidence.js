import {replyEquity,replyPercent} from '../../reply-equity.js';
import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {equity,range,round,share,pct} from '../turn/seated-evidence.js';

const bettor=id=>nodes[nodes[id].parent];
const wager=id=>nodes[id].line[1].split('-').at(-1);
const opener=id=>nodes[id].actor==='BB'?bettor(id).actor:nodes[id].actor;

export function decision(key,ids,combo,tags,article){
  const [first,...rest]=ids;
  const scope=ids.flatMap(id=>[nodes[id].depth+'bb',opener(id)]);
  return dealLesson(first,combo,rest,{holding:combo,id:'blind-price-'+key,
    tags:[...new Set(['翻牌','Chip EV','SRP','BB',...scope,...tags])],...article});
}

export function step(title,paragraphs,label,read,note,colors=null,unit='%'){
  return {title,paragraphs,chart:chart(label,read,note,colors,unit)};
}

// Same board, several decision points. Price is the last bet on the flop.
export const table=(ids,read,what='')=>ids.map(id=>[
  [opener(id),nodes[id].depth+'bb',what].filter(Boolean).join(' '),read(id),
]);
export const byBet=(ids,read,what='')=>ids.map(id=>[
  [wager(id).slice(1)+'bb',what].filter(Boolean).join(' '),read(id),
]);
export function betFrequency(id){
  return round(100*bettor(id).actions.find(a=>a.code===wager(id)).freq,4);
}

export const points=(id,hand)=>pct(equity(id,hand));
export function composition(id,hero,accept){
  return share(range(id,hero),r=>accept(r.key,madeCategory(nodes[id].board,r.combo),r.combo));
}

export function against(id,hero,others){
  const rates=showdownRates(nodes[id].board,hero,others);
  return others.map((h,i)=>[boardText(h),pct(rates[i])]);
}

// Fix the bettor's two cards before conditioning the other range on a response.
export function afterBet(ids,hand,labels=table){
  return [
    ...labels(ids,id=>replyPercent(replyEquity(id,hand).call.equity),'被跟'),
    ...labels(ids,id=>replyPercent(replyEquity(id,hand).raise.equity),'被加注')
  ];
}
