import assert from 'node:assert/strict';
import test from 'node:test';
import {familyGuides} from './study/content/core/family-guides.js';
import {classify} from './study/board.js';
import {families} from './study/flops.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {suitDecision} from './study/suit-decisions.js';
import {readingPage} from './study/reader.js';
import {neighbors} from './study/catalog.js';
import {articleText} from './study/documents.js';

test('each report family has a heads-up example, with the reader tracing a playable hand on the opening flop',()=>{
  const coverage=new Set();
  for(const lesson of familyGuides){
    const {id,combo}=lesson.dealStudy;
    const {actor,board}=nodes[id];
    const study=lessonStudy(lesson);
    assert.equal(lesson.matchup.family,classify(board.match(/../g)),id);
    assert.equal(study.controls.nodeIds[0],id);
    assert.ok(suitDecision(id,combo)?.reach>0,id);
    assert.ok(jointDeal(id).find(p=>p.pos===actor).rows.some(r=>r.combo===combo&&r.p>0),id);
    for(const [i,node] of lesson.nodeIds.entries()){
      const n=nodes[node];
      assert.equal(n.mode,'ChipEV',node);
      assert.equal(jointDeal(node).length,2,node);
      assert.ok(n.hands[study.controls.examples[i]]?.reach>0,node);
      coverage.add(classify(n.board.match(/../g)));
    }
  }
  assert.deepEqual(coverage,new Set(Object.keys(families)));
});

test('the illustrated decisions and their values reach both publication formats',()=>{
  for(const lesson of familyGuides){
    const entry=neighbors(lesson);
    const html=readingPage(lesson,entry),markdown=articleText(entry);
    for(const {chart} of lesson.sections){
      for(const [label,value] of chart.rows){
        assert.ok(Number.isFinite(value),label);
        assert.ok(html.includes('title="'+value+chart.unit+'"'),lesson.id+' '+label);
        assert.ok(markdown.includes(label+'　'+value+chart.unit),lesson.id+' '+label);
      }
    }
  }
});

function values(slug){
  const lesson=familyGuides.find(l=>l.id==='core-board-'+slug);
  return lesson.sections.map(s=>s.chart.rows.map(([,value])=>value));
}

test('the BB 3bet report picks 222, while AA on KKK has higher equity against a raise than a call',()=>{
  const [bets,quads,houses,replies]=values('fourth-king');
  assert.deepEqual(bets,[70.37,70.85,24.38,18.1]);
  assert.deepEqual(quads,[5.72,7.86]);
  assert.deepEqual(houses,[7.43,2.75,20.96,30.29]);
  assert.deepEqual(replies,[86.81,99.17]);
});

test('spade A6 switches from raising QQ6 to bluff-catching J88, where an LJ bet makes the call lose money',()=>{
  const [,,responses,made,net]=values('six-on-pairs');
  assert.deepEqual(responses,[30.7,69.3,98.6,1.3]);
  assert.deepEqual(made,[33.68,41.41]);
  assert.deepEqual(net,[.079,-.116]);
});

test('QJ removes fewer BTN flushes than AQ, and the cold caller can flat the nut flush',()=>{
  const [,queen,combos,,calls]=values('queen-flush');
  assert.deepEqual(queen,[33.72,43.7,92.63,7.9]);
  assert.deepEqual(combos,[11.77,6.83,6.78,0]);
  assert.deepEqual(calls,[99.8,98.7,78.9]);
});

test('LJ faces more straights on T87 than 765, but the BB folds more often against a 3.15bb bet',()=>{
  const [,straights,weak,replies,bets]=values('straight-gaps');
  assert.deepEqual(straights,[24,17.54,32,32,16,16]);
  assert.deepEqual(weak,[20.19,27.57,37.2]);
  assert.deepEqual(replies,[32.72,57.26,10.03,44.05,41.51,14.44]);
  assert.deepEqual(bets,[20.9,72,90.4]);
});

test('on A64, the heart king blocks checked flush draws and changes the split between two small bets',()=>{
  const [,draws,combos,calls,bets]=values('heart-kicker');
  assert.deepEqual(draws,[11.99,2.94]);
  assert.deepEqual(combos,[11.93,18.91]);
  assert.deepEqual(calls,[93.7,3.5,76.8,100]);
  assert.deepEqual(bets,[52.6,16.4,35.3,63.2]);
});

test('on KT5 the cold caller has no AK, and heart Q9 retains more equity when raised than spade QJ',()=>{
  const [,flat,,replies,bets]=values('two-high-cards');
  assert.deepEqual(flat,[0,4,1.77,3.31]);
  assert.deepEqual(replies,[37.05,31.43,47.74,42.47,58.71,50.75]);
  assert.deepEqual(bets,[11.7,42.1,68.9,61.7]);
});

test('on 973 the top set removes most one-pair nines and never takes the 6bb line',()=>{
  const [,suits,calls,targets,equities]=values('scattered-nines');
  assert.deepEqual(suits,[0,4,.8,4]);
  assert.deepEqual(calls,[0,80.3,100,100]);
  assert.deepEqual(targets,[73.27,26.28,72.87]);
  const key='c30-SB-9h7h3d';
  const i=nodes[key].actions.findIndex(a=>a.code==='R6');
  assert.equal(suitDecision(key,'9s9c').freq[i],0);
  assert.deepEqual(equities,[32.37,74.19]);
});

test('on 973 facing 6bb K9 of spades only raises, while A9 of diamonds sometimes calls',()=>{
  const lesson=familyGuides.find(l=>l.id.endsWith('scattered-nines'));
  const id='c30-SB-9h7h3d-vs-R6';
  const i=nodes[id].actions.findIndex(a=>a.code==='C');
  const text=lesson.sections[3].paragraphs.join('');
  for(const [hand,shown,call] of [['Ks9s','K♠️9♠️',0],['Ad9d','A🔷9🔷',.521]]){
    const x=suitDecision(id,hand);
    assert.equal(x.reach,1);
    assert.equal(x.freq[i],call);
    const sentence=text.split('。').find(s=>s.includes(shown));
    assert.match(sentence,/跟注/);
    assert.equal(Number(sentence.match(/(\d+(?:\.\d+)?)%/)?.[1]),+(100*call).toFixed(1));
  }
});
