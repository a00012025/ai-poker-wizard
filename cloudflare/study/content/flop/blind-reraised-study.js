import nodes from '../../data.js';
import {available,classSize} from '../../hand-classes.js';
import {reportFor} from '../../links.js';
import {reportArrivals} from '../../report-arrivals.js';
import {caller} from './short-report-study.js';

// The terminal preflop rows already include each player's earlier actions.
// Deal the two blinds fresh cards, ignoring information in the six folds.
// Condition each second hand on the first BEFORE multiplying their weights.
export function dealsPerMillion(m){
  const id=caller(m),flat=nodes[id],report=reportFor(id);
  if(report.opener!=='SB'||report.defender!=='BB')throw Error('Expected a blind battle at '+id);
  const {rows}=reportArrivals(report,flat,nodes[flat.parent]);
  let deals=0;
  for(const [sb,left] of rows){
    if(!left)continue;
    for(const [bb,,right] of rows){
      if(right)deals+=left*right*available(sb,bb)/classSize(bb);
    }
  }
  return Math.round(1e6*deals/(1326*1225));
}
