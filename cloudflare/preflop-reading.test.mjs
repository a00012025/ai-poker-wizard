import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {openingCourse} from './study/content/preflop/opening-course.js';

const opening=id=>openingCourse.find(l=>l.id===id);

test('30bb limp and face 3.5bb — the 87o comparison concerns a non-all-in raise and includes folds',()=>{
  const n=nodes['bc30-C-R3.5'];
  assert.equal(n.depth,30);
  assert.deepEqual(n.actions.slice(0,2).map(a=>a.code),['F','C']);
  const [fold,call]=n.hands['87o'].freq;
  assert.ok(fold>.53&&call>.46);
  const {paragraphs,chart}=opening('open-complete').sections.at(-1);
  assert.doesNotMatch(paragraphs.find(p=>p.startsWith('換成 87o')),/跟注全下/);
  assert.match(chart.label,/面對|遇到/);
  assert.doesNotMatch(chart.label,/再跟 3\.5/);
});

test('6bb to 10bb CO first-in jam frequency change is given in percentage points',()=>{
  const {rows,insight}=opening('open-rare').sections[1].chart;
  assert.ok(Math.abs(rows[0][1]-rows.at(-1)[1]-4.1)<.01);
  assert.match(insight,/4(?:\.1)? 個百分點/);
});

test('CO open at 2.1 or 2.3bb — BB equity requirements change by about 2 points, not 2% relative',()=>{
  const section=opening('open-price').sections[0];
  assert.ok(Math.abs((1.3/6.1-1.1/5.7)*100-2)<.02);
  assert.match(section.chart.insight,/2 個百分點/);
});

import {preflop} from './study/content/preflop/preflop.js';

test('PKO covering BTN — BB decides whether to raise, only BTN can face an all-in here',()=>{
  const {title,paragraphs}=preflop.find(l=>l.id==='bounty-defense').sections[2];
  const n=nodes['p25-BB-BTN'];
  assert.equal(n.actor,'BB');
  assert.equal(n.actions.at(-1).code,'R32');
  assert.equal(n.hands['88'].freq.at(-1),1);
  assert.equal(nodes['k9370-BTN-BB3-jam'].actor,'BTN');
  assert.doesNotMatch(title,/大盲.*跟注 BTN 全下/);
  assert.match(title,/BTN.*開|大盲.*推/);
  assert.match(paragraphs.join(''),/88.{0,16}(?:每次|100%).{0,5}推/);
});

test('Q9o on Q62 — betting three streets is unavailable after checking through to the river',()=>{
  const {paragraphs}=preflop.find(l=>l.id==='defend').sections[1];
  assert.ok(paragraphs.some(s=>s.includes('Q8s')));
  for(const p of paragraphs)assert.doesNotMatch(p,/過牌到河牌[^。]*(?:跟三槍|三街)/);
});


import {depthCourse} from './study/content/preflop/depth-course.js';

test('14bb UTG is first-in, so there is no call in the pocket sixes decision',()=>{
  const n=nodes['c14-UTG'];
  assert.deepEqual(n.actions.map(a=>a.code),['F','R2','RAI']);
  assert.deepEqual(n.hands['66'].freq,[.25,.74,.01]);
  const {feedback}=depthCourse.find(l=>l.id==='six-crossing');
  assert.doesNotMatch(feedback,/跟注|平跟/);
  assert.match(feedback,/2bb/);
});


import {reraises} from './study/content/preflop/reraises.js';

test('UTG opens 30bb deep, CO flats 78.5% with 88 before three possible squeezers act',()=>{
  const n=nodes['d30-UTG-CO-2'],call=n.actions.findIndex(a=>a.code==='C');
  const eights=n.hands['88'].freq[call]*6;
  assert.equal(eights,4.71);
  const {paragraphs}=reraises.find(l=>l.id==='utg-flat').sections[3];
  assert.match(paragraphs.join(''),new RegExp(eights.toFixed(2).replace('.', '\\.')+' 組'));
});


import {bunchingLesson} from './study/content/preflop/bunching-lesson.js';

test('AJo versus BB has no folded hands in the 47.12% baseline and compares it with all six folds',()=>{
  const {chart,paragraphs}=bunchingLesson.sections[0];
  const [base,early,full]=chart.folds.BB;
  assert.deepEqual([base.count,early.count,full.count],[0,4,6]);
  assert.equal(+(base.equity*100).toFixed(2),47.12);
  const line=paragraphs.find(p=>p.includes('47.12%'));
  assert.doesNotMatch(line,/計入兩家棄牌/);
  assert.match(line,/只看兩家|不計.*棄牌|先不.*棄牌/);
  const pairs=bunchingLesson.sections[2].paragraphs.join('');
  assert.doesNotMatch(pairs,/對 (?:QQ|AA)/);
  assert.equal(nodes['c30-BB-CO'].hands['88'].freq.at(-1),1);
  assert.equal(nodes['c30-BB-CO'].hands['JJ'].freq.at(-1),.365);
  assert.equal(nodes['c30-BB-CO'].hands['AA'].freq.at(-1),0);
  assert.equal(nodes['c30-BB-CO'].hands['QQ'].freq.at(-1),0);
});


import {sevens} from './study/content/preflop/last-price-fifty.js';

test('50bb — only a two-rank jump from 77 to 99 overtakes 88, which LJ never jams against CO',()=>{
  const openers=sevens.nodeIds.filter(id=>id.endsWith('-4jam')).map(id=>nodes[nodes[id].parent]);
  assert.equal(openers.length,9);
  for(const n of openers){
    const jam=n.actions.findIndex(a=>a.code==='RAI');
    assert.ok(jam>=0&&n.hands['88'].reach>0);
    assert.equal(n.hands['88'].freq[jam],0);
    if(n.actor==='LJ')assert.ok(n.hands['TT'].freq[jam]>0);
  }
  const {feedback}=sevens;
  assert.doesNotMatch(feedback,/升一級[^。]*從比你大變成比你小/);
  assert.match(feedback,/77.*99|99.*77/);
  assert.match(feedback,/88/);
});

import {buttonFolds} from './study/content/preflop/button-fold-lessons.js';
import foldStudy from './study/button-folds.json' with {type:'json'};
import {utgBlindDecisions} from './study/content/preflop/utg-two-blinds.js';

test('AJo gains 7.1 percentage points when BB is allowed its full jam range instead of one exposed pair',()=>{
  const held=foldStudy.eights.AJo.steps.at(-1),mixed=foldStudy.hands.AJo.steps.at(-1);
  assert.equal(held.folds,6);
  assert.equal(mixed.folds,6);
  assert.equal(+(100*(mixed.equity-held.equity)).toFixed(1),7.1);
  const s=buttonFolds.find(l=>l.focus==='AJo').sections[3];
  assert.match(s.title,/範圍|可能|不限|全部/);
  assert.match(s.title,/7(?:\.1)? 個百分點/);
  assert.match(s.paragraphs.at(-1),/4\.29 個百分點/);
});

test('25bb ATo and KTs versus QQ — making two spades on a rainbow T74 takes two suit changes',()=>{
  const l=utgBlindDecisions.find(l=>l.focus==='ATo');
  const text=l.sections[4].paragraphs.join('');
  assert.ok(text.includes('T❤️7🔷4☘️')&&text.includes('T❤️7♠️4♠️'));
  assert.doesNotMatch(l.feedback,/只換一張公共牌/);
  assert.match(l.feedback,/兩張|7 和 4/);
});

import {madeCategory} from './study/runout.js';
import {shallowBlinds} from './study/content/preflop/moved-big-shallow.js';

test('4bb BB with 72o — paired 77Q gives HJ two pair with AQo against trips',()=>{
  const l=shallowBlinds.find(l=>l.id==='moved-big-four'),n=nodes['as20-HJ'];
  assert.ok(n.hands.AQo.freq[n.actions.findIndex(a=>a.code==='R2')]>0);
  assert.equal(madeCategory('7h7cQs',l.holding),3);
  assert.equal(madeCategory('7h7cQs','AdQc'),2);
  const p=l.sections[1].paragraphs.find(p=>p.includes('7❤️7☘️Q♠️'));
  assert.match(p,/兩對/);
  assert.doesNotMatch(p,/他的頂對/);
});

import {earlyBlindLessons} from './study/content/preflop/tiny-blinds-early.js';

test('QJo misses K52 but the board supplies a king for high card',()=>{
  const n=nodes['c9-UTG+1'];
  assert.equal(n.hands.QJo.freq[n.actions.findIndex(a=>a.code==='RAI')],1);
  assert.equal(madeCategory('Kd5s2c','QhJc'),0);
  assert.equal(madeCategory('Kd5s2c','KsTs'),1);
  const s=earlyBlindLessons().find(l=>l.id==='tiny-blinds-king-ten').sections[3];
  const p=s.paragraphs.find(p=>p.includes('K🔷5♠️2☘️'));
  assert.doesNotMatch(p,/只有 Q 高/);
  assert.match(p,/K 高|沒中對/);
});

import {lastEight} from './study/content/preflop/short-price-after.js';
import {smallBlind} from './study/content/preflop/small-blind.js';

test('HJ flats AA at 10bb — retain the finer precision of actual hands facing the CO jam',()=>{
  const n=nodes['d10-LJ-HJ-2'];
  const flat=n.hands.AA.freq[n.actions.findIndex(a=>a.code==='C')]*6;
  const observed=nodes['short10-over-HJ-three'].hands.AA.reach;
  assert.equal(flat,5.13);
  assert.equal(observed,5.136);
  const p=lastEight.sections[4].paragraphs.join('');
  assert.match(p,/5\.13 組/);
  assert.match(p,/5\.136 組/);
});

test('SB facing a 30bb CO jam — removing 55 through 77 lowers ATo equity, and calling closes action',()=>{
  const l=smallBlind.find(l=>l.id==='sb-ten'),s=l.sections.at(-1);
  const [price,base,noKQ,noPairs,neither]=s.chart.rows.map(r=>r[1]);
  assert.ok(base>noPairs&&noPairs>noKQ&&noKQ>price&&price>neither);
  assert.match(s.paragraphs.join(''),/38\.3/);
  assert.doesNotMatch(l.resolution,/再跟一街/);
  assert.ok(Math.abs(.35*62-22.5+.8)<1e-9);
});

import {denial} from './study/content/preflop/denial.js';
import {freeFlop} from './study/content/preflop/limp-comparisons.js';
import {showdownHands} from './study/runout.js';

test('T9s flops a pair above both pocket pairs on K98, unlike 54s on K85',()=>{
  const holdings={low:'2c2h',high:'6c6h'};
  const a=showdownHands('5s8dKc3sQd',{...holdings,BB:'5h4h'});
  const b=showdownHands('9s8dKc3sQd',{...holdings,BB:'Th9h'});
  assert.ok(a.low.value<a.BB.value&&a.BB.value<a.high.value);
  assert.ok(b.low.value<b.BB.value&&b.high.value<b.BB.value);
  assert.match(freeFlop.paragraphs.find(p=>p.includes('9♠️8🔷K☘️')),/T9s[^。]*(?:贏過|領先|反超)[^。]*22[^。]*66/);
});

test('A5s and A4s equity gap shrinks by 0.36 percentage points when 44 is excluded',()=>{
  const step=denial.find(l=>l.id==='deny-wheel').sections[4];
  const [a,b,c,d]=step.chart.rows.map(r=>r[1]);
  assert.ok(Math.abs((b-a)-(d-c)-.36)<.001);
  assert.match(step.paragraphs.join(''),/0\.75 個百分點[^。]*0\.39 個百分點/);
});

import {blindRarePrices} from './study/content/preflop/blind-rare-prices.js';

test('Q8o versus the actual Q2o shove: the kicker matters only if the deuce does not pair',()=>{
  assert.equal(nodes['c12-BB-SB'].hands.Q2o.freq.at(-1),1);
  assert.ok(nodes['bc12-R2-RAI'].hands.Q8o.reach>0);
  const hero='Qd8s', villain='Qc2h';
  assert.equal(madeCategory('Qs7d2c',hero),1);
  assert.equal(madeCategory('Qs7d2c',villain),2);
  const {SB,BB}=showdownHands('Qs7d3c4hJh',{SB:hero,BB:villain});
  assert.ok(SB.value>BB.value);
  const s=blindRarePrices.find(l=>l.id==='blind-rare-eight').sections[3];
  assert.match(s.paragraphs.join(''),/Q♠️7🔷3☘️[^。]*踢腳/);
  assert.match(s.paragraphs.join(''),/Q♠️7🔷2☘️[^。]*兩對/);
});

import {smallAces} from './study/content/preflop/limp-aces.js';

test('Against A2s, BB opens the 7bb branch with 1.08 of 73o and 0.9 of 62o before estimating folds',()=>{
  const bb=nodes['c25-BB-limp'];
  const raise=bb.actions.findIndex(a=>a.code==='R7');
  assert.ok(Math.abs(12*bb.hands['73o'].freq[raise]-1.08)<1e-6);
  assert.ok(Math.abs(9*bb.hands['62o'].freq[raise]-.9)<1e-6);
  const prose=smallAces.sections[2].paragraphs.join('');
  assert.match(prose,/十二組[^。]*9%/);
  assert.match(prose,/九組[^。]*10%/);
  assert.doesNotMatch(prose,/組數只能從範圍圖/);
});

import {squeeze} from './study/content/preflop/squeeze.js';

test('In the bounty squeeze SB response is conditional on BTN folding and increases by seven points',()=>{
  const l=squeeze.find(l=>l.id==='squeeze-bounty');
  const {rows,label}=l.sections[0].chart;
  for (const [i,id] of ['sqi25a-BTN-SB-BB-jam-F','sqp25-BTN-SB-BB-jam-F'].entries()){
    const n=nodes[id];
    assert.equal(n.actor,'SB');
    assert.ok(Math.abs(100*n.actions.find(a=>a.code==='C').freq-rows[i][1])<.06);
  }
  assert.ok(Math.abs(rows[1][1]-rows[0][1]-7)<.1);
  assert.match(label,/BTN 棄牌.*SB.*跟注/);
  assert.doesNotMatch(label,/全下.*全下/);
  assert.match(l.sections[1].paragraphs.join(''),/7 個百分點/);
});

import {limpDeeper} from './study/content/preflop/limp-deeper.js';

test('Q9o jam facing 10bb loses 0.481 to folding and 0.505 to flat calling',()=>{
  const n=nodes['br-c60-SB-C-R3.5-R10'];
  const [fold,call,,all]=n.hands.Q9o.ev;
  assert.equal(fold-all,.481);
  assert.ok(Math.abs(call-all-.505)<1e-6);
  const step=limpDeeper.find(l=>l.id==='limp-nine-bluff').sections[3];
  assert.match(step.paragraphs.join(''),/棄牌[^。]*0\.481bb[^。]*平跟[^。]*0\.505bb/);
});

import {squeezePositions} from './study/content/preflop/field-squeeze-positions.js';

test('AJo in position on A73 ties AJ for now, but a suited AJ can win with runner-runner clubs',()=>{
  assert.ok(nodes['d40-HJ-CO-2'].hands.AJs.freq[1]>0);
  const {CO,BTN}=showdownHands('Ah7c3d5cTc',{CO:'AcJc',BTN:'AsJd'});
  assert.ok(CO.value>BTN.value);
  const step=squeezePositions.find(l=>l.id==='field-squeeze-ato').sections[5];
  const [a,b]=step.chart.rows;
  assert.ok(Math.abs(a[1]-b[1]-5.5)<1e-6);
  assert.doesNotMatch(step.paragraphs.join(''),/AJ 只能跟你平分/);
  assert.match(step.paragraphs.join(''),/A☘️J☘️.*成花/);
  assert.match(step.chart.insight,/5\.5 個百分點/);
});

import {deepReraises} from './study/content/preflop/deep-reraises.js';

test('AKo as UTG facing 40bb calls 16bb, leaving 60bb. Facing 100bb the payoff gap is different',()=>{
  const partial=nodes['br-c100-BB-UTG-R11.5-R24-R40'];
  const shoved=nodes['br-c100-BB-UTG-R11.5-R24-RAI'];
  assert.deepEqual(partial.actions.map(a=>a.code),['F','C','RAI']);
  assert.deepEqual(shoved.actions.map(a=>a.code),['F','C']);
  const cost=n=>+(n.hands.AKo.ev[0]-n.hands.AKo.ev[1]).toFixed(3);
  assert.deepEqual([cost(partial),cost(shoved)],[.001,.007]);
  const s=deepReraises.find(l=>l.id==='deep-opener-returns').sections;
  assert.doesNotMatch(s[1].chart.insight,/跟注全下/);
  assert.match(s[1].chart.insight,/補 16bb/);
  assert.match(s[3].chart.insight,/跟注全下.*0\.007bb/);
});

import {thirdColdLessons} from './study/content/preflop/third-cold-lessons.js';
import {coldReturns} from './study/content/preflop/cold-returns.js';

test('CO on a bubble after the BTN 3bet cuts flat calls by 35.61 points, not 35 percent relative',()=>{
  const step=thirdColdLessons.find(l=>l.id==='third-cold-opener').sections[0];
  const [chip,icm,chipJam,icmJam]=step.chart.rows.map(r=>r[1]);
  assert.ok(Math.abs(chip-icm-35.61)<1e-6);
  assert.ok(Math.abs(icmJam-chipJam-1.12)<1e-6);
  assert.match(step.paragraphs.join(''),/1\.12 個百分點.*35\.61 個百分點/);
});

test('TT takes the jam line against UTG and LJ only in the BB comparison',()=>{
  const id='br-d30-UTG-LJ-2-R6.3';
  assert.equal(nodes[id].hands.TT.freq.at(-1),0);
  assert.equal(nodes[id+'-F-F-F-F'].hands.TT.freq.at(-1),.505);
  const p=coldReturns.find(l=>l.id==='cold-call-sixes').sections[4].paragraphs;
  assert.match(p.at(-1),/原解.*HJ.*TT.*棄牌/);
});

import {cold} from './study/content/preflop/cold.js';
import {coldCourse} from './study/content/preflop/cold-course.js';

test('20bb cold jam separates UTG jam, UTG fold and UTG overcall before SB chooses with 66 and AJo',()=>{
  const lesson=cold.find(l=>l.id==='cold-tens');
  const utg='after20-UTG-SB-BB-UTG';
  const ids=['d20-UTG-SB-4jam','after20-UTG-SB-BB-F-SB','after20-UTG-SB-BB-C-SB'];
  assert.deepEqual(ids.map(k=>nodes[k].actor),['SB','SB','SB']);
  assert.deepEqual(ids.map(k=>nodes[k].pot+14.5),[42,43,61]);
  assert.equal(nodes[utg].actor,'UTG');
  assert.deepEqual([nodes[utg].hands.TT.freq[1],nodes[utg].hands.JJ.freq[1]],[0,1]);
  assert.deepEqual(ids.map(k=>nodes[k].hands['66'].freq[1]),[1,1,0]);
  assert.deepEqual(ids.map(k=>nodes[k].hands.AJo.freq[1]),[1,0,0]);
  const highPairs=['d20-UTG-SB-3',lesson.nodeIds[0]].map(id=>{
    const {hands,actions}=nodes[id];
    const jam=actions.findIndex(a=>a.jam);
    return 3*hands.AA.freq[jam]+6*hands.KK.freq[jam];
  });
  assert.deepEqual(highPairs,[2.64,9]);
  assert.match(lesson.sections.at(-1).paragraphs.join(''),/2\.64 組.*9 組/);
  assert.doesNotMatch(lesson.sections.flatMap(s=>s.paragraphs).join(''),/沒有收錄小盲/);
  for(const id of [utg,...ids])assert.ok(lesson.nodeIds.includes(id),id);
  const {chart}=lesson.sections.at(-1);
  assert.equal(chart.unit,'bb');
  assert.deepEqual(chart.rows.map(([,v])=>v),[2.376,.229,-2.986,.13,-.269,-4.382]);
});

test('small blind ATo and AJo after the UTG jam use the later reach instead of the opening action estimate',()=>{
  const sb=nodes['d20-UTG-SB-2'],jam=nodes['d20-UTG-SB-4jam'];
  const i=sb.actions.findIndex(a=>a.code==='R5.5');
  assert.deepEqual(['ATo','AJo'].map(h=>+(sb.hands[h].reach*sb.hands[h].freq[i]).toFixed(2)),[1.74,.66]);
  assert.deepEqual(['ATo','AJo'].map(h=>jam.hands[h].reach),[1.752,.672]);
  const section=cold.find(l=>l.id==='cold-tens').sections[3];
  const note=section.paragraphs.join('');
  for(const count of ['1.74','0.66','1.752','0.672'])assert.ok(note.includes(count+' 組'),count);
});

test('25bb hypothetical QJo call distinguishes the gross pot share of A5s from its net gain over folding',()=>{
  const {paragraphs,chart}=coldCourse.find(l=>l.id==='cold-five').sections.at(-1);
  const net=chart.rows.find(([h])=>h.startsWith('QJo'))[1];
  assert.equal(+net.toFixed(2),7.64);
  const gross=(net+22.9).toFixed(2);
  assert.equal(gross,'30.54');
  const explanation=paragraphs.find(t=>t.includes('58.73%'));
  assert.ok(explanation.includes(gross+'bb'));
  assert.match(explanation,/比棄牌[^。]*7\.64bb/);
});


import {kingQueen} from './study/content/preflop/limp-isolation.js';

test('30bb sixes facing HJ show equal EV for the three non-fold actions of BB',()=>{
  const n=nodes['c30-BB-HJ'];
  assert.equal(n.actor,'BB');
  assert.deepEqual(n.hands['66'].ev.slice(1),[1.305,1.305,1.305]);
  const excerpt=preflop.find(l=>l.id==='six-six').sections[1].paragraphs[0];
  assert.match(excerpt,/HJ 開池.*(?:大盲|BB).*66/);
});

test('the 20bb J2o examples remove the exposed deuce before applying the big blind raise weight',()=>{
  const n=nodes['c20-BB-limp'],h=n.hands.J2o;
  const raise=h.freq[n.actions.findIndex(a=>a.code==='R3')];
  const suits=[...'shdc'];
  const combos=suits.flatMap(j=>suits.filter(two=>two!==j).map(two=>'J'+j+'2'+two));
  assert.equal(+(combos.length*raise).toFixed(2),8.04);
  const alive=combos.filter(c=>!c.includes('2c'));
  assert.equal(+(alive.length*raise).toFixed(2),6.03);
  const example=kingQueen.sections[2].paragraphs[0];
  assert.match(example,/8\.04 組.*2☘️.*6\.03 組/);
});
