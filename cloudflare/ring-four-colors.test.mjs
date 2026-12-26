import assert from 'node:assert/strict';
import test from 'node:test';
import {actionColors} from './study/action-colors.js';
import {chartColor} from './study/chart-color.js';
import {ringFourGroups} from './study/content/flop/ring-four-groups.js';

const lessons=ringFourGroups.flatMap(g=>g.list);
const {call,fold,jam,raise}=actionColors;
function colors(slug,index,expected){
  const l=lessons.find(l=>l.id==='ring-four-'+slug);
  const chart=l.sections.at(index).chart;
  assert.deepEqual(chart.rows.map((_,i)=>chartColor(chart,i)),expected,l.id+' / '+index);
}

test('HJ fold, call and jam use separate colors',()=>{
  colors('missing-hijack',0,[fold,call,jam]);
  colors('missing-hijack',1,[call,jam,call,jam]);
  colors('missing-hijack',2,[raise,raise,raise,raise]);
  colors('missing-hijack',3,[call,call,call]);
  colors('missing-hijack',4,[call,call,call,call]);
});

test('shallow blind nonjam 4bets and jams use different colors',()=>{
  colors('rare-kings',0,[raise,jam,raise,jam]);
  colors('rare-kings',1,[raise,call,raise,call]);
});

test('preflop bar colors track the action taken at each step even when the unit is combos',()=>{
  for(const slug of ['shared-flush','two-flushes','last-king','second-heart']){
    colors(slug,0,[raise,call,raise,call]);
  }
  colors('ace-fills',0,[raise,call,raise,raise]);
  colors('seven-kicker',0,[call,call,call]);
  colors('high-straight',0,[raise,raise,raise,raise]);
});

test('the last bar for a checked-through flop is distinct from either first bet',()=>{
  for(const slug of ['order','turn-eight','kicker','fives','last-jack','lower-pair']){
    colors(slug,-1,[raise,raise,call]);
  }
  for(const slug of ['little-boat','ace-blocks','three-hearts','missed-queen','dry-nine','wet-two']){
    colors(slug,-1,[call,call,call,call]);
  }
  for(const i of [2,3,4])colors('both-check',i,[call,call,call,call]);
  for(const i of [0,3,4])colors('paired-denominator',i,[call,call,call,call]);
  colors('high-straight',2,[call,call,call,call]);
  colors('third-kicker',4,[call,call,call,call]);
  colors('heart-five',2,[call,call,call]);
  colors('dry-nine',0,[call,call,call,call]);
});

test('a decision can be colored next to neutral showdown equity, including a direct shove',()=>{
  colors('calls',1,[call,null,call,null]);
  colors('calls',2,[jam,jam,jam,jam]);
  colors('calls',3,[jam,jam,jam,jam]);
  colors('rare-kings',4,[null,null,raise,raise]);
  for(const slug of ['backdoor-king','similar-equity','club-eight','unblock-eights','heart-five','seven-rivers']){
    colors(slug,0,[null,null,raise,raise]);
  }
  colors('bottom-or-draw',0,[null,null,jam,jam]);
  colors('unblock-eights',2,[fold,fold,fold,fold]);
  for(const [slug,i] of [['dry',2],['boats',2],['nines',3],['broadway',0]]){
    colors(slug,i,[null,null,null,null]);
  }
});

test('the EV of each available action keeps its own color',()=>{
  for(const [slug,i] of [['backdoor-king',3],['third-kicker',3],['unblock-eights',4],['heart-five',4],['seven-rivers',4]]){
    colors(slug,i,[call,raise,call,raise]);
  }
  colors('club-eight',5,[raise,jam,raise,jam]);
  colors('bottom-or-draw',3,[raise,jam,raise,jam]);
  colors('high-straight',4,[call,jam,call,jam]);
  colors('rare-check',4,[call,raise,raise,jam]);
  colors('hidden-set',4,[call,raise,jam]);
});

test('HJ facing a small or large 3bet keeps jam separate from the smaller 4bet',()=>{
  colors('trapped-ten',0,[call,raise,jam,call,jam]);
  colors('trapped-ten',1,[raise,call,raise,call]);
});
