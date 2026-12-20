import {decisionAssets} from '../study-store.mjs';
import {tools} from './navigation.js';
import {toolAssets} from './tool-assets.js';
import {firstBoard,firstJam,firstLadder,firstLine,firstPair} from './tool-starts.js';
import {payoutDecisionIds} from './payout-decisions.js';
import {openingID} from './opening-book.js';
import {pairIds} from './preflop-index.js';
import {selectJam} from './jam-pressure.js';

// Runs only on the server. Resolve a validated route with the same indexes as
// the controls. In particular, chip depth alone doesn't identify a table.
export function initialAssets(paths,data){
  const layout={chunks:data.$chunks,related:data.$related};
  const urls=keys=>[...new Set(keys)].filter(key=>Object.hasOwn(paths,key)).map(key=>paths[key]);
  const group=ids=>ids.map(id=>layout.chunks[id]);
  function selection(parts){
    const [kind,key]=parts;
    if(kind==='jam'){
      const link=selectJam(...(key?parts:firstJam).slice(1,4));
      return link?[...group([link.id,link.reply]),'showdown']:[];
    }
    if(kind==='payout'){
      const [,spot,seat,hand,,model]=parts;
      const state=key?{spot,seat,hand:hand==='all'?'':hand,model}:undefined;
      return group(payoutDecisionIds(state));
    }
    if(kind==='ranges'||kind==='pair'){
      const [,depth,opener,defender,level]=parts;
      const pair=key?{depth:+depth,opener,defender,level}:firstPair;
      return group(pairIds(pair.depth,pair.opener,pair.defender,pair.level));
    }
    if(kind==='depth'||kind==='ladder'){
      const [,seat,depth,,size]=parts;
      const row=key?{seat,depth:+depth,book:size==='single'?'single':'multi'}:firstLadder;
      return group([openingID(row.book,row.depth,row.seat)]);
    }
    if(kind==='equity')return decisionAssets(layout,key||firstBoard,parts[4]||'curve');
    if(kind==='line')return group([key||firstLine]);
    if(kind==='tree'||kind==='spot')return group([key]);
    if(kind==='extra')return group([parts[2]]);
    return toolAssets(kind);
  }
  const initial=parts=>urls([...toolAssets(parts[0]),...selection(parts)]);
  const defaults=Object.fromEntries(tools.map(([name])=>[name,initial([name])]));
  return {
    direct:path=>initial(path.split('/').slice(2)),
    reader(lesson){
      const panels={};
      if(lesson?.jamStudy)panels.jam=initial(lesson.jamStudy.split('/'));
      if(lesson?.spectrum)panels.equity=initial(['equity',...lesson.spectrum]);
      if(lesson?.nodeIds&&!lesson.openingStudy)panels.hands=urls([...toolAssets('hands'),...group([lesson.nodeIds[0]])]);
      if(lesson?.pressure)panels.pressure=urls(toolAssets('pressure'));
      if(lesson?.matchup||lesson?.family)panels.report=defaults[lesson.matchup?'matchups':'flops'];
      return {defaults,panels};
    }
  };
}
