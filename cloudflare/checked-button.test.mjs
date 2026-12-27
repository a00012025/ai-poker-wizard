import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {boardText,replay} from './study/notation.js';
import {suitDecision} from './study/suit-decisions.js';
import {jointDeal} from './study/deal-mass.js';
import {riverData} from './study/river-study.js';
import {showdownHands} from './study/runout.js';
import {deck} from './study/board.js';
import nodes from './study/data.js';

const ace='As7d2c',king='Ks7d2h';
const stab=(d,b)=>'srp'+d+'-utg-btn-'+b+'-X';
function article(slug){
  const entry=articleById.get('checked-button-'+slug);
  assert.ok(entry,slug);
  return entry;
}

for(const [slug,board,hero,family,boards,tones] of [
  ['two-pair',ace,'Ah7h','aceDry',[ace],['raise',null,null,null,'call',null,'raise',null]],
  ['ace-high',king,'As3s','king',[king],['raise',null,null,null,null,'raise','call']],
  ['wheel',ace,'5s4s','aceDry',[ace,king],['call','raise',null,null,null,'fold',null,'raise']]
]){
  test(slug+' starts with BTN after a real UTG check and keeps supporting decisions in the correct seats',()=>{
    const entry=article(slug),l=entry.lesson;
    const {controls}=lessonStudy(l),{nodeIds,spectrum,examples}=controls;
    assert.equal(entry.chapter.key,'checked-button-two-pair');
    assert.equal(l.topic,'ip_field');
    assert.equal(controls.holding,hero);
    assert.equal(nodeIds[0],stab(80,board));
    assert.deepEqual([spectrum[0],spectrum[4],spectrum[5]],[nodeIds[0],'0',hero]);
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    assert.ok(articleText(entry).includes('/report/80/SRP/UTG/BTN/ip/'+family));
    assert.ok(l.intro.includes(boardText(board))&&l.intro.includes(boardText(hero)));
    for(const [i,key] of nodeIds.entries()){
      assert.ok(nodes[key].hands[examples[i]]?.reach>0,key);
      assert.equal(replay(nodes[key]).next,nodes[key].actor,key);
    }
    for(const b of boards)for(const d of [50,80]){
      const id=stab(d,b),root=nodes[id].parent;
      assert.ok(nodeIds.includes(id)&&nodeIds.includes(root));
      assert.equal(nodes[id].pot,7.1);
      assert.ok(suitDecision(id,hero)?.reach>0);
      assert.deepEqual(nodes[id].line,['R2.3-F-F-F-F-C-F-F','X','']);
      const holdings=l.sections.filter(s=>s.riverStudy?.board.startsWith(b)).map(s=>s.riverStudy.hands);
      for(const [ours,theirs] of holdings){
        for(const h of ours)assert.ok(suitDecision(id,h)?.reach>0,id+h);
        for(const h of theirs)assert.ok(jointDeal(id)[1].rows.some(r=>r.combo===h&&r.reach>0),id+h);
      }
    }
    assert.deepEqual(l.sections.map(s=>s.chart.colors),tones);
    assert.ok(l.sections.every(s=>s.chart.rows.every(([label,v])=>label&&Number.isFinite(v))));
  });
}

function examples(slug){
  const {sections}=article(slug).lesson;
  const game=riverData(sections.find(s=>s.riverStudy).riverStudy);
  const counts=game.games.map(group=>group.map(rows=>[1,0,-1].map(v=>rows.filter(row=>row[1]===v).length)));
  return {counts,values:sections.map(s=>s.chart.rows.map(r=>r[1]))};
}

test('holding a seven instead of a deuce changes the single-pair showdown, not the number of those checks',()=>{
  const {values,counts}=examples('two-pair');
  assert.deepEqual(values[0],[100,29.3,60.5,17.1]);
  assert.deepEqual(values[1],[91.71,88.02,85.46,71.36]);
  assert.deepEqual(counts,[[[43,1,0]],[[2,3,39]]]);
  assert.deepEqual(values[2],[84.29,70.81]);
  assert.deepEqual(values[3],[16.36,16.36,.268,.872]);
  assert.deepEqual(values[6],[29.3,63.1]);
  assert.deepEqual(values[7],[-.0022,-.0161,.1612,-.0077]);
});

test('UTG answers the pot bet after checking A72. Keep actual callers separate from all checks and all bare aces',()=>{
  const id=stab(80,ace)+'-vs-R7p1',n=nodes[id];
  assert.equal(n.actor,'UTG');
  assert.equal(n.pot,14.2);
  assert.equal(n.line[1],'X-R7.1');
  const ix=nodes[n.parent].actions.findIndex(a=>a.code==='R7.1');
  for(const [slug,hero] of [['two-pair','Ah7h'],['wheel','5s4s']]){
    const l=article(slug).lesson;
    assert.ok(l.nodeIds.includes(id));
    assert.deepEqual(l.replyStudy,{id,combo:hero});
    assert.ok(suitDecision(n.parent,hero).freq[ix]>0);
  }
  assert.equal(suitDecision(n.parent,'Ah2h').freq[ix],.171);
  assert.equal(suitDecision(id,'AcKh').freq[1],.999);
  const pair=examples('two-pair').values,draw=examples('wheel').values;
  assert.deepEqual(pair[4],[16.357,15.511,34.797,35.624]);
  assert.deepEqual(pair[5],[85.46,86.79,71.36,78.47]);
  assert.deepEqual(draw[5],[98.53,94.05,90.93,9.19]);
  assert.deepEqual(draw[6],[3.426,1.377,.833,1.662]);
});

test('on K72 the unpaired ace-high subset, the full range, and the actual EV of betting answer different questions',()=>{
  const {values,counts}=examples('ace-high');
  assert.deepEqual(values[0],[86.4,17.4,35.8,0]);
  assert.deepEqual(values[1],[21.52,86.46,17.88,18.48]);
  assert.deepEqual(values[2],[30.5,53.13,32.87,38.82]);
  assert.deepEqual(values[3],[26.32,78.44,13.85,13.66]);
  assert.deepEqual(counts,[[[15,0,29],[15,0,29]],[[42,0,2],[12,0,32]]]);
  assert.deepEqual(values[4],[.0314,.0132,.0275,-.1677,-.0342,-.291]);
  assert.deepEqual(values[5],[80.3,35.5,86.4,17.4]);
  assert.deepEqual(values[6],[84.17,99.17,24.93,20.23]);
  for(const d of [50,80]){
    const l=article('ace-high').lesson;
    assert.ok(l.nodeIds.includes(stab(d,ace))&&l.nodeIds.includes(nodes[stab(d,ace)].parent));
    for(const b of [ace,king])assert.ok(suitDecision(stab(d,b),'Ad3d').reach>0);
  }
});

test('the 990 legal runouts count a backdoor flush and a straight only once and never give the low draw a phantom tie',()=>{
  const {values,counts}=examples('wheel');
  assert.deepEqual(values[0],[65.03,76.72,49.72,57.21]);
  assert.deepEqual(values[1],[15.33,4.84,5.6,.12]);
  assert.deepEqual(values[2],[236,101]);
  assert.deepEqual(values[3],[29.82,21.09,23.84,10.2]);
  assert.deepEqual(counts,[[[14,0,30]],[[7,0,37]]]);
  assert.deepEqual(values[4],[.1374,-.009,.1712,-.0162]);
  assert.deepEqual(values[7],[95.23,95.55,54.52,55.45]);
  for(const [i,b] of [ace,king].entries()){
    const hold={BTN:'5s4s',UTG:'AcKh'};
    const remaining=deck.filter(c=>!(b+hold.BTN+hold.UTG).includes(c));
    let straights=0,flushes=0,both=0,wins=0;
    for(const [j,c] of remaining.entries())for(const d of remaining.slice(0,j)){
      const board=b+c+d;
      const {BTN,UTG}=showdownHands(board,hold);
      assert.notEqual(BTN.value,UTG.value);
      if(BTN.value>UTG.value)wins++;
      const ranks=board+hold.BTN;
      const straight=['A2345','23456','34567','45678'].some(line=>[...line].every(v=>ranks.includes(v)));
      const flush=c[1]==='s'&&d[1]==='s';
      if(straight)straights++;
      if(flush)flushes++;
      if(straight&&flush)both++;
    }
    assert.deepEqual([straights,flushes,both],i?[44,45,3]:[186,45,10]);
    assert.equal(wins,values[2][i]);
    assert.equal(wins,straights+flushes-both+15);
  }
});
