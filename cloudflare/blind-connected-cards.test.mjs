import test from 'node:test';
import assert from 'node:assert/strict';
import {riverOutcomes} from './study/runout.js';
import {boardText} from './study/notation.js';
import {suitDecision} from './study/suit-decisions.js';
import {connectedHearts} from './study/content/flop/blind-connected-hearts.js';
import {connectedJacks} from './study/content/flop/blind-connected-jacks.js';
import {connectedNines} from './study/content/flop/blind-connected-nines.js';
import {connectedTens} from './study/content/flop/blind-connected-tens.js';

const article=(group,slug)=>group.find(l=>l.id==='blind-connected-'+slug);
const text=s=>s.paragraphs.join(' ');

// Read the actual pair from the lesson so a change in seat, suit or turn
// cannot leave a passing example for two unrelated cards.
function paired(section,hero,villain){
  const {board,hands}=section.riverStudy;
  assert.ok(hands[0].includes(hero),hero);
  assert.ok(hands[1].includes(villain),villain);
  return riverOutcomes(board,hero,villain);
}

test('J97 against AT uses a new ace turn for a kicker comparison, never an ace river after the eight',()=>{
  const l=article(connectedJacks,'ace-six'),v='AhTh';
  const turn=card=>l.sections.find(s=>s.riverStudy?.board==='Jh9d7c'+card);
  const eight=turn('8s'),ace=turn('Ac');
  assert.ok(eight&&ace,'both alternative turns need a replay');
  const first=paired(eight,l.holding,v).find(r=>r.card==='Ac');
  const next=paired(ace,l.holding,v),blank=next.find(r=>r.card==='2d');
  assert.deepEqual([first.hero.category,first.villain.category,first.result],[1,4,-1]);
  assert.deepEqual([blank.hero.category,blank.villain.category,blank.result],[1,1,-1]);
  assert.equal(next.filter(r=>r.result===1).length,3);
  assert.equal(next.filter(r=>r.result===0).length,6);
  assert.ok(text(ace).includes(boardText('Ac'))&&text(ace).includes(boardText(v)));
});

test('J53 introduces the same two sixes that can lose to a flush even when the river gives them a set',()=>{
  const l=article(connectedHearts,'sixes');
  const section=l.sections.find(s=>s.riverStudy?.board==='Jd5h3h8c');
  const results=['8d7d','8h7h'].map(v=>paired(section,l.holding,v).find(r=>r.card==='6h'));
  assert.deepEqual(results.map(r=>[r.hero.category,r.villain.category,r.result]),[[3,1,1],[3,5,-1]]);
  const wins=paired(section,l.holding,'8h7h').filter(r=>r.result===1);
  assert.deepEqual(wins.map(r=>r.card),['6d']);
  assert.ok(text(section).includes(boardText(wins[0].card)), 'the only winning six against hearts');
  assert.ok(l.intro.includes(boardText(l.holding)),l.intro);
});

test('T87 two pair against AT has just two eights after the ace turn, and the last ace makes two boats',()=>{
  const section=article(connectedTens,'low-pair').sections.find(s=>s.riverStudy?.board==='Th8d7cAc');
  const rows=paired(section,'As8h','AhTs');
  const wins=rows.filter(r=>r.result===1).map(r=>r.card).sort();
  const aces=rows.filter(r=>r.card.startsWith('A'));
  assert.deepEqual(wins,['8c','8s']);
  assert.deepEqual(aces.map(r=>[r.card,r.hero.category,r.villain.category,r.result]),[['Ad',6,6,-1]]);
  for(const card of [...wins,aces[0].card])assert.ok(text(section).includes(boardText(card)),card);
});

test('973 distinguishes an immediate heart draw from the diamond backdoor in the opening question',()=>{
  const l=article(connectedNines,'eight-five');
  const section=l.sections.find(s=>s.riverStudy?.board==='9h7h3d6h');
  const turn=['8h5h','8d5d'].map(h=>paired(section,h,'KhTh'));
  assert.deepEqual(turn.map(r=>r.filter(x=>x.result===1).length),[44,0]);
  const q=l.question;
  assert.ok(q.includes(boardText('8h5h'))&&q.includes(boardText('8d5d')),q);
  assert.ok(q.indexOf(boardText('8h5h'))<q.indexOf('同花聽牌')&&q.indexOf('同花聽牌')<q.indexOf(boardText('8d5d')),q);
  assert.ok(q.indexOf('後門')>q.indexOf(boardText('8d5d')),q);
});

test('973 without a heart, only four of the six KJo combos ever call the 4bb bet',()=>{
  const l=article(connectedNines,'king-jack');
  const noHeart=['KdJc','KdJs','KcJd','KcJs','KsJc','KsJd'];
  const call=hand=>suitDecision(l.dealStudy.id,hand).freq[1];
  assert.deepEqual(noHeart.filter(h=>!call(h)),['KdJc','KdJs']);
  assert.match(l.feedback,/四組|4 組/);
});

test('T87 uses percentage points for the change between the two full-range defense rates',()=>{
  const section=article(connectedTens,'king-seven').sections[0];
  const [[,a],[,b]]=section.chart.rows;
  assert.ok(section.title.includes((a-b).toFixed(1)+' 個百分點'),section.title);
});

test('T87 holding 54 on a six, the river nine upgrades the board and wins for JT as well as J9',()=>{
  const l=article(connectedTens,'fifty-four');
  const section=l.sections.find(s=>s.riverStudy?.board==='Th8d7c6d');
  const made=paired(section,l.holding,'Jc9s'),draw=paired(section,l.holding,'JcTd');
  assert.ok(made.every(r=>r.result===-1));
  assert.deepEqual(draw.filter(r=>r.result!==1).map(r=>r.card).sort(),['9c','9d','9h','9s']);
  for(const rows of [made,draw]){
    const r=rows.find(r=>r.card==='9h');
    assert.deepEqual([r.hero.best[0],r.villain.best[0],r.result],['T','J',-1]);
  }
  assert.ok(text(section).includes(boardText('9h')),text(section));
  assert.ok(text(section).includes(boardText('JcTd')));
});
