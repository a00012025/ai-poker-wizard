import {decisionNote} from './equity-note.js';
import {approachText} from './approach-text.js';
import {thirdText} from './third.js';
import {jamText} from './jam-text.js';
import {actorChart} from './equity-lines.js';
import {turnText} from './turn-text.js';
import {familyExplorerText} from './family-explorer.js';
import {bountyText} from './knockout-lab.js';
import {solutionsText} from './solutions.js';
import {historyText,stageText} from './notation.js';
import {flopText} from './flops.js';
import {ladderText} from './ladder.js';
import {payoutText} from './payout-lab.js';
import {rangeText} from './range-text.js';
import {residual} from './residual.js';
import {pairText} from './ranges.js';
import {strategyText} from './strategy-panel.js';
import {extraText} from './extra.js';
import {treeText} from './journey.js';
import {visualText} from './visual-text.js';
import {actionLabel,approximate,strategyRows,frequencyText as pct} from './evidence.js';
import {opposition,paths,opponentNote} from './opposition.js';
import {boardText} from './board.js';
import {hasGridHand,initialClass,estimateNote} from './hand-classes.js';
import {potText} from './pot-history.js';
import nodes from './data.js';

export const base='https://ai-poker-wizard.app/study';
export const source=n=>stageText(n)+' · '+n.depth+'bb · '+historyText(n);
function spot(id,key){
  if(!Object.hasOwn(nodes,id))return null;
  const n=nodes[id];
  const hand=key||initialClass(n);
  if(!Object.hasOwn(n.hands,hand)&&!hasGridHand(n,hand))return null;
  const rows=strategyRows(n,hand);
  const mix=rows?null:approximate(n,hand);
  const equity=Object.entries(n.equity);
  const note=decisionNote(id);
  const parts=['# '+source(n)+' · '+hand,
    '依座位排列　'+n.positions.map((s,i)=>s+' '+n.stacks[i]+'bb').join(' / '),
    '底池 '+n.pot+'bb，座位標示的是起始碼量。',
    ...(equity.length?['雙方範圍權益（含平分底池）　'+equity.map(([seat,x])=>seat+' '+pct(x)).join(' / ')]:[]),
    ...(note?[note]:[]),
    '## '+n.actor+' 的行動分配',
    n.actions.map((a,i)=>{
      const r=rows?.[i];
      return '- '+actionLabel(a,n)+'　全範圍 '+pct(a.freq)+'　'+hand+' '+
        (r?pct(r.freq)+'　EV '+r.ev+'　比最佳少 '+(r.loss==null?'—':r.loss.toFixed(4))+' '+n.unit:mix?'約 '+pct(mix[i]):'未收錄');
    }).join('\n'),
    'EV 只在同一個決策下比較。'+(n.board?'翻後按實際到達的組合加權。':mix?hand+' 的'+estimateNote:'')];
  const history=potText(n);
  if(history)parts.push(history);
  if(n.mode==='PKO')parts.push('起始賞金（解庫 bb）　'+n.positions.map((s,i)=>s+' '+(n.bounties[i]??'—')).join(' / '));
  if(residual(n,hand))parts.push(residual(n,hand));
  if(!n.board&&(rows||mix)){
    let modeled=false;
    for(const target of paths(n)){
      const groups=opposition(target.n,hand);
      const warning=opponentNote(target.n,groups);
      if(!groups.length&&!warning)continue;
      if(groups.length)modeled=true;
      parts.push('## '+historyText(target.n),
        groups.map(g=>'- '+actionLabel(g,target.n)+'　移除底牌前 '+pct(g.baseShare)+'，移除後 '+pct(g.share)+'。'+hand+' 對這段攤牌勝率 '+(g.eq==null?'—':pct(g.eq))+'。較多的牌有 '+g.kept.slice(0,4).map(h=>h.name+' × '+h.w.toFixed(1)).join('、')).join('\n'),
        warning,'[查看回應]('+base+'/spot/'+target.id+'.md)');
    }
    if(modeled)parts.push('組合數含到達權重，未模擬其他人的 bunching effect。攤牌勝率為獨立 eval7 估算，每對不同手牌取 25 萬次單挑模擬，未計第三家和後續下注。');
  }
  parts.push(rangeText(n,hand));
  const chart=actorChart(id,hand);
  if(chart)parts.push('[對照 '+n.actor+' 的 '+hand+' 與整體範圍勝率]('+base+'/'+chart+'.md)');
  if(n.parent)parts.push('[上一步]('+base+'/spot/'+n.parent+'.md)');
  parts.push('[GTO Wizard 原解]('+n.url+')','[互動頁]('+base+'/spot/'+id+'/'+hand+')');
  return parts.join('\n\n');
}

const renderers={
  turns:turnText,'compare-flops':familyExplorerText,approach:approachText,third:thirdText,
  jam:jamText,bounty:bountyText,solutions:solutionsText,flop:flopText,board:boardText,
  ladder:ladderText,pair:pairText,extra:extraText,tree:treeText,strategy:strategyText,
  payout:payoutText,equity:visualText,report:visualText,pressure:visualText,
  spot:parts=>[2,3].includes(parts.length)?spot(parts[1],parts[2]):null,
};
export const toolRoutes=Object.keys(renderers);

export function toolText(path){
  const parts=path.slice('/study/'.length).split('/');
  return Object.hasOwn(renderers,parts[0])?renderers[parts[0]](parts):null;
}
