import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/course/library.js';
import nodes from './study/data.js';
import {pct} from './study/frequency.js';

// The replay omits the quiz. A number used to draw a conclusion needs
// its inputs in the article itself, before readers reach that conclusion.
function opening(slug){
  const {lesson:{intro,sections}}=articleById.get(slug);
  return [intro,...sections[0].paragraphs].join(' ');
}

function includes(text,values,slug){
  for(const value of values)assert.ok(text.includes(value),slug+' 缺少 '+value);
}

for(const [slug,left,right] of [
  ['core-final-leader','f17213-UTG','f17214-CO'],
  ['case-core-final-short','f17467-CO','f17310-CO']
])test(slug+' 談換座前後的差異，讀者知道兩桌八人的座次',()=>{
  const text=opening(slug);
  const [a,b]=[left,right].map(id=>nodes[id].stacks.join('、')+'bb');
  includes(text,[a,b],slug);
  assert.ok(text.indexOf(a)<text.indexOf(b));
});

for(const [slug,id,cost] of [
  ['case-core-final-catch','t17636-BB-BTN-jam',14],
  ['case-core-final-defend','t17636-BB-UTG',1]
])test(slug+' 比較權益前先讓讀者算得出大盲跟注的籌碼門檻',()=>{
  const pot=nodes[id].pot+cost;
  includes(opening(slug),[cost+'bb',pot+'bb',(100*cost/pot).toFixed(1)+'%'],slug);
});

for(const [slug,id,cost,refund] of [
  ['return-bounty-refund','cold-11943-CO-jam-back',22,10],
  ['early-prize-cutoff-twos','k11580-BB-CO-jam',14,5]
])test(slug+' 對方推超過自己籌碼，只用能爭取的底池算門檻',()=>{
  const total=nodes[id].pot;
  const pot=total+cost-refund;
  includes(opening(slug),[total+'bb',cost+'bb',refund+'bb',pot+'bb',+(100*cost/pot).toFixed(2)+'%'],slug);
});

for(const [slug,a,b,code] of [
  ['bounty-lj-width','i25a-LJ','p25-LJ','R2'],
  ['bounty-lj-ten','i25a-BB-LJ','p25-BB-LJ','R7.5']
])test(slug+' 討論組合增減前，兩種賽制的整體頻率都有交代',()=>{
  includes(opening(slug),[a,b].map(id=>pct(id,a=>a.code===code)+'%'),slug);
});

test('ft-blinds 小盲整體都常 limp，標明 AA 在兩個階段的打法',()=>{
  const line=opening('ft-blinds');
  includes(line,[pct('i15-SB',a=>a.code==='C','AA')+'%','4.5bb'],'ft-blinds');
  assert.equal(pct('ift-SB',a=>a.code==='R4.5','AA'),100);
});

test('ft-size 比較三個碼量時，入池率包含開池和直接全下',()=>{
  const ids=['t17311-BTN','t17468-BTN','t17257-BTN'];
  includes(opening('ft-size'),ids.map(id=>pct(id,a=>a.code!=='F')+'%'),'ft-size');
});

for(const [slug,terms] of [
  ['case-ko-button-coverage',['36bb','34bb']],
  ['bubble-hunt-fours',['HJ','25bb']],
  ['endgame-table-blind-king',['LJ','35bb']],
  ['case-covered-final-limp-pair',['26bb','17bb']],
  ['covered-final-pair-return',['26bb','17bb']],
  ['ft-button-jack',['11bb','19bb','16bb']]
])test(slug+' 第一段比較兩桌時，交代換了哪個位置與碼量',()=>{
  includes(opening(slug),terms,slug);
});
