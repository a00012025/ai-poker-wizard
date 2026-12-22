import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {bountyPath,bountyView} from './study/knockout-lab.js';
import {bountyLessons} from './study/content/core/bounty-lessons.js';

const lesson=slug=>bountyLessons.find(l=>l.id===(slug?'core-pko-'+slug:'core-pko'));
const values=(slug,index)=>lesson(slug).sections[index].chart.rows.map(([,v])=>v);

test('PKO examples use reachable hands, complete chart data and matching tournament controls',()=>{
  assert.ok(lesson(''),'No introductory PKO lesson');
  const insights=new Set();
  for(const l of bountyLessons){
    assert.equal(l.topic,'pko');
    assert.ok(l.aim&&l.focus&&l.nodeIds.length,l.id);
    assert.equal(l.nodeIds.length,new Set(l.nodeIds).size,l.id);
    const group=l.nodeIds.map(id=>nodes[id]);
    assert.equal(group[0].mode,'PKO');
    for(const [i,n] of group.entries()){
      const id=l.nodeIds[i],hand=l.focusByNode?.[id]??l.focus;
      assert.ok(n?.hands[hand]?.reach>0,id+' '+hand);
      assert.equal(n.street,'preflop');
      if(n.mode!=='PKO'){
        assert.ok(group.some(p=>p.mode==='PKO'&&p.actor===n.actor&&p.line[0]===n.line[0]&&
          p.stacks.join('/')===n.stacks.join('/')&&
          (n.mode==='ChipEV'||p.gametype.replace('ICMPKO','ICM')===n.gametype)),id);
      }
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows')?.get,l.id);
      assert.ok(chart.insight&&!insights.has(chart.insight)&&paragraphs[chart.after],l.id);
      insights.add(chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5,chart.label);
      assert.ok(chart.rows.every(([k,v])=>k&&Number.isFinite(v)),chart.label);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('The big blind pays nine more, can win only the small blind bounty and cannot rely on the shortcut alone',()=>{
  assert.deepEqual(values('',0),[5.951,1.587,1.429]);
  assert.deepEqual(values('',1),[42.86,33.39,39.85,40.13]);
  // 65o clears the simplified price at 750 left, but calling still loses tournament EV.
  assert.deepEqual(values('',2),[35.7,36.39,39.29,40.49]);
  assert.deepEqual(values('',3),[-.07312,-.1659,.18882,.39381]);
  assert.equal(lesson('').sections[3].chart.unit,' GTOW EV');
});

test('At equal depth a profitable reshove can be a losing call against the other sizing',()=>{
  assert.deepEqual(values('deep',3),[.1045,.01199,-.09634,-.88685]);
  assert.deepEqual(values('wheel',2),[97.72,.15]);
  assert.deepEqual(values('wheel',4),[-.56838,.60451,-1.14388,-.0542]);
});

test('Changing seats changes the last caller and the maximum amount he can match',()=>{
  assert.deepEqual(values('open',2),[.008,-.02718,.02202,-.00141]);
  assert.deepEqual(values('open',4),[40.34,41.12,52.05,54.41]);
  assert.deepEqual(values('effective',1),[14,14,31.5,31.5]);
  assert.deepEqual(values('effective',3),[41.91,48.67,42.88,42.78]);
});

test('The opener’s exact all-in and the prior flat determine which hands can call back',()=>{
  assert.deepEqual(values('reraise',3),[29.87,35.92,28.07,33.36]);
  assert.deepEqual(values('reraise',4),[-.45759,.18815,-.79184,-.35007]);
  assert.deepEqual(values('squeeze',1),[9.49,97.97,100]);
  assert.deepEqual(values('squeeze',3),[-.71542,.37523]);
  assert.deepEqual(values('squeeze',4),[.01,100,100]);
});

test('A limp/raise reaches the last call with a fraction of the original offsuit kings',()=>{
  assert.deepEqual(values('limp',2),[1.31,3.1,.72]);
  assert.deepEqual(values('limp',4),[-1.36816,-1.18734,1.39294]);
});

test('Opener position changes the 10bb shove range while the price stays fixed',()=>{
  assert.deepEqual(values('bubble',1),[8.53,16.23,19.15]);
  assert.deepEqual(values('bubble',3),[32.84,37.5,40.47]);
  assert.deepEqual(values('bubble',4),[0,11.32,8.3]);
});

test('The final table keeps both the button and small blind fixed and tracks a 4bb stack moving into BB',()=>{
  assert.deepEqual(values('final',1),[37.29,31.95,37.65,37.04]);
  assert.deepEqual(values('final',2),[-.00177,-.02561,.00042,-.09085]);
  assert.deepEqual(values('final',3),[0,100,100,0]);
});

test('Each linked PKO comparison reopens a measured hand in both tournament models',()=>{
  for(const l of bountyLessons){
    assert.equal(l.bountyStudy?.hand,l.focus,l.id);
    const {current}=bountyView(bountyPath(l.bountyStudy).split('/'));
    for(const sample of [current.regular,current.knockout]){
      assert.ok(l.nodeIds.includes(sample?.id)&&Number.isFinite(sample.value)&&!sample.approx,l.id);
    }
  }
});
