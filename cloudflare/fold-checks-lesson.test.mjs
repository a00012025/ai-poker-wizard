import test from 'node:test';
import assert from 'node:assert/strict';
import {foldChecksLesson as lesson} from './study/content/preflop/fold-checks-lesson.js';
import checks from './study/fold-checks.json' with {type:'json'};
import nodes from './study/data.js';
import {readJam} from './study/jam-pressure.js';

const round=(x,d=3)=>+x.toFixed(d);
const text=i=>lesson.sections[i].paragraphs.join(' ');
const values=i=>lesson.sections[i].chart.rows.map(([,v])=>v);
const last=s=>s.steps.at(-1);
const delta=(s,h)=>{
  const [fold,call]=nodes[s.decision].hands[h].ev;
  return round(call-fold);
};

test('both experiments start with the right CO hand, opponent and price, and retain the six actual folders',()=>{
  assert.equal(lesson.id,'jam-fold-checks');
  assert.equal(lesson.nodeIds[0],checks['33'].spots.BTN.decision);
  assert.ok(lesson.nodeIds.includes('c30-CO'));
  for(const [section,hand,seat] of [[0,'33','BTN'],[2,'ATo','SB']]){
    const {chart}=lesson.sections[section],source=checks[hand];
    assert.equal(chart.foldHand,hand);
    assert.equal(chart.foldSeat,seat);
    const expected=[];
    for(const [who,s] of Object.entries(source.spots)){
      const line=chart.folds[who];
      assert.deepEqual(line.map(x=>x.count),[0,4,6]);
      assert.deepEqual(line.map(x=>x.equity),[s.base,...s.steps.map(x=>x.equity)]);
      assert.deepEqual(line.map(x=>x.margin),[0,...s.steps.map(x=>x.margin)]);
      for(const x of line){
        assert.equal(x.price,source.call/(nodes[s.decision].pot+source.call));
        assert.equal(x.profit,round(s.pot*x.equity-source.call));
        expected.push(round(100*x.equity));
      }
      const evidence=[s.jam,s.decision,...source.early,...s.late];
      assert.ok(evidence.every(id=>nodes[id]&&lesson.nodeIds.includes(id)));
    }
    assert.deepEqual(values(section),expected);
  }
});

test('33 loses its two-player edge before either blind is included, despite facing fewer overpairs',()=>{
  const s=checks['33'].spots.BTN,price=checks['33'].call/s.pot;
  assert.ok(s.base>price&&s.steps[0].equity+s.steps[0].margin<price);
  assert.ok(last(s).composition>0&&last(s).runout<0&&s.groups.pairs.share<s.groups.pairs.baseShare);
  const jam=nodes[s.jam],j=jam.actions.findIndex(a=>a.jam);
  assert.deepEqual(Object.keys(jam.hands).filter(h=>h.length===2&&jam.hands[h].freq[j]>0).sort(),['88','99']);
  assert.deepEqual(values(1),Object.values(checks['33'].spots).flatMap(x=>
    [last(x).composition,last(x).runout].map(v=>round(100*v))));
  for(const x of [s.groups.pairs.baseShare,s.groups.pairs.share,s.groups.aqAk.baseEquity,s.groups.aqAk.equity]){
    assert.ok(text(1).includes((100*x).toFixed(2)+'%'));
  }
});

test('the linked 33 adjustment changes the shove mix only in the approximate heads-up tool',()=>{
  const original=readJam(lesson.jamStudy.split('/'));
  assert.equal(original.hero,'33');
  assert.equal(original.link.id,checks['33'].spots.BTN.jam);
  const remove=readJam([...lesson.jamStudy.split('/'),'omit','88+99']);
  assert.ok(remove.after.eq>original.base.eq);
  assert.equal(remove.delta,original.delta);
  for(const x of [original.base.eq,remove.after.eq])assert.ok(text(1).includes((100*x).toFixed(2)+'%'));
});

test('ATo vs SB stays below the call price after six folds while the actual call is profitable',()=>{
  const s=checks.ATo.spots.SB,v=last(s);
  assert.ok(v.equity+v.margin<checks.ATo.call/s.pot);
  assert.ok(delta(s,'ATo')>0);
  // With 44.67% the displayed arithmetic would round to -0.205bb.
  // Retain the third decimal in the worked calculation.
  const shown=round(v.equity*100);
  assert.ok(text(2).includes(shown+'%'));
  assert.equal(round(shown*s.pot/100-checks.ATo.call),round(v.equity*s.pot-checks.ATo.call));
  for(const x of [v.composition,v.runout])assert.ok(text(2).includes(Math.abs(100*x).toFixed(3)));
  for(const x of [v.equity*s.pot-checks.ATo.call,delta(s,'ATo')])assert.ok(text(2).includes(Math.abs(x).toFixed(3)+'bb'));
  const bb=checks.ATo.spots.BB;
  assert.ok(last(bb).equity-last(bb).margin>checks.ATo.call/bb.pot);
  assert.ok(lesson.resolution.includes(delta(bb,'ATo').toFixed(3)+'bb'));
});

test('KJs and A5s compare the same SB all-in at the same price to both independent estimates',()=>{
  assert.deepEqual(values(3),['KJs','A5s'].flatMap(h=>{
    const s=checks[h].spots.SB;
    assert.equal(s.decision,checks.ATo.spots.SB.decision);
    assert.ok(text(3).includes((100*s.groups.pairs.equity).toFixed(2)+'%'));
    return [s.base,last(s).equity].map(eq=>round(eq*s.pot-checks[h].call)).concat(delta(s,h));
  }));
  assert.ok(Math.abs(values(3)[2])<=.005&&values(3)[5]<-1);
});

test('the practical adjustment removes only the weaker offsuit aces that BB shoves at positive frequency',()=>{
  const link='jam/30/CO/BB/ATo'.split('/');
  const base=readJam(link),adjusted=readJam([...link,'omit','A4o+A5o+A7o']);
  for(const name of adjusted.remove){
    const hand=base.rows.find(r=>r.name===name);
    assert.ok(hand.weight>0&&hand.eq>base.price);
  }
  for(const x of [base.base.eq,adjusted.after.eq]){
    assert.ok(lesson.resolution.includes((100*x).toFixed(2)+'%'));
  }
  assert.equal(base.delta,adjusted.delta);
});
