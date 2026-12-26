import assert from 'node:assert/strict';
import test from 'node:test';
import {library} from './study/catalog.js';
import nodes from './study/data.js';

const lesson=id=>library.find(x=>x.id===id);
const text=l=>[l.intro,l.feedback,...l.sections.flatMap(s=>s.paragraphs),l.resolution].join('\n');

// Field minima and maxima are the provider's pre-ante all_stacks values.
// The game modes are paired by the eight seats and players remaining only.
for(const [id,regular,bounty,values] of [
  ['ko-equal-start','t3280-UTG','k3254-UTG',[11.46,12.77]],
  ['ko-equal-small','t3295-BTN','k3226-BTN',[4.22,2.8]],
  ['ko-equal-thirty','t3316-BB-BTN','k3185-BB-BTN',[4.95,10.07]],
  ['pko-cover','i25a-HJ','p25-HJ',[4.6,3.05]], // modes 9765 and 9370
]){
  test(id+' distinguishes its fixed seats from the two full-field short stacks',()=>{
    const l=lesson(id);
    assert.ok([regular,bounty].every(key=>l.nodeIds.includes(key)));
    assert.deepEqual(nodes[regular].stacks,nodes[bounty].stacks);
    assert.equal(nodes[regular].stage,nodes[bounty].stage);
    const p=text(l).split('\n').find(p=>p.includes('全場')&&p.includes('前注'));
    assert.ok(p,'label the field and the point at which stacks are measured');
    assert.deepEqual([...p.matchAll(/(\d+\.\d+)\s*bb/g)].map(m=>+m[1]).filter(v=>v!==.125),values);
  });
}

test('two tables left still differs from an FT even when every seat of the observed table matches',()=>{
  const body=text(lesson('ko-button-coverage'));
  const example=body.split('\n').find(p=>p.includes('16 人')&&p.includes('前注'));
  assert.ok(example,'16-player comparison');
  const ordered=[...example.matchAll(/(\d+\.\d+)\s*bb/g)].map(m=>+m[1]);
  // ICM 12335 vs PKO 12478. Neither table is the final table.
  assert.deepEqual(ordered.filter(v=>v!==.125),[5.31,9.38,46.22,62.56]);
  assert.match(body,/(?:決賽桌|最後八人).{0,32}全場/);
});

test('at the BB node the UTG direct win rate is conditional on six prior folds',()=>{
  const note=lesson('pko-target').sections.find(s=>s.chart.label.includes('UTG')&&s.chart.label.includes('BB'))?.chart.insight;
  assert.match(note??'',/六家.{0,8}棄牌/);
});

test('the same 5bb after losing to SB has two different ranks at 152 remaining',()=>{
  // Observations around 5bb in modes 11601 and 11969. Stacks include the ante.
  const list=[[2.91,3.85,5.3],[2.37,2.74,3.76,3.95,4.74,5.82]];
  const expected=['t11601','k11969'].map((prefix,i)=>{
    const [,sb,bb]=nodes[prefix+'-BB-SB-jam'].stacks.slice(-3);
    assert.equal(bb-sb,5);
    return list[i].filter(x=>x-.125 < bb-sb).length;
  });
  const p=text(lesson('ko-bubble-jack')).split('\n').find(p=>p.includes('5bb')&&p.includes('別桌'));
  assert.ok(p);
  assert.deepEqual([...p.matchAll(/(\d+) 人/g)].map(m=>+m[1]).filter(n=>n!==152),expected);
});

test('non-final comparisons do not claim that holding HJ and BB fixed isolates a bounty effect',()=>{
  const l=lesson('edge-cover');
  assert.match(l.sections[0].chart.insight,/別桌|全場|桌外/);
  assert.doesNotMatch(text(lesson('pko-cover')),/只換賽制/);
});
