import test from 'node:test';
import assert from 'node:assert/strict';
import {flopDepthLessons} from './study/content/flop/flop-depth-lessons.js';
import {familyBoards,familyCompare,familySpots} from './study/family-compare.js';
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {suitDecision} from './study/suit-decisions.js';
import {replyEquity} from './study/reply-equity.js';
import nodes from './study/data.js';

const lesson=k=>flopDepthLessons.find(l=>l.id==='flop-depth-'+k);
const charts=k=>{
  const found=lesson(k);
  assert.ok(found,k);
  return found.sections.map(s=>s.chart.rows.map(([,value])=>value));
};
const depths=[20,30,50];
const anchors=[
  ['tens','aceWet','Ah6d4h','TT','ThTd'],
  ['house','pairLow','Jh8h8d','JJ','JdJc'],
  ['spade','mono','Ks7s2s','QQ','QdQc'],
  ['gaps','gap2','Jh9d7c','QTs','QcTc'],
  ['seven','jack','Jd5h3h','76s','7d6d'],
  ['shove','run','7d6c5c','K8o','Kd8h'],
];

test('the series compares all thirteen exact boards, both seats and three SRP depths',()=>{
  assert.equal(flopDepthLessons.length,anchors.length);
  const ids=new Set(),replies={
    'c30-BTN-Ks7s2s-XB':['BB',7.6,'X-R1.9'],
    'c30-BTN-Jh9d7c-X-vs-R1p15':['BB',6.85,'X-R1.15'],
    'c20-BTN-7d6c5c-vs-RAI':['BTN',23.5,'RAI'],
  };
  assert.deepEqual(depths.map(d=>familySpots.find(s=>s.id==='c'+d+'-BTN').behind),[18,27.9,47.7]);
  for(const [k,family,board,hand,combo] of anchors){
    const l=lesson(k);
    const role=k==='shove'?'oop':'ip';
    const id='c20-BTN-'+board+(role==='oop'?'':'-X');
    assert.deepEqual(l.flopStudy,{axis:'board',spot:'c20-BTN',family,role,hand,combo},k);
    const body=[l.intro,l.feedback,...l.sections.flatMap(s=>s.paragraphs)].join('\n');
    for(const {board:example,label,face} of familyBoards){
      if(!l.nodeIds.includes('c20-BTN-'+example))continue;
      assert.ok(l.tags.includes(label),l.id+' '+label);
      assert.ok(body.includes(face),l.id+' '+face);
    }
    const current=familyCompare(l.flopStudy).current;
    assert.equal(current.id,id);
    assert.equal(current.pick.status,'ready');
    assert.deepEqual([l.nodeIds[0],l.spectrum,l.focus],[id,id,hand]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.equal(equityPath(...lessonEquity(l)),actorChart(id,hand,combo));
    for(const key of l.nodeIds){
      const n=nodes[key],d=depths.indexOf(n.depth);
      assert.equal(n.mode,'ChipEV');
      assert.deepEqual(n.stacks,Array(8).fill(n.depth),key);
      assert.equal(n.line[0],'F-F-F-F-F-R'+[2,2.1,2.3][d]+'-F-C',key);
      if(replies[key])assert.deepEqual([n.actor,n.pot,n.line[1]],replies[key],key);
      else{
        assert.ok(['','X'].includes(n.line[1]),key);
        assert.equal(n.pot,[5.5,5.7,6.1][d],key);
        assert.equal(n.actor,n.line[1]==='X'?'BTN':'BB');
      }
      ids.add(key);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length<=6);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
  const expected=familyBoards.flatMap(b=>depths.flatMap(d=>['','-X'].map(s=>'c'+d+'-BTN-'+b.board+s)));
  assert.equal(expected.length,78);
  assert.deepEqual(ids,new Set([...expected,...Object.keys(replies)]));
});

test('tens: above 40% pot, BB checked Ax versus lone sixes, and EV relative to checking',()=>{
  assert.deepEqual(charts('tens'),[
    [92.2,77.4,17.1,97,90,4.2],
    [6.02,8.15,11.62,13.22,12.52,12.26],
    [93.9,28.7,28.5,0,99.8,1.4],
    [.2322,.1435,.0042,.2433,.1454,-.0072],
  ]);
});

test('pocket jacks: remove two jacks from the checked range, keep Q-high pair and trips separate',()=>{
  assert.deepEqual(depths.map(d=>suitDecision('c'+d+'-BTN-Jh8h8d-X','JdJc').equity),[.993,.993,.993]);
  for(const d of depths){
    const id='c'+d+'-BTN-Jh8h8d';
    for(const c of ['QhTh','As8s']){
      const r=suitDecision(id,c);
      assert.ok(r.reach*r.freq[nodes[id].actions.findIndex(a=>a.code==='X')]>.9,id+' '+c);
    }
  }
  assert.deepEqual(charts('house'),[
    [64.06,72.47,86.93,.6,43.4,87.4],
    [104.25,99.28,85.28,36.69,35.08,30.18],
    [97.1,95.2,86.6,100,99.9,100],
    [-.043,.0269,.0178,.0241,.1203,.1086],
  ]);
});

test('only the observed 30bb 1.9bb response on monotone K72 supports conditional call and raise equity',()=>{
  const l=lesson('spade'),id='c30-BTN-Ks7s2s-XB';
  assert.ok(l?.nodeIds.includes(id));
  assert.equal(nodes[id].line[1],'X-R1.9');
  const responses=['QdQc','QsQc'].flatMap(combo=>{
    const result=replyEquity(id,combo);
    assert.equal(result.hero,'BTN');
    assert.equal(result.runouts,990);
    return [result.call,result.raise].map(a=>+(a.equity*100).toFixed(2));
  });
  assert.deepEqual(responses,[49.08,42.64,74.91,71.69]);
  assert.deepEqual(charts('spade'),[
    [70.2,75,90.2,49.2,30.8,7],
    [63.6,64.3,63.2,83.2,83.5,82.1],
    responses,
    [-.3868,-.3185,-.3983,-.1541,-.2248,-.2103],
  ]);
});

test('QT: the ten blocks T8 on J97 but neither J9 nor 96 on T87',()=>{
  assert.deepEqual(charts('gaps'),[
    [11.2,50.4,89,99.7,99.9,99.9],
    [9,12,9.84,31.92,32,27.67],
    [.7,43.1,75.5,86.1,89,94.7],
    [-.0223,-.0002,.0041,-.0427,-.0174,-.0042],
  ]);
});

test('76: the suited hands have different redraws, and 88 moves the opposite way on 973',()=>{
  assert.deepEqual(charts('seven'),[
    [40.9,72.9,94.5,10.5,49.9,60.7],
    [32.4,32.3,35.5,35.5,56.3,56.2],
    [.1,24.5,39.2,42.6,27.8,22],
    [-.4854,-.0847,.0046,-.1515,-.0518,-.0027],
  ]);
});

test('BB leads, BTN conditional bets, sizes, and shove EV have distinct denominators',()=>{
  assert.deepEqual(charts('shove'),[
    [52.37,30.32,2.23,49.49,48.49,49.06],
    [2.8,50.9,97.5,0,49.1,2.5],
    [100,97.2,0,0,0],
    [-.0037,-.0762,-1.1899,-.7045,-.9875,-.7808],
  ]);
  assert.deepEqual(depths.map(d=>suitDecision('c'+d+'-BTN-7d6c5c','Kd8h').equity),[.498,.491,.49]);
  const id='c20-BTN-7d6c5c',decision=suitDecision(id,'Kd8h');
  const shove=nodes[id].actions.findIndex(a=>a.jam);
  const check=nodes[id].actions.findIndex(a=>a.code==='X');
  assert.ok(decision.freq[shove]>.95 && decision.ev[shove]<decision.ev[check]);
});
