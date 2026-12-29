import nodes from '../../data.js';
import {caller,reportExample} from './short-report-study.js';

export const three=(opener,family,depth=25)=>({depth,pot:'3bet',opener,defender:'SB',role:'oop',family,spread:'matched'});
export const flat=(opener,family,depth=25,spread='matched')=>({
  depth,pot:'SRP',opener,defender:'SB',role:'oop',family,...(spread?{spread}:{})
});

export function lesson(slug,matchup,focus,{also=[],extra=[],tags,series='sb25',...body}){
  const lines=[matchup,...also];
  const paths=lines.flatMap(m=>{
    const id=caller(m);
    return [id,nodes[id].parent];
  });
  return {
    id:series+'-'+slug,matchup,focus,replayFrom:paths[1],
    nodeIds:[...new Set([...paths,...extra])],
    tags:[...new Set(['Chip EV','SB',...lines.flatMap(m=>[m.pot,m.opener,m.depth+'bb']),...tags])],
    ...reportExample(matchup,body)
  };
}
