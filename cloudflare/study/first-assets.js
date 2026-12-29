import {turnIds} from './turn-study.js';
import {decisionAssets,decisionMenu} from '../study-store.mjs';
import {tools} from './navigation.js';
import {toolAssets} from './tool-assets.js';
import {firstBoard,firstJam,firstLadder,firstLine,firstPair} from './tool-starts.js';
import {payoutDecisionIds} from './payout-decisions.js';
import {ladderDecisionIds} from './opening-book.js';
import {pairIds} from './preflop-index.js';
import {approachIds} from './approach-model.js';
import {thirdIds} from './third.js';
import {selectJam} from './jam-pressure.js';

// Runs only on the server. Resolve a validated route with the same indexes as
// the controls. In particular, chip depth alone doesn't identify a table.
export function initialAssets(paths,data){
  const layout={chunks:data.$chunks,related:data.$related};
  const urls=keys=>[...new Set(keys)].filter(key=>Object.hasOwn(paths,key)).map(key=>paths[key]);
  const group=ids=>ids.map(id=>layout.chunks[id]);
  const menus=ids=>group(ids).map(decisionMenu);
  function selection(parts){
    const [kind,key]=parts;
    if(kind==='approach')return group(approachIds(parts));
    if(kind==='third')return group(thirdIds(parts));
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
      const [,seat,depth,hand,size]=parts;
      const row=key?{seat,depth:+depth,hand:hand==='all'?'':hand,book:size==='single'?'single':'multi'}:firstLadder;
      return group(ladderDecisionIds(row));
    }
    if(kind==='report'&&parts.at(-2)==='spread'){
      // Static articles use the build index. The Worker only has the active menu.
      const spreads=data.$spreads??data['matchups.json']?.$spreads;
      const asset=spreads?.[parts.slice(1,6).join('/')];
      return asset?[asset]:[];
    }
    if(kind==='turns')return group(turnIds(parts));
    if(kind==='equity')return decisionAssets(layout,key||firstBoard,parts[4]||'curve');
    if(kind==='line')return group([key||firstLine]);
    if(kind==='tree'||kind==='spot')return group([key]);
    if(kind==='extra')return group([parts[2]]);
    return [];
  }
  function initial(parts){
    const [kind,id]=parts;
    const required=kind==='spot'?menus([id]):toolAssets(kind);
    return urls([...required,...selection(parts)]);
  }
  let defaults;
  return {
    direct:path=>initial(path.split('/').slice(2)),
    reader({lesson,opening,stageRange}={},report){
      defaults??=Object.fromEntries(tools.map(([name])=>[name,initial([name])]));
      const panels={};
      if(stageRange)return {defaults,panels};
      if(lesson?.approachStudy)panels.approach=initial(lesson.approachStudy.split('/'));
      if(lesson?.thirdStudy)panels.third=initial(lesson.thirdStudy.split('/'));
      if(lesson?.jamStudy)panels.jam=initial(lesson.jamStudy.split('/'));
      if(lesson?.spectrum)panels.equity=initial(['equity',...lesson.spectrum]);
      if(opening){
        // The article can change book, seat or example before the first EV
        // panel opens. Keep one URL per slice, including non-opening examples.
        const ids=new Set([...Object.keys(opening.nodes),...lesson.nodeIds]);
        panels.hands=urls(menus([...ids]));
        panels.openings=Object.entries(Object.groupBy(ids,id=>paths[layout.chunks[id]]));
      }else if(lesson?.nodeIds)panels.hands=urls([...menus(lesson.nodeIds),...group([lesson.nodeIds[0]])]);
      if(lesson?.pressure)panels.pressure=urls(toolAssets('pressure'));
      if(report)panels.report=initial(report.split('/'));
      else if(lesson?.family)panels.report=defaults.flops;
      return {defaults,panels};
    }
  };
}
