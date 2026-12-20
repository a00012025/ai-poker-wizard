import assert from 'node:assert/strict';
import {test} from 'node:test';
import nodes from './study/data.js';
import {openingCourse} from './study/content/preflop/opening-course.js';

function chart(id,i){
  const lesson=openingCourse.find(l=>l.id===id);
  const figure=lesson?.sections[i]?.chart;
  assert.ok(figure,id+' missing chart '+i);
  return figure;
}

test('opening lessons deep-link to the hand shown in the first symmetric ChipEV decision',()=>{
  const seats=new Set(),depths=new Set();
  for(const lesson of openingCourse){
    const {seat,depth,hand}=lesson.openingStudy;
    const node=nodes[lesson.nodeIds[0]];
    assert.equal(node.actor,seat);
    assert.equal(node.depth,depth);
    assert.equal(lesson.focus,hand);
    assert.ok(node.hands[hand].freq.length===node.actions.length);
    seats.add(seat);
    for(const id of lesson.nodeIds){
      const n=nodes[id];
      assert.equal(n.mode,'ChipEV');
      assert.ok(n.stacks.every(size=>size===n.depth),id);
      if(n.actor==='SB'&&nodes[n.parent]?.actor==='BB'){
        assert.equal(n.line[0],nodes[n.parent].line[0]+'-R3.5');
      }else if(n.actor!=='BB'){
        assert.ok(n.line[0].split('-').every(a=>!a||a==='F'),id);
        depths.add(n.depth);
      }
    }
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(chart.insight&&paragraphs[chart.after??0],lesson.id);
      assert.ok(chart.rows.length<=5&&chart.rows.every(([name,x])=>name&&Number.isFinite(x)),lesson.id);
    }
  }
  assert.deepEqual(seats,new Set(['UTG','UTG+1','LJ','HJ','CO','BTN','SB']));
  assert.deepEqual([...depths].sort((a,b)=>a-b),[2,3,4,5,6,7,8,9,10,12,14,17,20,25,30,35,40,50,60,80,100]);
});

test('UTG 98s loses its margin against a field with a BB who calls less often',()=>{
  assert.deepEqual(chart('open-micro',0).rows.map(([,x])=>x),[99.9,96.4,65.1,41.5]);
  assert.deepEqual(chart('open-micro',1).rows.map(([,x])=>x),[.214,.1,-.009,-.031]);
});

test('a tiny nonzero CO minraise is distinguishable from an unused option and an unavailable action',()=>{
  const sample=chart('open-rare',0);
  assert.deepEqual(sample.rows,[['6bb',0],['7bb',2.11],['8bb',.45],['9bb',.9],['10bb',0]]);
  assert.equal(sample.colors,'raise');
  assert.equal(nodes['c5-CO'].actions.some(a=>a.code==='R2'),false);
  assert.equal(nodes['c10-CO'].actions.find(a=>a.code==='R2').freq,0);
});

test('UTG+1 AQo can favor a small open even while shoving is still profitable',()=>{
  assert.deepEqual(chart('open-early',1).rows,[['12bb',.067],['14bb',.007],['17bb',-.038]]);
  assert.deepEqual(chart('open-early',2).rows,[['44',-.093],['55',0],['66',.068]]);
});

test('17bb JTs shove premium peaks in the CO even though BTN shoves more hands overall',()=>{
  assert.deepEqual(chart('open-jack-ten',1).rows,
    [['UTG+1',-.039],['LJ',-.025],['HJ',.039],['CO',.13],['BTN',.049]]);
  assert.deepEqual(chart('open-jack-ten',3).rows,[['14bb',.023],['17bb',.049],['20bb',0],['25bb',-.361]]);
});

test('the BB price deducts the blind and includes both contributions, the folded SB and the ante',()=>{
  const rows=chart('open-price',0).rows;
  for(const [i,[depth,size]] of [[25,2.1],[30,2.1],[35,2.2],[40,2.3]].entries()){
    const n=nodes['c'+depth+'-BB-CO'];
    assert.equal(n.line[0],'F-F-F-F-R'+size+'-F-F');
    assert.equal(rows[i][1],+(100*(size-1)/(2*size+1.5)).toFixed(1));
  }
  assert.deepEqual(chart('open-price',1).rows.map(([,x])=>x),[.011,.005,-.01,-.026]);
  assert.deepEqual(chart('open-price',3).rows.map(([,x])=>x),[-.004,.037,.072,.07]);
});

test('deep LJ A9o is measured at full combo precision, not the approximate five-point range grid',()=>{
  assert.deepEqual(chart('open-middle',0).rows,[['50bb',83.8],['60bb',38.5],['80bb',6.4],['100bb',0]]);
  assert.deepEqual(chart('open-middle',2).rows,[['LJ',-.042],['HJ',.015],['CO',.129],['BTN',.482]]);
});

test('the BTN 43s example retains a near-indifference at 80bb and the 100bb CO counterexample',()=>{
  assert.deepEqual(chart('open-button',0).rows.map(([,x])=>x),[-.035,0,-.001,.023]);
  assert.deepEqual(chart('open-button',1).rows,[['CO 43s',-.074],['BTN 43s',.023],['CO 54s',.074],['BTN 54s',.34]]);
});

test('SB 87s compares both shoving and raising against completing, never against folding',()=>{
  assert.deepEqual(chart('open-complete',0).rows.map(([,x])=>x),[.022,.006,-.039,-.292,-.316]);
  assert.deepEqual(chart('open-complete',1).rows.map(([,x])=>x),[0,-.028,0]);
});

test('SB voluntary participation includes limps and rises as non-all-in raises decline',()=>{
  assert.deepEqual(chart('open-blind-depth',0).rows.map(([,x])=>x),[29.3,21.7,16.4,12.6,9.9]);
  assert.deepEqual(chart('open-blind-depth',1).rows.map(([,x])=>x),[82.1,83.3,85.4,85.7,87.9]);
  assert.deepEqual(chart('open-blind-depth',2).rows.map(([,x])=>x),[0,9,43.5,56.5,70.5]);
  assert.deepEqual(chart('open-blind-depth',3).rows.map(([,x])=>x),[2.775,2.772,-1.429]);
});

test('opening heuristics expose counterexamples after changing just one input',()=>{
  assert.deepEqual(chart('open-micro',3).rows,[['A2o',-.079],['A2s',.314],['98s',.214],['T9s',.359]]);
  assert.deepEqual(chart('open-early',3).rows,[['12bb',-.051],['14bb',-.043],['17bb',0]]);
  assert.deepEqual(chart('open-middle',3).rows,[['A8o',-.115],['A9o',-.042],['ATo',.079],['A2s',.017]]);
  assert.deepEqual(chart('open-button',3).rows,[['43s',.023],['53s',.088],['54s',.34]]);
  assert.deepEqual(chart('open-complete',3).rows,[['65s',.001],['76s',-.006],['87s',-.028],['87o',0]]);
});
