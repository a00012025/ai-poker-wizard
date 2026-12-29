import nodes from '../../data.js';
import {caller,opening,sample,reportExample} from './short-report-study.js';

export const small=(depth,family,role='oop',spread='matched')=>({
  depth,pot:'SRP',opener:'SB',defender:'BB',role,family,spread
});

// The call may be stored under a secondary branch, particularly when the
// dominant raise is a shove. Keep the exact non-all-in price from the report.
export function smallLesson(slug,matchup,focus,{depths=[],extra=[],seat='SB',tags,...body}){
  const lines=[matchup.depth,...depths].map(depth=>({...matchup,depth}));
  const path=lines.flatMap(m=>{
    const id=caller(m),sb=nodes[id]?.parent;
    if(sb!==opening(m))throw Error('Unexpected blind call at '+m.depth+'bb');
    return [id,sb];
  });
  return {
    id:'small-depth-'+slug,matchup,focus,
    tags:['Chip EV','SRP','SB','BB',...lines.map(m=>m.depth+'bb'),...tags],
    nodeIds:[...path,...extra],
    ...(seat==='SB'?{replayFrom:opening(matchup)}:{}),...reportExample(matchup,body)
  };
}

export function boards(m){
  const {peer,item}=sample(m);
  return [peer,item].map(row=>({...row,label:row.board.replace(/[shdc]/g,'')}));
}
