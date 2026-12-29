import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById,neighbors} from './study/catalog.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';
import {studyText} from './study/documents.js';
import {bountyPath,bountyView} from './study/knockout-lab.js';

function lesson(id){
  const article=articleById.get(id)?.lesson;
  assert.ok(article,'Missing article '+id);
  return article;
}

const values=(id,index)=>lesson(id).sections[index].chart.rows.map(([,x])=>x);

test('the late PKO series keeps the same CO stacks from 100 to eight left and separates 20bb from the 2bb open',()=>{
  const id='core-pko-cutoff';
  const series=lesson(id).nodeIds.map(k=>nodes[k]).filter(n=>n.mode==='PKO'&&n.actor==='CO');
  assert.deepEqual(series.map(n=>n.stage),['PCT10','PCT5','T3','T2','FT']);
  for(const n of series){
    assert.deepEqual(n.stacks,[45,50,35,25,40,20,10,15]);
    assert.ok(n.actions.some(a=>a.code==='R20'&&a.jam));
  }
  assert.deepEqual(values(id,0),[11.32,10.3,6.96,4.05,1.61]);
  assert.deepEqual(values(id,1),[27.51,26.25,28.61,31.72,39.15]);
  assert.deepEqual(values(id,2),[3.86,4.7,1.56,.03,3.13]);
  assert.deepEqual(values(id,3),[99.69,100,48.54,2.5,0]);
  assert.deepEqual(values(id,4),[64.16,48.88,64,44.69]);
  assert.deepEqual(values(id,5),[74.65,.02,20.64,71.92,100]);
});

test('a minraise retains the BB’s 54s against ATo, not a guaranteed extra blind of value',()=>{
  const l=lesson('core-pko-cutoff'),call=nodes['k17128-BB-CO'],jam=nodes['k17128-BB-CO-jam'];
  const group=opposition(call,l.focus).find(g=>g.code==='C');
  const hand=group.kept.find(x=>x.name==='54s');
  assert.equal(hand.w,4);
  assert.equal(jam.hands['54s'].freq[0],1);
  const p=l.sections[4].paragraphs.find(x=>x.includes('54s'));
  assert.ok(p.includes((100*hand.eq).toFixed(2)+'%'));
  assert.doesNotMatch(p,/Kx/);
});

test('The BB loses a quarter of the CO shove combinations when the lowest pair moves to a minraise',()=>{
  const id='core-pko-cutoff';
  assert.deepEqual(values(id,6),[55.14,45.19,57.99,49.82]);
  assert.equal(lesson(id).sections[6].chart.unit,'%');
});

test('the last two tables use the PKO call range and do not invent an unobserved regular-tournament reply',()=>{
  const id='ko-cutoff-pairs';
  const replies=lesson(id).nodeIds.map(k=>nodes[k]).filter(n=>n.stage==='T2'&&n.actor==='BB');
  assert.deepEqual(replies.map(n=>[n.mode,n.pot]),[['PKO',4.5],['PKO',22.5]]);
  assert.deepEqual(values(id,0),[100,100,70.36,74.21,0]);
  assert.deepEqual(values(id,1),[-.0318,-.02452,.0225,.01637]);
  assert.deepEqual(values(id,2),[41.23,43.15,50.53]);
  assert.deepEqual(values(id,3),[.04306,.0125,.0001,.00006,-.01169]);
  assert.deepEqual(values(id,4),[1.04,70.36,91,0]);
});

test('after CO opens to two the big blind may jam, after an effective shove it can only call or fold',()=>{
  const open='ko-cutoff-defence',jam='ko-cutoff-catch';
  assert.deepEqual(values(open,0),[58.49,32.9,18.18,17.58]);
  assert.deepEqual(values(open,1),[99.99,88.94,0,0,0]);
  assert.deepEqual(values(open,2),[49.77,51.03,51.39,52.86]);
  assert.deepEqual(values(open,3),[-.11461,.10963,-.02518,.00041]);
  assert.deepEqual(values(jam,0),[18.26,18.4,16.93,16.45,14.52]);
  assert.deepEqual(values(jam,1),[5.58,1.87,3.71,4]);
  assert.deepEqual(values(jam,2),[52.56,57.99,47.45,51.01]);
  assert.deepEqual(values(jam,3),[-.00064,.26275,-.07962,.11959]);
});

test('20bb open shoves and calls run in opposite directions across formats, with the bounty on SB only',()=>{
  const id='core-pko-equal-blinds';
  assert.deepEqual(values(id,0),[10.16,30.53,9.63]);
  assert.deepEqual(values(id,1),[23.38,9.88,15.59]);
  assert.deepEqual(values(id,2),[100,42.53,12.12,0]);
  assert.deepEqual(values(id,3),[100,0,39.46,85.61]);
  assert.deepEqual(values(id,4),[52.79,83.45,50.99]);
  assert.deepEqual(values('ko-equal-catch',1),[57.87,56.98,65,63.75]);
  assert.deepEqual(values('ko-equal-catch',2),[46.34,43.34]);
  assert.deepEqual(values('ko-equal-catch',3),[-.20097,.4444,1.00798,1.45901,1.94404]);
});

test('at 30bb the two raise sizes differ and the value of checking a limp stays in every EV comparison',()=>{
  const iso='ko-equal-iso',fours='ko-equal-fours';
  assert.deepEqual(values(iso,0),[5.22,.44,5.85,.57]);
  assert.deepEqual(values(iso,2),[98.95,4.38,50.43,99.99]);
  assert.deepEqual(values(iso,3),[59.43,59.97,63.48,63.79]);
  assert.deepEqual(values(fours,0),[0,.131,.122,.234,.252]);
  assert.deepEqual(values(fours,1),[0,52.09,100]);
  assert.deepEqual(values(fours,2),[-.22409,-.12578]);
  assert.deepEqual(values(fours,3),[56.58,55.53,55.59]);
  assert.deepEqual(values(fours,4),[-.02684,-.00094,-.0029,.00836,.07582]);
});

test('each comparison opens the featured hand and a matched control from the public lesson and Markdown',()=>{
  for(const [id,key] of [
    ['core-pko-cutoff','pko-bubble'],['core-pko-equal-blinds','pko'],
    ['ko-cutoff-pairs'],['ko-cutoff-defence'],['ko-cutoff-catch'],
    ['ko-equal-catch'],['ko-equal-iso'],['ko-equal-fours']
  ]){
    const article=lesson(id);
    if(key)assert.equal(neighbors(article).unit.key,key);
    else assert.equal(neighbors(article).kind,'advanced');
    const path=bountyPath(article.bountyStudy);
    const {current}=bountyView(path.split('/'));
    assert.equal(article.bountyStudy.hand,article.focus);
    for(const sample of [current.knockout,current.regular]){
      assert.ok(article.nodeIds.includes(sample?.id)&&!sample.approx&&Number.isFinite(sample.value),id);
    }
    for(const node of article.nodeIds)assert.ok(nodes[node]?.hands[article.focus]?.reach>0,node);
    const text=studyText('/study/lesson/'+exampleId(id));
    assert.ok(text.includes('/study/'+path+'.md)'),id);
    assert.doesNotMatch(text.replace(/https?:\/\/\S+/g,''),/F-F-|\bR(?:AI|\d)|undefined|NaN/);
  }
});
