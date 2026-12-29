import {exampleId,aliases} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {library,neighbors} from './study/catalog.js';
import {advanced} from './study/browse.js';
import {readingPage,readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {thirdIds} from './study/third.js';
import {approachState} from './study/approach-model.js';
import {hijackCutoff} from './study/content/preflop/hijack-cutoff.js';
import {approachBoundaries} from './study/content/icm/approach-boundaries.js';
import {approachLastTenth} from './study/content/icm/approach-last-tenth.js';
import {approachShove} from './study/content/icm/approach-shove.js';
import {approachBlindReturn} from './study/content/icm/approach-blind-return.js';
import {blindFiveBet} from './study/content/icm/blind-five-bet.js';
import {cutoffReturn} from './study/content/icm/cutoff-return.js';
import {thirdFourbetLessons} from './study/content/icm/third-fourbet-lessons.js';

const prices=[
  ['UTG','BB','AQo'],['BTN','BB','ATs'],['LJ','back','KTs'],['BTN','back','A7o']
];

test('an extra tenth of a blind keeps the article, the three-way route and Markdown on the same seat and price',()=>{
  for(const [i,[seat,step,hand]] of prices.entries()){
    const l=approachLastTenth[i],id='fu-11588-'+seat+'-R9.9-'+step;
    const parts=['third','11588',seat+'-9.9-'+step,hand,'opener'];
    assert.deepEqual(l.thirdStudy?.split('/'),parts,l.id);
    assert.equal(thirdIds(parts)[0],id);
    assert.ok(l.nodeIds.includes(id));
    const md=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(md.includes('/study/spot/'+id));
    assert.ok(readingPage(l,neighbors(l)).includes('data-material="third"'));
  }
});

test('each topic has one learning path with the featured decision accessible in text and on the table',()=>{
  const blindResponses=[...approachBlindReturn,...blindFiveBet];
  for(const series of [hijackCutoff,approachBoundaries,approachLastTenth,approachShove,blindResponses,cutoffReturn,thirdFourbetLessons]){
    const first=series[0],route=series===hijackCutoff?'preflop':'icm';
    assert.ok(advanced(route).includes('#advanced/'+aliases[neighbors(first).chapter.key]),first.id);
    assert.deepEqual(neighbors(first).chapter.list.map(l=>l.id),series.map(l=>l.id));
    for(const l of series){
      assert.equal(library.filter(t=>t.id===l.id).length,1,l.id);
      const page=readingPage(l,neighbors(l)),md=studyText('/study/lesson/'+exampleId(l.id));
      assert.ok(page.includes('data-copy-article')||page.includes('reading-title'));
      assert.ok(md.includes(l.title),l.id);
      const visible=md.replace(/\]\(https?:\/\/[^)]+\)/g,']');
      assert.doesNotMatch(visible,/undefined|NaN|F-F-|R(?:AI|\d)|fu-\d+|od-\d+/,l.id);
      const {lesson}=readerData(l);
      if(l.approachStudy){
        const state=approachState(l.approachStudy.split('/'));
        assert.equal(state.hand,l.focus,l.id);
        assert.ok(lesson.nodeIds.includes(state.current.id),l.id);
        assert.ok(page.includes('data-material="approach"'));
      }
      if(l.thirdStudy){
        const ids=thirdIds(l.thirdStudy.split('/'));
        assert.ok(ids.length>0&&lesson.nodeIds.includes(ids[0]),l.id);
        assert.ok(page.includes('data-material="third"'));
      }
    }
  }
});
