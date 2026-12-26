import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {gap,handCombos} from './study/frequency.js';
import {rate} from './study/third-weights.js';
import {planReplay} from './study/replay-motion.js';

function lesson(id,nodeId){
  const {lesson}=articleById.get(id);
  assert.ok(lesson.nodeIds.includes(nodeId),nodeId);
  return lesson;
}

// A call can cover an opponent's all-in even if the caller still has chips.
function price(id){
  const n=nodes[id];
  const active=planReplay(n).steps.at(-1).seats.filter(s=>!s.out);
  const actor=active.find(s=>s.name===n.actor);
  const top=Math.max(...active.map(s=>s.paid));
  const allIn=actor.stack<=top||active.some(s=>s.paid===top&&s.behind===0);
  return {extra:+(top-actor.paid).toFixed(2),allIn};
}

for(const [id,nodeId,hand,extra,freq,excerpt] of [
  ['field-squeeze-ten','sq50-LJ-HJ-BTN','98s',2.3,70.6,l=>l.resolution],
  ['field-squeeze-deuces','br-d40-UTG-UTG+1-2-C-F-F-F','54s',2.3,54.5,l=>l.feedback],
  ['open-complete','bc30-C-R3.5','87s',2.5,100,l=>l.sections[1].paragraphs.find(p=>p.includes('96o'))],
  ['squeeze-thirty-defend','sq30-UTG+1-CO-BB','J8o',1.1,1.5,l=>l.sections[3].chart.insight],
  ['third-cold-opener','cold-11601-cold-CO','K4o',2.5,8.71,l=>l.sections[3].paragraphs.find(p=>p.includes('K4o'))],
  ['three-hijack-price','br-d35-HJ-SB-2-R8.3-F','T9s',6.1,49,l=>l.feedback],
  ['three-hijack-price','br-d40-HJ-SB-2-R7.8-F','ATo',5.5,50,l=>l.sections[5].paragraphs.find(p=>p.includes('31.25%'))],
  ['final-duel-leaders','ft-17528-UTG-CO-R2','AJo',2,99.56,l=>l.resolution],
  ['final-duel-sizes','t17657-BB-UTG+1','K4s',1,99.99,l=>l.sections[3].paragraphs.find(p=>p.includes('K4s'))],
  ['approach-blind-nine','i15-BB-HJ','AKo',1,53.54,l=>[l.sections[4].title,l.sections[4].paragraphs[0]].join(' ')],
  ['approach-patterns-shape','od-11617-LJ-SB','TT',1.5,98.26,l=>l.sections[3].chart.insight],
  ['approach-plus-hj','od-11617-UTG+1-HJ','A9s',2,17.75,l=>l.sections[3].paragraphs.find(p=>p.includes('ATs')&&p.includes('A9s'))]
]){
  test(id+' '+hand+' 平跟仍有後手',()=>{
    const text=excerpt(lesson(id,nodeId));
    assert.deepEqual(price(nodeId),{extra,allIn:false});
    assert.equal(rate(nodeId,'C',hand),freq);
    assert.doesNotMatch(text,/跟注全下/);
    assert.ok(text.includes(hand)&&text.includes(extra+'bb'));
    assert.match(text,/平跟|補|跟到/);
  });
}

test('決賽桌 BTN 開到 11bb 有後手，開到 12bb 才是全下',()=>{
  const id='f17530-BTN',l=lesson('final-duel-last-blind',id);
  assert.deepEqual(nodes[id].actions.filter(a=>a.code!=='F').map(a=>[a.code,a.jam]),
    [['R2',false],['R11',false],['R12',true]]);
  assert.doesNotMatch(l.sections[2].paragraphs.join(' '),/跟注全下/);
  const small='ft-17530-BTN-SB-R11',jam='ft-17530-BTN-SB-R12';
  assert.deepEqual(price(small),{extra:10.5,allIn:false});
  assert.deepEqual(price(jam),{extra:11.5,allIn:true});
  assert.equal(rate(small,'C','AQo'),99.89);
  assert.equal(rate(jam,'C','AQo'),100);
  assert.doesNotMatch(l.sections[3].chart.insight,/跟注全下/);
});

test('決賽桌小盲的 AJo 組數須乘再加注率',()=>{
  const id='ft-17530-BTN-SB-R11';
  const {paragraphs,chart}=lesson('final-duel-last-blind',id).sections[3];
  const raise=rate(id,'R12','AJo');
  assert.equal(rate(id,'C','AJo'),12.57);
  assert.equal(Object.fromEntries(chart.rows).AJo,raise);
  const line=paragraphs.find(p=>p.includes('AJo')&&p.includes('組'));
  assert.ok(line.includes(raise+'%')&&line.includes(handCombos(id,'AJo','R12')+' 組'));
  assert.match(line,/加到 12bb[^。]*87\.43%|87\.43%[^。]*加注/);
  assert.doesNotMatch(line,/87\.43%[^。]*跟注率/);
});

test('60bb 大盲 AKo 的 0.044bb 是小加注對主動推的差距',()=>{
  const id='br-d60-BTN-SB-2-C';
  const text=lesson('core-field-squeeze-price',id).sections[4].paragraphs.find(p=>p.includes('0.044bb'));
  assert.deepEqual(price(id),{extra:1.3,allIn:false});
  assert.equal(gap(id,'AKo','R10.9','C'),4.735);
  assert.equal(gap(id,'AKo','R10.9','RAI'),0.044);
  assert.match(text,/推 60bb[^。]*0\.044bb/);
});

for(const [id,nodeId,field,hand,code,freq] of [
  ['jack-ten','d30-HJ-BTN-2','rule','JTs','RAI',100],
  ['core-bubble-ace-four','cold-11564-BTN-SB','feedback','A4s','R30',99.59]
]){
  test(id+' '+hand+' 主動推才有機會迫使開池者棄牌',()=>{
    const text=lesson(id,nodeId)[field];
    assert.equal(price(nodeId).allIn,false);
    assert.equal(rate(nodeId,code,hand),freq);
    assert.ok(nodes[nodeId].actions.find(a=>a.code===code).jam);
    assert.doesNotMatch(text,/跟注全下/);
    assert.match(text,/推 30bb/);
  });
}

test('大盲加到 4.5bb 再跟注全下的牌還包括 TT 與 AJs',()=>{
  const id='ai15-4bet';
  const text=lesson('core-icm-threebet',id).sections[1].paragraphs.find(p=>p.includes('K5o'));
  assert.equal(rate(id,'C','K5o'),0);
  for(const h of ['TT','AJs']){
    assert.ok(nodes[id].hands[h].reach>0&&nodes[id].hands[h].reach<1);
    assert.equal(rate(id,'C',h),100);
    assert.ok(text.includes(h));
  }
});

test('K8o 只能在翻前假設跟注全下，再看到 852 翻牌',()=>{
  const id='br-c12-BB-BTN-RAI';
  const text=lesson('three-button-price',id).sections[5].paragraphs.find(p=>p.includes('8♠'));
  assert.deepEqual(price(id),{extra:10,allIn:true});
  assert.equal(rate(id,'F','K8o'),100);
  assert.match(text,/假設[^。]*跟注全下[^。]*8♠/);
});

test('面對 UTG 開到 2bb，20bb 小盲的 A9o 比較平跟、加到 5bb 與主動推',()=>{
  const id='ft-7949-UTG-SB-R2';
  const {paragraphs,chart}=lesson('core-asym-small-blind-open',id).sections[4];
  const line=paragraphs.find(p=>p.includes('A9o'));
  assert.deepEqual(price(id),{extra:1.5,allIn:false});
  assert.equal(rate(id,'RAI','A9o'),0);
  assert.equal(rate(id,'R5','A9o'),20.61);
  assert.equal(Object.fromEntries(chart.rows).A9o,+gap(id,'A9o','R5','RAI').toFixed(3));
  assert.doesNotMatch(line,/跟注全下/);
  assert.match(line,/推 20bb/);
});
