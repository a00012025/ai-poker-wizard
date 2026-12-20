import assert from 'node:assert/strict';
import test from 'node:test';
import charts from './study/equity.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import {jointDeal} from './study/deal-mass.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-11,a+' vs '+b);

function sample(t,id){
  const chart=charts['c30-BTN-Ad6s2h-XB'];
  charts[id]={...chart,players:{BB:{rows:[]},BTN:{rows:[]}}};
  const {board,line,depth}=chart;
  // AsKh can face only 8s8h. QhJc can face all three hands, despite its
  // reach being below the curve's 0.005 display cutoff.
  deals[id]={board,line,depth,players:{
    BB:{equity:.004/.254,rows:JSON.stringify([['KhAs',.5,1],['As7h',.25,1],['8s8h',.25,.004/1.004]])},
    BTN:{equity:.25/.254,rows:JSON.stringify([['AsKh',1,1],['QhJc',.004,0]])},
  }};
  t.after(()=>{delete deals[id];delete charts[id]});
  return deals[id];
}

test('two blocked cards remove an identical opposing hand exactly once, even in reverse order',t=>{
  sample(t,'overlap');
  const results=jointDeal('overlap'),[ip,oop]=results;
  assert.deepEqual(results.map(r=>r.pos),['BTN','BB']);
  assert.deepEqual(ip.rows.map(r=>[r.combo,r.key]),[['AsKh','AKo'],['QhJc','QJo']]);
  close(ip.mass,1.004);
  close(ip.rows[0].weight,1/1.004);
  close(ip.rows[0].p,.25/.254);
  close(ip.rows[1].p,.004/.254);
  close(ip.equity,.25/.254);
  close(ip.plainEquity,1/1.004);
  close(ip.shownEquity,1);
  close(ip.shownShare,1/1.004);
  close(oop.rows[0].p,.002/.254);
  close(oop.rows[1].p,.001/.254);
  close(oop.rows[2].p,.251/.254);
  close(oop.equity,.004/.254);
});

test('queries stay local, immutable and safe on a missing scene',t=>{
  sample(t,'requested');
  const other=sample(t,'untouched');
  Object.defineProperty(other.players.BB,'rows',{get(){throw new Error('Unrelated table was read')}});
  const result=jointDeal('requested');
  assert.throws(()=>result.reverse(),TypeError);
  assert.throws(()=>{result[0].mass=0},TypeError);
  assert.throws(()=>result[1].rows.shift(),TypeError);
  assert.throws(()=>{result[1].rows[0].p=1},TypeError);
  close(jointDeal('requested')[1].rows[0].p,.002/.254);
  for(const invalid of ['constructor','missing',null])assert.deepEqual(jointDeal(invalid),[]);
});

test('stale seats, dead cards, malformed numbers and mismatched solver equity never produce a curve',t=>{
  const cases=[
    s=>{s.board='Ks7d2h'},
    s=>{s.line=['F-F-F-F-R2.1-F-F-C','X-R1.9','']},
    s=>{s.depth=80},
    s=>{s.players.LJ=s.players.BTN;delete s.players.BTN},
    s=>{s.players.BTN.rows='[["AdKh",1,0.2]]'},
    s=>{s.players.BTN.rows='[["AsKh",0.4,0.2],["KhAs",0.6,0.2]]'},
    s=>{s.players.BTN.rows='[["AsKh",null,1]]'},
    s=>{s.players.BTN.rows='[["AsKh",1,1e999]]'},
    s=>{s.players.BTN.equity=.01},
    s=>{s.players.BTN.rows='[["AsKh",1,1]]';s.players.BB.rows='[["AsAh",1,0]]'},
  ];
  for(const [i,alter] of cases.entries()){
    const id='invalid-'+i;
    alter(sample(t,id));
    assert.throws(()=>jointDeal(id),/deal/i,id);
  }
});

test('the 0.5% display cutoff applies before normalisation and an empty display has no equity',t=>{
  for(const reach of [.005,.004]){
    const id='threshold-'+reach,scene=sample(t,id);
    scene.players.BTN.rows=JSON.stringify([['AsKh',reach,1],['QhJc',.004*reach,0]]);
    const [ip]=jointDeal(id);
    close(ip.equity,.25/.254);
    close(ip.shownShare,reach===.005?1/1.004:0);
    assert.equal(ip.shownEquity,reach===.005?1:null);
  }
});

test('each published marginal retains all raw hands and reproduces the unrounded solver total',()=>{
  assert.deepEqual(Object.keys(deals).sort(),Object.keys(charts).sort());
  for(const [id,scene] of Object.entries(deals)){
    const sides=jointDeal(id);
    assert.equal(sides.length,2);
    for(const side of sides){
      const source=scene.players[side.pos],raw=JSON.parse(source.rows);
      assert.equal(side.rows.length,raw.length);
      let probability=0,weight=0,shown=0,shownPoints=0;
      for(const [i,row] of side.rows.entries()){
        const [combo,reach,equity]=raw[i];
        assert.equal(row.combo,combo);
        assert.equal(row.reach,reach);
        assert.equal(row.equity,equity);
        assert.ok(row.p>=0&&row.p<=1);
        probability+=row.p;
        weight+=row.weight;
        if(reach>=.005){
          shown+=row.weight;
          shownPoints+=row.weight*equity;
        }
      }
      close(probability,1);
      close(weight,1);
      close(shown,side.shownShare);
      if(shown===0){
        assert.equal(side.shownEquity,null);
        assert.ok(side.rows.length&&side.rows.every(r=>r.reach<.005));
      }else close(shownPoints/shown,side.shownEquity);
      assert.ok(Math.abs(side.equity-source.equity)<1e-6,id+' '+side.pos);
      assert.equal(side.equity.toFixed(5),source.equity.toFixed(5),id+' '+side.pos);
    }
    assert.ok(Math.abs(sides[0].equity+sides[1].equity-1)<1e-6,id);
  }
});

test('the rare CO check retains 33 live combinations even though none qualifies for the displayed curve',()=>{
  const co=jointDeal('f80-co-btn-Ks7d2h-X').find(s=>s.pos==='CO');
  assert.equal(co.rows.length,33);
  assert.ok(co.rows.every(r=>r.reach>0&&r.reach<.005));
  assert.equal(co.shownShare,0);
  assert.equal(co.shownEquity,null);
  assert.equal(co.equity.toFixed(5),'0.63341');
});

test('the 80bb four-bet turn matches enumerating every legal pair of physical hands',()=>{
  const id='f80-lj-sb-Ad6s2h-9c-X';
  const [ip,oop]=jointDeal(id);
  assert.deepEqual([ip.pos,oop.pos],['LJ','SB']);
  const a=Array(ip.rows.length).fill(0),b=Array(oop.rows.length).fill(0);
  let total=0;
  for(const [i,r] of ip.rows.entries()){
    const hole=r.combo.match(/../g);
    for(const [j,s] of oop.rows.entries()){
      if(s.combo.match(/../g).some(card=>hole.includes(card)))continue;
      const mass=r.reach*s.reach;
      a[i]+=mass;
      b[j]+=mass;
      total+=mass;
    }
  }
  for(const [i,p] of a.entries())close(ip.rows[i].p,p/total);
  for(const [j,p] of b.entries())close(oop.rows[j].p,p/total);
  assert.ok(ip.plainEquity+oop.plainEquity>1.08);
  assert.ok(oop.plainEquity>.5&&oop.equity<.5);
});
