import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {reportFor} from './study/links.js';
import {readerData} from './study/reader.js';
import {group} from './study/content/flop/short-report-study.js';

function pick(slug){
  const entry=articleById.get('sb-four-'+slug);
  assert.equal(entry?.kind,'advanced');
  return entry.lesson;
}
const charts=slug=>pick(slug).sections.map(s=>s.chart.rows.map(([,n])=>n));

test('CO chooses ATo over AQo as a 4bet despite blocking fewer jams and getting fewer folds',()=>{
  const [freq,ev,block,reply,required,contrast,flops]=charts('ace-ten');
  assert.deepEqual(freq,[45.5,9.5,100,0]);
  assert.deepEqual(ev,[.005,.004,2.768,2.619]);
  assert.deepEqual(block,[3,3,1.89,2.145]);
  assert.deepEqual(reply,[33.33,33.98,25.27,25.15]);
  assert.deepEqual(required,[32.33,34.7,35.8]);
  assert.deepEqual(contrast,[3.5,10.5,9.5,0]);
  assert.deepEqual(flops,[37.72,71.33,39.55,74.95]);
  const jams=pick('ace-ten').nodeIds.filter(id=>id.endsWith('4jam'));
  assert.equal(jams.length,2);
  for(const id of jams){
    for(const name of ['KTs','JTs','T9s'])assert.equal(nodes[id].hands[name].freq[0],1);
  }
});

test('CO JJ reverses when ATo is removed. The other low card and the different opener are separate controls',()=>{
  const [flat,all,top,against,omitted,other,lead]=charts('jacks');
  assert.deepEqual(flat,[59,65,90.5,28.5]);
  assert.deepEqual(all,[42.01,49.35,49.87,49.06]);
  assert.deepEqual(top,[15.39,4.4,7.09,10.11]);
  assert.deepEqual(against,[84.85,78.18,8.79,73.64]);
  assert.deepEqual(omitted,[44.42,45.78,44.85,46.63]);
  assert.deepEqual(other,[49.87,49.03,49.92,49.06]);
  assert.deepEqual(lead,[2.9,12.11,22.59,1.6]);
  const m=pick('jacks').matchup;
  assert.deepEqual([group({...m,family:'king'}).board,group(m).board],['Qh4d3c','Th4d2c']);
});

test('on 765, 88 and 99 remove the same straight weight but have different chances to improve',()=>{
  const [four,strong,all,blocked,headsUp,selected,lead]=charts('eights');
  assert.deepEqual(four,[1.5,1.5,1.5,1]);
  assert.deepEqual(strong,[.06,3.852,.09,5.172]);
  assert.deepEqual(all,[72.07,59.03,61.64]);
  assert.deepEqual(blocked,[1.92,.96,.96]);
  assert.deepEqual(headsUp,[27.88,38.79,48.89,11.01,21.92,32.02]);
  assert.deepEqual(selected,[18.34,30.9,38.86,15.97,28.2,35.93]);
  assert.deepEqual(lead,[16.38,17.6]);
});

test('Ah blocks the weak part of a hypothetical shove while improving AA against each remaining group',()=>{
  const [whole,parts,mass,mixed,control,ratio,needs,cross]=charts('hearts');
  assert.deepEqual(whole,[72.07,76.35,15.97,19.55]);
  assert.deepEqual(parts,[62.07,67.63,57.85,63.38]);
  assert.deepEqual(mass,[5.172,5.172,7.345,4.283]);
  assert.deepEqual(mixed,[45.24,44.88,40.54,39.4]);
  assert.deepEqual(control,[40.54,35.08,39.4]);
  assert.deepEqual(ratio,[4.653,3.048]);
  assert.deepEqual(needs,[39.27,42.88,63.36,71.18]);
  assert.deepEqual(cross,[41.48,40.64,36.33,35.14]);
  assert.ok(cross[2]>100*58/162&&cross[3]<100*58/162);
  assert.ok(cross.slice(0,2).every(x=>x>100*58.7/162));
});

for(const [slug,seat,hand] of [['ace-ten','CO','ATo'],['jacks','SB','JJ'],['eights','CO','88'],['hearts','CO','AA']]){
  test(slug+' opens on the right preflop choice and preserves both non-all-in raises',()=>{
    const lesson=pick(slug);
    const {lesson:{nodeIds,examples}}=readerData(lesson);
    assert.equal(nodes[nodeIds[0]].actor,seat);
    assert.equal(examples[0],hand);
    for(const [opener,price,pot] of [['CO',22,46],['HJ',21.3,44.6]]){
      const id='d80-'+opener+'-SB-4';
      assert.ok(nodeIds.includes(id));
      const m=reportFor(id);
      assert.equal(m.potBb,pot);
      assert.ok(m.line.endsWith('R10.3-F-R'+price+'-C'));
    }
    nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[examples[i]]?.reach>0,id));
  });
}
