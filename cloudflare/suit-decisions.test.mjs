import assert from 'node:assert/strict';
import test from 'node:test';
import equity from './study/equity.json' with {type:'json'};
import nodes from './study/data.js';
import published from './study/suit-decisions.json' with {type:'json'};
import {handClass} from './study/hand-classes.js';
import {hasSuitDecision,suitDecision,suitDecisions} from './study/suit-decisions.js';

const mono='c30-BTN-Ks7s2s-XB';

test('the BB has one made T9 flush and three folds, including the cost of actions never taken',()=>{
  assert.equal(hasSuitDecision(mono),true);
  assert.deepEqual(suitDecisions(mono,'T9s').map(x=>x.combo).sort(),['Tc9c','Td9d','Th9h','Ts9s']);
  assert.deepEqual(suitDecision(mono,'9sTs'),{
    combo:'Ts9s',reach:0.316,equity:0.898,
    freq:[0,0.99,0.005,0.005,0],ev:[0,12.02094,11.9961,11.82983,11.60788]
  });
  const club=suitDecision(mono,'Tc9c');
  assert.equal(club.equity,0.206);
  assert.deepEqual(club.freq,[1,0,0,0,0]);
  assert.deepEqual(club.ev,[0,-0.6455,-0.25611,-0.3702,-5.29092]);
});

test('each action retains the original five places, including a non-permille mix',()=>{
  const turn=suitDecision('xx-Kd','Qc2c');
  assert.deepEqual(turn.freq,[0,0.38523,0.0978,0.03194,0.18164,0.3024,0.001,0]);
  assert.deepEqual(turn.ev,[1.89153,1.95442,1.94912,1.94856,1.95001,1.95771,1.8455,1.0095]);
});

test('same suits can disappear after a raise, a turn blocker or a zero-probability action',()=>{
  const flop=suitDecision('xr-call','Qc8c');
  assert.deepEqual(flop.freq,[0,0.01,0,0,0.99]);
  assert.ok(flop.reach*flop.freq[1]<0.005);
  assert.ok(suitDecision('xr-9c-X','Qs8s'));
  for(const where of [['xr-9c-X','Qc8c'],['xr-9c-X','9c8c'],['xx-9c-X','Qc8c'],
                      [mono,'KsTs'],[mono,'7s7s'],[mono,'T9s'],[mono,null]]){
    assert.equal(suitDecision(...where),null);
  }
  for(const id of ['c30-BB-BTN','toString','unknown']){
    assert.equal(hasSuitDecision(id),false);
    assert.equal(suitDecision(id,'AsAd'),null);
    assert.deepEqual(suitDecisions(id),[]);
  }
});

test('reach keeps the actual relative mass even when all three Q7s rows display one percent',()=>{
  const id='c30-LJ-7d6c5c9c-X';
  const rows=suitDecisions(id,'Q7s');
  assert.equal(rows.length,3);
  const check=rows.reduce((sum,r)=>sum+r.freq[0]*r.reach,0)/rows.reduce((sum,r)=>sum+r.reach,0);
  assert.ok(Math.abs(check-0.55836)<0.000001);
  assert.ok(Math.abs(suitDecision(id,'As2s').reach-0.0050000003539)<1e-9);
});

test('a stale action order, seat, chart or row cannot be attached to a different decision',()=>{
  const node=nodes[mono],chart=equity[mono],seat=chart.players[node.actor];
  const revise=(target,field,modified)=>{
    const saved=target[field];
    target[field]=modified;
    try{assert.throws(()=>suitDecision(mono,'Ts9s'),/suit/)}
    finally{target[field]=saved}
  };
  revise(node,'actor','BTN');
  revise(node,'actions',node.actions.toReversed());
  revise(chart,'line',[chart.line[0],'X-R3.15','']);
  revise(chart,'depth',50);
  revise(chart,'board','Ks7d2h');
  revise(seat,'rows',seat.rows.toReversed());
});

test('all published equity rows belong to the actor and reproduce the printed hand classes',()=>{
  assert.deepEqual(Object.keys(published).sort(),Object.keys(equity).sort());
  for(const [id,chart] of Object.entries(equity)){
    const node=nodes[id],rows=suitDecisions(id);
    const source=chart.players[node.actor].rows;
    assert.equal(rows.length,source.length,id);
    const classes=Map.groupBy(rows,r=>handClass(r.combo));
    assert.deepEqual([...classes.keys()].sort(),Object.keys(node.hands).sort(),id);
    for(const [i,r] of rows.entries()){
      const [combo,eq,w]=source[i];
      assert.equal(r.combo,combo,id);
      assert.ok(Math.abs(r.equity*100-eq)<=0.500001&&Math.abs(r.reach*100-w)<=0.500001,id+' '+combo);
      assert.equal(r.freq.length,node.actions.length);
      assert.equal(r.ev.length,node.actions.length);
    }
    for(const [h,group] of classes){
      const mass=group.reduce((s,r)=>s+r.reach,0);
      assert.ok(Math.abs(node.hands[h].reach-mass)<0.00000501,id+' '+h);
      for(const [i,action] of node.actions.entries()){
        for(const field of ['freq','ev']){
          const mean=group.reduce((s,r)=>s+r[field][i]*r.reach,0)/mass;
          const gap=Math.abs(mean-node.hands[h][field][i]);
          // Each side can have half a last-place rounding difference.
          assert.ok(gap<=0.000010001,[id,h,action.code,field,gap].join(' '));
        }
      }
    }
  }
});
