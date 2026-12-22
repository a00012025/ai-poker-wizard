import {caller,opening,sample} from './short-report-study.js';

export const spot=(depth,opener,family)=>({
  depth,pot:'SRP',opener,defender:'BTN',role:'oop',family,spread:'matched'
});

export function boards(m){
  const {peer,item}=sample(m);
  return [peer,item].map(row=>({...row,label:row.board.replace(/[shdc]/g,'')}));
}

// Each example gives the BTN hand and the opener's different hand. A
// comparison can point at a fold to explain an absent arrival on the flop.
export function lesson(slug,examples,{tags,...body}){
  const [[matchup,focus]]=examples;
  const focusByNode=Object.fromEntries(examples.flatMap(([m,button,first])=>[
    [caller(m),button],[opening(m),first]
  ]));
  return {
    id:'opener-btn-'+slug,matchup,focus,focusByNode,nodeIds:Object.keys(focusByNode),
    tags:[...new Set(['ChipEV','SRP','BTN',...examples.flatMap(([m])=>[m.opener,m.depth+'bb']),...tags])],
    ...body
  };
}
