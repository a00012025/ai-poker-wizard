import nodes from '../../data.js';
import {planReplay} from '../../replay-motion.js';
import {size} from '../core/rfi-evidence.js';

export const seats=['BTN','SB','BB'];
export const reraiser=d=>'d'+d+'-LJ-CO-2';
export const closer=d=>d===25?'br-d25-LJ-CO-2-RAI-F-F-F':'d30-LJ-CO-3jam';

// At 40bb the original blind study already owns the last decision.
export function thirdSeat(d,seat,jam=false){
  const parent=reraiser(d),code=jam?'RAI':size(parent);
  if(!(nodes[parent].actions.find(a=>a.code===code)?.freq>0))throw Error('Unreached 3bet '+parent+' '+code);
  if(d===40&&seat==='BB')return 'x-MTTGeneral-40.0-F-F-R2.3-F-R6.9-F-F';
  return 'br-'+parent+'-'+code+'-F'.repeat(seats.indexOf(seat));
}

export function matchPrice(id){
  const node=nodes[id],players=planReplay(node).steps.at(-1).seats;
  const cost=Math.max(...players.map(p=>p.paid))-players.find(p=>p.name===node.actor).paid;
  return {cost,pot:node.pot+cost};
}
