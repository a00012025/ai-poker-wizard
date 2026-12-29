import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById,collections} from './study/catalog.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {readerData} from './study/reader.js';
import {studyText} from './study/documents.js';

const stages=[250,180,160,152],tables=[9572,9524,11588,11601];
const series=(lesson,i)=>lesson.sections[i].chart.rows.map(([,value])=>value);
const row=(i,seat,price)=>'fu-'+tables[i]+'-'+seat+'-BB-R'+price;

test('the direct jam and smaller 3bet lessons sit beside the UTG responses on the same short blind table',()=>{
  const group=collections.flatMap(c=>c.topics).find(t=>t.key==='bubble-utg-small');
  assert.equal(group?.route,'icm');
  for(const key of ['bubble-utg-small','bubble-utg-return','bubble-middle-king','bubble-middle-ace']){
    assert.ok(group.list.some(l=>l.id===key),key);
  }
});

test('one fixed table has different small three-bet menus depending on who opened at 16% left',()=>{
  const counts=new Set();
  for(const [seat,left,prices] of [
    ['UTG+1',35,[5,4.5,5,5]],['LJ',20,[5,4.5,4.5,5]],['HJ',10,[5,4.5,4.5,5]]
  ]){
    for(const price of [4.5,5,15]){
      const live=stages.flatMap((n,i)=>price===15||prices[i]===price?[i]:[]);
      const spot=seat+'-reply-2-'+price+(price===15?'-jam':'');
      const parts=['approach','far',spot,String(stages[live[0]]),'AKo','call',live[1]===undefined?'only':String(stages[live[1]])];
      const state=approachState(parts);
      assert.ok(state,spot);
      const d=inspectApproach(state);
      const expected=live.map(i=>row(i,seat,price));
      // The added earlier table labels the same 15bb jam as RAI.
      if(price!==4.5)expected.unshift('fu-8026-'+seat+'-BB-'+(price===5?'R5':'RAI'));
      assert.deepEqual(d.points.map(p=>p.id),expected);
      assert.deepEqual(d.exposure,{effective:15,left,behind:[]});
      assert.equal(d.price.cost,price-2);
      assert.equal(d.price.final,price*2+1.5);
      for(const {id,node} of d.points){
        counts.add(id);
        assert.equal(node.actor,seat);
        assert.ok(node.hands.AKo.reach>0);
        assert.equal(nodes[node.parent].actor,'BB');
        assert.equal(nodes[nodes[node.parent].parent].actor,seat);
        assert.equal(node.pot,price+3.5);
      }
    }
  }
  assert.equal(counts.size,30);
});

test('the KTo example separates showdown equity against all opens, the big blind jam rate and directional risk',()=>{
  const l=articleById.get('bubble-middle-king')?.lesson;
  assert.ok(l);
  const state=approachState(l.approachStudy.split('/'));
  assert.equal(state.current.id,'t11588-BB-HJ');
  assert.equal(state.hand,'KTo');
  assert.deepEqual(l.pressurePreset,{track:'far',hero:7,villain:3,remaining:160});
  assert.equal(readerData(l).lesson.nodeIds[0],state.current.id);
  assert.deepEqual(series(l,0),[0,0,14.61,87.14,.07]);
  assert.deepEqual(series(l,1),[43.33,42.3,41.81,42.3,43.76]);
  assert.deepEqual(series(l,2),[4.84,7.02,5.59,3.57]);
  assert.deepEqual(series(l,3),[0,8.12,87.14]);
  assert.deepEqual(series(l,4),[32.23,31.37,30.17]);
  assert.deepEqual(series(l,5),[2.01,2.4]);
  for(const [i,f,q] of [[0,.698271,.325465],[1,.744841,.325764]]){
    const bb=nodes[nodes[row(i+2,'HJ',15)].parent];
    const gain=f*bb.pot+(1-f)*(31.5*q-14);
    assert.equal(+gain.toFixed(2),series(l,5)[i]);
    assert.ok(i?bb.hands.KTo.ev[3]<0:bb.hands.KTo.ev[3]>0);
  }
  assert.deepEqual(series(l,6),[.00122,-.00237,.00034]);
  assert.ok(studyText('/study/lesson/'+exampleId(l.id)).includes('/study/'+l.approachStudy));
});

test('the equal displayed ATo equities come from different calling prices in prize value and different pushing ranges',()=>{
  const l=articleById.get('bubble-middle-ace')?.lesson;
  assert.ok(l);
  const d=inspectApproach(approachState(l.approachStudy.split('/')));
  assert.equal(d.current.id,row(3,'HJ',15));
  assert.equal(d.reference.id,row(2,'HJ',15));
  assert.equal(d.price.cost,13);
  assert.equal(d.price.final,31.5);
  assert.equal(readerData(l).lesson.nodeIds[0],d.current.id);
  assert.deepEqual(series(l,0),[42.13,42.76,42.13]);
  assert.deepEqual(series(l,1),[11.65,7.19,8.37,7.24,0,16.39]);
  assert.deepEqual(series(l,2),[1.48,2.21,3.57]);
  assert.deepEqual(series(l,3),[81.65,19.52,0]);
  for(const seat of ['UTG+1','LJ','HJ']){
    assert.equal(nodes[row(3,seat,15)].hands.ATo.reach,12);
  }
  assert.equal(nodes[row(3,'UTG+1',15)].hands.ATo.ev[1],-.00009);
  assert.equal(nodes[row(3,'HJ',15)].hands.ATo.ev[1],-.24975);
  assert.deepEqual(series(l,4),[46.87,45.46,42.13]);
  assert.deepEqual(series(l,5),[58.93,8.75,7.87,29.56]);
  assert.ok(nodes[row(3,'HJ',5)].hands.ATo.freq[1]>.98);
});
