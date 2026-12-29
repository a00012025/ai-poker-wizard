import {articleById as articles,exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {core,neighbors,articleById} from './study/catalog.js';
import {followUps} from './study/content/core/follow-ups.js';
import {readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';

test('each foundation has a short, distinct set of optional comparisons outside the core path',()=>{
  for(const slug of Object.keys(followUps))assert.equal(articleById.get('core-'+slug)?.kind,'core',slug);
  for(const lesson of core){
    const ids=neighbors(lesson).related.map(r=>r.lesson.id);
    assert.ok(ids.length>=1&&ids.length<=3,lesson.id+' links to '+ids.length+' comparisons');
    assert.equal(new Set(ids).size,ids.length,lesson.id);
    for(const id of ids)assert.equal(articleById.get(id).kind,'advanced',id);
  }
});

test('individual lessons on the same street or format point to their own comparison, after the primary next link',()=>{
  const targets={
    'rfi-sizing':'open-price','rfi-deep':'deep-width',
    'short-rfi-split':'jam-early-sixes','short-rfi-micro':'jam-small-eight',
    'field-cold-jack':'third-conditions-third-ace','field-four':'deep-reply-ace-king',
    'cold-button':'cold-quarter-kings','field-squeeze-eight':'third-conditions-eight',
    'field-squeeze-back':'squeeze-return-king-eight','defence-squeeze-cutoff':'squeeze-return-nines',
    'bvb-limp-kq':'limp-suited-wheel','bvb-reopen':'limp-six-half',
    'icm-bvb-preflop':'approach-blind-return-tens','bubble-short-blind':'approach-blind-return-short',
    'stage-fours':'jam-button-fours','bubble-pair-ladder':'approach-four-jacks',
    'final-four':'ft-four','final-blinds':'ft-blinds','final-short':'seat-threes',
    'pko-deep':'ko-button-fourbet','pko-final':'short-bounty-cover',
    'board-top-set':'deep-flat-straight','board-four-lead':'fourbet-position-aces',
    'final-button-edge':'seat-six','final-button-size':'seat-nine',
    'board-ace-king':'reraise-depth-wheel','defence-sb-jacks':'sb25-jack',
    'defence-sb-depth':'sb25-sevens','bb':'short-seats-eight','board-density':'deep-seats-hearts',
    'turn-raise-depth':'raised-turn-depth','turn-raise-seats':'raised-turn-queens',
  };
  for(const [slug,target] of Object.entries(targets)){
    const {lesson,parent,related:comparisons}=articles.get(exampleId('core-'+slug));
    const html=readingPage(lesson),text=studyText('/study/lesson/'+lesson.id);
    const ids=comparisons.map(r=>r.lesson.id);
    assert.ok(ids.includes(exampleId(target)),slug+' → '+target);
    for(const id of ids){
      assert.ok(articles.has(id));
      assert.ok(html.indexOf('class="next-read"')<html.indexOf('href="/study/lesson/'+id+'"'),id);
      assert.ok(text.includes('/study/lesson/'+id+'.md)'),id);
    }
    assert.ok(text.indexOf('/lesson/'+parent.id+'.md')<text.lastIndexOf('進階選讀'));
  }
});
