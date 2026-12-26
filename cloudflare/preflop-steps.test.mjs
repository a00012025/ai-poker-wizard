import test from 'node:test';
import assert from 'node:assert/strict';
import {equalCourse} from './study/content/core/core-equal.js';
import {stacksCourse} from './study/content/core/core-stacks.js';
import {icmCourse} from './study/content/core/core-icm.js';

const preflop=[...equalCourse,...stacksCourse,...icmCourse];

// Identify the comparison by its units and the two cases being contrasted.
// Insertions before a chart should not change the result.
function compare(topic,unit,first,second,expected){
  const lesson=preflop.find(l=>l.topic===topic);
  const chart=lesson.sections.map(s=>s.chart).find(c=>
    c?.unit===unit&&c.rows[0][0]===first&&c.rows[1][0]===second);
  assert.ok(chart,topic+' '+first+' / '+second);
  assert.deepEqual(chart.rows.map(([,n])=>n),expected,topic);
}

test('equal-stack examples distinguish showdown, cost and the EV of alternative actions',()=>{
  compare('short_rfi','%','22','AA',[46.8,77.4]);
  compare('open','bb','UTG · 加','UTG · 推',[-.045,-.383,.001,.002]);
  compare('bb','bb','跟注成本','全部實現',[1.1,1.71,1.03]);
  compare('threebet','%','對 7.5bb','對 30bb',[31.8,45]);
  compare('squeeze','%','CO 蓋','再過 BTN',[74.2,42.9,53.8]);
  compare('bvb_preflop','bb','JTs','66',[-.203,.28,-.678]);
});

test('unequal stacks separate the caller from the player reopening the action',()=>{
  compare('chip_rfi','bb','77','88',[-.03,0,.05,.12,.72]);
  compare('chip_short_rfi','%','SB 跟注全下','SB 棄牌，BB 跟注全下',[23.7,80.1]);
  compare('chip_open','bb','KJo','QQ',[.11,.29,-.1]);
  compare('chip_bb','%','對 UTG 蓋','對 BTN 蓋',[24.1,31.6,8.2,16.4]);
  compare('chip_threebet','bb','A5s','AKo',[-.15,.21]);
  compare('chip_squeeze','%','BTN 蓋 · 小','BTN 跟 · 小',[7.8,6.7,8.2,6.5]);
  compare('chip_bvb_preflop','bb','99','QQ',[.17,-.13]);
});

test('bubble examples distinguish award EV changes from percentage-point changes',()=>{
  const unit=' GTOW EV';
  compare('icm_rfi','%','對 HJ 蓋','對 CO 蓋',[28.8,22.8,7,11.2]);
  compare('icm_short_rfi','%','98s 籌碼','98s 泡沫',[0,100,57.1,0]);
  compare('icm_open',unit,'AJs','AJo',[.018,-.015]);
  compare('icm_open','%','BTN 平跟','SB 平跟',[15.4,100,13.6,0]);
  compare('icm_bb',unit,'66','77',[-.488,-.142,.155,.543]);
  compare('icm_threebet',unit,'A9o','ATo',[-.424,-.001,.579,-.154,.242]);
  compare('icm_squeeze','%','A9o','JTs',[40.5,39.3]);
  compare('icm_bvb_preflop',unit,'加注比過牌','加注比跟注',[.008,-.075]);
});
