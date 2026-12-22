import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {sample} from './study/content/flop/short-report-study.js';

function article(slug){
  const item=articleById.get('sb-hijack-'+slug);
  assert.equal(item?.kind,'advanced');
  return item.lesson;
}
const charts=slug=>article(slug).sections.map(s=>s.chart.rows.map(row=>row[1]));

test('the same nut straight can only lose due to suits, and the 40bb SB flats suited JT while the 60bb SB flats offsuit JT',()=>{
  const [flat,count,runouts,split,red,other,range,splitAgain,flow]=charts('straight');
  assert.deepEqual(flat,[67,0,0,36.4,5,39]);
  assert.deepEqual(count,[2.68,4.368,4.88]);
  const share=loss=>+(50*(1-loss/990)).toFixed(2);
  assert.deepEqual(runouts,[share(360),share(45),50]);
  assert.deepEqual(split,[share(405/3),share(180/6),48.17]);
  assert.deepEqual(red,[67.42,68.18,68.14]);
  assert.deepEqual(other,[share(45),50,49.86]);
  assert.deepEqual(range,[72.53,71.76,70.12]);
  assert.deepEqual(splitAgain,[43.18,43.18,67.42,67.42]);
  assert.deepEqual(flow,[0,15.73,71.43,43.78]);
});

test('100bb HJ AK beats 55 in equity on 222 until the middle pocket pairs are removed',()=>{
  const [all,beats,byHand,split,block,omit,bet,size]=charts('ducks');
  assert.deepEqual(all,[68.18,66.93,65.21,65.54,64.7,65.33]);
  assert.deepEqual(beats,[10.35,20.268,22.5]);
  assert.deepEqual(byHand,[87.17,30.35,12.32,29.44,10.81,28.54]);
  assert.deepEqual(split,[71.83,76.99,37.09,29.42]);
  assert.deepEqual(block,[65.33,65.05,29.42,28.72]);
  assert.deepEqual(omit,[72.51,70.06,72.42,70.89,72.42,71.07]);
  assert.deepEqual(bet,[69.62,72.02,79.53]);
  assert.deepEqual(size,[47.1,76.34,96.67]);
});

test('bottom and top two pair have similar equity despite a fifty point shift in HJ betting',()=>{
  const [flow,straight,both,byHand,onlyPairs,onlyStraights,removed,changed,size]=charts('two-pair');
  assert.deepEqual(flow,[0,8.81,99.97,44.65]);
  assert.deepEqual(straight,[9.31,2.15,7.24,10.94]);
  assert.deepEqual(both,[20.4,8.28,14.69,14.67]);
  assert.deepEqual(byHand,[72.71,62.35,69.4,70.41]);
  assert.deepEqual(onlyPairs,[15.77,79.06]);
  assert.deepEqual(onlyStraights,[3,15.62]);
  assert.deepEqual(removed,[70.66,77.77,71.57,70.08]);
  assert.deepEqual(changed,[69.4,70.41,68.2,69.7,67.98,70.28]);
  assert.deepEqual(size,[41.13,1.02,33.38,4.23,32.8,7.29]);
});

test('when the blind checks the 60bb HJ bets just as often on 763 and T76, yet arrives far less on 763',()=>{
  const [cbet,flow,nuts,big,pre,targets,omit,depth]=charts('sixes');
  assert.deepEqual(cbet,[53.52,53.48]);
  assert.deepEqual(flow,[34.81,3.39,34.89,51.67]);
  assert.deepEqual(nuts,[.4,2.144,4,2.832]);
  assert.deepEqual(big,[3.46,7.49,5.3,6.57]);
  assert.deepEqual(pre,[64.05,48.56,66.44,50.92]);
  assert.deepEqual(targets,[79.7,74.55,34.55,22.42]);
  assert.deepEqual(omit,[63.24,54.3,65.46,56.83]);
  assert.deepEqual(depth,[21.68,2.91,34.81,3.39,42.72,2.34]);
});

test('AA9 lets 99 beat pocket fives unless they make quads. On AA2 either ace gives the fives the higher full house',()=>{
  const [freq,count,density,blocked,against,pockets,rest,depth]=charts('boats');
  assert.deepEqual(freq,[45.57,90.21,2.01,1.49]);
  assert.deepEqual(count,[6,5,10,2.98]);
  assert.deepEqual(density,[1.96,2.96,3.35,1.79]);
  assert.deepEqual(blocked,[1,0,.665,0]);
  const high=+((990-166)*100/990).toFixed(2);
  assert.deepEqual(against,[high,+((990-1.5)*100/990).toFixed(2),high,high]);
  assert.deepEqual(pockets,[83.21,98.59,94.02,93.83]);
  assert.deepEqual(rest,[91.35,95.16]);
  assert.deepEqual(depth,[99.98,99.97,98.4]);
});

for(const [slug,seat,hand,peer,item] of [
  ['boats','HJ','99','AhAd2h','AhAd9h'],
  ['sixes','SB','65s','7h6h3d','Td7h6h'],
  ['two-pair','HJ','JTs','QhJhTd','JhTd9h'],
  ['ducks','HJ','55','4h4d4c','2h2d2c'],
  ['straight','HJ','JTs','8h7d6h','7d6h5h'],
]){
  test(slug+' preserves HJ versus SB and the reported board order',()=>{
    const lesson=article(slug);
    const pair=sample(lesson.matchup);
    assert.deepEqual([pair.peer.board,pair.item.board],[peer,item]);
    const {lesson:{nodeIds,examples}}=readerData(lesson);
    assert.equal(nodes[nodeIds[0]].actor,seat);
    assert.equal(examples[0],hand);
    nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[examples[i]]?.reach>0,id));
    assert.ok(lesson.nodeIds.every(id=>[40,60,100].includes(nodes[id].depth)));
  });
}
