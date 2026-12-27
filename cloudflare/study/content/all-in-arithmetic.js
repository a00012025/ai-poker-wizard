import nodes from '../data.js';
import {jointDeal} from '../deal-mass.js';
import {suitDecisions} from '../suit-decisions.js';
import {price,round} from './turn/seated-evidence.js';

// With no decisions left after a call, E(call) - E(fold) is linear in
// showdown equity. Infer slope and intercept independently of the replay.
// Never use the fitted amounts for the chips or the action menu.
export function callAudit(id){
  const node=nodes[id],a=node?.actions??[];
  const c=a.findIndex(x=>x.code==='C'&&x.jam),f=a.findIndex(x=>x.code==='F');
  if(!node?.board||node.mode!=='ChipEV'||c<0||f<0||a.length!==2){
    throw Error('Expected a terminal all-in on the flop or turn: '+id);
  }
  const table=jointDeal(id);
  if(table.length!==2)throw Error('Expected a heads-up all-in: '+id);
  const {rows:actor}=table.find(p=>p.pos===node.actor);
  const equities=new Map(actor.map(r=>[r.combo,r.equity]));
  const shown=price(id);
  const observations=suitDecisions(id).map(({combo,ev})=>{
    // The range chart rounds equity to thousandths. The deal table
    // preserves enough precision to distinguish marginal calls.
    const equity=equities.get(combo)??equities.get(combo.slice(2)+combo.slice(0,2));
    const reported=round(ev[c]-ev[f],5);
    if(!Number.isFinite(equity)||!Number.isFinite(reported))throw Error('Incomplete all-in: '+id);
    return {combo,equity,reported};
  });
  const sum=fn=>observations.reduce((v,r)=>v+fn(r),0);
  const x=sum(r=>r.equity)/observations.length,y=sum(r=>r.reported)/observations.length;
  const variance=sum(r=>(r.equity-x)**2);
  if(!(variance>0))throw Error('Cannot infer price without distinct equities: '+id);
  const slope=sum(r=>(r.equity-x)*(r.reported-y))/variance;
  const implied={due:round(x*slope-y),final:round(slope)};
  const rows=observations.map(r=>({...r,
    shown:shown.final*r.equity-shown.due,
    replayed:implied.final*r.equity-implied.due
  }));
  return {shown,implied,rows};
}
