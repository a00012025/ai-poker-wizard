import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import tables from './study/icm.json' with {type:'json'};
import {pair} from './study/pressure-pair.js';
import {deck} from './study/board.js';
import {handClass,classes,classSize} from './study/hand-classes.js';
import showdown from './study/showdown.json' with {type:'json'};
import {showdownHands} from './study/runout.js';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {readerData,readingPage} from './study/reader.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText,replay} from './study/notation.js';

const ids=['cutoff-even-jack','cutoff-even-nine'];
const bb=['ap-7979-CO-BB-R2','i25-BB-CO'];
const push=['fu-7979-CO-BB-R7.5','fu-9648-CO-BB-R7.5'];
const answer=[push[0]+'-RAI',push[1]+'-R30'];
const lesson=i=>articleById.get(ids[i])?.lesson;
const row=(i,j)=>lesson(i).sections[j].chart.rows.map(x=>x[1]);
const round=(x,n=4)=>+x.toFixed(n),percent=x=>round(100*x,2);

// Independently enumerate all C(50,2) possible CO holdings after BB's
// two cards are known. The fourth action is the shove, not the 15bb 4bet.
function against(i,cards,keep=()=>true){
  const n=nodes[push[i]],live=deck.filter(c=>!cards.includes(c));
  assert.equal(live.length,50);
  const equities=showdown.matrix[classes.indexOf(handClass(cards))];
  let mass=0,won=0;
  for(const [index,a] of live.entries())for(const b of live.slice(0,index)){
    const h=handClass(a+b),d=n.hands[h];
    if(!d||!keep(h))continue;
    const weight=d.reach*d.freq[3]/d.freq.reduce((s,v)=>s+v,0)/classSize(h);
    mass+=weight;
    won+=weight*equities[classes.indexOf(h)]/10000;
  }
  return {mass:round(mass),equity:percent(won/mass),chip:round(61.5*won/mass-22.5,5)};
}

test('both examples start on the BB decision for 22.5 more, with CO shoving over 7.5',()=>{
  for(const [i,id] of answer.entries()){
    const n=nodes[id],before=nodes[push[i]],blind=nodes[bb[i]],l=lesson(i);
    assert.equal(n.parent,push[i]);
    assert.equal(before.parent,bb[i]);
    assert.equal(n.line[0],'F-F-F-F-R2-F-F-R7.5-'+(i?'R30':'RAI'));
    assert.deepEqual(n.stacks,Array(8).fill(30));
    assert.deepEqual([blind,before,n].map(p=>p.actor),['BB','CO','BB']);
    assert.deepEqual([blind,before,n].map(p=>p.pot),[4.5,11,39]);
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    assert.ok(l,ids[i]);
    const {controls}=lessonStudy(l);
    assert.equal(controls.nodeIds[0],id);
    assert.equal(controls.examples[0],i?'99':'JTs');
    assert.equal(controls.holding,i?'9s9d':'JsTs');
    assert.equal(replay(readerData(l).rows[0]).next,'BB');
    assert.ok(l.intro.includes(boardText(l.holding)));
    for(const [j,k] of controls.nodeIds.entries())assert.ok(nodes[k].hands[controls.examples[j]]?.reach>0,k);
  }
});

test('the chip solution calls only the 2.2076 JTs that actually raised, before switching entirely away from 7.5',()=>{
  const [chip,icm]=answer.map(id=>nodes[id]);
  assert.deepEqual(chip.hands.JTs,{reach:2.2076,freq:[0,1],ev:[0,1.63473]});
  assert.deepEqual(chip.hands.A5o,{reach:3.0816,freq:[1,0],ev:[0,-1.34889]});
  assert.equal(icm.hands.JTs,undefined);
  assert.equal(nodes[bb[1]].hands.JTs.freq[2],0);
  assert.equal(icm.hands.JTo.reach,2.7876);
  assert.deepEqual(icm.hands.JTo.ev,[0,-1.64782]);
  assert.ok(lesson(0));
  assert.deepEqual(row(0,0),[2.2076,3.0816,.7944,1.3212]);
  assert.deepEqual(row(0,1),[1.63473,-1.34889,.6758,1.94657]);
  assert.deepEqual(row(0,9),[44.81,59.18,55.19,0,0,40.82]);
  const d=inspectApproach(approachState(lesson(0).approachStudy.split('/')));
  assert.equal(d.current.id,bb[1]);
  assert.equal(d.reference.id,bb[0]);
  assert.equal(d.hand,'JTs');
  assert.equal(d.metric,'raise');
});

test('JTs blocks JJ and TT while A5o removes one quarter of the shoving AQ and AK combinations',()=>{
  const cards=['JsTs','As5d'],a=h=>/^A[KQ]/.test(h),pairs=h=>['JJ','TT'].includes(h);
  assert.equal(nodes[push[0]].hands.AA.freq[3],0);
  assert.equal(nodes[push[0]].hands.KK.freq[3],0);
  assert.ok(lesson(0));
  assert.deepEqual(row(0,2),[12.9844,11.8708,9.6174,10.8786,0]);
  assert.deepEqual(row(0,3),[a,pairs,()=>true].flatMap(f=>cards.map(c=>against(0,c,f).mass)));
  assert.deepEqual(row(0,4),['AQo','AKo','KQo'].flatMap(h=>cards.map(c=>against(0,c,k=>k===h).equity)));
  assert.deepEqual(row(0,6),[()=>true,h=>!a(h)].flatMap(f=>cards.map(c=>against(0,c,f).equity)));
  const withoutLow=cards.map(c=>against(0,c,h=>!['33','44','55','66','77'].includes(h)).equity);
  assert.deepEqual(withoutLow,[36.26,34.62]);
  assert.deepEqual(row(0,7),[...withoutLow,...cards.map(c=>against(0,c,h=>!pairs(h)).equity)]);
  assert.deepEqual(row(0,8),cards.flatMap((c,j)=>[against(0,c).chip,j?-1.34889:1.63473]));
});

test('on Ac9s8s2d the spade straight draw overlaps twice and A5o only wins on the three remaining fives',()=>{
  const board='Ac9s8s2d',CO='AhQd',counts=[];
  for(const BB of ['JsTs','JsTd','As5d']){
    const rivers=deck.filter(c=>!(board+CO+BB).includes(c));
    const results=rivers.map(r=>showdownHands(board+r,{BB,CO}));
    assert.equal(rivers.length,44);
    assert.ok(results.every(x=>x.BB.value!==x.CO.value));
    const wins=rivers.filter((r,i)=>results[i].BB.value>results[i].CO.value);
    const expected=rivers.filter(r=>BB==='As5d'?r[0]==='5':'Q7'.includes(r[0])||BB==='JsTs'&&r[1]==='s');
    assert.deepEqual(wins,expected);
    counts.push(wins.length);
  }
  assert.deepEqual(counts,[14,7,3]);
  assert.ok(lesson(0));
  assert.deepEqual(row(0,5),counts);
  assert.match(lesson(0).sections[5].paragraphs.join(''),/A☘️9♠️8♠️2🔷/);
});

test('the denominator expands before the shove while fewer combinations eventually call',()=>{
  const totals=[],seen=[],counts=[],folds=[];
  for(const [i,id] of bb.entries()){
    const hands=nodes[id].hands;
    assert.equal(Object.keys(hands).length,169);
    const sum=Object.values(hands).reduce((s,d)=>s+d.reach*d.freq[2]/d.freq.reduce((x,y)=>x+y,0),0);
    const last=Object.values(nodes[answer[i]].hands);
    totals.push(round(sum));
    seen.push(round(last.reduce((s,d)=>s+d.reach,0)));
    counts.push(round(last.reduce((s,d)=>s+d.freq[1]*d.reach,0)));
    folds.push(round(last.reduce((s,d)=>s+d.freq[0]*d.reach,0)));
  }
  assert.deepEqual(totals,[122.3686,154.832]);
  assert.deepEqual(seen,[122.2872,154.743]);
  assert.deepEqual(counts,[68.4072,63.3626]);
  assert.ok(lesson(1));
  assert.deepEqual(row(1,0),[55.91,40.93]);
  assert.deepEqual(row(1,1),[9.23,11.68,4.77,.46]);
  assert.deepEqual(row(1,2),[...totals,...counts,...folds]);
  assert.deepEqual(row(1,3),[percent(counts[0]/totals[0]),percent(counts[0]/totals[1]),percent(counts[1]/totals[1])]);
  assert.notEqual(row(1,3)[2],row(1,0)[1]);
  const upper=percent((counts[1]+totals[1]-seen[1])/totals[1]);
  assert.equal(upper,40.98);
  assert.ok(lesson(1).sections[3].chart.insight.includes(upper+'%'));
  assert.deepEqual(row(1,4),[.7944,3.081,1.3212,9.9888,4.602,5.6934]);
  const moved=['99','AQo','TT'].flatMap(h=>answer.map(id=>nodes[id].hands[h]));
  assert.ok(moved.every(d=>d.freq[1]===1));
  assert.deepEqual(moved.map(d=>d.reach),row(1,4));
  assert.deepEqual(row(1,5),[50.7176,17.6896,12.645]);
  const [common,lost,added]=row(1,5);
  assert.deepEqual([lost,added].map(x=>round(common+x)),counts);
  assert.equal(round(moved.reduce((s,d,i)=>s+(i%2?1:-1)*d.reach,0)+nodes[answer[1]].hands['88'].reach),added);
});

test('only the 30bb all-in contributes to equity, and the ICM verdict on 55 differs from the chip price',()=>{
  assert.ok(lesson(1));
  const d=inspectApproach(approachState(lesson(1).approachStudy.split('/')));
  assert.equal(d.current.id,answer[1]);
  assert.equal(d.reference.id,answer[0]);
  assert.equal(d.hand,'99');
  assert.equal(d.metric,'call');
  assert.deepEqual(lesson(1).pressurePreset,{track:'equal',remaining:250,hero:7,villain:4});
  assert.deepEqual(row(1,6),[99.91,3.51,18.95,98.09,0,99.99]);
  assert.deepEqual(row(1,7),['9s9d','AsQd'].flatMap(c=>answer.map((_,i)=>against(i,c).equity)));
  const cards=['As5d','5s5d','8s8d','9s9d','AsQd'];
  assert.deepEqual(row(1,8),cards.map(c=>against(1,c).equity));
  assert.deepEqual(row(1,9),[-1.5323,-.33923,.35055,.88441,2.15212]);
  assert.equal(lesson(1).sections[9].chart.unit,' GTOW EV');
  for(const [k,c] of cards.entries()){
    assert.ok(against(1,c).equity>100*22.5/61.5);
    const h=nodes[answer[1]].hands[handClass(c)];
    assert.equal(h.freq[1],Number(row(1,9)[k]>0));
    assert.equal(h.ev[1]-h.ev[0],row(1,9)[k]);
  }
});

test('the weak aces fold at the end in both tournaments, while 66 stops raising before it can face the shove',()=>{
  const weak=['A2o','A3o','A6o'];
  for(const [i,id] of answer.entries()){
    const rows=weak.map(h=>nodes[id].hands[h]);
    assert.ok(rows.every(d=>d.freq[0]===1));
    assert.equal(round(rows.reduce((s,d)=>s+d.reach,0)),i?26.2404:9.4476);
  }
  assert.deepEqual(nodes[bb[1]].hands['66'].freq,[0,1,0,0]);
  assert.deepEqual(nodes[bb[1]].hands['55'].freq,[0,.9928,.0072,0]);
  assert.equal(nodes[answer[1]].hands['55'].reach,.0432);
  assert.equal(nodes[answer[1]].hands['55'].freq[0],1);
  assert.equal(nodes[answer[1]].hands['66'],undefined);
  const villains=(cards,indices)=>[0,1].map(i=>against(i,cards,h=>indices.includes(h)).mass);
  assert.deepEqual(villains('9s9d',['TT']),[1.137,5.8854]);
  assert.deepEqual(villains('9s9d',['99']),[.0001,.5099]);
  assert.deepEqual(villains('AsQd',['AKo','AKs']),[9.7383,.3159]);
  assert.deepEqual(villains('AsQd',['KJo','KJs']),[0,6.7884]);
  const exposure=pair(tables.find(t=>t.id==='t9648'),7,4);
  assert.equal(percent(exposure.rp),9.04);
  assert.ok(lesson(1).sections[8].paragraphs.some(p=>p.includes(String(percent(exposure.rp)))));
});

test('the river illustration labels the offsuit and folded hands as a comparison and isolates both straight flushes',()=>{
  const l=lesson(0),s=l.sections[5];
  assert.equal(nodes[answer[0]].hands.A5o.freq[0],1);
  assert.equal(nodes[answer[0]].hands.JTo,undefined);
  const straightFlushes=deck.filter(c=>!('Ac9s8s2dJsTsAhQd').includes(c)&&
    showdownHands('Ac9s8s2d'+c,{BB:'JsTs',CO:'AhQd'}).BB.hand.category===8);
  assert.deepEqual(straightFlushes.sort(),['7s','Qs']);
  assert.match(s.paragraphs.join(''),/兩張.*同花順|同花順.*兩張/);
  assert.match(s.paragraphs.join(''),/假設|只比較/);
});

test('the BB holding, conditional decisions, values and units are readable in both HTML and Markdown',()=>{
  for(const [i,id] of ids.entries()){
    const l=lesson(i);
    assert.ok(l,id);
    const html=readingPage(l),visible=html.replace(/<[^>]+>/g,''),md=articleText(articleById.get(id));
    assert.ok(html.includes('data-hero="BB"'));
    assert.ok(html.split('class="example-table"')[1].split('class="lead-in"')[0].includes(boardText(l.holding)));
    assert.ok(md.includes('/study/'+l.approachStudy));
    for(const ref of l.nodeIds)assert.ok(md.includes('/spot/'+ref),ref);
    for(const {chart:c} of l.sections){
      assert.ok(visible.includes(c.label)&&md.includes(c.label));
      for(const [key,value] of c.rows){
        assert.ok(visible.includes(key)&&md.includes(key),key);
        assert.ok(html.includes('title="'+value+c.unit+'"'),key);
        assert.ok(md.includes(Number(value.toFixed(5))+c.unit),key);
      }
    }
  }
});
