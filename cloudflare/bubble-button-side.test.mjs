import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {shiftRows} from './study/jam-shift-display.js';
import nodes from './study/data.js';
import {replay} from './study/notation.js';

const sb='br-t11618-BTN-R2',bb='bub-11618-BTN-BB-R2';
const four=sb+'-R4-F',fourHalf=sb+'-F-R4p5';
const fourteen=sb+'-R14-F',twelve=sb+'-F-R12';

function inspect(suffix,keys){
  const item=articleById.get('bubble-button-'+suffix)?.lesson;
  assert.ok(item,suffix);
  for(const key of keys){
    assert.ok(item.nodeIds.includes(key),key);
    assert.equal(replay(nodes[key]).next,nodes[key].actor);
  }
  const rows=item.sections.map(s=>s.chart.rows.map(r=>r[1]));
  return {rows,item};
}

test('keeping the same 8bb dead and live chips still reverses the K5s and A9o reshove incentives',()=>{
  const {rows}=inspect('king-five',[sb,bb,four,fourHalf,four+'-R12',fourHalf+'-R12']);
  assert.equal(nodes[four].pot,8);
  assert.equal(nodes[fourHalf].pot,8);
  assert.deepEqual(rows[0],[.01,40.04,70.88,0]);
  assert.deepEqual(rows[1],[4.6,14.44,13.01,11.54]);
  assert.deepEqual(rows[2],[27.72,32.21,20.15,21.3]);
  assert.deepEqual(rows[3],[57.91,60.19,62.61,57.65]);
  assert.deepEqual(rows[4],[24.01,25.15,26.01,32.87]);
  assert.deepEqual(rows[5],[-.06793,.02166,.02452,-.09704]);
});

test('a 14bb shove and a 12bb effective shove expose ATs to different hands despite a cheaper call',()=>{
  const {rows,item}=inspect('suited-ten',[sb,bb,fourteen,twelve,sb+'-R4',sb+'-R14']);
  assert.equal(nodes[fourteen].pot-2+10,26);
  assert.equal(nodes[twelve].pot+10,25.5);
  assert.deepEqual(rows[0],[0,100,100,100]);
  assert.deepEqual(rows[1],[100,96.37,99.4,0,.2,0]);
  assert.deepEqual(rows[2],[53.32,57.18,61.15,62.22]);
  assert.deepEqual(rows[3],[8.67,5.78,9,9]);
  assert.deepEqual(rows[4],[-.2031,.44019,1.21165,1.3573]);
  const [reader]=readerData(item).jamShifts;
  const reply=reader.hands.find(x=>x.hand==='AJo');
  assert.equal(item.sections[3].jamShift.id,sb);
  assert.deepEqual(shiftRows(reader,reply,0).map(row=>+(100*row.eq).toFixed(2)),[54.76,57.39]);
});
