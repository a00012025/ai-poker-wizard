import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {coldCourse} from './study/content/preflop/cold-course.js';
import {jointFolds} from './study/content/preflop/joint-folds.js';
import {opposition} from './study/opposition.js';

const rows=(key,i)=>coldCourse.find(l=>l.id===key).sections[i].chart.rows.map(([,v])=>v);
test('a BB shove goes back to LJ, then to CO only on the examined LJ fold branch',()=>{
  const l=coldCourse.find(l=>l.id==='cold-cutoff'),text=l.sections[2].paragraphs.join(' ');
  const base='x-MTTGeneral-40.0-F-F-R2.3-F-R6.9-F-F-RAI';
  for(const [id,seat] of [[base,'LJ'],[base+'-F','CO']]){
    assert.ok(l.nodeIds.includes(id),id);
    const n=nodes[id];
    assert.equal(n.actor,seat);
    assert.equal(n.hands.AQo.freq[0],1);
    assert.equal(n.hands.AQs.freq[1],Number(seat==='CO'));
    assert.ok(text.includes((100*n.actions[1].freq).toFixed(2)+'%'));
  }
});

test('after a BB shove A5s gets fewer double folds, yet retains more equity against CO calls',()=>{
  const l=coldCourse.find(l=>l.id==='cold-wheel'),text=l.sections.flatMap(s=>s.paragraphs).join(' ');
  const lj=l.nodeIds[0]+'-RAI',co=lj+'-F';
  assert.ok(l.nodeIds.includes(lj)&&l.nodeIds.includes(co));
  for(const h of ['AJo','Q9s','AQo'])assert.equal(nodes[co].hands[h].freq[0],1);
  const sample=[['A5s','As5s'],['AQo','AsQd']].map(([h,cards])=>{
    const fold=jointFolds(lj,co,cards);
    const equity=opposition(nodes[co],h).find(g=>g.code==='C').eq;
    for(const p of [fold,equity])assert.ok(text.includes((100*p).toFixed(2)+'%'));
    return {fold,equity};
  });
  assert.ok(sample[0].fold<sample[1].fold&&sample[0].equity>sample[1].equity);
});

test('CO choosing a 3bet vs BB facing that same 3bet changes both price and options',()=>{
  assert.deepEqual(rows('cold-cutoff',0),[.992,.991,.621]);
  assert.deepEqual(rows('cold-cutoff',1),[2.246,2.246,2.246]);
  assert.deepEqual(rows('cold-cutoff',2),[-.027,-.426]);
});
test('A5s beats AQo as a cold shove but trails in equity against the whole CO 3bet range',()=>{
  assert.deepEqual(rows('cold-wheel',0),[.129,-.009,-.426,3.868]);
  const lesson=coldCourse.find(l=>l.id==='cold-wheel');
  const equity=rows('cold-wheel',1);
  assert.deepEqual(equity,[40.9,51.2]);
  for(const q of equity)assert.ok(lesson.feedback.includes(q+'%'));
});
test('a blocked suited queen must actually participate in the CO 3bet',()=>{
  const n=nodes['d40-LJ-CO-2'],raise=n.actions.findIndex(a=>a.code==='R6.9');
  const text=coldCourse.find(l=>l.id==='cold-wheel').sections[1].paragraphs.join(' ');
  const combos=h=>n.hands[h].reach*n.hands[h].freq[raise];
  assert.equal(combos('QJs'),0);
  assert.equal(combos('Q9s'),2.16);
  for(const weight of [69.15,64.34,combos('Q9s'),combos('Q9s')*3/4])assert.ok(text.includes(weight.toFixed(2)+' 組'));
  assert.ok(text.includes('Q9s'));
});
test('AQo faces a 25bb all in from the same SB against six different opens',()=>{
  assert.deepEqual(rows('cold-price',0),[-.205,.584,1.501,2.93,4.47,6.91]);
  assert.deepEqual(rows('cold-price',1),[46.7,48.8]);
});
test('BB can cold call the small 3bet over BTN but not over UTG in the sampled game tree',()=>{
  assert.deepEqual(rows('cold-flat',0),[14.5,1.5,2.5,0]);
  assert.deepEqual(rows('cold-flat',1),[.006,.012,.002,.824]);
  const l=coldCourse.find(l=>l.id==='cold-flat');
  const first=nodes[l.nodeIds[0]];
  assert.equal(first.stacks.at(-1),25);
  assert.equal(first.line[0].split('-').at(-1),'R6');
  assert.match(l.question,/AA.*6bb/);
  assert.doesNotMatch(l.question,/跟注全下/);
  assert.ok(!nodes[l.nodeIds[1]].actions.some(a=>a.code==='C'));
});
test('the call of a 3bet jam cannot be confused with a cold 4bet shove',()=>{
  assert.deepEqual(rows('cold-five',0),[-.374,-.374,-.896,.008,.04,.416]);
  assert.deepEqual(rows('cold-five',1),[-3.45,-3.34,-3.328,-2.594,-2.171,-1.168]);
  for(const l of coldCourse){
    assert.ok(nodes[l.nodeIds[0]].hands[l.focus]);
    for(const id of l.nodeIds)assert.equal(nodes[id].mode,'ChipEV');
  }
});

test('40bb CO still owes 33.1bb after LJ calls, but offsuit AK and TT stop calling',()=>{
  const l=coldCourse.find(s=>s.id==='cold-wheel'),paid='after40-LJ-BB-paid-CO';
  const n=nodes[paid],lj=nodes[n.parent],fold=nodes[n.parent+'-F'];
  assert.equal(n.line[0],'F-F-R2.3-F-R6.9-F-F-RAI-C');
  assert.equal(n.actor,'CO');
  assert.deepEqual([fold,n].map(s=>+(s.pot+33.1).toFixed(1)),[83.8,121.5]);
  assert.equal(lj.hands.AKo.freq[1],1);
  assert.deepEqual(n.hands.AKo.ev,[-.004,-4.13]);
  assert.doesNotMatch(l.sections[5].paragraphs.join(''),/CO 帶著 AJo 跟注/);
  assert.deepEqual(['TT','JJ','AKo','AKs'].map(h=>[fold.hands[h].freq[1],n.hands[h].freq[1]]),[[1,0],[1,1],[1,0],[1,1]]);
  assert.ok(l.nodeIds.includes(paid));
  assert.equal(l.focusByNode[paid],'AKo');
  assert.deepEqual(rows('cold-wheel',6),[3.789,-3.025,8.789,.499,7.041,-4.126,9.117,.569]);
  assert.deepEqual(rows('cold-wheel',7),[40.22,25.13,39.68,23.37]);
  assert.equal(l.sections[6].chart.unit,'bb');
  assert.equal(l.sections[7].chart.unit,'%');
  assert.doesNotMatch(l.sections[2].paragraphs.join(''),/沒列出 LJ 跟注/);
  assert.match(l.sections[7].chart.insight,/假設.*AQo|AQo.*假設/);
});

test('25bb UTG overcall after BB takes a 76bb pot, using a conditional range for the extra player',()=>{
  const l=coldCourse.find(s=>s.id==='cold-price'),paid='after25-UTG-SB-paid-UTG';
  const n=nodes[paid],bb=nodes[n.parent],fold=nodes['br-d25-UTG-SB-2-RAI-F'];
  assert.equal(n.line[0],'R2.1-F-F-F-F-F-RAI-C');
  assert.equal(n.actor,'UTG');
  assert.deepEqual([fold.pot+22.9,n.pot+22.9],[52,76]);
  assert.equal(bb.hands.AQo.freq[1],0);
  assert.deepEqual(['AQs','99','TT'].map(h=>bb.hands[h].freq[1]),[1,1,1]);
  assert.deepEqual(Object.keys(n.hands).filter(h=>n.hands[h].freq[1]).sort(),['AA','AKs','JJ','KK','QQ','TT']);
  assert.ok(l.nodeIds.includes(paid));
  assert.equal(l.focusByNode[paid],'AKo');
  assert.deepEqual(rows('cold-price',5),[1.594,-5.379,7.52,-.173,8.622,2.622,5.923,.323]);
  assert.deepEqual(rows('cold-price',6),[14.15,13,12.98,14.64,12.82]);
  assert.equal(l.sections[5].chart.unit,'bb');
  assert.equal(l.sections[6].chart.unit,'%');
  assert.doesNotMatch(l.sections[2].paragraphs.join(''),/沒有收錄 UTG/);
  assert.match(l.sections[6].chart.insight,/假設.*AQo|AQo.*假設/);
});

test('BTN shoves less after BB calls even as AA switches from flatting to shoving',()=>{
  const l=coldCourse.find(s=>s.id==='cold-flat'),id='after25-BTN-SB-flat-BTN';
  const paid=nodes[id],bb=nodes[paid.parent],fold=nodes[paid.parent+'-F'];
  assert.equal(paid.line[0],'F-F-F-F-F-R2.1-R6-C');
  assert.equal(paid.actor,'BTN');
  assert.equal(paid.pot+3.9,19);
  assert.deepEqual([fold,paid].map(n=>n.actions[2].freq),[.251252,.145246]);
  assert.deepEqual([fold,paid].map(n=>n.hands.AA.freq[2]),[0,1]);
  assert.deepEqual(paid.hands.KQo.freq,[.575,.425,0]);
  assert.deepEqual(['AA','TT','66','KQo'].map(h=>bb.hands[h].freq[1]),[.145,.015,.025,.01]);
  assert.equal(bb.hands.AKo.freq[1],0);
  assert.ok(l.nodeIds.includes(id));
  assert.doesNotMatch(l.sections[4].paragraphs.join(''),/沒有收錄/);
  assert.deepEqual(rows('cold-flat',6),[0,100,1.5,54,100,100,61,0]);
  assert.deepEqual(rows('cold-flat',7),[14.52,10.29,14.34,14.19,12.5]);
  for(const section of l.sections.slice(6))assert.equal(section.chart.unit,'%');
  assert.match(l.sections[7].chart.insight,/五家/);
});

test('same 19bb price for KJs, but only BB can close the action after a fold',()=>{
  const id='cold-flat-jack',l=coldCourse.find(s=>s.id===id);
  const stem='after25-BTN-SB-flat-jam-',sb=nodes[stem+'SB'],bb=nodes[stem+'F-BB'];
  assert.equal(sb.line[0],'F-F-F-F-F-R2.1-R6-C-RAI');
  assert.equal(bb.line[0],sb.line[0]+'-F');
  assert.deepEqual([sb,bb].map(n=>[n.actor,n.pot,n.hands.KJs.reach,n.hands.KJs.freq[1]]),
    [['SB',38,.52,0],['BB',38,.4,1]]);
  assert.ok(l);
  assert.equal(l.nodeIds[0],stem+'SB');
  assert.equal(l.focus,'KJs');
  assert.deepEqual(nodes['br-x-MTTMRonlyGeneral-25.0-F-F-F-F-F-R2.1-R6-F-RAI'].hands.KJs.ev,[.028,1.801]);
  assert.deepEqual(rows(id,0),[1.773,-.998,.946]);
  assert.deepEqual(rows(id,1),[39.93,34.42,39.12,34.05,44.02,38.63]);
  assert.deepEqual(rows(id,2),[.733,-.915,2.916,.4,3.358,.674]);
  assert.deepEqual(rows(id,3),[-.099,.494,.946,1.48,-.001]);
  assert.deepEqual(rows(id,4),[32.3,33.75,33.94,32.69,34.42,35.34]);
  assert.equal(bb.hands.A8s.freq[1],.28571);
  assert.equal(bb.hands.A8s.reach,.336);
  assert.match(l.sections[3].paragraphs.join(''),/28.57%/);
  assert.deepEqual(l.sections.slice(0,5).map(s=>s.chart.unit),['bb','%','bb','bb','%']);
});

test('BB behind the SB call keeps only AA and JJ, with both continuations covering every class',()=>{
  const id='cold-flat-jack',l=coldCourse.find(s=>s.id===id);
  const stem='after25-BTN-SB-flat-jam-',ids=[stem+'F-BB',stem+'C-BB'];
  const [fold,call]=ids.map(k=>nodes[k]);
  const first=nodes['x-MTTMRonlyGeneral-25.0-F-F-F-F-F-R2.1-R6'];
  const active=Object.keys(first.hands).filter(h=>first.hands[h].freq[1]).sort();
  assert.equal(active.length,14);
  assert.deepEqual([fold,call].map(n=>[n.actor,n.pot+19]),[['BB',57],['BB',76]]);
  assert.equal(call.line[0],nodes[stem+'SB'].line[0]+'-C');
  for(const n of [fold,call])assert.deepEqual(Object.keys(n.hands).sort(),active);
  assert.deepEqual([fold,call].map(n=>+Object.values(n.hands).reduce((s,h)=>s+h.reach,0).toFixed(3)),[4.132,4.14]);
  assert.deepEqual(active.filter(h=>fold.hands[h].reach!==call.hands[h].reach),['A8s']);
  assert.deepEqual(active.filter(h=>call.hands[h].freq[1]),['AA','JJ']);
  assert.deepEqual([fold,call].map(n=>n.actions[1].freq),[.674734,.226087]);
  assert.ok(l&&ids.every(k=>l.nodeIds.includes(k)));
  assert.deepEqual(rows(id,5),[.946,-3.811,3.749,-1.628,8.294,-.273,10.826,.251]);
  assert.deepEqual(rows(id,6),[.876,.06,.096,.156,.336,.344]);
  assert.deepEqual(rows(id,7),[22.61,18.68,19.22,18.19,5.55]);
  assert.deepEqual(l.sections.slice(5).map(s=>s.chart.unit),['bb',' 組','%']);
  assert.match(l.sections[6].paragraphs.join(''),/0\.008 組/);
  assert.match(l.sections[7].chart.insight,/假設/);
});
