import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {bountyView} from './study/knockout-lab.js';
import {handClass} from './study/hand-classes.js';
import {seatOrder,replay} from './study/notation.js';
import {prizeOpeningTopics} from './study/content/pko/final-open-topics.js';

const lessons=prizeOpeningTopics.flatMap(group=>group.list).filter(l=>l.id.startsWith('final-open-'));
const lesson=key=>lessons.find(l=>l.id==='final-open-'+key);
const values=(key,i)=>lesson(key).sections[i-1].chart.rows.map(([,v])=>v);
const pick=(id,hand,code)=>{
  const node=nodes[id];
  return node.hands[hand].freq[node.actions.findIndex(a=>a.code===code)];
};

test('each bounty example starts at its actual seat with the same stack, hand and available prices',()=>{
  for(const l of lessons){
    const {id,hand,metric}=l.bountyStudy;
    const view=bountyView(['bounty',id,hand,metric]);
    assert.equal(view.current.pair,l.nodeIds[0],l.id);
    assert.equal(id,l.nodeIds[1]);
    assert.equal(hand,l.focus);
    assert.equal(handClass(l.holding),l.focus,l.id);
    assert.ok(view.actions[metric],l.id);
    for(let j=0;j<l.nodeIds.length;j+=2){
      const [a,b]=l.nodeIds.slice(j,j+2).map(id=>nodes[id]);
      assert.equal(a.actor,b.actor);
      assert.equal(replay(b).next,b.actor);
      assert.deepEqual(a.stacks,b.stacks);
      assert.deepEqual(a.actions.map(x=>[x.code,x.jam]),b.actions.map(x=>[x.code,x.jam]));
      assert.equal(b.line[0],Array(seatOrder.indexOf(b.actor)).fill('F').join('-'));
    }
    for(const {chart,openingOverlap} of l.sections){
      if(openingOverlap){
        assert.ok([openingOverlap.from,openingOverlap.to].every(id=>l.nodeIds.includes(id)));
        continue;
      }
      assert.ok(chart.insight);
      assert.equal(new Set(chart.rows.map(([k])=>k)).size,chart.rows.length,l.id);
      assert.ok(chart.rows.every(([k,v])=>k&&Number.isFinite(v)),l.id);
    }
  }
});

test('a smaller overall shove range on the button adds twelve offsuit combinations at the margin',()=>{
  assert.deepEqual(values('eight-kicker',1),[0,97.8,99.7,0,0,0]);
  assert.deepEqual(values('eight-kicker',2),[-.00945,.00414,.00435,-.07727]);
  const count=12*pick('f17131-BTN','K8o','R5');
  assert.ok(Math.abs(count-11.7384)<1e-6);
  assert.deepEqual(values('eight-kicker',4),[9.91,10.14,11.17,11.41]);
  assert.deepEqual(values('eight-kicker',5),[26.4,94,0,0,0,0]);
});

test('a raise leaving one behind counts separately from either a minraise or an all-in',()=>{
  assert.deepEqual(values('fourteen-hijack',1),[62.8,73.9,92.2,2.3]);
  assert.deepEqual(values('fourteen-hijack',2),[.00158,-.00378]);
  assert.deepEqual(values('fourteen-hijack',5),[0,14.8,85.3,0,53.1,46.8]);
  assert.ok(pick('f17133-UTG+1','AJo','R7')>0);
  assert.equal(nodes['f17133-CO'].actions.find(a=>a.code==='R12').jam,false);
});

test('effective seven blind shoves can eliminate either the aggressor or the opponent',()=>{
  assert.deepEqual(values('blind-king-four',1),[0,100,87.7,0]);
  assert.deepEqual(values('blind-king-four',2),[.0425,.048,.06006,-.00895,-.01402,-.05785]);
  assert.deepEqual(values('blind-king-four',3),[81.1,55.9]);
  assert.deepEqual(values('blind-king-four',4),[100,0,0,0,66,93.2]);
});

test('a pair switches into both UTG and LJ but reaches very different prices',()=>{
  assert.deepEqual(values('pair-sevens',1),[0,100,0,100]);
  assert.deepEqual(values('pair-sevens',2),[.03412,.03434,.00902,-.04066]);
  assert.deepEqual(values('pair-sevens',4),[0,100,85.8,0,100]);
});

test('the button can risk nine against either blind while retaining ten',()=>{
  assert.deepEqual(values('ten-eight',1),[0,100,2.3,100]);
  assert.deepEqual(values('ten-eight',3),[0,0,100]);
  assert.equal(nodes['f17554-BTN'].depth,19);
  assert.equal(nodes['f17554-BTN'].actions.find(a=>a.jam).code,'R9');
});

test('the cutoff keeps QTs in the range but not at the two blind price',()=>{
  assert.deepEqual(values('queen-ten',1),[100,100,100,100,0,0]);
  assert.deepEqual(values('queen-ten',2),[.08807,.13416,.13433]);
  assert.deepEqual(values('queen-ten',5),[100,0,0,100,99.97,100]);
});

test('the 14bb UTG+1 can knock out the 13bb CO as well as both other short stacks',()=>{
  const l=lesson('queen-ten'),node=nodes[l.nodeIds.find(id=>id==='f17541-UTG+1')];
  const after=seatOrder.slice(seatOrder.indexOf(node.actor)+1);
  const shorter=after.filter(seat=>node.stacks[seatOrder.indexOf(seat)]<node.depth);
  const comparison=l.sections[0].paragraphs[0].split(/[，。]/).find(s=>s.includes(node.actor));
  assert.deepEqual(after.filter(seat=>comparison.includes(seat)),shorter);
});

test('the extra straight must use both cards of the connector and be unavailable to the one-gapper',()=>{
  const ranks='A23456789TJQKA';
  const straights=Array.from({length:10},(_,i)=>ranks.slice(i,i+5));
  for(const [connected,gap,example] of [
    ['98','T8',lesson('ten-eight').sections[3].paragraphs[0]],
    ['T9','J9',lesson('sixteen-four').resolution],
  ]){
    const uses=(line,hand)=>[...hand].every(rank=>line.includes(rank));
    const extra=straights.filter(line=>uses(line,connected)&&!uses(line,gap));
    assert.deepEqual(example.match(/[2-9TJQKA]{5}/g),extra,connected);
  }
});

test('the short stack moves to the big blind and changes who has to post',()=>{
  assert.deepEqual(values('four-left',1),[0,8.1,0,100]);
  assert.deepEqual(values('four-left',2),[2.27,11.81,11.81,2.27]);
  assert.deepEqual(values('four-left',3),[-.00007,.0008,.02508,.04934]);
});

test('the last suited ace against two different stacks cannot stand in for the offsuit version',()=>{
  assert.deepEqual(values('last-wheel',1),[100,4.4,99.99,3.8]);
  assert.deepEqual(values('last-wheel',2),[100,100,4.4,3.8,0,0]);
  assert.deepEqual(values('last-wheel',4),[100,100,71.2,0]);
});

test('a four-combo suited connector can replace more than four offsuit hands',()=>{
  assert.deepEqual(values('ten-nine',1),[0,100,0,100]);
  assert.deepEqual(values('ten-nine',2),[55.8,3.7,46.5,.1]);
  assert.deepEqual(values('ten-nine',4),[24,99.96,0,100]);
});

test('at a nine blind stack, A2s takes the opposite route from Q9s',()=>{
  assert.deepEqual(values('queen-nine',1),[0,99.9,100,4]);
  assert.deepEqual(values('queen-nine',2),[86.6,0,100,100]);
  assert.deepEqual(values('queen-nine',3),[-.00028,-.00362,.01654,.01781]);
});

test('the seat after a 29bb cutoff loses opens despite two adjacent seats adding them',()=>{
  assert.deepEqual(values('two-thirties',1),[.1,99.99,0,0]);
  assert.deepEqual(values('two-thirties',2),[.00889,-.01568]);
  const t=values('two-thirties',4);
  assert.ok(t[0]>39&&t[1]<2&&t[2]>36&&t[3]<2&&t[4]===0&&t[5]>36);
});

test('the same cutoff that gives up 44 keeps part of A8o at a smaller price',()=>{
  assert.deepEqual(values('sixteen-four',1),[100,0,100,60.5]);
  assert.deepEqual(values('sixteen-four',2),[-.00599,-.00148,.00006,-.02165]);
});

test('when the 75bb leader has already folded the same 35bb stack can cover all remaining seats',()=>{
  assert.deepEqual(values('seventy-five',1),[72.2,21.7,100,100]);
  assert.deepEqual(values('seventy-five',2),[.00001,.01445]);
  assert.deepEqual(values('seventy-five',3),[21.7,40.8,14.9,99.99,100,100]);
});

test('the small blind can complete 42s without switching to a raise',()=>{
  assert.deepEqual(values('four-deuce',1),[43.7,99.97,31.2,99.98]);
  assert.deepEqual(values('four-deuce',2),[.00315,-.00597,.00278,-.00699]);
  // The mixed weights sum to 0.9999. Compare the share among the recorded actions.
  const share=call=>+(100*call/.9999).toFixed(2);
  assert.deepEqual(values('four-deuce',4),[share(.9995),share(.9994)]);
});

test('the shortest stack switches suited hands while both totals shrink',()=>{
  assert.deepEqual(values('fifteen-switch',1),[.3,100,100,0]);
  assert.deepEqual(values('fifteen-switch',2),[.00049,-.08467,-.00654,-.08477]);
});

test('the shortest stack and the second largest one open Q7s, at different margins',()=>{
  assert.deepEqual(values('queen-seven',1),[0,0,100,75.6,100]);
  assert.deepEqual(values('queen-seven',2),[.00826,-.00006,.02312]);
});

test('a twelve-combo offsuit hand cannot be replaced one for one with a suited eight',()=>{
  assert.deepEqual(values('queen-ten-off',1),[95.2,3,0,42.8]);
  assert.deepEqual(values('queen-ten-off',2),[-.0001,-.00009]);
});

test('opening 43 suited on the cutoff cannot be transferred to an under-the-gun leader',()=>{
  assert.deepEqual(values('hundred',1),[0,99.96,0,0]);
  assert.deepEqual(values('hundred',3),[59.9,1.1,59.1,28.2,100,100]);
});

test('the same 16bb in a later seat recovers A7s at 2bb but never at 16bb',()=>{
  assert.deepEqual(values('sixteen-seven',1),[100,0,100,99.9]);
  assert.deepEqual(values('sixteen-seven',2),[-.00349,-.26299,.00006,-.20373]);
});

test('the button facing 46bb of risk gains or loses 53s despite the same small opening price',()=>{
  assert.deepEqual(values('button-five',1),[99.4,0,1.3,99.99]);
  assert.deepEqual(values('button-five',2),[-.00396,.00451,-.00629,.00327]);
});

test('offsuit ace changes at the first seat while the next two players keep all ATo',()=>{
  assert.deepEqual(values('ace-ten',1),[94,35.1,50.4,0]);
  assert.deepEqual(values('ace-ten',2),[-.00001,-.00103]);
});

test('a tiny edge for the pair can support both legal opening sizes',()=>{
  assert.deepEqual(values('thirteen-sevens',1),[33.8,100,93,33.3]);
  assert.deepEqual(values('thirteen-sevens',2),[.00407,.00406,-.00006,-.00939]);
});

test('the deepest button can open offsuit 85 at 2.2 but still loses EV shoving 69',()=>{
  assert.deepEqual(values('eight-five',1),[0,80.6,0,0]);
  assert.deepEqual(values('eight-five',2),[-.00001,-.29885]);
});

test('the final comparison keeps the same seat and stack even when the blinds change',()=>{
  assert.deepEqual(values('eighteen-nine',1),[90.4,0,99.97,0]);
  assert.deepEqual(values('eighteen-nine',2),[-.00213,-.22675,-.00177,-.23159]);
});

test('the additional paired examples cover all 183 opening seats once, even the smallest edits',()=>{
  // Seat keys use + for UTG+1, all other positions use the first letter.
  const required={
    17125:'U+HCS',17127:'U+LHCS',17128:'LH',17129:'HS',17130:'U+LHCB',
    17131:'B',17132:'CB',17133:'+HCS',17134:'U+LH',17135:'U+LH',
    17137:'U+LHCB',17138:'U+L',17139:'U+LHBS',17142:'U+HC',17146:'U+LHS',
    17148:'U+LHCS',17229:'+LHCB',17291:'U+LHCB',17318:'U+LHB',17348:'U+LHB',
    17435:'U+LHB',17438:'U+LHCB',17534:'U+HC',17541:'U+LHCB',17554:'LHCBS',
    17561:'U+CS',17562:'U+H',17565:'ULHCB',17570:'ULHB',17572:'+LHS',
    17578:'U+LH',17581:'+LH',17596:'U+LHC',17598:'U+HCBS',17608:'U+LHCS',
    17610:'ULHB',17612:'U+LHCB',17613:'U+LH',17614:'U+LHCB',17617:'U+LHCB',
  };
  const ids=lessons.flatMap(l=>l.nodeIds.filter((_,i)=>i%2));
  const expected=Object.entries(required).flatMap(([table,seats])=>Array.from(seats,s=>
    (['17128','17138'].includes(table)?'k':'f')+table+'-'+seatOrder['U+LHCBS'.indexOf(s)]));
  assert.equal(new Set(ids).size,183);
  assert.deepEqual(ids.sort(),expected.sort());
});
