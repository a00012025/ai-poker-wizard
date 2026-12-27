import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

const read=key=>{
  const entry=articleById.get('deep-reply-cold-'+key);
  assert.ok(entry,key+' missing from preflop');
  return entry;
};
const figures=key=>read(key).lesson.sections.map(s=>s.chart);
const values=chart=>chart.rows.map(([,value])=>value);

test('The three blind decisions start on the right seat, with the actual cold 4bet menu',()=>{
  for(const [key,depth,actor,holding] of [['tens',80,'BB','TsTd'],['wheel',100,'SB','As5s'],['king',80,'SB','AsKd']]){
    const entry=read(key),{lesson}=entry;
    const {controls:c}=lessonStudy(lesson);
    assert.equal(entry.chapter.route,'preflop');
    assert.equal(c.holding,holding);
    assert.equal(c.examples[0],lesson.focus);
    assert.equal(c.nodeIds[0],'contrast-'+depth+'-HJ-BTN-'+actor);
    assert.equal(new Set(c.nodeIds).size,c.nodeIds.length);
    c.nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[c.examples[i]]?.reach>0,id+' '+c.examples[i]));
    for(const [d,pos,code] of [[80,'SB','R20.9'],[80,'BB','R20.8'],[100,'SB','R21'],[100,'BB','R21']]){
      const id='contrast-'+d+'-HJ-BTN-'+pos;
      assert.ok(c.nodeIds.includes(id),id);
      const node=nodes[id];
      assert.deepEqual([node.actor,node.mode,node.pot,node.line[0]],[pos,'ChipEV',12.8,'F-F-F-R2.3-F-R8'+(pos==='BB'?'-F':'')]);
      assert.deepEqual(node.actions.map(a=>[a.code,a.jam]),[['F',false],[code,false],['RAI',true]]);
    }
    const html=readingPage(lesson,entry),md=articleText(entry);
    for(const s of lesson.sections){
      assert.ok(html.includes(s.chart.label),s.chart.label);
      assert.ok(md.includes(s.chart.label),s.chart.label);
    }
    assert.doesNotMatch(md,/undefined|NaN|Infinity/);
  }
});

test('TT falls as 99 enters, even though both face fewer higher pairs in the joint HJ/BTN deal',()=>{
  const [freq,edge,prior,both,alone,hj]=figures('tens');
  assert.deepEqual(values(freq),[60,36,27.5,18,0,14,0,7]);
  assert.equal(freq.colors,'raise');
  assert.deepEqual(values(edge),[.004,-.004,-.36,-.002,-.552,-.063]);
  assert.equal(edge.unit,'bb');
  assert.deepEqual(values(prior),[6,4.98,4.38,2.4,2.46,2.19]);
  assert.deepEqual(values(both),[24.28,22.59,26.72,24.91,29.36,27.44]);
  assert.deepEqual(values(alone),[55.74,56.76,52.07,53.11,49.65,50.67]);
  assert.deepEqual(values(hj),[56.5,43.5,58,42,75,25,81.5,18.5]);
  assert.deepEqual(hj.colors,['call','raise','call','raise','call','raise','call','raise']);
});

test('One ace removes the same three AA but the two broadway cards change the denominator',()=>{
  const [freq,weights,ace,heads,adjacent,other]=figures('wheel');
  assert.deepEqual(values(freq),[0,57.5,49,19.5,58.5,96.5]);
  assert.deepEqual(values(weights),[0,2.3,5.88,2.34,2.34,3.86]);
  assert.equal(weights.unit,' 組');
  assert.deepEqual(values(ace),[10.25,16.19,10.88,14.06,10.74,16.98]);
  assert.deepEqual(values(heads),[45.51,54.2,53.69]);
  assert.deepEqual(values(adjacent),[-.095,-.008,.001,-.131]);
  assert.deepEqual(values(other),[57.5,36.5,19.5,44.5,96.5,100,18,42.5]);
  for(const figure of [freq,weights,other])assert.equal(figure.colors,'raise');
});

test('Only AKo and QQ shove in three ranges, while the 80bb BB also has JJ',()=>{
  const [all,counts,share,bet,called,close]=figures('king');
  const blindIds=read('king').lesson.nodeIds.slice(0,4);
  const jams=blindIds.map(id=>{
    const {actions,hands}=nodes[id],i=actions.findIndex(a=>a.jam);
    return Object.keys(hands).filter(h=>hands[h].freq[i]>0).sort();
  });
  assert.deepEqual(jams,[['AKo','QQ'],['AKo','JJ','QQ'],['AKo','QQ'],['AKo','QQ']]);
  all.rows.forEach(([name],j)=>{
    const {actor,depth}=nodes[blindIds[j]];
    assert.ok(name.includes(depth+'bb')&&name.includes(actor),name);
  });
  assert.deepEqual(values(all),[.73,.53,.71,.56]);
  assert.deepEqual(values(counts),[6.66,4.86,3.03,1.62,0,.57]);
  assert.deepEqual(values(share),[55.5,40.5,57,44.5,0,0,0,0]);
  assert.deepEqual(values(bet),[3.809,3.808,5.577,5.444]);
  assert.deepEqual(bet.colors,['raise','jam','raise','jam']);
  assert.deepEqual(values(called),[-30.03,-23.46,-8.67,-3.77,2.65,6.72]);
  assert.equal(called.unit,'bb');
  assert.deepEqual(values(close),[-1.842,-1.666,-.537,-.003,0,.001]);
  for(const figure of [all,counts,share])assert.equal(figure.colors,'jam');
});
