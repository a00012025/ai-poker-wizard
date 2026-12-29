import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {workedHand} from './study/course/compile.js';
import nodes from './study/data.js';

function charts(key){
  const entry=articleById.get('squeeze-middle-'+key),l=entry?.lesson;
  assert.ok(l,key);
  const {nodeIds,examples}=lessonStudy(l).controls;
  assert.equal(l.focus,handClass(l.holding));
  assert.equal(l.focus,examples[0]);
  assert.equal(l.squeezeStudy,'extra/sq/'+nodeIds[0]+'/'+l.focus);
  assert.equal(nodeIds.length,new Set(nodeIds).size);
  for(const [i,id] of nodeIds.entries()){
    const n=nodes[id];
    assert.equal(n.mode,'ChipEV');
    assert.ok(n.hands[examples[i]]?.reach>0,id);
    assert.ok(n.stacks.every(s=>s===n.depth),id);
  }
  const doc=articleText(entry);
  return l.sections.map(({chart:c})=>{
    assert.ok(doc.includes(c.label)&&doc.includes(c.insight),c.label);
    if(Array.isArray(c.colors))assert.equal(c.colors.length,c.rows.length);
    return c.rows.map(([,x])=>x);
  });
}

test('middle squeezes replay the right flat and subsequent folds before CO or BTN',()=>{
  const routes=[
    ['tens','HJ','CO',[35,50],['UTG','UTG+1','LJ']],
    ['queens','HJ','BTN',[40,50],['UTG','UTG+1']],
    ['jack-ten','CO','BTN',[35,40],['UTG','UTG+1','LJ']]
  ];
  for(const [slug,flat,hero,depths,openers] of routes){
    const lesson=articleById.get('squeeze-middle-'+slug)?.lesson;
    assert.ok(lesson,slug);
    const ids=lessonStudy(lesson).controls.nodeIds;
    for(const d of depths)for(const seat of openers){
      const id='br-d'+d+'-'+seat+'-'+flat+'-2-C'+(flat==='HJ'&&hero==='BTN'?'-F':'');
      const s=nodes[id],p=nodes[s.parent],o=nodes[p.parent];
      assert.deepEqual([o.actor,p.actor,s.actor],[seat,flat,hero]);
      for(const key of [id,s.parent,p.parent])assert.ok(ids.includes(key),key);
    }
  }
});

test('TT stops shoving even as the two joint ranges hold fewer overpairs against LJ',()=>{
  const figures=charts('tens');
  assert.deepEqual(figures[0],[45,59,99.5,0,0,0]);
  assert.deepEqual(figures[1],[14.73,13.1,11.21,15.83,13.75,10.44]);
  assert.deepEqual(figures[2],[0.181,0.344,0.763,-0.724,-0.438,-0.089]);
  assert.deepEqual(figures[3],[0.181,0.342,0.759,-0.002,0.008,0.007]);
  assert.deepEqual(figures[4],[35.89,56.16,41.3,58.21]);
  assert.deepEqual(figures[5],[77.5,90.5,74,37,36,69.8]);
  assert.deepEqual(figures[6],[1.707,1.708,1.707]);
});
test('KQs shoves over a late open where AQs prefers calling and a worse K can share top pair',()=>{
  const figures=charts('kings');
  assert.deepEqual(figures[0],[0.07,0.038,0.032,-0.672,-0.492,-0.171]);
  assert.deepEqual(figures[1],[0.089,0.042,0,-0.29,-0.009,0.047]);
  assert.deepEqual(figures[2],[9.66,10.96,11.14,7.68,9.36,10.12]);
  assert.deepEqual(figures[3],[6.34,5.74,4.88,7.18,6.16,5.23]);
  assert.deepEqual(figures[4],[15.17,15.05,14.15,13.53,13.68,12.76]);
  assert.deepEqual(figures[5],[1.526,1.524,1.355,.735,.658,.782]);
});
test('QQ can raise more against fewer premiums while KQs shoves every combo',()=>{
  const figures=charts('queens');
  assert.deepEqual(figures[0],[0,0,25.8,0]);
  assert.deepEqual(figures[1],[-0.135,-0.225,0,-0.242]);
  assert.deepEqual(figures[2],[18.25,15.91,18.87,16.23]);
  assert.deepEqual(figures[3],[21.73,19.46,22.37,19.83]);
  assert.deepEqual(figures[4],[42.43,42.43,47.39,73.09,47.39,47.39,47.39,75.01]);
  assert.deepEqual(figures[5],[100,100,29.6,100]);
});
test('J9s has lower raw equity but a better flat and more open-ended straight draws on T82',()=>{
  const figures=charts('jack');
  assert.deepEqual(figures[0],[39.03,39.64,38.7,39.35]);
  assert.deepEqual(figures[1],[39.79,40.65,39.49,40.36]);
  assert.deepEqual(figures[2],[-0.003,-0.002,0.007,0.011]);
  assert.deepEqual(figures[3],[-0.079,-0.023,-0.052,-0.002]);
  assert.deepEqual(figures[4],[19.8,20.58,18.34,20.27]);
  assert.deepEqual(figures[5],[23.38,24.06,21.91,21.7]);
  assert.deepEqual(figures[6],[40,28.8,74.4,68]);
});
test('the two possible callers give QJs different showdown equities after the blinds fold',()=>{
  const figures=charts('suited');
  assert.deepEqual(figures[0],[23,65.4,71.5,0,0,77.2]);
  assert.deepEqual(figures[1],[-0.003,0.001,0.004,-0.326,-0.036,0.003]);
  assert.deepEqual(figures[2],[31.9,31.83,29.87,35.89]);
  assert.deepEqual(figures[3],[41.23,42.11,40.33,58.85]);
  assert.deepEqual(figures[4],[71.53,70.28,70.8,70.31]);
  assert.deepEqual(figures[5],[48.55,46.17]);
  assert.deepEqual(figures[6],[.432,.416,.435]);
});
test('JTs can shove after LJ opens 35bb but abandons the shove at 40bb with the same flat seat',()=>{
  const figures=charts('jack-ten');
  assert.deepEqual(figures[0],[0,0,40.5,0,0,0]);
  assert.deepEqual(figures[1],[24,21.18,17.48,25.18,21.98,18.91]);
  assert.deepEqual(figures[2],[-0.352,-0.112,-0.001,-0.676,-0.393,-0.051]);
  assert.deepEqual(figures[3],[58.78,36.46,63.37,43.53]);
  assert.deepEqual(figures[4],[0.001,0.002,0.003,0.002,0.003,0.079]);
  assert.deepEqual(figures[5],[81,4,0,100,84.2,23.5]);
  assert.deepEqual(figures[6],[.615,.681,.896,.894]);
});
test('Q9s frequently reraises despite near-indifference and a better kicker staying in the flat',()=>{
  const figures=charts('nine');
  assert.deepEqual(figures[0],[0,54.23,92.5,0,2.4,20.5]);
  assert.deepEqual(figures[1],[-0.058,0,0.001,-0.048,-0.011,0]);
  assert.deepEqual(figures[2],[20.93,19.01,16.57,21.79,19.31,17.46]);
  assert.deepEqual(figures[3],[22.05,22.18,22.01,21.38,21.06,21.28]);
  assert.deepEqual(figures[4],[65.5,82,100,73,53,68]);
  assert.deepEqual(figures[5],[.054,.055,-.586,.218,.155,.108]);
  assert.deepEqual(figures[6],[-.001,-.001,-.667,.238,.236,.128]);
});

test('50bb BTN 的 QQ，UTG 跟注全下只到 JJ 並棄掉 AQs。HJ 收尾可以跟 TT',()=>{
  const controls=lessonStudy(articleById.get('squeeze-middle-queens').lesson).controls;
  const opener='mid-50-UTG-HJ-BTN-jam',flat=opener+'-F';
  assert.ok(controls.nodeIds.includes(opener)&&controls.nodeIds.includes(flat));
  const [utg,hj]=[opener,flat].map(id=>nodes[id]);
  assert.deepEqual([utg.actor,hj.actor,hj.line[0]],['UTG','HJ',utg.line[0]+'-F']);
  assert.deepEqual([utg.hands.JJ.freq[1],utg.hands.AQs.freq[1],utg.hands.TT.freq[1],hj.hands.TT.freq[1]],[1,0,0,1]);
  assert.equal(hj.hands.TT.reach,3.912);
});

test('HJ 平跟後的 CO 與 BTN 先顯示正文比較的起手牌、碼量與開池者，保留開場手牌',()=>{
  for(const [id,hero,featured,depth,jams] of [
    ['kings','CO','AQs',35,[.315,.56827,.765,0,0,0]],
    ['suited','BTN','QJs',40,[.23,.654,.715,0,0,.772]]
  ]){
    const l=workedHand(articleById.get('squeeze-middle-'+id).lesson);
    const [grid]=lessonStudy(l).ranges;
    assert.deepEqual([grid.hand,grid.index],[featured,0]);
    assert.deepEqual(grid.spots.map(({id,hands})=>{
      const n=nodes[id],first=n.line[0].split('-').findIndex(a=>a.startsWith('R'));
      return [n.actor,n.depth,n.positions[first],hands[featured].at(-1)];
    }),jams.map((p,i)=>[hero,i<3?depth:50,['UTG','UTG+1','LJ'][i%3],p]));
    assert.equal(grid.spots.at(-1).id,l.nodeIds[0]);
  }
});
