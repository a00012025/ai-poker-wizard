import assert from 'node:assert/strict';
import test from 'node:test';
import {payout} from './study/content/pko/payout.js';
import {coverageLessons} from './study/content/final/coverage-lessons.js';
import {rotationLessons} from './study/content/final/rotation-lessons.js';
import {shortBountyLessons} from './study/content/pko/short-bounty-lessons.js';
import {bountyCourse} from './study/content/pko/bounty-course.js';
import {knockoutCourse} from './study/content/pko/knockout-course.js';
import {equalKnockouts} from './study/content/pko/knockout-equal.js';
import {knockoutPatterns} from './study/content/pko/knockout-patterns.js';
import nodes from './study/data.js';
import {gap,pct} from './study/frequency.js';
import {opposition} from './study/opposition.js';

const articles=[...payout,...bountyCourse,...knockoutCourse,...equalKnockouts,...knockoutPatterns,
  ...coverageLessons,...rotationLessons,...shortBountyLessons];
function evidence(id,...tokens){
  const sections=articles.find(l=>l.id===id).sections;
  const found=sections.flatMap(s=>s.paragraphs).some(p=>tokens.every(t=>p.includes(t)));
  assert.ok(found,id+' · '+tokens.join(' '));
}
const frequency=(id,hand,code)=>pct(id,a=>a.code===code,hand)+'%';
function equity(id,hand,code){
  const branch=opposition(nodes[id],hand).find(g=>g.code===code);
  assert.ok(branch?.weight>0);
  return (100*branch.eq).toFixed(2)+'%';
}

// Check the cited branch against the table, including which player has
// already acted. A similar-looking direct shove can have the opposite result.
for(const [lesson,id,hand,action,other] of [
  ['pko-cover','p25-BB-CO','96o','C','44'],
  ['pko-target','p25-BB-UTG','96o','C','A9o'],
  ['bubble-pairs','i15-BTN-BB3','KQo','C','T9s'],
  ['ft-blinds','ift-BB-SB','AJo','R30','AA'],
  ['bounty-lj-width','p25-BB-LJ','K5o','C','KJo'],
  ['bounty-hj-ace','k17138-HJ','33','R2','76s'],
  ['bounty-sb-jack','sqp25-BTN-SB-BB','T9s','R34','KQo'],
  ['bounty-squeeze-ace','sqp25-BTN-SB-BB-jam','77','C','66'],
]){
  test(lesson+' identifies the concrete response by '+nodes[id].actor+' with '+hand,()=>{
    const n=nodes[id];
    assert.ok(n.hands[hand].reach>0);
    evidence(lesson,hand,other,frequency(id,hand,action));
  });
}
for(const [lesson,id,action,first,second] of [
  ['icm-price','ift-UTG','R2','Q9o','KJo'],
  ['bounty-lj-ten','p25-LJ','R2','TT','99'],
  ['ko-bubble-ace','k11969-BTN','R15','A5s','A2s'],
  ['bounty-blind-king','bp25-C-R3.25','R34','KQs','KQo'],
]){
  test(lesson+' conditions both equity estimates on '+id+' '+action,()=>{
    evidence(lesson,first,second,equity(id,first,action),equity(id,second,action));
  });
}

test('at 152 remaining only a model still missing opening hands needs the 5-point grid caveat',()=>{
  for(const [id,seat] of [['ko-bubble-ace','BTN'],['ko-bubble-jack','SB']]){
    const paragraphs=articles.find(l=>l.id===id).sections[1].paragraphs;
    const note=paragraphs.find(p=>p.includes('169'));
    assert.ok(note,id);
    assert.equal(Object.keys(nodes['t11601-'+seat].hands).length,169);
    const partial=Object.keys(nodes['k11969-'+seat].hands).length<169;
    assert.equal(/PKO.*5 個百分點/.test(note),partial);
  }
});

test('a hand that could pay off 55 ceases to open altogether at 160 remaining',()=>{
  assert.equal(frequency('k11964-CO','44','R2'),'0%');
  evidence('bounty-co-pairs','44','55',String(gap('k11964-CO','44','F','R2')));
});

for(const [lesson,id,first,next,second,hand] of [
  ['ko-equal-start','k3254-BB-UTG','C','k3254-BB-UTG','R11.02','22'],
  ['ko-big-blind-calls','k11587-SB','R10','k11587-BTN','R15','98s'],
]){
  test(lesson+' uses the correct opposing ranges when the price changes',()=>{
    evidence(lesson,hand,equity(id,hand,first),equity(next,hand,second));
  });
}
test('the 20bb button sees a better showdown price than its actual tournament call threshold',()=>{
  const id='k3226-BB-BTN';
  evidence('ko-equal-small','44','55',equity(id,'44','RAI'),equity(id,'55','RAI'));
  assert.ok(gap('k3226-BTN-BB3-jam','44','C','F')<0);
});
test('holding two high cards removes very different portions of the button folds and calls',()=>{
  evidence('ko-equal-king','A9o','KJo',frequency('k3226-BTN-BB3-jam','A9o','C'));
  assert.equal(frequency('k3226-BTN-BB3-jam','KJo','F'),'100%');
});
test('66 and ATo are on both sides of the 30bb calling decision, but stay against 7.5bb',()=>{
  const id='k3185-BTN-BB3-jam';
  evidence('ko-equal-thirty','ATo','66',frequency(id,'ATo','C'),frequency(id,'66','C'));
  for(const hand of ['ATo','66'])assert.equal(frequency('k3185-BTN-BB3',hand,'C'),'100%');
});
test('the short big blind can still turn a pair into a reshove when BTN elects to minraise',()=>{
  evidence('ko-button-coverage','66','KJo',frequency('k11969-BB-BTN-jam','KJo','C'));
  assert.ok(pct('k11969-BB-BTN',a=>a.code==='R15','66')>99);
});

test('Q9o puts top-pair candidates under different pressure from BTN and SB',()=>{
  evidence('ko-bubble-open','QJs','QJo',frequency('k11969-BB-BTN-jam','QJs','C'));
  assert.equal(frequency('k11969-BB-BTN-jam','QJo','C'),'0%');
  assert.equal(frequency('k11969-BB-SB-jam','QJo','C'),'100%');
});
test('the 8bb big blind range is known before either button four-bet',()=>{
  const id='k10088-BB-BTN';
  evidence('ko-button-fourbet','TT','QQ',equity(id,'TT','R8'),equity(id,'QQ','R8'));
  assert.equal(frequency(id,'KQo','R8'),'0%');
});
test('the big blind switches from a flat to an effective jam with JTs when the opener changes',()=>{
  assert.equal(frequency('k11943-BB-HJ','JTs','C'),'100%');
  assert.equal(frequency('k11943-BB-CO','JTs','R24'),'100%');
  evidence('ko-cutoff','JTs','HJ',String(gap('k11943-BB-HJ','JTs','C','R34')));
});
test('A5s does not remove a single shoving AA or AKs at 152 remaining',()=>{
  const id='k11969-BTN';
  for(const k of ['AA','AKs','66'])assert.equal(frequency(id,k,'R15'),'0%');
  for(const k of ['22','33','44','55'])assert.equal(frequency(id,k,'R15'),'100%');
  evidence('ko-bubble-ace','A5s','A2s',equity(id,'A5s','R15'),equity(id,'A2s','R15'));
});
test('each extra pip in the big blind changes the matchup with a shoving A9o',()=>{
  const id='k11969-SB';
  const match=hero=>opposition(nodes[id],hero).find(g=>g.code==='R10').kept.find(k=>k.name==='A9o');
  assert.deepEqual([match('JTs').w,match('T9s').w],[12,9]);
  evidence('ko-bubble-jack','A9o','JTs','T9s',...['JTs','T9s'].map(k=>(100*match(k).eq).toFixed(1)+'%'));
});
test('some of the same second-best kings pay now or check behind the limp',()=>{
  evidence('ko-bubble-blinds','AA','KJo',frequency('k11943-BB-SB','KJo','C'),frequency('k11943-BB-limp','KJo','X'));
});
test('a final-table 99 faces different ranges in two equally large all-in pots',()=>{
  evidence('ko-final-open','99',equity('k17128-BB-BTN','99','R15'),equity('k17128-BB-BTN-jam','99','C'));
});
test('the last 54s comparison keeps the big blind reach after 3betting, not the opener reach',()=>{
  const id='k17138-BB-BTN4',jam=id+'-jam';
  assert.equal(frequency(id,'54s','R32'),'100%');
  assert.equal(frequency(jam,'54s','F'),'100%');
  assert.equal(nodes[id].hands['54s'].reach,nodes[jam].hands['54s'].reach);
  evidence('ko-final-close','54s',frequency('k17138-BB-BTN','54s','R8'),nodes[id].hands['54s'].reach.toFixed(2));
});

test('the two-fold calculation conditions the second action on BTN having already folded',()=>{
  const id='sqp25-BTN-SB-BB-jam';
  assert.deepEqual(nodes[id+'-F'].line[0],nodes[id].line[0]+'-F');
  const both=nodes[id].actions[0].freq*nodes[id+'-F'].actions[0].freq;
  evidence('bounty-squeeze-ace','BTN','SB',(100*both).toFixed(1)+'%');
});
test('the BTN actually folds K5o when BB shoves over 2bb rather than calling 13bb more',()=>{
  const id='k11969-BTN-BB3-jam';
  assert.equal(frequency(id,'K5o','F'),'100%');
  evidence('ko-button-coverage','K5o',String(gap(id,'K5o','F','C')));
});
test('T9s falls short of the raw three-way squeeze price even after BTN folds',()=>{
  const id='sqp25-BTN-SB-BB';
  evidence('bounty-sb-jack','T9s',equity(id,'T9s','R34'));
});

// These opening snapshots have no opponent response. Estimate showdown
// equity against the observed size only, without inferring the solver call.
for(const [lesson,hand,a,x,b,y] of [
  ['coverage-seats','A9o','f17411-CO','R2','f17188-CO','R2'],
  ['coverage-button','55','f17250-BTN','R18','f17581-BTN','R18'],
  ['coverage-complete','87s','f17616-SB','R12','f17238-SB','R11'],
]){
  test(lesson+' excludes other opening sizes when the opponent holds '+hand,()=>{
    evidence(lesson,hand,equity(a,hand,x),equity(b,hand,y));
  });
}
test('the 125bb button loses the chip lead to the newly doubled cutoff',()=>{
  const stacks=nodes['f17188-CO'].stacks.slice();
  const stake=stacks[4];
  stacks[5]-=stake;
  stacks[4]+=stake;
  assert.equal(stacks.filter(s=>s>stacks[5]).length,1);
  evidence('coverage-seats','BTN',stacks[4]+'bb',stacks[5]+'bb','第二');
});
test('an offsuit ace ladder skips A6o, and the weaker kicker can still open',()=>{
  const id='f17576-CO';
  assert.equal(frequency(id,'A6o','R2'),'0%');
  evidence('coverage-ladder','A6o','A5o','A7o',frequency(id,'A5o','R2'),frequency(id,'A7o','R2'));
});
const price=(call,total)=>(call/total*100).toFixed(1)+'%';
test('the CO can put K5o close to chip indifference only after the button and small blind fold',()=>{
  const id='f17464-CO';
  const risk=nodes[id].stacks[4];
  evidence('coverage-blinds','K5o',price(risk-1,2*risk+1.5),equity(id,'K5o','R9'));
});
test('LJ can be priced into an 8bb call but not a 26bb call against the same AKo',()=>{
  const [hj,,,,bb]=nodes['f17561-LJ'].stacks.slice(3);
  evidence('coverage-pairs','98s','AKo',price(hj-2,2*hj+2.5),price(bb-2,2*bb+1.5));
});
test('the shortest blind can only contest 17bb even when the cutoff announces 26bb',()=>{
  const id='f17684-CO',bb=nodes[id].stacks[7];
  evidence('coverage-cap','KJo',price(bb-1,2*bb+1.5),equity(id,'KJo','R26'));
});

test('a tighter opening does not imply the last blind will call more after the rotation',()=>{
  evidence('rotation-lojack','Q9o',...['t1053','t1377'].map(k=>frequency(k+'-BB-LJ','Q9o','C')));
});
test('deeper blinds change both the chance of getting a flop and the amount a 3bet costs',()=>{
  evidence('rotation-cover','22',...['t1053','t1377'].map(k=>equity(k+'-BB-CO','22','C')));
});
test('A9o has similar estimated equity despite a change in calling frequency',()=>{
  evidence('rotation-button','A9o',...['t1053','t1377'].map(k=>equity(k+'-BB-BTN','A9o','R20')));
});
test('98s enters on the rotated non-bounty table while the original PKO blind treats 33 differently by size',()=>{
  assert.equal(frequency('t17636-CO','98s','F'),'100%');
  evidence('rotation-bounty','98s',String(gap('f17638-CO','98s','R2','F')));
  evidence('rotation-bounty','33','44',frequency('k17128-BB-CO-jam','33','C'));
  assert.equal(frequency('k17128-BB-CO','33','R15'),'100%');
});

for(const [lesson,hand,id,x,y] of [
  ['short-bounty-one-behind','T6s','f17133-BTN','R11','R12'],
  ['short-bounty-sizes','KJo','f17258-CO','R12','R14'],
]){
  test(lesson+' keeps the caller price fixed but changes the observed opening range',()=>{
    evidence(lesson,hand,equity(id,hand,x),equity(id,hand,y));
  });
}
test('Q7o faces two different prices even though the same button covers both blinds',()=>{
  evidence('short-bounty-cover','Q7o',equity('f17310-BTN','Q7o','R16'),equity('f17467-BTN','Q7o','R6'));
});
test('against a two-blind PKO LJ shove even the lowest estimated equity beats the chip price',()=>{
  const id='f17125-LJ';
  const estimates=Object.keys(nodes[id].hands).map(key=>[key,opposition(nodes[id],key).find(g=>g.code==='R2').eq]);
  assert.equal(estimates.length,169);
  const [worst,minimum]=estimates.sort((a,b)=>a[1]-b[1])[0];
  assert.ok(minimum>1/5.5);
  evidence('short-bounty-last-pair','169',worst,(100*minimum).toFixed(2)+'%');
});
test('the 10bb small blind puts Q7o near the price of a call without an immediate bounty adjustment',()=>{
  evidence('short-bounty-blind','Q7o',price(9,21),equity('f17131-SB','Q7o','R10'));
});
test('an early-position raise faces different prices from HJ and the covering SB',()=>{
  const [,hero,,hj,,,sb]=nodes['f17565-UTG+1'].stacks;
  assert.ok(hj<hero&&hero<sb);
  evidence('short-bounty-blocker','JTs','AKo',price(hj-2,2*hj+2.5),price(hero-2,2*hero+2));
});
