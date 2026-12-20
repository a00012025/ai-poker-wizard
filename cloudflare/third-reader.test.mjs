import test from 'node:test';
import assert from 'node:assert/strict';
import {collections,core,library,neighbors} from './study/catalog.js';
import {readerData,readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';
import {thirdIds} from './study/third.js';
import {thirdShortLessons} from './study/third-short-lessons.js';
import {thirdCoverLessons} from './study/third-cover-lessons.js';
import {thirdColdLessons} from './study/third-cold-lessons.js';
import {thirdStageLessons} from './study/third-stage-lessons.js';
import {thirdEighteen} from './study/third-eighteen.js';
import {thirdPkoLessons} from './study/third-pko-lessons.js';
import {thirdFinalLessons} from './study/third-final-lessons.js';
import {thirdFinalShort} from './study/third-final-short.js';
import {thirdFinalEven} from './study/third-final-even.js';

import {returnEven} from './study/return-even.js';
import {returnCover} from './study/return-cover.js';
import {returnBounty} from './study/return-bounty.js';
import {returnFinal} from './study/return-final.js';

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

test('the three-player studies are ordered advanced topics outside the five core chapters',()=>{
  for(const [title,series] of topics){
    const group=collections.find(section=>section.title===title);
    const topic=group.topics.find(t=>t.list.includes(series[0]));
    assert.ok(topic,title);
    assert.deepEqual(topic.list.map(l=>l.id),series.map(l=>l.id));
    for(const lesson of series){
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
    const article=studyText('/study/lesson/'+lesson.id);
    const comparison=studyText('/study/'+lesson.thirdStudy);
    const table=comparison.split('\n').filter(line=>line.startsWith('|')).join('\n');
    assert.ok(table&&article.includes(table),lesson.id);
    assert.ok(article.includes('https://ai-poker-wizard.app/study/'+lesson.thirdStudy+')'));
    assert.ok(article.includes('## '+comparison.slice(2,comparison.indexOf('\n'))));
    assert.equal(article.match(/^# /gm).length,1);
    assert.ok(article.includes(lesson.rule));
  }
});
