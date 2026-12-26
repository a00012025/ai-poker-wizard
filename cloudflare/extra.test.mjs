import assert from 'node:assert/strict';
import test from 'node:test';
import * as study from './study/extra.js';

test('branch histories place a third player facing a 3bet and a returning squeeze caller in different drills',async()=>{
  const {default:nodes}=await import('./study/data.js');
  const {buildPreflopIndex}=await import('./study/preflop-index.js');
  const {extras,pairIds}=buildPreflopIndex({
    'br-cold':nodes['x-MTTMRonlyGeneral-20.0-R2-F-F-F-F-F-R5.5'],
    'br-squeeze':nodes['sq30-CO-BTN-BB'],
    'br-caller':nodes['sq30-CO-BTN-BB-jam-F'],
    'br-blinds':nodes['bc30-C-R3.5'],
  });
  assert.deepEqual([...extras.cold],['br-cold']);
  assert.deepEqual([...extras.sq],['br-squeeze','br-caller']);
  assert.deepEqual([...extras.b],['br-blinds']);
  assert.deepEqual(pairIds(20,'UTG','SB','3'),[]);
  assert.deepEqual(pairIds(30,'CO','BB','3jam'),[]);
});

test('squeeze keeps CO and BTN fixed while moving between blinds',()=>{
  const group=study.drill?.('sq','sq30-CO-BTN-BB');
  assert.deepEqual(group?.choices.defender,['SB','BB']);
  assert.deepEqual(group.next,['sq30-CO-BTN-BB-raise','sq30-CO-BTN-BB-jam']);
  assert.equal(group.change('defender','SB'),'sq30-CO-BTN-SB');
  assert.equal(group.change('setup','50bb'),'sq50-CO-BTN-BB');
  assert.equal(study.drill('sq','sq30-CO-BTN-BB-jam-F').parent,'sq30-CO-BTN-BB-jam');
});

test('nonuniform stacks stay in the same scenario across actors',()=>{
  const group=study.drill?.('b','bi25a-C-R3.25');
  assert.equal(group?.parent,'i25a-BB-limp');
  assert.deepEqual(group.next,['bi25a-C-R3.25-R10','bi25a-C-R3.25-R34']);
  assert.equal(group.change('model','PKO'),'bp25-C-R3.25');
});

test('blind branches isolate limp from open and ignore earlier folds',()=>{
  const group=study.drill('b','bc30-C-R3.5');
  assert.equal(group.row.first,'SB limp');
  assert.ok(group.choices.first.includes('SB 加注'));
  assert.equal(group.change('setup','50bb'),'bc50-C-R3.5');
  assert.equal(study.drill('b','br-c40-SB-C-R6').change('setup','30bb'),'bc30-C-R6');
});

test('facing a 3bet jam leaves the opener a call, and a squeeze can return to the original caller',()=>{
  const cold=study.extraText(['extra','cold','x-MTTMRonlyGeneral-20.0-R2-F-F-F-F-F-RAI','AA']);
  assert.match(cold,/SB 已全下.*UTG.*跟注/);
  assert.doesNotMatch(cold,/還能再加注/);
  const opener=study.extraText(['extra','sq','sq30-CO-BTN-BB-jam','AA']);
  const caller=study.extraText(['extra','sq','sq30-CO-BTN-BB-jam-F','AA']);
  assert.match(opener,/CO 跟注.*BTN.*行動/);
  assert.match(caller,/CO 已棄牌.*BTN.*BB/);
  assert.match(study.drill('sq','sq30-CO-BTN-BB-jam-F').row.label,/CO 棄牌 → 輪到 BTN$/);
  assert.equal(opener.split('/extra/sq/sq30-CO-BTN-BB-jam-F/AA.md').length-1,1);
});

test("the third player can compare a small blind 3bet and jam without being the opener",()=>{
  const item=study.drill('cold','x-MTTMRonlyGeneral-20.0-R2-F-F-F-F-F-R5.5');
  assert.equal(item.row.actor,'BB');
  assert.equal(item.row.opener,'UTG');
  assert.equal(item.row.aggressor,'SB');
  assert.ok(item.lines.some(r=>r.id.endsWith('RAI')));
});

test('a caller can be studied before and after calling even in an asymmetric table',()=>{
  const group=study.drill('sq','sqi25a-BTN-SB');
  assert.equal(group.row.caller,'SB');
  assert.equal(group.row.defender,'跟注前');
  assert.equal(study.drill('sq','x-MTTGeneral-50.0-F-R2.3-F-F-C-F').row.defender,'SB');
});

test('the blind selector separates tournament stages and full table distributions',()=>{
  const bubble=study.drill('b','t11594-SB');
  assert.deepEqual(bubble.lines.map(r=>r.id),['t11594-SB']);
  assert.match(bubble.row.setup,/16%/);
  assert.equal(bubble.change('setup',study.drill('b','t10237-SB').row.setup),'t10237-SB');
  for(const [a,b] of [['s17636-SB','s17657-SB'],['t1560-SB','t1377-SB']]){
    const group=study.drill('b',a);
    assert.deepEqual(group.lines.map(r=>r.id),[a]);
    assert.equal(group.change('setup',study.drill('b',b).row.setup),b);
  }
});

test('blind battle share keeps the hand across both adjacent decisions',()=>{
  const parts=['extra','b','bc30-C-R3.5','A5s'];
  assert.deepEqual(study.extraPreset(parts),{kind:'b',id:parts[2],hand:'A5s'});
  const text=study.extraText(parts);
  assert.match(text,/SB limp/);
  assert.match(text,/跟注.*100\.00%.*1\.660/);
  assert.ok(text.includes('extra/b/c30-BB-limp/A5s.md'));
  assert.ok(text.includes('extra/b/bc30-C-R3.5-RAI/A5s.md'));
});
test('squeeze and cold 4bet perspectives link to the opener path outside their own drills',()=>{
  const sq=study.extraText(['extra','sq','sq30-CO-BTN-BB','A5s']);
  assert.ok(sq.includes('spot/d30-CO-BTN-2/A5s.md'));
  assert.ok(sq.includes('extra/sq/sq30-CO-BTN-BB-jam/A5s.md'));
  const cold=study.extraText(['extra','cold','x-MTTMRonlyGeneral-20.0-R2-F-F-F-F-F-R5.5','A5s']);
  assert.ok(cold.includes('spot/d20-UTG-SB-2/A5s.md'));
  assert.match(cold,/全下.*-0\.143.*0\.143/);
});
test('unknown, mismatched or malformed extra paths are rejected',()=>{
  const p=['extra','sq','sq30-CO-BTN-BB','A5s'];
  for(const bad of [null,p.slice(1),p.with(1,'b'),p.with(1,'constructor'),p.with(2,'__proto__'),p.with(3,'A5'),p.with(3,'<html>'),[...p,'extra']]){
    assert.equal(study.extraPreset(bad),null);
    assert.equal(study.extraText(bad),null);
  }
});

test('the CO vs BTN asymmetric squeeze nodes keep the caller and sibling blind in the same drill',()=>{
  for(const prefix of ['as30','ai30']){
    const id=prefix+'-SB-sq';
    assert.ok(study.extraPreset(['extra','sq',id,'77']));
    const group=study.drill('sq',id);
    assert.equal(group.parent,prefix+'-BTN');
    assert.equal(group.row.caller,'BTN');
    assert.equal(group.change('defender','BB'),prefix+'-BB-sq');
    assert.ok(group.next.includes(prefix+'-CO-sq'));
  }
});

test('squeeze and blind paths keep the sizing after translating the solver actions',()=>{
  for(const [kind,id,size] of [['b','bc30-C-R3.5','3.5bb'],['sq','as30-CO-sq','8bb']]){
    const text=study.extraText(['extra',kind,id,'A5s']).replace(/\(https:[^)]+\)/g,'');
    assert.doesNotMatch(text,/\b(?:RAI|R\d+|F-F|MTTMRonlyGeneral|MTTGeneral)\b/);
    assert.ok(text.includes(size));
  }
});

test('the same cold 4bet and squeeze restrictions follow the hand into branch study',()=>{
  for(const [kind,id,behind] of [
    ['cold','x-MTTMRonlyGeneral-20.0-R2-F-F-F-F-F-R5.5','UTG 和 SB'],
    ['cold','cold-11564-cold-SB','BB、CO 和 BTN'],
    ['sq','cold-11564-sq-BB','CO、BTN 和 SB'],
    ['cold','cold-8026-CO-BB','CO'],
  ]){
    const doc=study.extraText(['extra',kind,id,'AA']);
    assert.ok(doc.includes('沒有平跟選項'),id);
    assert.ok(doc.includes(behind+' 還能回應'),id);
    assert.doesNotMatch(doc,/跟注前/);
  }
});
