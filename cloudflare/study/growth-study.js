import nodes from './data.js';
import {planReplay} from './replay-motion.js';
import {boardText} from './notation.js';

const chips=n=>+n.toFixed(4);
const percent=rate=>+(100*rate).toFixed(1);

// Start with the chips still in front of each player. On a call the
// uncalled portion of a covering shove goes right back to the bettor.
function project(pot,stack,action){
  const bet=action.jam?stack:action.code==='X'?0:Math.min(Number(action.code.slice(1)),stack);
  if(!(bet>=0))throw Error('Unpriced flop bet');
  const next=chips(pot+2*bet),left=chips(stack-bet);
  const ratio=left/next;
  return {
    bet,pot:next,stack:left,
    shove:left?percent(ratio):null,
    even:left?percent((Math.sqrt(1+2*ratio)-1)/2):null
  };
}

export function growthData(spec){
  return spec.map(([key,first])=>{
    const n=nodes[key];
    const {pot,seats}=planReplay(n).steps.at(-1);
    const live=seats.filter(s=>!s.out);
    const stack=Math.min(...live.map(s=>s.behind));
    const initial=n.actions.findIndex(a=>a.code===first);
    if(n.mode!=='ChipEV'||n.board.length!==6||n.pot!==pot||initial<0||!stack||
        live.length!==2||live.some(s=>s.paid)||!n.actions.some(a=>a.code==='X'))
      throw Error('Expected an unbet heads-up flop at '+key);
    return {
      initial,stack,pot,actor:n.actor,other:live.find(s=>s.name!==n.actor).name,
      depth:n.depth,board:boardText(n.board),
      options:n.actions.map(a=>project(pot,stack,a))
    };
  });
}

export function growthText(spec){
  return growthData(spec).map(({depth,pot,stack,actor,other,board,options})=>[
    '### '+depth+'bb，'+board+'，底池 '+pot+'bb，兩人各剩 '+stack+'bb',
    '假設 '+actor+' 下注後 '+other+' 跟注，或兩家都過牌。最後兩欄是轉牌一次推完，或轉河各打當街相同比例並被跟，剛好用完後手的尺寸。這是底池試算，沒有預測後續策略。',
    '翻牌下注 | 轉牌底池 | 各自後手 | 轉牌全下占底池 | 分兩街各占底池',
    '--- | --- | --- | --- | ---',
    ...options.map(o=>[o.bet?o.bet+'bb':'雙方過牌',o.pot+'bb',o.stack+'bb',
      o.stack?o.shove+'%':'已打光',o.stack?o.even+'%':'已打光'].join(' | '))
  ].join('\n')).join('\n\n');
}
