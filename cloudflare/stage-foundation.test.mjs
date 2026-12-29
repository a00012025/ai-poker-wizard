import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {core} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import {lessonStudy} from './study/lesson-study.js';
import {approachState} from './study/approach-model.js';

const stageLessons=core.filter(l=>l.id.startsWith('core-stage-'));

test('timeline compares each decision against the same eight-handed ChipEV table',()=>{
  const stages=new Set();
  for(const l of stageLessons){
    const [chip,icm]=l.nodeIds.map(id=>nodes[id]);
    assert.equal(chip.gametype,'MTTGeneral_8m',l.id);
    assert.equal(icm.mode,'ICM',l.id);
    assert.deepEqual(chip.positions,icm.positions);
    assert.deepEqual(chip.stacks,icm.stacks);
    assert.equal(chip.actor,icm.actor);
    assert.deepEqual(chip.line[0].replace('RAI','R'+chip.depth),icm.line[0],l.id);
    for(const id of l.nodeIds){
      const node=nodes[id];
      assert.equal(node.stacks.length,8,id);
      assert.equal(node.street,'preflop',id);
      if(node.mode==='ChipEV')continue;
      assert.equal(node.gametype,'MTTGeneral_ICM8m1000PT'+node.stage,id);
      stages.add(node.stage);
    }
  }
  for(const stage of ['PCT75','PCT50','PCT25','BUBBLE152PT','PCT10','PCT5','T3','T2','FT']){
    assert.ok(stages.has(stage),stage);
  }
});

for(const [hand,first,values] of [
  ['64s','t10261-BTN',[100,.51,0,0]],
  ['74o','t10200-BB-BTN',[100,99.81,0,0]],
  ['44','t10261-BTN-BB3-jam',[99.82,0,0,0]],
  ['Q5s','t10082-CO',[100,0,99.98,100,0,0,0]],
  ['K8s','t9704-BTN',[95.14,100,.59,16.25,100,100,100]],
  ['QTs','t12046-BB-BTN-jam',[100,0,100,100,0,0,0]],
  ['AKo','t12335-BTN-BB3',[.04,4.42,15.94,81.68,100]],
  ['K8o','ift-BB-SB',[99.09,100,100,100,100,0]],
]){
  test(first+' keeps the '+hand+' example, price and conditional frequencies in the article',()=>{
    const lesson=stageLessons.find(l=>l.focus===hand);
    assert.ok(lesson,hand);
    const study=lessonStudy(lesson);
    const {nodeIds,examples}=study.controls;
    assert.deepEqual([nodeIds[0],examples[0]],[first,hand]);
    for(const [i,id] of nodeIds.entries()){
      assert.ok(nodes[id].hands[examples[i]]?.reach>0,id+' '+examples[i]);
    }
    if(lesson.approachStudy){
      const {current,reference,hand:selected}=approachState(lesson.approachStudy.split('/'));
      assert.equal(selected,hand);
      assert.ok(nodeIds.includes(current.id)&&nodeIds.includes(reference.id));
    }
    const charts=lesson.sections.map(s=>s.chart);
    const data=charts.find(c=>c.label.includes(hand)&&c.unit==='%'&&c.rows.length===values.length);
    assert.deepEqual(data?.rows.map(([,v])=>v),values,hand);
    const chapter={name:'ICM',list:[lesson]};
    const entry={lesson,chapter,unit:chapter,chapterNumber:3,kind:'core',index:0,number:1,related:[]};
    const html=readingPage(lesson,entry,study);
    const markdown=articleText(entry,study);
    assert.equal(html.match(/<figure class="chart">/g)?.length,charts.length);
    assert.ok(markdown.includes('/spot/'+first+'/'+hand+'.md'));
    for(const {label,rows,unit} of charts){
      assert.ok(markdown.includes('### '+label));
      for(const [name,value] of rows){
        assert.ok(Number.isFinite(value),label);
        assert.ok(markdown.includes('- '+name+'　'+value+unit),label);
      }
    }
    assert.doesNotMatch(html+markdown,/NaN|undefined/);
  });
}

test('a selective open and a missing continuation have different meanings for K8s',()=>{
  const lesson=stageLessons.find(l=>l.focus==='K8s');
  const {nodeIds,examples}=lessonStudy(lesson).controls;
  for(const [table,mass,example] of [['t9704',3.9764,'K8s'],['t9997',3.35,'K8s'],['t12046',0,'A9s']]){
    const open=nodes[table+'-BTN'];
    const id=table+'-BTN-BB3-jam',reply=nodes[id];
    assert.equal(reply.line[0],'F-F-F-F-F-R2-F-R15');
    assert.equal(examples[nodeIds.indexOf(id)],example);
    assert.equal(+(4*open.hands.K8s.freq[1]).toFixed(4),mass);
    if(mass)assert.equal(reply.hands.K8s.reach,mass);
    else assert.equal(reply.hands.K8s,undefined);
  }
});

test('all-in calls, 4bet choices and blind defence keep the action that supplied each EV difference',()=>{
  for(const [hand,expected] of [
    ['64s',[.01459,.01843,.07038,.12677]],
    ['74o',[-.03642,-.00223,.01338,.16001]],
    ['44',[-1.02658,-.1845,.55898,1.26317]],
    ['Q5s',[-.00859,-.00312,.0023,.00802,.01328]],
    ['K8s',[.0525,-.33089,.28838,.80339]],
    ['QTs',[.0037,.00064,-.02929]],
    ['AKo',[.02103,.02613,.01142,-.01168]],
    ['K8o',[-.03849,-.01677,-.00135,.0255,.08202]],
  ]){
    const {sections}=stageLessons.find(l=>l.focus===hand);
    const unit=hand==='64s'?'bb':' GTOW EV';
    const {chart}=sections.find(s=>s.chart.unit===unit);
    assert.deepEqual(chart.rows.map(([,v])=>v),expected,hand);
  }
});

test('the two-table 8bb branch offers 16bb, the final 9bb branch has no such 4bet',()=>{
  const [two,final]=['t12335','t17657'].map(id=>nodes[id+'-BTN-BB3']);
  assert.deepEqual(two.stacks,final.stacks);
  assert.deepEqual([two.pot,final.pot],[11.5,12.5]);
  assert.ok(two.actions.some(a=>a.code==='R16'));
  assert.deepEqual(final.actions.map(a=>a.code),['F','C','R32']);
  const {sections}=stageLessons.find(l=>l.focus==='AKo');
  assert.deepEqual(sections[1].chart.rows.map(([label])=>label),['Chip EV','100 人','50 人','24 人','16 人']);
  assert.deepEqual(sections.at(-1).chart.rows.map(([,x])=>x),[0,100,99.81,93.82,0,0]);
});

test('with 2bb sunk, interpolating from the jam range overstates the original 30bb call on middle pairs',()=>{
  const lesson=stageLessons.find(l=>l.id==='core-stage-fours');
  const {rows}=lesson.sections.map(s=>s.chart).find(c=>c.unit==='bb'&&c.rows.length===6)??{};
  assert.deepEqual(rows?.map(([,v])=>v),[1.555,.258,3.919,2.424,6.23,4.525]);
});

test('six folds can move 44 down and AJo up before introducing ICM risk',()=>{
  const lesson=stageLessons.find(l=>l.id==='core-stage-fours');
  const [fig]=lesson.sections.map(s=>s.chart).filter(c=>c.folds);
  assert.ok(fig);
  assert.deepEqual(fig.folds['44'].map(x=>x.count),[0,4,6]);
  assert.deepEqual(fig.rows.map(([,v])=>v),[48.033,46.935,45.94,52.968,54.326,55.319]);
  for(const h of ['44','AJo']){
    for(const row of fig.folds[h]){
      assert.ok(Math.abs(row.price-28/61.5)<1e-6);
      assert.ok(Math.abs(row.profit-(61.5*row.equity-28))<=.0005);
    }
  }
});
