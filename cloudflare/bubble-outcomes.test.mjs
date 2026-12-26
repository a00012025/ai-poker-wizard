import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import nodes from './study/data.js';
import experiment from './study/bubble-folds.json' with {type:'json'};
import {estimate,fit,outcomes} from './study/content/icm/bubble-odds.js';
import {gap} from './study/frequency.js';
import {rate} from './study/third-weights.js';
import {potData} from './study/pot-study.js';
import {settlePots} from './study/pot-layers.js';

test('button and small blind estimates use the callable amount and the correct overcall branches',()=>{
  const {callers}=experiment;
  const {lesson}=articleById.get('bubble-call-eights');
  const btn='br-ai20-CO-R14';
  const model=potData({id:'ai20-CO',calls:[]});
  for(const [index,seat] of ['BTN','SB'].entries()){
    const spot=callers[seat];
    assert.equal(spot.call,index?13.5:12);
    assert.ok(lesson.nodeIds.includes(spot.decision));
    assert.ok(spot.folds.every(k=>lesson.nodeIds.includes(k)));
    assert.equal(spot.pot,model.variants[1<<index].total);
    assert.deepEqual(spot.folds.slice(4),index?[btn,btn+'-F-C']:[btn+'-C',btn+'-C-F']);
    const {hands,decision}=spot;
    assert.ok(hands['88'].base>hands.ATo.base);
    assert.ok(gap(decision,'88','C','F')<-.3);
    assert.equal(rate(decision,'C','99'),100);
    assert.equal(rate(decision,'C','ATo'),index?100:21.34);
    for(const data of Object.values(hands)){
      const last=data.steps.at(-1);
      assert.ok(Math.abs(last.win+.5*last.split-last.equity)<1e-9);
      assert.ok(Math.abs(last.win+last.split+last.loss-1)<1e-9);
    }
  }
});

test('a second caller changes the price and the eligible players for the last four blinds',()=>{
  const {lesson}=articleById.get('bubble-four-way');
  const spec=lesson.sections.find(s=>s.potStudy).potStudy;
  const data=potData(spec),{variants,initial}=data;
  assert.equal(initial,7);
  assert.deepEqual(variants[7].pots.map(p=>p.amount),[17,24,4]);
  assert.deepEqual(variants[5].pots.map(p=>p.amount),[13.5,16]);
  assert.deepEqual(variants[6].pots.map(p=>p.amount),[13,20]);
  for(const suffix of ['F-F','C-F','F-C','C-C']){
    const id='br-ai20-CO-R14-'+suffix;
    assert.equal(nodes[id].actor,'BB');
    assert.ok(lesson.nodeIds.includes(id));
  }
  assert.deepEqual([0,1,2].map(i=>settlePots(data,initial,i).players.map(p=>p.final)),
    [[2,0,28,17],[2,24,4,17],[47,0,0,0]]);
  const path=['ai20-CO','br-ai20-CO-R14','br-ai20-CO-R14-C','br-ai20-CO-R14-C-C'];
  for(const id of path){
    const seat=nodes[id].actor;
    const pair=spec.holdings[seat];
    assert.equal(rate(id,seat==='CO'?'R14':'C',pair[0]+pair[2]),100);
  }
});

test('when BTN calls both blinds can overcall, but SB has only BB left',()=>{
  const entry=articleById.get('bubble-last-twelve');
  const {BTN,SB}=experiment.callers;
  assert.equal(entry.lesson.nodeIds[0],SB.decision);
  const btn=BTN.hands.ATo,blind=SB.hands.ATo;
  assert.ok(Math.abs(btn.steps.at(-1).equity-blind.steps.at(-1).equity)<.002);
  assert.ok(btn.overcall.rate>2*blind.overcall.rate);
  for(const spot of [BTN,SB]){
    for(const {overcall} of Object.values(spot.hands)){
      assert.ok(overcall.margin<.0001);
      assert.ok(overcall.rate>0&&overcall.rate<1);
    }
    assert.ok(spot.hands['88'].overcall.rate>spot.hands.ATo.overcall.rate);
  }
  const copy=articleText(entry);
  assert.ok(copy.includes('4.09%')&&copy.includes('1.7%'));
  for(const doc of [copy,readingPage(entry.lesson)]){
    assert.match(doc,/身後有人跟注的機會[^。]*本站獨立/);
  }
});

test('the hidden cards example fixes the live hands and changes only how folds are weighted',()=>{
  const {hands,duel,decision,folds,jam}=experiment;
  assert.equal(rate(jam,'R14','KQo'),100);
  assert.equal(nodes[decision].pot-10+experiment.call,experiment.pot);
  assert.deepEqual(folds.map(id=>nodes[id].actor),['UTG','UTG+1','LJ','HJ','BTN','SB']);
  assert.equal(rate(decision,'C','44'),0);
  assert.equal(rate(decision,'C','A2o'),100);
  assert.ok(hands['44'].base>hands.A2o.base);
  assert.ok(hands['44'].steps[1].equity<hands.A2o.steps[1].equity);
  assert.ok(duel['44'].base>.52);
  assert.ok(duel['44'].steps[1].equity<.5);
  assert.ok(duel['44'].hits.rate<duel['44'].hits.base);
  assert.ok(duel.KQo.hits.rate>duel.KQo.hits.base);
  const a=duel['44'].steps[1],b=duel.KQo.steps[1];
  assert.ok(Math.abs(a.equity+b.equity-1)<a.margin+b.margin);
  for(const [h,r] of Object.entries(hands)){
    for(const [i,row] of r.steps.entries()){
      const j=(i+2)*2;
      assert.equal(row.folds,j);
      assert.ok(Math.abs(row.equity-r.base-row.composition-row.runout)<1e-9,h);
      assert.ok(Math.abs(outcomes[h][j].win+row.split/2-row.equity)<1e-9,h);
      assert.ok(Math.max(row.margin,row.lossMargin)<.0001);
    }
  }
});

test('three independent inputs imply sensible stack values and predict three unseen calls',()=>{
  const actual=h=>gap(experiment.decision,h,'C','F');
  const first=fit(0),all=fit(6);
  assert.ok(first.split>first.win);
  assert.ok(0<all.fold&&all.fold<all.split&&all.split<all.win);
  for(const h of ['33','55','A3o'])assert.ok(Math.abs(estimate(all,h)-actual(h))<1e-9,h);
  for(const h of ['44','A2o','QJs']){
    assert.ok(Math.abs(estimate(all,h)-actual(h))<.004,h);
    assert.equal(Math.sign(estimate(all,h)),Math.sign(actual(h)),h);
  }
});

test('the split illustration gives non-interactive readers both limits of the slider',()=>{
  const entry=articleById.get('bubble-split-pair');
  const md=articleText(entry);
  assert.match(md,/全部六家 · A2o[^\n]*47.76%[^\n]*48.95[^\n]*52.24/);
  assert.match(md,/只看兩家 · 44[^\n]*48.99%/);
  assert.match(readingPage(entry.lesson),/class="split-window"/);
});

test('an open and call leaves both stacks in the same terminal states as the open jam',()=>{
  const {jam,decision,call,pot,hands,folds}=experiment.againstOpen;
  const {lesson}=articleById.get('bubble-no-fold');
  assert.equal(lesson.nodeIds[0],jam);
  assert.ok(lesson.nodeIds.includes(decision));
  assert.ok(folds.slice(-2).every(id=>lesson.nodeIds.includes(id)));
  assert.equal(nodes[jam].pot+3+call,pot);
  assert.equal(pot,experiment.pot);
  assert.deepEqual(nodes[jam].stacks,nodes[experiment.decision].stacks);
  assert.equal(nodes[decision].parent,jam);
  assert.equal(rate(decision,'C'),100);
  assert.equal(rate('br-as20-CO-R2-F-F-RAI','C'),100);
  assert.equal(rate(jam,'R4','A9o'),100);
  assert.equal(rate(jam,'C','Q9s'),100);
  const model=fit(6);
  for(const [h,row] of Object.entries(hands)){
    const diff=gap(jam,h,'R4','F');
    const {win,split}=row.steps.at(-1);
    assert.ok(Math.abs(model.win*win+model.split*split-model.fold-diff)<.008,h);
  }
});
