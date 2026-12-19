import test from 'node:test';
import assert from 'node:assert/strict';
import {library} from './study/catalog.js';
import {studyText} from './study/documents.js';

test('all public lessons keep their unique URLs, charts and original evidence links in the reading version',()=>{
  const index=studyText('/study');
  assert.equal(new Set(library.map(l=>l.id)).size,library.length);
  for(const lesson of library){
    const path='/study/lesson/'+lesson.id;
    assert.ok(index.includes(path+'.md)'),path);
    const doc=studyText(path);
    assert.ok(doc.includes(lesson.question)&&doc.includes(lesson.rule),path);
    assert.doesNotMatch(doc,/\b(?:NaN|undefined|Infinity|null)\b/,path);
    if(lesson.source)assert.ok(doc.includes(lesson.source),path);
    for(const {chart} of lesson.sections){
      if(!chart)continue;
      assert.ok(doc.includes(chart.label),path);
      for(const [label,x] of chart.rows){
        assert.ok(doc.includes(label)&&doc.includes(Number(x.toFixed(5))+chart.unit),path);
      }
    }
    for(const id of lesson.nodeIds||[])assert.ok(doc.includes('/spot/'+id),path);
  }
});

test('shared views include a link back to the same hand, orientation, filters or chosen action',()=>{
  for(const query of [
    'pair/30/CO/SB/2/opener/shove/66','extra/b/bc30-C-R3.5/A5s',
    'tree/c30-BTN/A5s/0','flop/30/BTN/ip/families/mono/small',
    'board/7d6c5c','report/30/SRP/UTG+1/BB/ip/aceDry',
    'equity/c30-BTN-Ks7s2s/QQ/80/bins/1/QsQc','strategy/t17636/5/7/BTN/AJs/jam',
    'pressure/t17636/5/7/bf/timeline','ladder/UTG+1/10/A5s','payout/first/SB/A5s/raise/p25',
  ]){
    const path='/study/'+query;
    assert.ok(studyText(path)?.includes('https://ai-poker-wizard.app'+path+')'),path);
    assert.equal(studyText(path+'/extra'),null,path);
  }
});
