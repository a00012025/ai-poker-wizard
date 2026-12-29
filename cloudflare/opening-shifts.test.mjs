import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {lessonExample,lessonSequence} from './study/learning.js';
import {openingShifts} from './study/content/core/opening-shifts.js';

function lesson(id){
  const item=openingShifts.find(l=>l.id==='core-'+id);
  assert.ok(item,'Missing comparison '+id);
  return item;
}
const rows=(l,i)=>l.sections[i].chart.rows.map(([,v])=>v);

test('the opening, highlighted hands and opponent actions belong to the same ChipEV line',()=>{
  for(const [slug,actor,stack,hand] of [
    ['rfi-lojack-fours','LJ',30,'44'],
    ['rfi-cutoff-ace','CO',40,'AQo'],
    ['short-rfi-ace-nine','LJ',10,'A9o']
  ]){
    const l=lesson(slug);
    assert.deepEqual(l.openingStudy,{seat:actor,depth:stack,hand});
    assert.equal(l.nodeIds[0],'c'+stack+'-'+actor);
    const order=lessonSequence(l);
    assert.deepEqual(order.toSorted(),l.nodeIds.toSorted());
    const group=order.map(id=>nodes[id]);
    const example=lessonExample(l,group);
    for(const n of group){
      assert.equal(n.mode,'ChipEV');
      assert.ok(n.stacks.every(v=>v===n.depth));
      assert.ok(n.hands[example(n)]?.reach>0,[slug,n.actor,n.depth,example(n)].join(' '));
      if(n.line[0].split('-').every(a=>!a||a==='F'))assert.ok(!n.actions.some(a=>a.code==='C'));
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.every(([,v])=>Number.isFinite(v)));
    }
  }
});

test('a larger LJ opening frequency can coincide with a zero edge while all five reshove rates fall',()=>{
  const l=lesson('rfi-lojack-fours');
  for(const depth of [25,30]){
    const n=nodes['c'+depth+'-LJ'];
    assert.equal(n.actions[1].code,'R2.1');
    assert.equal(n.hands.JTo.ev[1],n.hands.JTo.ev[0]);
  }
  assert.deepEqual(rows(l,0),[53,100,36.5,90.4]);
  assert.deepEqual(rows(l,1),[-.04,0,.067,.021]);
  assert.deepEqual(rows(l,2),[2.52,2.96,3.28,3.31,1.97]);
});

test('LJ 44 can flat the button yet fold to the bigger blind raise and to either shove',()=>{
  const l=lesson('rfi-lojack-fours');
  assert.deepEqual(rows(l,3),[-.641,-.432,-2.516,-3.882]);
  assert.deepEqual(rows(l,4),[.144,.357,-.287,.001]);
  assert.deepEqual(rows(l,5),[27.81,39.89,34.08,40.41]);
});

test('AQo and AJs both open throughout, but their profits reverse and only AQo likes shoving over 9.2bb',()=>{
  const l=lesson('rfi-cutoff-ace');
  for(const d of [40,50,60,80,100]){
    const n=nodes['c'+d+'-CO'];
    assert.equal(n.actions[1].code,'R2.3');
    assert.deepEqual([n.hands.AQo.freq[1],n.hands.AJs.freq[1]],[1,1]);
  }
  assert.deepEqual(rows(l,0),[.196,.03,-.126,-.332,-.457]);
  assert.deepEqual(rows(l,1),[1.024,.828,.647,1.104]);
  assert.deepEqual(rows(l,2),[.191,-.166,-2.462,-2.436]);
});

test('the BB folds more to the deeper jam yet AQo loses much more when called',()=>{
  const l=lesson('rfi-cutoff-ace');
  const [shortFold,deepFold,shortEquity,deepEquity]=rows(l,3);
  assert.ok(shortFold>49&&shortFold<51&&deepFold>67&&deepFold<69);
  assert.ok(shortEquity>39&&shortEquity<41&&deepEquity>30&&deepEquity<31);
  const [shortWin,deepWin,shortCall,deepCall]=rows(l,4);
  assert.deepEqual([shortWin,deepWin],[13,15.3]);
  assert.ok(Math.abs(shortCall-(shortEquity/100*81.5-37.7))<.01);
  assert.ok(Math.abs(deepCall-(deepEquity/100*201.5-97.7))<.02);
  assert.deepEqual(rows(l,5),[.001,-.187,-.001,-1.034]);
});

test('first-in and call decisions for A9o use different amounts and opponents',()=>{
  const l=lesson('short-rfi-ace-nine');
  assert.deepEqual(rows(l,0),[-.117,.056,.372]);
  assert.deepEqual(rows(l,1),[-.128,-.001,.579]);
  assert.deepEqual(rows(l,4),[35.56,37.89,37.21,40.25]);
  assert.deepEqual(rows(l,5),[.579,-.001,-.308,.891]);
});

test('the weak-ace experiment removes only eligible shoves and renormalises their remaining mass',()=>{
  const l=lesson('short-rfi-ace-nine');
  assert.deepEqual(rows(l,2),[46.7,47.64,12.45,19.27]);
  const [original,two,four,all]=rows(l,3);
  assert.deepEqual([original,two,four,all],[37.89,36.6,35.18,33.17]);
  assert.ok(two/100*22.5>8&&four/100*22.5<8);
});

test('the same button holding can be checked against an LJ jam and an LJ minraise',()=>{
  const l=lesson('short-rfi-ace-nine');
  const [facingJam,facingOpen]=['d10-LJ-BTN-2jam','d10-LJ-BTN-2'].map(id=>{
    assert.ok(l.nodeIds.includes(id),id);
    assert.equal(l.focusByNode[id],'A3s');
    assert.equal(nodes[id].parent,'c10-LJ');
    return nodes[id].hands;
  });
  for(const h of ['A2s','A3s','A4s','A5s','A6s']){
    assert.equal(facingJam[h].freq[0],1,h);
    assert.equal(facingOpen[h].freq.at(-1),1,h);
  }
});
