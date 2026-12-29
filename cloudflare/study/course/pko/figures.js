import {articleById} from '../../catalog.js';
import nodes from '../../data.js';
import {handFrequency} from '../../hand-classes.js';
import {comparison} from '../../lesson-comparison.js';
import {chart} from '../../lesson-chart.js';

// Keep the original calculation (including joint deal weights and split pots).
// Supply captions local to the decision being taught here.
export function evidence(source,section,label,insight,after=0){
  const figure=articleById.get(source).lesson.sections[section].chart;
  return chart(label,()=>figure.rows,insight,figure.colors,figure.unit,after);
}

const tints={F:'fold',C:'call',jam:'jam'};
function fraction(id,action,hand){
  const node=nodes[id];
  const row=hand&&node.hands[hand];
  if(hand&&!(row?.reach>0))throw Error('Unreached hand '+hand+' in '+id);
  const freq=hand&&handFrequency(hand,row);
  const index=node.actions.findIndex(a=>action==='jam'?a.jam&&a.code.startsWith('R'):a.code===action);
  if(index<0)throw Error('Missing action '+action+' in '+id);
  return hand?freq[index]:node.actions[index].freq;
}

// A row without a hand uses the entire range conditional on reaching the node.
// Cards that took another branch earlier must not be counted as folds.
export function rates(label,ids,heads,rows,insight,after=0){
  return comparison(label,['',...heads],()=>rows.map(([name,action,hand,points=ids])=>[
    name,points.map(id=>fraction(id,action,hand)),tints[action]??'raise',
  ]),insight,{after});
}
