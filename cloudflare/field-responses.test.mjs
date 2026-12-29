import assert from 'node:assert/strict';
import test from 'node:test';
import {fieldResponses} from './study/content/core/field-responses.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';

const opening=fieldResponses.filter(l=>l.topic==='open');
test('one UTG open can be replayed from each non-blind seat before the button',()=>{
  const responses=opening.flatMap(l=>l.nodeIds).filter(id=>/^d30-UTG-.*-2$/.test(id));
  const actors=new Set(responses.map(id=>nodes[id].actor));
  for(const seat of ['UTG+1','LJ','HJ','CO'])assert.ok(actors.has(seat),'No response from '+seat);
});

function values(slug){
  const article=fieldResponses.find(l=>l.id==='core-field-'+slug);
  assert.ok(article,'Missing lesson '+slug);
  return article.sections.map(({chart})=>chart.rows.map(([,n])=>n));
}

test('KQo keeps the same opener while both the caller and the button after the flat change',()=>{
  const [flat,small,hand,button,edge]=values('seats');
  assert.deepEqual(flat,[4.35,6.36,8.63,11.67]);
  assert.deepEqual(small,[5.14,5,4.87,4.47]);
  assert.deepEqual(hand,[9,34,67.5,82]);
  assert.deepEqual(button,[1.78,2.41,2.91,3.31]);
  assert.deepEqual(edge,[0,0,.045,.198]);
});

test('LJ distinguishes AJo from AJs, then only hands that 3bet get to face a shove',()=>{
  const [freq,edge,combos,fold,call]=values('lojack');
  assert.deepEqual(freq,[30,0,54.5,0]);
  assert.deepEqual(edge,[.073,-.055,0,-.059]);
  assert.deepEqual(combos,[54.64,43.84,43.84,43.77]);
  assert.deepEqual(fold,[100,72,0,0]);
  assert.deepEqual(call,[-2.477,-1.337,.001,5.722]);
});

test('HJ accounts for partial flats and the opener folding to either button squeeze',()=>{
  const [flats,folds,price,small,jam]=values('hijack');
  assert.deepEqual(flats,[4,2.28,1.38]);
  assert.deepEqual(folds,[75.27,79.77]);
  assert.deepEqual(price,[27.32,43.19]);
  assert.deepEqual(small,[.656,.354,2.725,2.765]);
  assert.deepEqual(jam,[-1.864,-.435,2.597]);
});

test('UTG+1 compares only the available raise sizes and can let go of ATs despite committing 5bb',()=>{
  const [sizes,edge,folds,pairs,call]=values('first');
  assert.deepEqual(sizes,[3.7,3.78]);
  assert.deepEqual(edge,[.127,0,-.039,-.095]);
  assert.deepEqual(folds,[0,100,0,100]);
  assert.deepEqual(pairs,[.007,.245,.698]);
  assert.deepEqual(call,[-.63,.003,10.946]);
});

test('a wider CO shove range can contain fewer QJs and more JTs',()=>{
  const [shoves,queens,jacks,denied,edge]=values('cutoff');
  assert.deepEqual(shoves,[5.2,6.49,7.53,9.54]);
  assert.deepEqual(queens,[100,99,60.5,29]);
  assert.deepEqual(jacks,[0,13,39.5,100]);
  assert.deepEqual(denied,[54.38,48.14]);
  assert.deepEqual(edge,[.003,0,-.039,.024]);
});

test('the small open and direct jam at 12bb confront LJ with different ranges and payouts',()=>{
  const [opens,actions,folds,edge,combos,call]=values('short');
  assert.deepEqual(opens,[7.43,10.15]);
  assert.deepEqual(actions,[9.56,8.3]);
  assert.deepEqual(folds,[54.76,52.68,53.47]);
  assert.deepEqual(edge,[.105,-.001,.208,-.097]);
  assert.deepEqual(combos,[46.31,43.16,38.26,39.58]);
  assert.deepEqual(call,[-1.06,.224,.692]);
});

test('the early 3bettor sees different prices and a close 88 versus 99 reversal against the 50bb jam',()=>{
  const [combos,price,shoves,small,jam]=values('four');
  assert.deepEqual(combos,[1.22,1.37,2.06]);
  assert.deepEqual(price,[25.53,42.05]);
  assert.deepEqual(shoves,[0,2.8,56,0,66.8]);
  assert.deepEqual(small,[.325,.247,.544]);
  assert.deepEqual(jam,[.03,-.029,.946]);
});

test('each chart and its source hands are available in both formats from the opening decision',()=>{
  for(const lesson of fieldResponses){
    const study=lessonStudy(lesson);
    const {examples,nodeIds}=study.controls;
    assert.equal(examples[0],lesson.focus,lesson.id);
    const chapter={name:'對稱碼量翻前',list:[lesson]};
    const context={lesson,kind:'core',chapter,unit:chapter,chapterNumber:1,index:0,number:1,related:[]};
    const html=readingPage(lesson,context,study),markdown=articleText(context,study);
    const visible=html.replace(/<[^>]+>/g,'')+markdown.replace(/\]\([^)]+\)/g,']');
    assert.doesNotMatch(visible,/undefined|NaN|\bRAI\b|\bR[0-9.]+\b/,lesson.id);
    for(const [i,id] of nodeIds.entries()){
      const n=nodes[id];
      assert.ok(n.mode==='ChipEV'&&n.street==='preflop'&&new Set(n.stacks).size===1,id);
      assert.ok(n.hands[examples[i]]?.reach>0,id+' '+examples[i]);
      assert.ok(markdown.includes('/spot/'+id+'/'+examples[i]+'.md'),id);
    }
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      for(const [label,n] of chart.rows){
        assert.ok(label&&Number.isFinite(n),lesson.id+' '+label);
        assert.ok(html.includes('title="'+n+chart.unit+'"'));
        assert.ok(markdown.includes(label+'　'+n+chart.unit));
      }
    }
  }
});
