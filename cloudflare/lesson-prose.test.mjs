import {test} from 'node:test';
import assert from 'node:assert/strict';
import {library} from './study/catalog.js';

function prose(lesson){
  const {title,aim,tags,intro,question,feedback,sections,transfer,resolution,rule}=lesson;
  return [title,aim,...tags,intro,question,feedback,...sections.flatMap(
    ({title,paragraphs,chart})=>[title,...paragraphs,...(chart?[chart.label,chart.unit,chart.insight,...chart.rows.map(([name])=>name)]:[])]
  ),transfer,resolution,rule].filter(v=>typeof v==='string');
}

test('every lesson pairs its opening question with an explanation, application and conclusion',()=>{
  for(const lesson of library){
    for(const key of ['title','intro','question','feedback','transfer','resolution','rule']){
      assert.ok(lesson[key]?.trim(),lesson.id+' '+key);
    }
    assert.notEqual(lesson.question,lesson.feedback,lesson.id);
    assert.notEqual(lesson.transfer,lesson.resolution,lesson.id);
    for(const {chart} of lesson.sections){
      if(chart)assert.ok(chart.rows.length&&chart.rows.every(([name,v])=>name&&Number.isFinite(v)),lesson.id);
    }
  }
});

test('the lesson catalog carries no hidden multiple choice data',()=>{
  for(const lesson of library){
    assert.ok(!('options' in lesson || 'answer' in lesson),lesson.id);
  }
});

test('lesson copy and chart labels use table actions, seats and card suits the reader can follow',()=>{
  const internal=[
    /\b([a-z]{2,}(?: [a-z]+)*)（\1）/i,
    /\b(?:[FBCX]-[FBCXR]|RAI\b|R\d|(?:gametype|MTT(?:MRonly)?General|BUBBLE\d+PT|PCT\d+))/,
    /\b(?:[2-9TJQKA][shdc]){2,}/,
    /\b(?:UTG(?:\+1)?|LJ|HJ|CO|BTN|SB)-(?:UTG|LJ|HJ|CO|BTN|SB|BB)\b/,
    /\bpp\b|\bn\s*=\s*\d/
  ];
  const leaks=library.flatMap(l=>prose(l).filter(text=>internal.some(re=>re.test(text))).map(text=>[l.id,text]));
  assert.deepEqual(leaks,[]);
});
