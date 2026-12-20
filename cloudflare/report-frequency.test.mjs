import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import reports from './study/matchups.json' with {type:'json'};
import flops from './study/flops-data.json' with {type:'json'};
import {lookup,matchups,reportTrend} from './study/matchups.js';
import {visualText} from './study/visual-text.js';
import {sliceStudy} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';

const m=lookup(reports,20,'3bet','LJ','BTN');
const state={depth:20,pot:'3bet',opener:'LJ',defender:'BTN',role:'ip',family:'pairHigh',metric:'bet'};
const md=(op,def,side)=>visualText(['report','20','3bet',op,def,side,'pairHigh']);
function decision(raise){
  const call='d20-LJ-BTN-3',parent=nodes[call].parent;
  const {data,index}=sliceStudy({'matchups.json':[m],'flops-data.json':flops,'nodes.json':{
    [call]:nodes[call],[parent]:raise(nodes[parent]),
  }});
  // A direct visit has no preflop menu and no family distribution loaded.
  return unpackStudy(data.slice(...index.matchups))['matchups.json'][0];
}

test('both actors see the rare 5bb action before reading how often BTN bets after a check',()=>{
  for(const role of ['oop','ip']){
    const el={};
    matchups(el,{...state,role});
    for(const doc of [el.innerHTML,md('LJ','BTN',role)]){
      assert.match(doc,/BTN.{0,18}5bb.{0,15}0\.0018%/);
      assert.match(doc,/全下.{0,10}7\.88%/);
      assert.match(doc,/A9s.{0,20}0\.02 組/);
      assert.doesNotMatch(doc,/0\.0018%[^。]*翻牌下注/);
    }
  }
});

test('a position trend calls out a very thin endpoint and the adjacent price stays separate',()=>{
  const trend=reportTrend(m,'ip','pairHigh','bet');
  assert.match(trend.context,/LJ.*0\.0018%/);
  assert.doesNotMatch(md('UTG','UTG+1','ip'),/0\.0018%/);
  const el={};
  matchups(el,{...state,depth:30,pot:'SRP'});
  assert.doesNotMatch(el.innerHTML,/class="report-caution"/);
});

test('the compact menu preserves the real price and never treats a missing class as zero',()=>{
  const all=decision(n=>n).$thinRaise;
  assert.equal(all.rate,0.000018);
  assert.equal(all.jam,0.078756);
  assert.equal(all.hand,'A9s');
  assert.equal(all.combos,.02);
  const partial=decision(n=>{
    const {AA,...hands}=n.hands;
    return {...n,hands};
  }).$thinRaise;
  assert.equal(partial.rate,all.rate);
  assert.ok(!partial.hand&&partial.combos==null);
  const wrong=decision(n=>({...n,actions:n.actions.map(a=>a.code==='R5'?{...a,code:'R6'}:a)}));
  assert.equal(wrong.$thinRaise,null);
});
