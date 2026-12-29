import nodes from '../../data.js';
import {caller,reportExample} from './short-report-study.js';

// Their last two actions identify both ranges. With a three-bet, the
// opener closes the action. With a four-bet, the button does.
export function reraiseLesson(slug,matchup,focus,{seat,also=[],extra=[],tags,...body}){
  const call=caller(matchup),parent=nodes[call].parent;
  const path=[call,parent,...also.map(caller).flatMap(k=>[k,nodes[k].parent]),...extra];
  const depths=new Set([matchup,...also].map(m=>m.depth+'bb'));
  if(nodes[call].actor!==seat&&nodes[parent].actor!==seat)throw Error('Unseated player in '+slug);
  return {
    id:'reraise-depth-'+slug,matchup,focus,nodeIds:path,
    tags:['Chip EV',matchup.pot,matchup.opener,matchup.defender,...depths,...tags],
    ...(seat===nodes[call].actor?{}:{replayFrom:parent}),...reportExample(matchup,body)
  };
}
