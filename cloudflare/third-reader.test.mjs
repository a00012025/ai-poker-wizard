import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {collections,core,library,neighbors} from './study/catalog.js';
import {readerData,readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';
import {thirdIds} from './study/third.js';
import {thirdShortLessons} from './study/content/preflop/third-short-lessons.js';
import {thirdCoverLessons} from './study/content/icm/third-cover-lessons.js';
import {thirdColdLessons} from './study/content/preflop/third-cold-lessons.js';
import {thirdStageLessons} from './study/content/icm/third-stage-lessons.js';
import {thirdEighteen} from './study/content/icm/third-eighteen.js';
import {thirdPkoLessons} from './study/content/pko/third-pko-lessons.js';
import {thirdFinalLessons} from './study/content/final/third-final-lessons.js';
import {thirdFinalShort} from './study/content/final/third-final-short.js';
import {thirdFinalEven} from './study/content/final/third-final-even.js';

import {returnEven} from './study/content/icm/return-even.js';
import {returnCover} from './study/content/icm/return-cover.js';
import {underGunAceQueen} from './study/content/icm/under-gun-ace-queen.js';
import {returnBounty} from './study/content/pko/return-bounty.js';
import {returnFinal} from './study/content/final/return-final.js';

const topics=[
  ['ICM 與賞金',returnEven],
  ['ICM 與賞金',returnCover],
  ['ICM 與賞金',returnBounty],
  ['ICM 與賞金',returnFinal],
  ['翻前決策',thirdShortLessons],
  ['翻前決策',thirdColdLessons],
  ['ICM 與賞金',thirdCoverLessons],
  ['ICM 與賞金',thirdStageLessons],
  ['ICM 與賞金',thirdEighteen],
  ['ICM 與賞金',thirdPkoLessons],
  ['ICM 與賞金',thirdFinalEven],
  ['ICM 與賞金',thirdFinalShort],
  ['ICM 與賞金',thirdFinalLessons],
];

test('three-player studies stay in order, with the UTG heads-up follow-up after the cover examples',()=>{
  for(const [title,series] of topics){
    const group=collections.find(section=>section.title===title);
    const topic=group.topics.find(t=>t.list.includes(series[0]));
    assert.ok(topic,title);
    const expected=series===returnCover?[...series,...underGunAceQueen]:series;
    assert.deepEqual(topic.list.map(l=>l.id),expected.map(l=>l.id));
    for(const lesson of expected){
      assert.equal(library.filter(l=>l.id===lesson.id).length,1);
      assert.ok(!core.includes(lesson));
      assert.equal(neighbors(lesson).chapter,topic);
    }
  }
});

test('the reader carries each exact hand and comparison into a single optional panel and article Markdown',()=>{
  for(const lesson of topics.flatMap(([,list])=>list)){
    const parts=lesson.thirdStudy.split('/');
    assert.equal(parts[3],lesson.focus);
    assert.equal(thirdIds(parts).length,2);
    const {lesson:payload}=readerData(lesson);
    assert.equal(payload.thirdStudy,lesson.thirdStudy);
    const html=readingPage(lesson,neighbors(lesson));
    assert.equal(html.match(/data-material="third"/g)?.length,1);
    assert.ok(html.includes('data-material="hands"'));
    const article=studyText('/study/lesson/'+exampleId(lesson.id));
    const comparison=studyText('/study/'+lesson.thirdStudy);
    const table=comparison.split('\n').filter(line=>line.startsWith('|')).join('\n');
    assert.ok(table&&article.includes(table),lesson.id);
    assert.ok(article.includes('https://ai-poker-wizard.app/study/'+lesson.thirdStudy+')'));
    assert.ok(article.includes('## '+comparison.slice(2,comparison.indexOf('\n'))));
    assert.equal(article.match(/^# /gm).length,1);
    assert.ok(article.includes(lesson.rule));
  }
});
