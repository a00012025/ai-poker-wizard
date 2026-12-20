import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import charts from './study/equity.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};
import {jointDeal} from './study/deal-mass.js';
import * as runout from './study/runout.js';
import {turnBuckets} from './study/turn-buckets.js';

const near=(a,b,eps=1e-10)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<eps,a+' ≠ '+b);
const sum=(rows,f)=>rows.reduce((s,r)=>s+f(r),0);
const paired='c30-BTN-Ad6s2h6c-X',clubs='c30-BTN-7d6c5c9c';
const group=(seat,k)=>seat.byMade.find(r=>r.key===k);

test('the best five cards include a paired board, a wheel, and straight flushes without a river',()=>{
  for(const [board,combos] of [
    ['Ks7d2h9c',{QcJs:0,KdQh:1,Kh7h:2,'7h7s':3}],
    ['Ad6s2h6c',{KhQc:1,Ah2d:2,Kh6d:3,Ah6h:6,'6h6d':7}],
    ['7d6c5c9c',{'8h7h':4,Kc8c:5,'8c7c':8}],
    ['Ac2h3d4c',{'5s2d':4}],
    ['Ad2d3d',{'4d5d':8}],
  ])for(const [combo,expected] of Object.entries(combos)){
    assert.equal(runout.madeCategory(board,combo),expected,board+' '+combo);
  }
  assert.throws(()=>runout.madeCategory('Ad6s2h6c','6c6d'),/duplicate/i);
});

test('a paired turn contributes no high cards and counts quads alongside full houses',()=>{
  const [ip,oop]=turnBuckets(paired);
  for(const seat of [ip,oop]){
    const empty=group(seat,'high');
    assert.equal(empty.mass,0);
    assert.equal(empty.p,0);
    for(const key of ['equity','coverage','bet','hand','combo'])assert.equal(empty[key],null);
  }
  near(group(ip,'pair').mass,96.7988665169);
  near(group(ip,'twoPair').mass,52.2051945808);
  near(group(ip,'trips').mass,6.8727355623);
  near(group(ip,'fullPlus').mass,4.3500001729);
});

test('the only straight flush counts once, and absent action detail differs from checking every time',()=>{
  const [btn,bb]=turnBuckets(clubs);
  near(group(btn,'straight').mass,21.687591527);
  near(group(btn,'flush').mass,7.5542748682);
  const straightFlush=group(bb,'fullPlus');
  assert.equal(straightFlush.combo,'8c7c');
  assert.equal(straightFlush.hand,'87s');
  near(straightFlush.mass,.0194099214803);
  assert.equal(straightFlush.equity,1);
  assert.equal(straightFlush.coverage,1);
  assert.equal(straightFlush.bet,0);
  const thin=group(turnBuckets('xr-9c-X')[0],'fullPlus');
  assert.equal(thin.combo,'8c7c');
  assert.ok(thin.mass>0&&thin.mass<.005);
  assert.equal(thin.coverage,0);
  assert.equal(thin.bet,null);
});

test('betting weights use only covered legal pairs, never the opponent’s action or raw reach alone',()=>{
  const [ip]=turnBuckets('f80-co-btn-Ad6s2h-9c-X');
  const trips=group(ip,'trips');
  near(trips.mass,4.539420031785);
  near(trips.p,.12092994544020257);
  near(trips.equity,.9198249147940492);
  near(trips.bet,.5434213907882601); // reach alone would give .479993
  assert.equal(trips.coverage,1);
  const [other,acting]=turnBuckets('c30-BB3-Ad6s2h9c');
  assert.equal(other.acting,false);
  assert.equal(other.byEquity[3].bet,null);
  assert.equal(other.byEquity[3].coverage,null);
  const strong=acting.byEquity[3];
  near(strong.coverage,.35899154894163526);
  near(strong.bet,.19928495950448674);
  near(strong.equity,.9098685171592037);
  assert.equal(strong.combo,'AsAh');
});

test('each equity boundary belongs only to the upper interval before rounding',t=>{
  // All four IP hands can face the one BB holding. No blocker changes
  // their relative likelihood, and none reaches the action cutoff.
  const id='turn-bands',players={
    BTN:{equity:.437475,rows:JSON.stringify([['AcKh',.001,.2499],['AhKc',.001,.25],['AsQh',.001,.5],['JdJh',.001,.75]])},
    BB:{equity:.562525,rows:JSON.stringify([['TsTh',1,.562525]])},
  };
  nodes[id]=nodes[paired];
  charts[id]={...charts[paired],players:{BTN:{rows:[]},BB:{rows:[]}}};
  deals[id]={...deals[paired],players};
  suits[id]={...suits[paired],rows:'[]'};
  t.after(()=>{for(const file of [nodes,charts,deals,suits])delete file[id]});
  const [ip]=turnBuckets(id);
  assert.deepEqual(ip.byEquity.map(r=>r.key),['lt25','25to50','50to75','gte75']);
  assert.deepEqual(ip.byEquity.map(r=>r.combo),['AcKh','AhKc','AsQh','JdJh']);
  for(const r of ip.byEquity)near(r.p,.25);
});

test('both independent partitions conserve each published turn range and expose only live representatives',()=>{
  for(const [id,n] of Object.entries(nodes)){
    if(n.street!=='turn'||!['','X'].includes(n.line[2]))continue;
    const cards=jointDeal(id),seats=turnBuckets(id);
    assert.deepEqual(seats.map(s=>s.actor),cards.map(s=>s.pos));
    for(const [i,seat] of seats.entries()){
      const data=cards[i],map=new Map(data.rows.map(r=>[r.combo,r]));
      assert.equal(seat.acting,n.actor===seat.actor);
      assert.equal(seat.byMade.length,7);
      assert.equal(seat.byEquity.length,4);
      for(const rows of [seat.byMade,seat.byEquity]){
        near(sum(rows,r=>r.mass),data.mass);
        near(sum(rows,r=>r.p),1);
        near(sum(rows,r=>r.p*r.equity),data.equity,1e-7);
        if(seat.acting)near(sum(rows,r=>r.coverage*r.p),sum(data.rows,r=>r.reach>=.005?r.p:0));
        for(const r of rows.filter(r=>r.p)){
          const rep=map.get(r.combo);
          assert.equal(rep.key,r.hand);
          if(seat.acting&&r.coverage){
            assert.ok(rep.reach>=.005);
            assert.ok(Number.isFinite(r.bet)&&r.bet>=0&&r.bet<=1);
          }else assert.equal(r.bet,null);
          if(!seat.acting)assert.equal(r.coverage,null);
        }
      }
    }
  }
});

test('a response, flop or unknown route cannot borrow a turn breakdown',()=>{
  for(const id of ['xx-2h-X-vs-R7p1','c30-BTN-7d6c5c-X','constructor','missing',null,[paired]]){
    assert.deepEqual(turnBuckets(id),[]);
  }
});
