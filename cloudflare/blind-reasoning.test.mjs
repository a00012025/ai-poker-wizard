import test from 'node:test';
import assert from 'node:assert/strict';
import {blinds} from './study/content/preflop/blinds.js';
import {blindContinuations} from './study/content/preflop/blind-continuations.js';
import nodes from './study/data.js';
import {approximate} from './study/evidence.js';
import {gap,pct} from './study/frequency.js';

const courses=[...blinds,...blindContinuations];

// Keep the same opponent hand through both paths. The two decisions need
// not have the same menu. A value comparison always stays within one node.
function compare(id,hand,cases,expected){
  const lesson=courses.find(l=>l.id===id);
  const actual=cases.map(([key,action,alternative])=>{
    const n=nodes[key],i=n.actions.findIndex(a=>a.code===action);
    assert.ok(i>=0,key+' '+action);
    if(alternative)return gap(key,hand,action,alternative);
    if(n.hands[hand])return pct(key,a=>a.code===action,hand);
    return approximate(n,hand)[i]*100;
  });
  assert.deepEqual(actual,expected);
  for(const [key] of cases)assert.ok(lesson.nodeIds.includes(key),key);
  // "4.55 組" is not an example of pocket fives.
  const named=new RegExp('(?<![A-Za-z0-9.])'+hand+'(?![A-Za-z0-9.])');
  assert.ok(lesson.sections.some(s=>s.paragraphs.some(p=>named.test(p))),id+' '+hand);
}

test('an 8bb BB can fold Q3o versus an open shove and shove it versus a limp',()=>{
  compare('blind-entry','Q3o',[['c8-BB-SB','F'],['c8-BB-limp','RAI']],[100,100]);
  compare('blind-entry','Q3o',[['c8-BB-SB','C','F'],['c8-BB-limp','RAI','X']],[-.126,.006]);
  const line=blinds.find(l=>l.id==='blind-entry').sections[0].paragraphs.find(p=>p.includes('Q3o'));
  assert.ok(line.includes('0.006bb'));
});

test('8bb 96o can flat the 2.5bb isolation and still has chips behind',()=>{
  const id='bc8-C-R2.5',n=nodes[id];
  assert.equal(n.actions.find(a=>a.code==='C').jam,false);
  assert.equal(gap(id,'96o','C','F'),0);
  assert.equal(gap(id,'96o','RAI','F'),-.084);
  const paragraph=blinds.find(l=>l.id==='blind-entry').sections[1].paragraphs.find(p=>p.includes('96o'));
  const call=paragraph.split('3.5bb')[0];
  assert.doesNotMatch(call,/跟注全下/);
  assert.match(call,/補 1\.5bb|平跟/);
});

test('only AA limping removes the SB folds against Q3o, whereas calling only AA would add folds',()=>{
  const n=nodes['bc8-C-RAI'];
  assert.equal(n.hands.AA.freq[1],1);
  assert.ok(n.hands['97o'].reach>0 && n.hands['97o'].freq[1]===1);
  assert.ok(n.actions[0].freq>.64 && n.actions[0].freq<.65);
  const trap=blinds.find(l=>l.id==='blind-entry').sections[3].paragraphs.at(-1);
  assert.match(trap,/只[^。]{0,6}AA[^。]{0,4}(?:補盲|limp)/);
});

test('25bb T9s gets a free flop after most completes but also faces a close call versus a direct shove',()=>{
  compare('blind-switch','T9s',[['c25-BB-limp','X'],['bc25-RAI','C'],['bc25-RAI','C','F']],[96,41.5,-.002]);
});

test('a 10bb BB can isolate and release 96o, while Q9o still calls the limp shove',()=>{
  compare('limp-short','96o',[['c10-BB-limp','R2.5'],['bc10-C-R2.5-RAI','C','F']],[14.5,-.87]);
  compare('limp-short','Q9o',[['bc10-C-R2.5-RAI','C','F'],['bc10-C-R4-RAI','C','F']],[.892,2.598]);
  compare('limp-short','J3o',[['bc10-C-R2.5-RAI','C','F'],['bc10-C-R4-RAI','C','F']],[-1.023,.14]);
  compare('limp-short','J3o',[['bc10-C-R2.5-RAI','C'],['bc10-C-R4-RAI','C']],[0,100]);
});

test('leaving a 20bb BB the last raise allows QJo to attack the small raise but not call the shove',()=>{
  compare('limp-back','QJo',[['bc20-C-R3-R7','RAI'],['bc20-C-R3-RAI','C','F']],[45.2,-1.157]);
});

test('30bb deuces can shove over 3.5bb but lose to a direct all-in isolation',()=>{
  compare('limp-shove','22',[['bc30-C-R3.5','RAI'],['bc30-C-RAI','C','F']],[100,-6.677]);
  compare('limp-shove','KQo',[['bc30-C-R3.5-RAI','C','F']],[.134]);
});

test('50bb SB deuces still shove more often than flatting despite a tiny EV edge for calling',()=>{
  const id='bc50-C-R3.5',article=blinds.find(l=>l.id==='limp-shove');
  assert.equal(gap(id,'22','RAI','C'),-.001);
  const share=pct(id,a=>a.code==='RAI','22');
  assert.equal(share,53.5);
  assert.doesNotMatch(article.sections[3].title,/偶爾/);
  assert.ok(article.resolution.includes(share+'%'));
});

test('at 50bb ATo stays marginal as the BB while the SB call reverses after committing 15bb',()=>{
  compare('limp-deep','ATo',[
    ['bc50-C-R3.5-R15','C','F'],['bc50-C-R3.5-R10-RAI','C','F'],['bc50-C-R3.5-R15-RAI','C','F']
  ],[-.003,-.698,.332]);
});

test('30bb KJs can pay for the BB shove which offsuit KJ cannot',()=>{
  compare('raise-call','KJs',[['d30-SB-BB-3jam','C','F']],[1.617]);
  compare('raise-call','AJo',[['c30-BB-SB','RAI']],[79.5]);
});

test('the bubble BB uses 8bb both with a stronger ace and with a hand AQo can keep ahead of',()=>{
  compare('blind-pressure','AKs',[['i15-BB-SB','R8']],[100]);
  compare('blind-pressure','K5o',[['i15-BB-SB','R8']],[44.3]);
});

test('the same AJo switches sides of the SB calling boundary as BB adds offsuit aces at the final table',()=>{
  compare('blind-pressure','AJo',[
    ['i15-BB-SB','R30'],['ift-BB-SB','R30'],['bi15-R3.5-R30','C'],['bift-R4.5-R30','C']
  ],[0,76.8,0,100]);
});

test('PKO adds 55 after BB raises, while the first decision still checks most combinations',()=>{
  compare('blind-bounty','55',[
    ['bi25a-C-R3.25-R34','C'],['bp25-C-R3.25-R34','C'],['p25-BB-limp','R3.25']
  ],[0,96.3,20.7]);
  compare('blind-bounty','ATo',[['bi25a-C-R3.25-R34','C'],['bp25-C-R3.25-R34','C']],[0,99.9]);
});

test('80bb AJo cannot pay the last 54bb but AQo calls on either line',()=>{
  compare('blind-deep','AJo',[['bc80-R4-R12-R26-RAI','C','F']],[-3.026]);
  compare('blind-deep','AQo',[['bc80-R4-R12-R26-RAI','C','F'],['bc80-C-R3.5-R11-R25-RAI','C','F']],[3.11,2.36]);
});

test('25bb JJ can retain QJo by leaving the big blind a last raise to 25bb',()=>{
  compare('blind-jacks','QJo',[
    ['br-bc25-C-R3-R8.5','RAI'],['br-bc25-C-R3-RAI','C','F']
  ],[17.1,-1.419]);
});

test('55 calls a 60bb limp shove again even though most of it folds at 50bb',()=>{
  compare('blind-middle-pairs','55',[
    ['bc50-C-R3.5-RAI','C'],['br-c60-SB-C-R3.5-RAI','C'],['br-c60-SB-C-R3.5-RAI','C','F']
  ],[9.1,100,.244]);
});

test('QJo changes from part of the BB four-bet to a fold when SB increases the first raise',()=>{
  compare('blind-connectors','QJo',[
    ['br-c100-SB-C-R3.5-R11','R25'],['br-c100-SB-C-R3.5-R18','F']
  ],[36.9,100]);
});

test('switching AQ from offsuit to suited recovers the 100bb call after raising to 27bb',()=>{
  compare('blind-ace-queen','AQs',[
    ['br-c100-SB-R4-R12','R27'],['br-c100-SB-R4-R12-R27-RAI','C','F']
  ],[100,5.291]);
});

test('ATo also crosses the 17bb call boundary between 40 and 50bb',()=>{
  compare('blind-seventeen','ATo',[
    ['br-c40-SB-R3.5-R9-R17-RAI','C','F'],['bc50-R3.5-R9-R17-RAI','C','F']
  ],[.537,-.321]);
});

test('a 42bb five-bet keeps AQo whereas moving all in folds it out',()=>{
  compare('blind-forty-two','AQo',[
    ['br-c100-SB-C-R3.5-R11-R25-R42','C','F'],['br-c100-SB-C-R3.5-R11-R25-RAI','C','F']
  ],[2.567,-1.449]);
});
