import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {turnView} from './study/turn-study.js';
import {turnContext} from './study/turn-context.js';
import {lessonEquity} from './study/equity-lines.js';
import {branchTurnMovement} from './study/content/turn/branch-turn-movement.js';
import {jointDeal} from './study/deal-mass.js';
import {boardText} from './study/notation.js';
import {showdownRates} from './study/runout.js';

const samples=[
  ['flush','c30-BTN-7d6c5c-vs-R1p9-C-2h-X','c30-BTN-7d6c5c-vs-R1p9-C-9c-X','8s5s','85s','card',
   [46.03,48.36],[26.93,-24.08,2.84,-0.51],[68.37,76.65,100,0],[31,55.66,13.34]],
  ['sevens','hj-Ad6s2h-X-X-9c-X','hj-Ad6s2h-X-vs-R1p35-C-9c-X','7s7h','77','line',
   [42.29,43.66],[2.74,-13.97,-11.23,12.6],[57.52,46.14,93.1,5.2],[28.84,60.15,11.01]],
  ['raise','xr-2h-X','xx-2h-X','Ks6s','K6s','line',
   [66.11,44.55],[6.5,-3.81,2.69,-24.24],[61.12,78.67,0.7,82.9],[62.79,26.51,10.7]],
  ['limp','limp-Ad6s2h-X-X-9c','limp-Ad6s2h-vs-R1-C-9c','AsQh','AQo','line',
   [34.89,35.11],[5.04,-11.02,-5.98,6.2],[93.76,90.44,0.3,99.9],[59.75,40.25,0]]
];

test('the overcards against 85 are present on both routes and only win by pairing on the deuce',()=>{
  const l=branchTurnMovement.find(l=>l.id==='branch-turn-movement-flush');
  const section=l.sections.find(s=>s.followCombo==='8s5s');
  const both=l.nodeIds.slice(0,2),villain='KdQd';
  const shares=both.map(id=>{
    const bb=jointDeal(id).find(p=>p.pos==='BB');
    assert.ok(bb.rows.some(r=>r.combo===villain));
    assert.ok(!bb.rows.some(r=>r.combo==='KsQd'));
    return showdownRates(nodes[id].board,villain,[section.followCombo])[0]*44;
  });
  // The eight of spades is held by BTN. Only three shared straights remain.
  assert.deepEqual(shares,[6,1.5]);
  const text=section.paragraphs.join('');
  assert.ok(text.includes(boardText(villain)));
  assert.doesNotMatch(text,/底對/);
});

for(const [slug,id,peer,combo,hand,axis,whole,contribution,holding,reply]of samples){
  test('turn movement opens the two exact ranges behind '+slug+' and separates the betting and reply denominators',()=>{
    const l=branchTurnMovement.find(l=>l.id==='branch-turn-movement-'+slug);
    assert.ok(l);
    const context=turnContext(l),v=turnView(context.path.split('/'));
    const vs=v.rows.find(r=>r.rootId===v.against);
    assert.deepEqual([v.current.id,vs?.id,v.axis,v.combo],[id,peer,axis,combo]);
    assert.equal(v.current.actor,slug==='limp'?'SB':'BTN');
    assert.deepEqual(lessonEquity(l).slice(0,6),[id,hand,'80','curve',slug==='limp'?'1':'0',combo]);
    assert.ok(l.nodeIds.includes(peer));
    const rows=l.sections.map(({chart,paragraphs})=>{
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
      return chart.rows.map(([label,x])=>{assert.ok(label&&Number.isFinite(x));return x;});
    });
    assert.deepEqual(rows[0].slice(0,2),whole);
    assert.deepEqual(rows[1],holding);
    assert.deepEqual(rows.find((_,i)=>l.sections[i].chart.unit===' 個百分點'),contribution);
    assert.deepEqual(rows.at(-1),reply);
    assert.ok(l.nodeIds.every(k=>nodes[k]?.depth===30&&nodes[k].mode==='ChipEV'));
    assert.ok(!turnContext({...l,turnAgainst:id}),'a hand cannot be paired with itself');
    assert.ok(!turnContext({...l,turnAgainst:'absent'}),'do not silently open the first available deal');
  });
}
