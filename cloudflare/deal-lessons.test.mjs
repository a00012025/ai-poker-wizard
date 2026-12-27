import test from 'node:test';
import assert from 'node:assert/strict';
import {dealLessons} from './study/content/flop/deal-lessons.js';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {equityPath,lessonEquity} from './study/equity-lines.js';
import {suitDecision} from './study/suit-decisions.js';

const lesson=slug=>dealLessons.find(l=>l.id==='deal-'+slug);
const charts=slug=>lesson(slug).sections.map(s=>s.chart.rows.map(([,v])=>v));

test('each featured deal opens both tools on the same physical hand in the acting seat',()=>{
  const cases=[
    ['total','f80-lj-sb-Ad6s2h-9c-X','LJ','AA','AsAc'],
    ['reversal','f80-lj-sb-Ad6s2h-9c','SB','76s','7h6h'],
    ['shove','f80-co-btn-7d6c5c-9c-B','BTN','AQo','AsQc'],
    ['cutoff','c30-BB3-Ad6s2h-XB','BB','KQs','KdQd'],
    ['turn','c30-BB3-Ad6s2h9c-X','BTN','99','9s9h'],
    ['wide','hj-7d6c5c','HJ','66','6h6d'],
  ];
  assert.equal(dealLessons.length,cases.length);
  for(const [slug,id,seat,hand,combo] of cases){
    const l=lesson(slug);
    assert.deepEqual(l.dealStudy,{id,combo});
    assert.deepEqual([l.spectrum,l.nodeIds[0],nodes[id].actor,l.focus],[id,id,seat,hand]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    const players=jointDeal(id),side=players.findIndex(s=>s.pos===seat);
    assert.ok(suitDecision(id,combo)?.reach>0,slug);
    assert.equal(equityPath(...lessonEquity(l)),['equity',id,hand,80,'deal',side,combo].join('/'),slug);
    const actor=players[side];
    assert.ok(actor.rows.find(row=>row.combo===combo)?.p>0,slug);
    for(const ref of l.nodeIds){
      assert.equal(nodes[ref].mode,'ChipEV',ref);
      assert.equal(jointDeal(ref).length,2,ref);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after],slug);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('two aces remove the opposing aces once, two kings gain relative share',()=>{
  assert.deepEqual(charts('total'),[
    [55.36,53.01,50.42,49.58],
    [4.2791,2.2778,4.2771],
    [2.68,1.76,2.77,3.4],
    [91.8,61.7,.4],
  ]);
});

test('SB leads before checking, then responds to the quarter-pot bet with a mixed 76s',()=>{
  assert.deepEqual(charts('reversal'),[
    [54.19,53.84,49.45,50.55],
    [13.8,10.36,11.68,14.24],
    [50.55,49.58,45.66],
    [28.7,62.6,8.7],
  ]);
});

test('the all-in call uses unrounded hand equities and the final pot, not the range mean',()=>{
  assert.deepEqual(charts('shove'),[
    [51.65,47.23,52.69,47.31],
    [57.19,82.65,98.9],
    [29.43,29.48,29.51],
    [-14.4105,.0502,4.1646],
  ]);
});

test('the displayed flop subset hides enough weak weight to cross fifty percent',()=>{
  assert.deepEqual(charts('cutoff'),[
    [3.58,7.04],
    [56.69,43.31],
    [51.98,44.75,48.85,47.96],
    [99.7,83.2],
  ]);
});

test('on the turn a similar omitted share hides strong hands and reverses the bias',()=>{
  assert.deepEqual(charts('turn'),[
    [56.69,65.14,56.68],
    [20.06,30.3,11.39,42.55],
    [45.91,58.89,51.53,50.89],
    [.1653,.1726,-1.3879],
  ]);
});

test('conditioning on HJ cards changes BTN sets and straights, then a check swaps actors',()=>{
  assert.deepEqual(charts('wide'),[
    [49.77,49.76,50.05,49.95],
    [4.34,6.31,5.22],
    [59.8,93.6,42.7],
    [21.2,41.8,18],
  ]);
});

test('the turn AA share changes denominator when the opponent is known to have an ace',()=>{
  const l=lesson('turn'),blockers=['9s','9h'];
  const bb=jointDeal(l.spectrum).find(p=>p.pos==='BB').rows.filter(r=>blockers.every(c=>!r.combo.includes(c)));
  const mass=rs=>rs.reduce((v,r)=>v+r.reach,0);
  const aces=bb.filter(r=>r.combo.includes('A'));
  const aa=mass(aces.filter(r=>r.key==='AA'));
  const labels=[mass(aces)/mass(bb),aa/mass(bb),aa/mass(aces)].map(v=>(100*v).toFixed(2)+'%');
  assert.deepEqual(labels,['25.15%','6.53%','25.95%']);
  const text=l.sections.at(-1).paragraphs.join(' ');
  for(const v of labels)assert.ok(text.includes(v),v);
});
