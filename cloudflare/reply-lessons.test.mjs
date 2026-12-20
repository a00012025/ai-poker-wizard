import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {replyEquity} from './study/reply-equity.js';
import {replyLessons} from './study/content/flop/reply-lessons.js';

const article=name=>replyLessons.find(l=>l.id==='reply-'+name);
const charts=name=>article(name).sections.map(({chart})=>chart.rows.map(([,v])=>v));
const cases=[
  ['faces','c30-BTN-Ad6s2h-XB','BTN','BB','KK','KsKd'],
  ['king-high','c30-BTN-Ad6s2h-XB','BTN','BB','KQs','KcQc'],
  ['ten-high','c30-BTN-Ks7d2h-XB','BTN','BB','T4s','Ts4s'],
  ['straight','c30-BTN-7d6c5c-XB','BTN','BB','98s','9c8c'],
  ['blinds','c30-SB-Ad6s2h-XB','BB','SB','A8s','Ac8c'],
  ['pair','c30-BB3-Ad6s2h-B','BB','BTN','KK','KhKd'],
  ['in-position','c30-BB3-Ad6s2h-XB','BTN','BB','K6s','Kd6d'],
  ['check-raise','xr-call','BB','BTN','A9s','Ac9c'],
];

test('the table and equity link pin the bettor, the reply tool pins the defender’s decision',()=>{
  assert.equal(replyLessons.length,cases.length);
  for(const [name,id,hero,actor,hand,combo] of cases){
    const l=article(name);
    const first=nodes[id].parent;
    assert.deepEqual(l.replyStudy,{id,combo},name);
    const reply=replyEquity(id,combo);
    assert.deepEqual([reply.hero,reply.actor,reply.combo],[hero,actor,combo],name);
    assert.deepEqual([l.nodeIds[0],l.spectrum,l.focus],[first,first,hand],name);
    assert.ok(l.nodeIds.includes(id),name);
    assert.equal(nodes[id].actor,actor,name);
    assert.equal(nodes[first].actor,hero,name);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo],name);
    const path=actorChart(first,hand,combo);
    assert.ok(path,name);
    assert.equal(equityPath(...lessonEquity(l)),path,name);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after],name);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length,name);
    }
  }
});

test('two equally frequent small bets give up different amounts of opponent equity',()=>{
  assert.deepEqual(charts('faces'),[
    [56.2,36,7.8],
    [3.5,24.2,21.6],
    [72.4,32.9,59.6,40],
    [.242,.003,.072,.037],
  ]);
});

test('the increasing mass of calls is compatible with a stronger KQ against those hands',()=>{
  assert.deepEqual(charts('king-high'),[
    [57.2,54,40.8],
    [32.7,38,48],
    [36.5,37.6,39.8],
    [11.9,11.3,8.3],
  ]);
});

test('the ten-high flush leaves a tiny positive share for folded hands on a monotone board',()=>{
  assert.deepEqual(charts('ten-high'),[
    [24,24.1,74.5,47.8],
    [52.9,.001],
    [20.1,90.4,22.5,82.2],
    [-.01,.007,.039,.039],
  ]);
});

test('the strongest flop straight can prefer a smaller or larger bet on either side of thirty blinds',()=>{
  assert.deepEqual(charts('straight'),[
    [10.2,63.2,16.5,10.5],
    [48,56,62.1,63.4],
    [94.2,88.9,71.6],
    [.007,-.032,.104,.029],
  ]);
});

test('a rare check can exclude most of the weighting even when every omitted hand is tiny',()=>{
  assert.deepEqual(charts('blinds'),[
    [.32,64.88],
    [96.7,89.8,66.9,51.6],
    [75.1,58.5,71.9,57.2],
    [.157,-.114,-.012,.108],
  ]);
  const r=replyEquity('c30-SB-Ad6s2h-XB','Ac8c');
  assert.ok(Math.abs(r.total.mass-1.05444)<.00001);
  assert.ok(Math.abs(r.total.mass*r.keptShare-.38536)<.00001);
});

test('a call, a smaller raise and a jam have separate pot shares in the three-bet pot',()=>{
  assert.deepEqual(charts('pair'),[
    [94.4,93,75.4,40.7],
    [20.5,40.7,5.5,33.3],
    [58.7,70.2,64.4],
    [.143,.003,.196,.006],
  ]);
  // The ace-high example has two rare non-jam raises, but no shove to call.
  const r=replyEquity('c30-BB3-Ad6s2h-B','KhKd');
  assert.ok(r.raise.share>0&&r.raise.share<.00005);
  assert.equal(r.raise.mass,.008);
  assert.equal(r.actions.find(a=>a.code==='RAI').equity,null);
});

test('the in-position six faces similar total equity but different replies after the BB checks',()=>{
  assert.deepEqual(charts('in-position'),[
    [1.08,14.92],
    [59.6,58.6,57.9,54.1],
    [37.5,50.5,35.8,47.6],
    [-.198,.025,-.424,.01],
  ]);
});

test('after a check-raise, the price of calling a shove applies to the shove alone',()=>{
  assert.deepEqual(charts('check-raise'),[
    [97.8,97.4,2.1,0],
    [23.8,49.3],
    [63.1,30.5,55.6,16.3],
    [55.9,31.5,16.9],
  ]);
});
