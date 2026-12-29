import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from './study/course/final/index.js';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {casePassage,workedHand} from './study/course/compile.js';

const owners=new Map(lessons.flatMap(l=>[l.id,...l.sources].map(id=>[id,l])));
const passage=id=>owners.get(id)?.sections.find(s=>s.explains?.includes(id));

test('每個決賽桌牌例都能跳回解說，合併相同主題時也不能重複貼上整段分析',()=>{
  for(const lesson of lessons){
    for(const id of new Set([lesson.id,...lesson.sources])){
      const source=articleById.get(id).lesson;
      const section=lesson.sections[casePassage(lesson,source)-1];
      assert.ok(section,id);
      if(source.focus)assert.ok(section.range?.hand===source.focus||
        [section.title,...section.paragraphs].some(t=>t.includes(source.focus)),id+' / '+source.focus);
    }
    const text=lesson.sections.flatMap(s=>s.paragraphs);
    assert.equal(new Set(text).size,text.length,lesson.id);
  }
});

test('10bb 大盲是面對加注，不能把開池和全下寫成所有人都已經棄牌',()=>{
  const range=owners.get('core-final-depth-ten').sections
    .find(s=>s.range?.ids.includes('t17311-BB-UTG-jam')).range;
  assert.deepEqual(range.ids.map(id=>nodes[id].actor),['BB','BB','BB']);
  assert.doesNotMatch(range.label,/前面都棄牌到 BB/);
});

test('同名舊文從獨立牌例回到兩手牌的比較，避免跳到只有起手牌範圍的段落',()=>{
  for(const [id,hands] of [
    ['ft-prize-ten',['T9s','98s']],
    ['core-final-defend',['65s','JTo']],
  ]){
    const guide=owners.get(id),example=workedHand(articleById.get(id).lesson,'case-'+id);
    const part=casePassage(guide,example);
    const paragraphs=guide.sections[part-1]?.paragraphs??[];
    for(const hand of hands)assert.ok(paragraphs.some(p=>p.includes(hand)),id+' / '+hand);
  }
});

test('CO 還沒入池要先比較平跟和 3bet，不能直接跳到 CO 開池後跟注 BB 全下',()=>{
  for(const [id,key] of [['final-duel-leaders','ft-17528-UTG-CO-R2'],['final-duel-cover','ft-17636-HJ-CO-R2']]){
    assert.equal(owners.get(id).id,'core-final-flat');
    assert.ok(passage(id)?.range?.ids.includes(key),id);
    assert.equal(nodes[key].actor,'CO');
    assert.deepEqual(nodes[key].line[0].split('-').filter(x=>x!=='F'),['R2']);
  }
  assert.equal(owners.get('ft-forty-jack').id,'ft-forty-wheel');
});

test('CO 直接全下 13bb 的 KQo、22 要對到 7bb 或 16bb 大盲的跟注決策',()=>{
  for(const [id,key,hand,stack] of [
    ['ft-matched-king','ft-17312-CO-BB-R13','KQo',7],
    ['ft-matched-pair','ft-17469-CO-BB-R13','22',16],
  ]){
    assert.equal(owners.get(id).id,'ft-cutoff-ten');
    assert.ok(passage(id)?.range?.ids.includes(key),id);
    assert.equal(nodes[key].depth,stack);
    assert.deepEqual(nodes[key].line[0].split('-').filter(x=>x!=='F'),['R13']);
    assert.ok(passage(id).paragraphs.some(t=>t.includes(hand)),id);
  }
});

test('KK 是 7bb 大盲面對 13bb 小盲的牌例，另一桌 16bb 的結論相反',()=>{
  const kings=passage('ft-last-kings');
  assert.ok(kings?.range?.ids.includes('ft-17312-CO-SB-R12'));
  const [a,b]=['return-17312-CO-R12-F-R13','return-17469-CO-R12-F-R16'].map(k=>nodes[k]);
  assert.deepEqual([a.depth,b.depth],[7,16]);
  assert.deepEqual([a,b].map(n=>n.hands.KK.freq[n.actions.findIndex(a=>a.code==='F')]),[1,0]);
  assert.ok(kings.paragraphs.some(t=>t.includes('13bb')));
  const short=passage('prize-open-four-left');
  assert.ok(short?.paragraphs.some(t=>t.includes('T9s')&&t.includes('4bb')));
});

test('分清誰先開池、誰跟注全下、誰面對最小加注，跨課後也要有原題的手牌和解釋',()=>{
  for(const [target,pairs] of [
    ['core-final-table',[['opening-field-reach-two','K2s']]],
    ['core-final-depth-position',[['core-final-cross-depth','76s']]],
    ['rotation-lojack',[['opening-field-different-six','K6s'],['opening-field-borrow-eight','Q8s']]],
    ['core-final-button-calls',[['rotation-button','A9o'],['defence-field-rare-button','AJo']]],
    ['core-final-catch',[['defence-field-deep-nine','99'],['defence-field-four-hands','AJs'],['ft-switch-four','54s']]],
    ['core-final-defend',[['ft-short-nine','K9o'],['final-duel-attack','ATo'],['final-duel-sizes','K4o']]],
  ])for(const [id,hand] of pairs){
    assert.equal(owners.get(id)?.id,target,id);
    assert.ok(passage(id)?.paragraphs.some(p=>p.includes(hand)),id);
  }
});
