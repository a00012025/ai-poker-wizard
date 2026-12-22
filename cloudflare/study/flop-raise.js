import nodes from './data.js';
import {replay} from './notation.js';

function invalid(){
  throw Error('Incompatible check-raise');
}

export function flopRaise(id){
  const node=nodes[id],blind=nodes[node?.parent],flop=nodes[blind?.parent];
  if(!flop||blind.actor!=='BB'||node.actor!==flop.actor||
     node.board!==flop.board||blind.board!==flop.board||node.depth!==flop.depth||flop.mode!=='ChipEV'||node.street!=='flop')invalid();
  const bet=+(blind.pot-flop.pot).toFixed(3),raise=+(node.pot-blind.pot).toFixed(3);
  if(!(raise>bet&&bet>0)||blind.line[1]!=='X-R'+bet||node.line[1]!==blind.line[1]+'-R'+raise)invalid();
  const {events,next}=replay(node);
  const [open,call,check,lead,last,...extra]=events.filter(e=>e.code!=='F');
  if(extra.length||!last||open.seat!==next||next!==flop.actor||
     call.seat!=='BB'||call.code!=='C'||check.seat!=='BB'||check.code!=='X'||
     lead.seat!==next||last.seat!=='BB'||lead.jam||last.jam)invalid();
  return {flop,node,blind,bet,raise};
}
