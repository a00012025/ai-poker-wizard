import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/course/library.js';
import nodes from './study/data.js';
import matchups from './study/matchups.json' with {type:'json'};
import spreads from './study/report-spread.json' with {type:'json'};
import {checkedReport} from './study/checked-report.js';

const lessons=Array.from(articleById.values(),x=>x.lesson);
const key=m=>[m.depth,m.pot,m.opener,m.defender].join('/');

test('every published flop matchup has a lesson with a deep link to that precise table',()=>{
  const featured=new Set(lessons.flatMap(l=>l.matchup?[key(l.matchup)]:[]));
  const missing=matchups.map(key).filter(m=>!featured.has(m));
  assert.deepEqual(missing,[]);
});

test('each turn decision is directly accessible from a lesson, including replies after a raise',()=>{
  const featured=new Set(lessons.flatMap(l=>[...l.nodeIds??[],l.spectrum,l.dealStudy?.id,l.replyStudy?.id]));
  const missing=Object.keys(nodes).filter(id=>nodes[id].street==='turn'&&!featured.has(id));
  assert.deepEqual(missing,[]);
});

test('a blind 4bet at 100bb keeps the out-of-position and checked-to reports separate',()=>{
  const m=matchups.find(m=>key(m)==='100/4bet/SB/BB');
  assert.ok(m);
  assert.equal(m.potBb,55);
  for(const [seat,actor,rate] of [['oop','SB',79.35],['ip','BB',49.94]]){
    assert.equal(m[seat].actor,actor);
    assert.equal(m[seat].groups.all.bet,rate);
    const families=Object.values(spreads[key(m)+'/'+seat]);
    assert.equal(families.reduce((n,g)=>n+g.bins.reduce((s,c)=>s+c,0),0),22100);
  }
});

test('the two 40bb flops on which SB never checks are not counted as BB checks',()=>{
  const m=matchups.find(m=>key(m)==='40/4bet/SB/BB');
  assert.equal(m?.oop.groups.all.bet,90.79);
  assert.equal(m.ip.groups,undefined);
  const scoped=checkedReport(m,'ip');
  assert.deepEqual(scoped.excluded.map(r=>r.board),['5h5d5c','QhJh2d']);
  assert.equal(scoped.groups.all.count,22084);
  assert.equal(scoped.groups.all.bet,46.71);
  assert.equal(spreads[key(m)+'/ip'],undefined);
});

test('35bb blind 4bet separates a forced SB bet from a BB check on all 54 missing flops',()=>{
  const m=matchups.find(m=>key(m)==='35/4bet/SB/BB');
  assert.equal(m?.oop.groups.all.bet,97.52);
  const full=Object.values(spreads[key(m)+'/oop']);
  assert.equal(full.flatMap(f=>f.bins).reduce((n,c)=>n+c,0),22100);
  assert.equal(m.ip.groups,undefined);
  assert.equal(spreads[key(m)+'/ip'],undefined);
  const scoped=checkedReport(m,'ip');
  assert.ok(scoped);
  const {excluded,groups}=scoped;
  assert.equal(excluded.length,54);
  assert.deepEqual([groups.all.n,groups.all.count],[1701,21416]);
  assert.equal(groups.all.bet,37.31);
  const missing=new Map(excluded.map(e=>[e.board,e.actions]));
  assert.equal(missing.size,54);
  assert.deepEqual(missing.get('7d6h5h'),[{bb:20,jam:true,freq:1}]);
  assert.deepEqual(missing.get('AdAc8h'),[{bb:3.1,jam:false,freq:1}]);
  assert.deepEqual(missing.get('8h7h5h').map(a=>[a.bb,+(100*a.freq).toFixed(2)]),[[7.75,22.86],[20,77.14]]);
  const byFamily=Object.groupBy(excluded,r=>r.family);
  assert.deepEqual(Object.fromEntries(Object.entries(byFamily).map(([family,rows])=>[
    family,[rows.length,rows.reduce((n,e)=>n+e.count,0)]
  ])),{
    run:[9,132],mono:[3,12],trips:[3,12],gap1:[7,108],gap2:[8,120],pairLow:[5,60],
    small:[1,12],king:[3,48],aceWet:[6,72],pairHigh:[7,84],broad:[2,24]
  });
});

test('the two blind 4bet depths have a shared subset, independent of the crossed check frequencies',async()=>{
  const pair=(await import('./study/content/flop/blind-check-comparison.json',{with:{type:'json'}})).default;
  assert.deepEqual(pair.routes,['35/4bet/SB/BB','40/4bet/SB/BB']);
  const [a,b]=pair.routes.map(k=>matchups.find(m=>key(m)===k));
  assert.deepEqual([a.potBb,b.potBb],[31,35]);
  const {all,...families}=pair.groups;
  assert.equal(Object.keys(families).length,13);
  assert.deepEqual([all.n,all.count],[1699,21400]);
  const skipped=[a,b].flatMap(t=>checkedReport(t,'ip').excluded);
  assert.equal(new Set(skipped.map(e=>e.board)).size,1755-all.n);
  assert.equal(skipped.reduce((n,e)=>n+e.count,0),22100-all.count);
  for(const key of ['n','count']){
    assert.equal(Object.values(families).reduce((n,f)=>n+f[key],0),all[key]);
  }
  const rates=all.rates.map(r=>[100-r.ip,100-r.lead-r.after].map(p=>+p.toFixed(2)));
  assert.deepEqual(rates,[[62.69,1.27],[53.38,3.48]]);
});

test('both extra raise sizes on A63 belong to the corresponding opener and preserve the BB response',()=>{
  for(const [seat,small,large] of [['lj',.14501,.252991],['btn',.104095,.257399]]){
    const parent='srp80-'+seat+'-bb-Ah6d3c-X-vs-R2-vs-R10p4';
    for(const [price,pot,freq] of [['19p3',35.8,small],['25p2',41.7,large]]){
      const n=nodes[parent+'-vs-R'+price];
      assert.equal(n?.parent,parent);
      assert.equal(n.pot,pot);
      assert.equal(n.actor,'BB');
      assert.equal(n.actions.find(a=>a.jam).freq,freq);
    }
  }
});
