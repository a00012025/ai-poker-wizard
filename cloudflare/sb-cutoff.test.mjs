import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {sample} from './study/content/flop/short-report-study.js';

function article(slug){
  const item=articleById.get('sb-cutoff-'+slug);
  assert.equal(item?.kind,'advanced');
  return item.lesson;
}
const charts=slug=>article(slug).sections.map(s=>s.chart.rows.map(row=>row[1]));

test('the cutoff opens about the same amount but keeps much more of the opening range than the blind keeps of the flat',()=>{
  const [open,flat,shared,tens,strong]=charts('aces');
  assert.deepEqual(open,[36.85,36.96,36.32]);
  assert.deepEqual(flat,[14.75,13.76,15.71]);
  assert.deepEqual(shared,[95.72,77.78,95.34,78.37]);
  assert.deepEqual(tens,[4,4.92,.38,10.62]);
  assert.deepEqual(strong,[0,2.6,0,0,46.5,9]);
});

test('Ah7d2c with AsTs only leaves two same-suit and six offsuit combos per higher kicker',()=>{
  const [strong,kickers,against,all,cbet,twopair]=charts('aces').slice(5);
  assert.deepEqual(strong,[2*.026,6*.30,6*(.465+.45+.075)+2*.09].map(x=>+x.toFixed(3)));
  assert.deepEqual(kickers,[.27,9.79,29.37]);
  assert.deepEqual(against,[72.04,67.3,55.73]);
  assert.deepEqual(all,[87.44,85.52,84.3,87.47,86.43,87.06]);
  assert.deepEqual(cbet,[82.14,70.64,43.96]);
  assert.deepEqual(twopair,[4.27,5.32,7.05,5.58]);
});

test('on monotone T98 the ace-jack removes QJ and releases worse kings. The ace-king can beat 76 only once in 990',()=>{
  const [bets,size,sets,above,small,pair,red,rest,all,depth]=charts('hearts');
  assert.deepEqual(bets,[0,4.2,85.89,40.55]);
  assert.deepEqual(size,[55.92,39.29,29.97,3.04]);
  assert.deepEqual(sets,[1.64,0,3,1.91]);
  assert.deepEqual(above,[0,.1,4.44]);
  assert.deepEqual(small,[2.015,.605,0,1.91]);
  assert.deepEqual(pair,[97.37,95.45,93.15,22.29]);
  assert.deepEqual(red,[.605,3.685,1.91,1]);
  assert.deepEqual(rest,[75.94,21.34]);
  assert.deepEqual(all,[22.29,78.99,95.45,96.94]);
  assert.deepEqual(depth,[48.07,22.29,85.19,78.99]);
});

for(const [slug,seat,hand,peer,item] of [
  ['aces','CO','ATs','Ah7d2c','Ah9c7d'],
  ['hearts','CO','AKs','9h8h6h','Th9h8h'],
]){
  test(slug+' preserves both cards and the acting seat in the cutoff report',()=>{
    const lesson=article(slug);
    const pair=sample(lesson.matchup);
    assert.deepEqual([pair.peer.board,pair.item.board],[peer,item]);
    assert.deepEqual([lesson.matchup.opener,lesson.matchup.defender],['CO','SB']);
    const {lesson:{nodeIds,examples}}=readerData(lesson);
    assert.deepEqual([nodes[nodeIds[0]].actor,examples[0]],[seat,hand]);
    nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[examples[i]]?.reach>0,id));
    assert.ok(lesson.nodeIds.every(id=>nodes[id].depth!==35||!id.includes('HJ')));
  });
}
