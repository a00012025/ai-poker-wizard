import nodes from '../../data.js';
import {caller} from './short-report-study.js';

export const three=(opener,family,depth=25)=>({depth,pot:'3bet',opener,defender:'SB',role:'oop',family,spread:'matched'});

export function lesson(slug,matchup,focus,{also=[],extra=[],tags,...body}){
  const lines=[matchup,...also];
  const paths=lines.flatMap(m=>{
    const id=caller(m);
    return [id,nodes[id].parent];
  });
  return {
    id:'sb25-'+slug,matchup,focus,replayFrom:paths[1],
    nodeIds:[...new Set([...paths,...extra])],
    tags:[...new Set(['ChipEV','SB',...lines.flatMap(m=>[m.pot,m.opener,m.depth+'bb']),...tags])],
    ...body
  };
}
