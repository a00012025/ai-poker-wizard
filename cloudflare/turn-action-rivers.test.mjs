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

test('losing offsuit AJ and AT affects a made deuce more than it affects the two-ended draw',()=>{
  const l=lesson('raised-turn-jack-ten'),game=replay(l);
  game('JdTd','AhTc',[11,0,33]);
  game('JdTd','QhQc',[6,0,38]);
  game('7c6c','AhTc',[38,0,6]);
  game('Ac2c','AhTc',[41,0,3]);
  game('Ac2c','AsAh',[2,0,42]);
  assert.deepEqual(plot(l),[-.338,-3.311,-5.296]);
});

test('a safe river against top pair is not a safe river against a gutshot',()=>{
  const l=lesson('raised-turn-aces'),game=replay(l);
  game('AdAc','KcQc',[39,0,5]);
  game('AdKd','KcQc',[41,0,3]);
  game('KhKd','KcQc',[44,0,0]);
  const gut=game('KhKd','6h5h',[40,0,4]),open=game('KhKd','JsTs',[36,0,8]);
  assert.deepEqual([gut('Qd'),open('Qd')],[1,-1]);
  assert.deepEqual(plot(l),[10.16,16.27,71.88]);
});

test('excluding the JTs leads reverses the 88 and JJ showdown order',()=>{
  const l=lesson('raised-turn-hijack'),game=replay(l);
  game('Ad6d','JsTs',[30,0,14]);
  game('JhJd','JsTs',[36,0,8]);
  game('8h8d','JsTs',[32,0,12]);
  assert.deepEqual(plot(l),[19.54,18.08,20.17,16.43]);
});

test('the tens can make a losing straight with 86, while the fives cannot',()=>{
  const l=lesson('raised-turn-draws'),game=replay(l);
  game('JcTd','8s8h',[12,0,32]);
  game('Td8d','8s8h',[11,0,33]);
  game('8d6d','TsTc',[6,0,38]);
  const j8=game('8d6d','Js8h',[7,0,37]);
  assert.deepEqual([j8('Th'),j8('5h')],[-1,1]);
  const bins={5:[0,0,0],T:[0,0,0]};
  const rows=jointDeal(l.spectrum).find(p=>p.pos==='BB').rows;
  for(const {combo,reach} of rows){
    if(combo.includes('8d')||combo.includes('6d'))continue;
    for(const {card,result} of riverOutcomes(nodes[l.spectrum].board,'8d6d',combo)){
      if(bins[card[0]])bins[card[0]][result+1]+=reach;
    }
  }
  const expected=Object.values(bins).flatMap(([loss,tie,win])=>
    [loss,tie].map(n=>+(100*n/(loss+tie+win)).toFixed(2)));
  assert.deepEqual(expected,[0,.68,.67,.70]);
  assert.deepEqual(plot(l),expected);
});

test('without the one-pair nines the larger price no longer selects better matchups for 88',()=>{
  const l=lesson('raised-turn-eights'),game=replay(l,l.nodeIds[1]);
  game('8h8d','9s8s',[1,0,43]);
  game('ThTd','9s8s',[39,0,5]);
  game('8h8d','JhTc',[32,0,12]);
  game('ThTd','JhTc',[33,0,11]);
  assert.deepEqual(plot(l),[37.95,36.55,45.8,32.89]);
});

test('a zero-river-bet comparison reverses the sign of taking thin value with LJ queens',()=>{
  const l=lesson('raised-turn-queens'),game=replay(l);
  game('QsQc','Ts9h',[39,0,5]);
  game('ThTd','Ts9h',[42,0,2]);
  game('QsQc','Qd7h',[42,0,2]);
  game('ThTd','Qd7h',[39,0,5]);
  const [lj,btn,tens,lateTens]=plot(l);
  assert.deepEqual([lj,btn,tens,lateTens],[-.81,.09,-.88,.12]);
  assert.ok(l.sections.at(-2).chart.rows[0][1]>0);
});

test('the contribution of single kings to K8 equity includes board chops and the K8 mirror',()=>{
  const l=lesson('raised-turn-twos'),game=replay(l,l.nodeIds[1]);
  const chop=game('Kd8d','Kc6d',[35,6,3]);
  game('Kd8d','Kh8h',[0,44,0]);
  game('Kd8d','KhTh',[3,0,41]);
  const win=game('AdKd','Kc6d',[41,0,3]);
  assert.deepEqual([chop('7s'),win('7s')],[0,1]);
  assert.deepEqual(plot(l),[3.36,14.06,48.65,49.96]);
});

test('QT beats more high cards but 86 gets over twice the equity contribution from made hands',()=>{
  const l=lesson('raised-turn-nine'),game=replay(l);
  const win=game('JdTd','6s5s',[38,0,6]);
  const lose=game('8d6d','6s5s',[41,0,3]);
  game('QdTd','JhTc',[37,0,7]);
  game('8d6d','JhTc',[10,0,34]);
  assert.deepEqual([win('8c'),lose('8c')],[1,-1]);
  assert.deepEqual(plot(l),[31.04,17.13,4.86,11.28]);
});

test('turning 98 and T9 into folds protects both A-high and bottom two, but does nothing for TT',()=>{
  const l=lesson('raised-turn-seven'),game=replay(l);
  for(const c of ['AsQh','Ad2d','ThTd'])for(const v of ['Ts9d','9d8h']){
    game(c,v,c==='ThTd'?[44,0,0]:[38,0,6]);
  }
  game('AsQh','Ac2c',[3,5,36]);
  assert.deepEqual(plot(l),[.838,.875,.064]);
});

test('removing only the single kings reverses the showdown ordering of KQ and K6 at 7.3bb',()=>{
  const l=lesson('raised-turn-ace'),game=replay(l,l.nodeIds[2]);
  game('KdQs','KcTh',[35,6,3]);
  game('Kd6s','KcTh',[3,6,35]);
  game('KdQs','AhQc',[2,0,42]);
  game('Kd6s','AhQc',[5,0,39]);
  assert.deepEqual(plot(l),[51.77,52.39,45.09,44.38]);
});

test('on K729 a seven chops K8 against K4 but a nine preserves the kicker, and deep bets omit K4',()=>{
  const l=lesson('raised-turn-depth'),game=replay(l,l.nodeIds[2]);
  game('AdAc','Kc4s',[39,0,5]);
  game('AdKd','Kc4s',[41,0,3]);
  const k4=game('Kd8d','Kc4s',[35,6,3]),kt=game('Kd8d','KcTh',[3,0,41]);
  assert.deepEqual([k4('7s'),k4('9s'),kt('7s'),kt('8s')],[0,1,-1,1]);
  const deep=jointDeal(l.spectrum).find(p=>p.pos==='BB');
  assert.ok(!deep.rows.some(r=>/^K[3-6]/.test(r.key)&&r.reach>0));
  assert.deepEqual(plot(l),[19.06,2.5,47.14,51.67]);
});

test('the extra outs of A7 against two pair are largely offset by 87 against high cards and one pair',()=>{
  const l=lesson('raised-turn-blind'),game=replay(l,l.nodeIds[2]);
  game('Ad7h','9s7s',[3,0,41]);
  game('8h7h','9s7s',[0,0,44]);
  game('Ad7h','Kc9d',[5,0,39]);
  game('Qd7h','Kc9d',[2,0,42]);
  game('Ad7h','JdTd',[30,0,14]);
  game('8h7h','JdTd',[31,0,13]);
  assert.equal(l.sections.at(-1).chart.unit,'bb');
  assert.deepEqual(plot(l),[.410,-.115,-.232,.063]);
});
