import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {replay} from './study/notation.js';
import {lessonStudy} from './study/lesson-study.js';
import {handFrequency} from './study/hand-classes.js';

const entry=slug=>articleById.get('core-field-cold-'+slug);
function values(slug){
  const {lesson}=entry(slug)??{};
  assert.ok(lesson,slug);
  return lesson.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('three identical cold-calling ranges then lose exactly four suited ace-jacks before 88 starts mixing',()=>{
  const [total,ev,ten,price,opener,eights]=values('jack');
  assert.deepEqual(total,[5.88,5.88,5.88,5.58,5.31]);
  assert.deepEqual(ev,[.271,.144,.264,-.485,-.472]);
  assert.deepEqual(ten,[100,94,30.5,0,0]);
  assert.deepEqual(price,[41.94,46.75,43.24,44.4]);
  assert.deepEqual(opener,[2.338,2.126,1.071,1.203,.532]);
  assert.deepEqual(eights,[.696,.561,-.002,-1.191]);
  const range=d=>{
    const n=nodes[entry('jack').lesson.nodeIds.find(id=>nodes[id].depth===d&&nodes[id].actor==='BB')];
    const i=n.actions.findIndex(a=>a.code==='C');
    return Object.keys(n.hands).filter(h=>handFrequency(h,n.hands[h])[i]>.999).sort();
  };
  const base=['AA','KK','QQ','JJ','TT','99','88','AKs','AQs','AJs','AKo','AQo'].sort();
  for(const d of [10,12,14])assert.deepEqual(range(d),base);
  assert.deepEqual(range(17),base.filter(h=>h!=='AJs'));
});

test('20bb BB AJs prefers to cold shove over a 5.5bb raise yet cannot call a direct SB shove',()=>{
  const [price,raise,behind,versus,all,open,selected,change,positions,other]=values('shove');
  assert.deepEqual(price,[.244,-.472,-.014,.144]);
  assert.deepEqual(raise,[88,0,14.5,5.51]);
  assert.deepEqual(behind,[2.64,2.64,5.28]);
  assert.deepEqual(versus,[12.94,7.28,32.22,28.02]);
  assert.deepEqual(all,[46.84,47.19,45.48,47.73]);
  const reply='after20-UTG-SB-BB-UTG';
  const sb=['after20-UTG-SB-BB-F-SB','after20-UTG-SB-BB-C-SB'];
  for(const id of [reply,...sb])assert.ok(entry('shove').lesson.nodeIds.includes(id));
  assert.deepEqual(Object.entries(nodes[reply].hands).filter(([,h])=>h.freq[1]).map(([h])=>h).sort(),['AA','AKs','JJ','KK','QQ']);
  assert.deepEqual(sb.map(id=>nodes[id].pot+14.5),[43,61]);
  assert.deepEqual(sb.map(id=>nodes[id].hands.AJo.freq[1]),[0,0]);
  assert.deepEqual(open,[-1.162,1.064,-.172,1.522]);
  assert.deepEqual(selected,[46.84,47.19,31.53,29.15]);
  assert.deepEqual(change,[2.636,-3.004,3.224,-.008]);
  assert.deepEqual(positions,[.244,-.472,.702,.785]);
  assert.deepEqual(other,[.06,.244,-.248]);
});

test('30bb KJs leaves the small blind once, then the big blind flips KJs and AJo as the jammer changes',()=>{
  const [price,calls,frequency,edge,ace,king,without,close]=values('kings');
  assert.deepEqual(price,[46.02,45.6,44.64]);
  assert.deepEqual(calls,[-.311,.197,1.38]);
  assert.deepEqual(frequency,[2.95,6.7,6.79,8.22]);
  assert.deepEqual(edge,[.197,-1.102,-1.427,.259]);
  assert.deepEqual(ace,[40.8,26.12,29.92,25.9]);
  assert.deepEqual(king,[29.88,50,43.82]);
  assert.deepEqual(without,[45.77,47.78,46.35,45.98]);
  assert.deepEqual(close,[-1.102,.005,.259,2.127]);
  assert.equal(entry('shove').next.id,'core-field-cold-kings');
  const {lesson}=entry('kings');
  const actors=['SB','BB','CO','BTN','SB','BB','CO'];
  const jamFrom=['BTN','BTN','BTN',undefined,undefined,'SB','SB'];
  for(const [i,id] of lesson.nodeIds.entries()){
    const n=nodes[id];
    assert.equal(n.gametype,'MTTGeneral');
    assert.equal(n.depth,30);
    const {next,events}=replay(n);
    assert.equal(n.actor,actors[i]);
    assert.equal(next,n.actor);
    assert.equal(events.find(a=>a.jam)?.seat,jamFrom[i]);
    assert.deepEqual(events.filter(a=>a.code!=='F'&&!a.jam).map(a=>[a.seat,a.code]),[['CO','R2.1']]);
  }
});

test('the blind can still face an overcall while the opener acts after a fold',()=>{
  assert.equal(entry('jack')?.next.id,'core-field-cold-shove');
  for(const slug of ['jack','shove']){
    const {lesson}=entry(slug);
    assert.equal(lesson.topic,'threebet');
    const {examples,nodeIds}=lessonStudy(lesson).controls;
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    for(const [i,id] of nodeIds.entries()){
      const n=nodes[id];
      assert.equal(n.gametype,'MTTMRonlyGeneral');
      assert.ok(n.hands[examples[i]]?.reach>0,id+' '+examples[i]);
      if(n.actor==='BB')assert.match(n.line[0],/-(?:R5\.5|R7\.1|RAI)$/);
      if(id==='after20-UTG-SB-BB-UTG'){
        assert.equal(n.actor,'UTG');
        assert.equal(n.line[0],'R2-F-F-F-F-F-R5.5-RAI');
      }else if(id.startsWith('after20-')){
        assert.equal(n.actor,'SB');
        const action=id==='after20-UTG-SB-BB-F-SB'?'F':'C';
        assert.equal(n.line[0],'R2-F-F-F-F-F-R5.5-RAI-'+action);
      }else if(n.actor==='UTG')assert.match(n.line[0],/^R2(?:\.1)?-F-F-F-F-F-RAI-F$/);
    }
  }
});
