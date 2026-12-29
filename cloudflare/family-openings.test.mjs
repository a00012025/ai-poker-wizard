import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {familyIndex} from './study/families.js';
import {familyLessons} from './study/content/flop/family-lessons.js';
import {renderFlops} from './study/flops.js';
import {boardText} from './study/notation.js';
import {handClass} from './study/hand-classes.js';
import {lessonEquity} from './study/equity-lines.js';
import nodes from './study/data.js';
import equity from './study/equity.json' with {type:'json'};

for(const lesson of familyLessons){
  const {id,nodeIds,spectrum,focus,intro}=lesson;
  const sample=equity[spectrum];
  test(id+' opens with its own flop and a live BTN combo from the equity chart',()=>{
    assert.ok(intro.includes(boardText(sample.board)),sample.board);
    const hero=sample.players.BTN.rows.find(([combo,,reach])=>
      reach>0&&handClass(combo)===focus&&intro.includes(boardText(combo)));
    assert.ok(hero,focus);
    assert.ok(lesson.sections[0].paragraphs.some(text=>text.includes(boardText(hero[0]))));
    assert.match(intro,/BB 過牌/);
    const [scene,key,,,side,combo]=lessonEquity(lesson);
    assert.deepEqual([scene,key,side,combo],[spectrum,focus,'0',hero[0]]);
    assert.equal(lesson.sections[0].followCombo,hero[0]);
  });

  if(nodeIds)test(id+' starts the replay at the BTN decision after the BB checks',()=>{
    const first=nodes[nodeIds[0]];
    assert.equal(first.actor,'BTN');
    assert.equal(first.board,sample.board);
    assert.deepEqual(first.line,[sample.line[0],'X','']);
    assert.ok(first.hands[focus]?.reach>0,focus);
  });
}

test('KKK with 55 versus QJ accounts for the last king putting quads on board',()=>{
  const lesson=familyLessons.find(l=>l.family==='trips');
  const explanation=lesson.sections[0].paragraphs[0];
  assert.ok(explanation.includes(boardText('Ks')));
  assert.match(explanation,/四條/);
  assert.match(explanation,/踢腳/);
});

test('each family tile previews the flop that opens the linked lesson',()=>{
  const el={querySelector:()=>({})};
  familyIndex(el);
  const tiles=Array.from(el.innerHTML.matchAll(/<a href="#family-(\w+)"[^>]*>(.*?)<\/a>/gs));
  assert.equal(tiles.length,familyLessons.length);
  for(const [,key,html] of tiles){
    const lesson=familyLessons.find(l=>l.family===key);
    const cards=html.match(/<div class="mini">(.*?)<\/div>/s)[1].replace(/<[^>]*>/g,'');
    assert.equal(cards,boardText(equity[lesson.spectrum].board),key);
  }
});

test('the BB lead report signals the change of depth, opener and decision before leaving it',()=>{
  const el={};
  renderFlops(el,null,['flop','50','UTG','bb','families','mono','bet']);
  const link=el.innerHTML.match(/href="#family-mono">([^<]+)</)[1];
  assert.match(link,/30bb/);
  assert.match(link,/BTN/);
  assert.match(link,/BB 過牌/);
});

test('every family introduction can reopen its hand on the same board with a different opponent, including the reading edition',async()=>{
  const {studyText}=await import('./study/documents.js');
  const {readingPage}=await import('./study/reader.js');
  const {neighbors}=await import('./study/catalog.js');
  const {toolIndex}=await import('./study/navigation.js');
  assert.ok(toolIndex().includes('href="#compare-flops"'));
  assert.ok(studyText('/study').includes('/study/compare-flops.md)'));
  for(const l of familyLessons){
    const path='/study/compare-flops/board/c30-BTN/'+l.family+'/ip/'+l.focus+'/'+l.sections[0].followCombo;
    const edition=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(edition.includes(path+'.md)'),path);
    assert.ok(readingPage(l,neighbors(l)).includes('href="'+path+'"'),path);
    assert.ok(studyText(path)?.includes(path+')'),path);
  }
});
