import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {jointDeal} from './study/deal-mass.js';
import nodes from './study/data.js';
import {riverData} from './study/river-study.js';
import {riverOutcomes} from './study/runout.js';

const lesson=key=>articleById.get(key).lesson;
const plot=l=>l.sections.at(-1).chart.rows.map(([,v])=>v);

// Every displayed pair must reach the actual decision. Some are too rare to
// appear in the per-combo decision table, but still belong in this deal.
function replay(l,id=l.spectrum){
  const spec=l.sections.find(s=>s.riverStudy)?.riverStudy;
  assert.ok(spec,l.id);
  assert.equal(spec.board,nodes[id].board,l.id);
  assert.ok(l.nodeIds.includes(id));
  const {seats,hands,games}=riverData(spec);
  const deal=jointDeal(id);
  for(const [i,seat] of seats.entries()){
    const rows=deal.find(p=>p.pos===seat).rows;
    for(const combo of hands[i])assert.ok(rows.some(r=>r.combo===combo&&r.reach>0),l.id+' '+seat+' '+combo);
  }
  return (hero,other,counts)=>{
    const river=games[hands[0].indexOf(hero)][hands[1].indexOf(other)];
    assert.deepEqual([1,0,-1].map(res=>river.filter(([,r])=>r===res).length),counts);
    return card=>river.find(r=>r[0]===card)[1];
  };
}

test('after a free flop 87 keeps identical river counts but diamonds remove three actual turn folds',()=>{
  const l=lesson('seated-turn-eight-seven'),game=replay(l);
  for(const h of ['8d7d','8c7c']){
    const q8=game(h,'Qh8h',[11,0,33]),kq=game(h,'KsQh',[14,0,30]);
    game(h,'TsTh',[6,0,38]);
    assert.deepEqual([q8('8s'),kq('8s')],[-1,1]);
  }
  assert.deepEqual(plot(l),[.454,.541,1.242,1.285]);
});

test('trading a king for an eight changes how often the kicker is clean against a second barrel',()=>{
  const l=lesson('seated-turn-king-six'),id=l.nodeIds.at(-1),game=replay(l,id);
  game('Kd6d','AsKs',[2,0,42]);
  game('8d6d','AsKs',[5,0,39]);
  game('Kd6d','Ac8s',[5,0,39]);
  game('8d6d','Ac8s',[2,0,42]);
  const answers=['Kd6d','8d6d'].flatMap(hero=>[l.spectrum,id].map(node=>{
    const [a,b]=hero.match(/../g);
    const rows=jointDeal(node).find(p=>p.pos==='BTN').rows.filter(t=>!t.combo.includes(a)&&!t.combo.includes(b));
    const clean=rows.filter(r=>riverOutcomes(nodes[node].board,hero,r.combo).filter(x=>x.result===1).length===5);
    const mass=rs=>rs.reduce((s,t)=>s+t.reach,0);
    return +(100*mass(clean)/mass(rows)).toFixed(2);
  }));
  assert.deepEqual(answers,[35.68,35.75,39.19,55.72]);
  assert.deepEqual(plot(l),answers);
});
