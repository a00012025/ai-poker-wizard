import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {chipBook} from './study/opening-strategy.js';
import {lessonExample} from './study/learning.js';
import {opposition} from './study/opposition.js';
import {rfiLessons} from './study/content/core/rfi-lessons.js';

const lesson=id=>rfiLessons.find(l=>l.id==='core-'+id);
function equity(id,hand,action) {
  const group=opposition(nodes[id],hand).find(g=>g.code===action);
  return +(100*group.eq).toFixed(2);
}

test('the opening lesson hands reach their own replay, chart and comparison tree',()=>{
  const coverage={multi:new Set(),single:new Set()};
  const seats=new Set();
  for(const l of rfiLessons){
    const {seat,depth,hand}=l.openingStudy;
    assert.equal(l.focus,hand);
    assert.equal(l.nodeIds[0],'c'+depth+'-'+seat);
    assert.equal(l.topic,depth<=25?'short_rfi':'rfi');
    const group=l.nodeIds.map(id=>nodes[id]);
    const example=lessonExample(l,group);
    for(const n of group){
      assert.equal(n.mode,'ChipEV');
      assert.ok(n.stacks.every(v=>v===n.depth));
      assert.ok(n.hands[example(n)]?.reach>0,l.id+' '+n.actor);
      if(n.line[0].split('-').every(act=>!act||act==='F')){
        seats.add(n.actor);
        coverage[chipBook(n)].add(n.depth);
        assert.ok(!n.actions.some(a=>a.code==='C'));
      }
    }
    for(const {chart,paragraphs} of l.sections){
      if(!chart)continue;
      assert.ok(chart.after<paragraphs.length&&chart.insight);
      assert.ok(chart.rows.length>1&&chart.rows.length<=5);
      for(const [,value] of chart.rows)assert.ok(Number.isFinite(value));
    }
  }
  assert.deepEqual([...seats].sort(),['BTN','CO','HJ','LJ','UTG','UTG+1']);
  assert.deepEqual([...coverage.multi].sort((a,b)=>a-b),[2,3,4,5,6,7,8,9,10,12,14,17,20,25,30,35,40,50,60,80,100]);
  assert.deepEqual([...coverage.single].sort((a,b)=>a-b),[26,28,30,32,38]);
});

test('87s gains over folding to the BTN, loses against the BB, despite similar showdown equity',()=>{
  const {feedback,sections}=lesson('rfi-early');
  assert.deepEqual(sections[0].chart.rows,[['UTG',3],['UTG+1',100],['LJ',100]]);
  const hand=nodes['c30-UTG+1'].hands['87s'];
  const perOpen=+(hand.ev[1]-hand.ev[0]).toFixed(3);
  assert.equal(perOpen,.002);
  assert.equal(sections[1].chart.rows[0][1],perOpen);
  assert.equal(Number(feedback.match(/(\d+\.\d+)bb/)[1]),perOpen);
  assert.deepEqual(sections[3].chart.rows,[['BTN · 87s',.194],['BTN · ATo',-.039],['BB · 87s',-.224],['BB · ATo',0]]);
  assert.deepEqual(['d30-UTG+1-BTN-2','c30-BB-UTG+1'].map((id,i)=>equity(id,'87s',i?'R8.2':'R6.3')),[33.38,33.75]);
});

const values=(id,i)=>lesson(id).sections[i].chart.rows.map(([,v])=>v);

test('HJ can prefer JTo to K9o even when the latter has more equity versus both flatting ranges',()=>{
  assert.deepEqual(values('rfi-middle',0),[0,-.028,.08,0]);
  assert.deepEqual(values('rfi-middle',1),[41.5,44.02,53.16,57.69]);
  assert.deepEqual(values('rfi-middle',3),[-.374,.539,-.903,.072]);
});

test('isolating the BB is a different branch from winning without a flop',()=>{
  assert.deepEqual(values('rfi-late',1),[10.86,10.96,34.61,46.59]);
  assert.deepEqual(values('rfi-late',2),[36.68,48.22,49.08]);
  assert.deepEqual(values('rfi-late',3),[-.918,.121]);
  assert.equal(equity('c30-BB-BTN','T8o','R8.2'),35.77);
});

test('a deeper button adds offsuit combinations while UTG removes them, with mixed weights',()=>{
  assert.deepEqual(values('rfi-deep',0),[19.06,16.48,51.04,55.45,55.92]);
  assert.deepEqual(values('rfi-deep',1),[82.86,56.88,361.56,401.82]);
  assert.deepEqual(values('rfi-deep',4),[.059,.343,2.674,2.199]);
});

test('the net 30bb CO change hides combinations added to the narrower opening range',()=>{
  assert.deepEqual(values('rfi-sizing',0),[13.5,100,100,0]);
  // Count the weight added within a mixed hand, including 3.46 combos of 54s.
  assert.deepEqual(values('rfi-sizing',1),[16.74,5.61,11.13]);
});

test('44 mixes a shove with a small 3bet in one book and a flat in the other',()=>{
  const replies=['c30-BB-CO','ap-7979-CO-BB-R2'];
  assert.deepEqual(replies.map(id=>nodes[id].parent),['c30-CO','f7979-CO']);
  assert.deepEqual(values('rfi-sizing',3),[0,14,86,78.03,21.97]);
  assert.deepEqual(values('rfi-sizing',4),[.137,.138,-.14726,-.00376]);
  assert.deepEqual(values('rfi-sizing',5),[-.289,-.0917]);
});

test('a winning jam can be worse than opening small, and some hands never reach a response node',()=>{
  assert.deepEqual(values('short-rfi-wheel',0),[-.157,-.042,.048,.06,.03]);
  assert.deepEqual(values('short-rfi-wheel',2),[14.41,14.33,16.49]);
  assert.deepEqual(values('short-rfi-wheel',3),[39.07,35.49,35.8]);
  assert.deepEqual(values('short-rfi-wheel',4),[-.678,-.553,.002,.619]);
  assert.equal(nodes['br-c17-BB-CO-RAI'].hands.A5s,undefined);
});

test('K9s and KTs belong to different sizes, and the BB can shove A5s but fold to a shove',()=>{
  assert.deepEqual(values('short-rfi-split',1),[-.028,.125,.126,.001]);
  assert.deepEqual(values('short-rfi-split',2),[35.77,37.1,38.59,41.63]);
  assert.deepEqual(values('short-rfi-split',3),[100,0,100,0]);
  assert.deepEqual(values('short-rfi-split',4),[-.674,-.112,5.037,11.648]);
});

test('65s peaks at 8bb as Q8o loses favourable calls from the BB',()=>{
  assert.deepEqual(values('short-rfi-connectors',0),[-.048,-.025,.003,-.032,-.096]);
  assert.deepEqual(values('short-rfi-connectors',1),[46,39.78,34.84,32.13,30.62]);
  assert.deepEqual(values('short-rfi-connectors',3),[39.15,39.8,38.64,36.07]);
  assert.deepEqual(values('short-rfi-connectors',4),[.327,-.083,.398,-.028]);
});

test('an open shove and a priced-in BB call are separate decisions even when both involve 2bb',()=>{
  assert.deepEqual(values('short-rfi-micro',0),[100,96.37,73.83,55.24]);
  assert.deepEqual(values('short-rfi-micro',1),[.409,-.05,-.506,-.927]);
  assert.deepEqual(values('short-rfi-micro',2),[.002,-.046,-.06,-.101,-.116]);
  assert.deepEqual(values('short-rfi-micro',4),[.216,.106,.003,-.042]);
});

test('when the seat changes, replay the relevant reply hand from the same opening tree',()=>{
  for(const [id,parent,reply,hand] of [
    ['rfi-early','c30-UTG+1','d30-UTG+1-BTN-2','KTo'],
    ['rfi-middle','c30-HJ','d30-HJ-BTN-2','A9o'],
    ['rfi-late','c30-CO','d30-CO-BTN-2','T7o'],
    ['rfi-late','c30-BTN','c30-BB-BTN','T7o'],
    ['rfi-sizing','ap-7979-CO-BB-R2','fu-7979-CO-BB-RAI','66'],
    ['short-rfi-wheel','c17-CO','d17-CO-BB-2jam','A7o'],
    ['short-rfi-split','c12-UTG','c12-BB-UTG','A5s'],
    ['short-rfi-connectors','d10-BTN-SB-2jam','x-MTTMRonlyGeneral-10.0-F-F-F-F-F-RAI-C','65s'],
    ['short-rfi-micro','c3-BTN','c3-BB-BTN','72o']
  ]){
    const l=lesson(id);
    assert.ok(l.nodeIds.includes(parent)&&l.nodeIds.includes(reply),id);
    assert.equal(nodes[reply].parent,parent);
    assert.equal(lessonExample(l,l.nodeIds.map(k=>nodes[k]))(nodes[reply]),hand);
  }
});

test('less frequent 40bb BB shoves remove a valuable calling spot for 88 but not 22',()=>{
  const id='br-c40-BB-BTN-RAI';
  assert.ok(lesson('rfi-deep').nodeIds.includes(id));
  const reply=nodes[id];
  assert.equal(reply.parent,'c40-BB-BTN');
  assert.deepEqual(reply.actions.map(a=>a.code),['F','C']);
  assert.deepEqual(['22','88'].map(h=>{
    const [fold,call]=reply.hands[h].ev;
    return +(call-fold).toFixed(3);
  }),[-7.761,15.672]);
  assert.equal(nodes[reply.parent].hands['77'].freq.at(-1),1);
});
