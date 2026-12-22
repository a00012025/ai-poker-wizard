import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {sample} from './study/content/flop/short-report-study.js';

function pick(slug){
  const article=articleById.get('sb-suits-'+slug);
  assert.equal(article?.kind,'advanced');
  return article.lesson;
}
const charts=slug=>pick(slug).sections.map(section=>section.chart.rows.map(row=>row[1]));

test('20bb KQJ includes three non-heart T9s and a separate straight flush. The two 25bb opponents have different matched flops',()=>{
  const [lead,flush,pre,straight,suits,deeper,other]=charts('straight');
  assert.deepEqual(lead,[50.35,1.01,52.02,4.87]);
  assert.deepEqual(flush,[5.37,8.18,4.63,6.89]);
  assert.deepEqual(pre,[100,0,0,0,8]);
  assert.deepEqual(straight,[5.06,13.5,6.77,.22]);
  assert.deepEqual(suits,[76.18,61.53,85.82,75.71]);
  assert.deepEqual(deeper,[.24,1.305,11.64,7.314,10.305]);
  assert.deepEqual(other,[44.2,1.38,40.29,2.15]);
});

test('Th has two straight flush outs versus Ah2h. Kh removes more ordinary flushes, not both straight flushes',()=>{
  const [all,blocked,weak,ace,different,wins,other]=charts('king');
  assert.deepEqual(all,[76.26,87.7,85.81]);
  assert.deepEqual(blocked,[22.11,14.11,18.11]);
  assert.deepEqual(weak,[12.36,11.2,28.04,13.96]);
  assert.deepEqual(ace,[.03,3.89,7.7]);
  assert.deepEqual(different,[94.09,96.57,96.57,60.45,68.28,72.63]);
  const pct=n=>+(n*100/990).toFixed(2);
  assert.deepEqual(wins,[pct(.5),pct(44),pct(44+44-1)]);
  assert.deepEqual(other,[31.08,54.6,49.97]);
});

test('the two-pair comparison retains identical-rank ties, then removes them and inverts at 30bb',()=>{
  const [sizes,call,strong,all,same,ties,control,deeper]=charts('bottom');
  assert.deepEqual(sizes,[76.39,57.17,3.51,1.73]);
  assert.deepEqual(call,[18,76,44.6,100]);
  assert.deepEqual(strong,[5.21,3.43,4.22,6.16]);
  assert.deepEqual(all,[86.8,86.18,26.17,31.39]);
  assert.deepEqual(same,[36.32,48.26]);
  const win=+((990+45)*50/990).toFixed(2);
  const lose=+(50-45*25/990).toFixed(2);
  assert.deepEqual(ties,[win,lose,win,lose]);
  assert.deepEqual(control,[26.17,11.28,31.39,11.92]);
  assert.deepEqual(deeper,[10.5,35.52,29.88,25.23,21.78,24.91]);
});

for(const [slug,actor,example,peer,item] of [
  ['straight','SB','KTo','QhJh9h','KhQhJh'],
  ['king','SB','KTo','QhJh9h','Jh9h6h'],
  ['bottom','HJ','A5s','Ah7d5h','Ah7d2h']
]){
  test(slug+' opens the illustrated player and the correct side of the board pair',()=>{
    const lesson=pick(slug);
    const pair=sample(lesson.matchup);
    assert.deepEqual([pair.peer.board,pair.item.board],[peer,item]);
    const {lesson:{nodeIds,examples}}=readerData(lesson);
    assert.equal(nodes[nodeIds[0]].actor,actor);
    assert.equal(examples[0],example);
    nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[examples[i]]?.reach>0,id));
  });
}
