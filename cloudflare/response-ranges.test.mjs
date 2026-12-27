import assert from 'node:assert/strict';
import test from 'node:test';
import {responseRanges} from './study/content/core/response-ranges.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {planReplay} from './study/replay-motion.js';
import {readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';

function rows(slug){
  const lesson=responseRanges.find(l=>l.id==='core-structure-'+slug);
  assert.ok(lesson,'Missing range comparison '+slug);
  return lesson.sections.map(({chart})=>chart.rows.map(([,v])=>v));
}

test('the last button shoves are a mix of three families, not the very strongest pairs',()=>{
  const [volume,pairs,split,remaining,equity,price,deep]=rows('button-shift');
  assert.deepEqual(volume,[162.04,97.96,39.13,.26]);
  assert.deepEqual(pairs,[0,23.01,8.13]);
  assert.deepEqual(split,[-.067,.045,.079,.105,0]);
  assert.deepEqual(remaining,[6.21,20.88,12.04]);
  assert.deepEqual(equity,[43.31,43.28,43.99]);
  assert.deepEqual(price,[.615,-.001,-.122]);
  assert.deepEqual(deep,[15.7,20.16,0,15.93]);
});

test('the extra 6.9bb bets straddle the middle suited aces left behind to flat',()=>{
  const [count,suited,flat,block,raise,versus,facesJam,calls,shove]=rows('button-polar');
  assert.deepEqual(count,[4.19,13.56,14.12]);
  assert.deepEqual(suited,[7.55,0,7.9]);
  assert.deepEqual(flat,[.588,-.064,.443]);
  assert.deepEqual(block,[37.52,37.74,37.47]);
  assert.deepEqual(raise,[5.345,.866,-1.773]);
  assert.deepEqual(versus,[48.4,47.79,36.22,38.06]);
  assert.deepEqual(facesJam,[33.04,37.23,37.92,26.57]);
  const after='after50-CO-BTN-CO';
  assert.ok(responseRanges.find(l=>l.id==='core-structure-button-polar').nodeIds.includes(after));
  assert.equal(nodes[after].pot+35,102.5);
  const {AJo,'66':sixes}=nodes[after].hands;
  assert.equal(AJo.reach,3.912);
  assert.equal(AJo.ev[0],AJo.ev[1]);
  assert.equal(+(sixes.ev[1]-sixes.ev[0]).toFixed(3),3.099);
  assert.deepEqual(calls,[0,8.59,100,100]);
  assert.deepEqual(shove,[6.719,-4.151,-6.288]);
});

test('splitting out small raises from jams explains how the small blind collects from QJs',()=>{
  const [sizes,strong,middle,bonus,opener,paid,back]=rows('small-pairs');
  assert.deepEqual(sizes,[35.82,193.13,107.24,88.8]);
  assert.deepEqual(strong,[11.22,24,23.88]);
  assert.deepEqual(middle,[23.4,20.67,10.22]);
  assert.deepEqual(bonus,[.304,.093,0,-.002]);
  assert.deepEqual(opener,[1.041,-1.022,.66,-1.26]);
  assert.deepEqual(paid,[68.32,65.91,61.17,54.52]);
  assert.deepEqual(back,[14.017,11.676,1.663,-.678]);
  const facing=nodes['d30-CO-SB-4jam'].hands;
  assert.equal(facing.TT.reach,3.336);
  assert.equal(facing['99'],undefined);
});

test('similar 3bet rates in the small blind conceal a reversal in suited and offsuit hands',()=>{
  const [total,shift,aces,connected,flats,cost,callFourBet]=rows('small-depth');
  assert.deepEqual(total,[11.23,11.93,11.65]);
  assert.deepEqual(shift,[27.68,78.84,75.76,41.64]);
  assert.deepEqual(aces,[21.3,.9,0]);
  assert.deepEqual(connected,[2.3,10.02,12.22]);
  assert.deepEqual(flats,[36.77,42.14,46.03]);
  assert.deepEqual(cost,[.001,-.23,-.146,.052]);
  assert.deepEqual(callFourBet,[-.001,.048,.441,.384]);
});

test('the big blind adds mostly offsuit jams and extracts value against later calls with ATo',()=>{
  const [shoves,total,folds,called,ev,paid,kings]=rows('big-shoves');
  assert.deepEqual(shoves,[.66,7.64,11.62]);
  assert.deepEqual(total,[5.31,1.1,46.32]);
  assert.deepEqual(folds,[73.45,72.63,72.45]);
  assert.deepEqual(called,[29.61,37.58,43.41]);
  assert.deepEqual(ev,[-.278,-.051,.256]);
  assert.deepEqual(paid,[10.78,7.91,7.67]);
  assert.deepEqual(kings,[100,0,0,100]);
});

test('JJ faces much more favourable calls against the button but some strong hands still flat',()=>{
  const [total,middle,linear,call,profit,ak,pressure]=rows('big-deep');
  assert.deepEqual(total,[4.86,10.3,14.95]);
  assert.deepEqual(middle,[.33,6.06,12.75]);
  assert.deepEqual(linear,[100,62.5,34.5,15.5]);
  assert.deepEqual(call,[13.05,14.79,6.93,22.65]);
  assert.deepEqual(profit,[-.001,.129,1.052]);
  assert.deepEqual(ak,[0,.548,1.081]);
  assert.deepEqual(pressure,[-3.008,.002,-.002]);
});

test('each range comparison opens on the specified holding and exports every chart',()=>{
  for(const l of responseRanges){
    const study=lessonStudy(l);
    const {examples,nodeIds}=study.controls;
    assert.equal(examples[0],l.focus,l.id);
    const chapter={name:'對稱碼量翻前',list:[l]};
    const context={lesson:l,kind:'core',chapter,unit:chapter,chapterNumber:1,number:1,related:[]};
    const html=readingPage(l,context,study),md=articleText(context,study);
    for(const [i,key] of nodeIds.entries()){
      const n=nodes[key];
      assert.ok(n.mode==='ChipEV'&&n.street==='preflop'&&new Set(n.stacks).size===1,key);
      const final=planReplay(n).steps.at(-1);
      assert.equal(final.actor,n.actor,key);
      assert.equal(final.pot,n.pot,key);
      assert.ok(n.hands[examples[i]]?.reach>0,key+' '+examples[i]);
      assert.ok(md.includes('/spot/'+key+'/'+examples[i]+'.md'),key);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(paragraphs[chart.after],chart.label);
      assert.ok(md.includes(chart.insight)&&html.includes(chart.insight),chart.label);
      for(const [label,value] of chart.rows){
        assert.ok(html.includes('title="'+value+chart.unit+'"'),label);
        assert.ok(md.includes(label+'　'+value+chart.unit),label);
      }
    }
  }
});
