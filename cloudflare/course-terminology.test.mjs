import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById,exampleId} from './study/course/library.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {toolIndex} from './study/navigation.js';
import {readingPage} from './study/reader.js';
import {strategyText} from './study/strategy-panel.js';

test('The study reader, figures and copied text use the agreed position, stack and action names',()=>{
  // Exclude URLs and serialized data. Search tags can still use their historical spellings.
  const seen=new Map();
  const check=(id,text)=>{
    const pattern=/按鈕(?=位|加到|拿|推|開池|棄牌|平跟|跟注)|小盲位|大盲位|盲位互打|後面還沒行動的人|多人底池|全桌碼量|有效碼量|平均碼量|cold 4bet|冷 ?4bet|跟全下|繼續遊戲|棄給加注/gi;
    for(const [word] of text.matchAll(pattern))if(!seen.has(word))seen.set(word,id);
  };
  const visible=html=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<[^>]+>/g,' ');
  check('tools',visible(toolIndex()));
  check('ICM 大盲面對全下的比較表',strategyText(['strategy','t12265','7','4','BB-CO-jam','AA','call']));
  for(const [id,entry] of articleById){
    const study=lessonStudy(entry.lesson);
    check(id,visible(readingPage(entry.lesson,entry,study)));
    check(id+'.md',articleText(entry,study));
  }
  assert.deepEqual(Object.fromEntries(seen),{});
});

test('Cold 4b remains searchable under the previous tag while the displayed label follows the glossary',()=>{
  for(const [id,tag,label] of [['moved-big-cold-king','冷 4bet','冷 4b'],['bubble-button-sixes','cold 4bet','Cold 4b']]){
    const entry=articleById.get(exampleId(id));
    assert.ok(entry.lesson.tags.includes(tag));
    assert.ok(articleText(entry).split(' · ').includes(label),id);
  }
});

test('Calling a shove is distinct from comparing a line against shoving or playing heads up with the shover',()=>{
  for(const id of ['field-squeeze-eights','blind-ten-king-jack-ten','cutoff-three-side','squeeze-quarter-last-king','defend-switch']){
    const entry=articleById.get(exampleId(id));
    assert.ok(entry,id);
    const copy=articleText(entry);
    assert.equal(/跟(?:注)?全下(?:相比|一樣|的人單挑|那家)|平跟注全下|加到 [\d.]+bb 跟注全下只差/.test(copy),false,id);
  }
});

test('Folds between an opener and a caller do not describe an unopened pot',()=>{
  for(const id of ['short-price-king-queen','short-return-five-last']){
    const copy=articleText(articleById.get(exampleId(id)));
    assert.equal(copy.includes('前面都棄牌到你'),false,id);
  }
});
