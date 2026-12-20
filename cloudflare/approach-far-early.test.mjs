import test from 'node:test';
import assert from 'node:assert/strict';
import {approachFarEarly} from './study/content/icm/approach-far-early.js';
import nodes from './study/data.js';
import {classes,handFrequency} from './study/hand-classes.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {opposition} from './study/opposition.js';

const lesson=key=>approachFarEarly.find(l=>l.id==='approach-far-early-'+key);
const values=key=>lesson(key)?.sections.map(s=>s.chart.rows.map(r=>r[1]));
const two=v=>+v.toFixed(2);
const study=(key,spot)=>inspectApproach(approachState(lesson(key).approachStudy.split('/').map((v,i)=>i===2&&spot?spot:v)));

test('the five study links cover all six first responders at the exact UTG price and in the right RP direction',()=>{
  assert.equal(approachFarEarly.length,5);
  for(const [key,hero,hand,metric,step,ref,sizes] of [
    ['cover',1,'KJs','raise',160,180,[6,6,6.5,6.5,6]],
    ['nines',3,'99','raise',152,250,[5,5,5,5,5]],
    ['straight',4,'87s','call',160,152,[6.5,6.5,7,7,8]],
    ['ace-king',5,'AKs','jam',152,250,[4.5,4.5,4.5,5,5]],
    ['split',6,'ATo','jam',152,160,[4,4,4,4,4]],
  ]){
    const l=lesson(key);
    const s=study(key);
    assert.deepEqual([s.track,s.spot,s.hand,s.metric,s.step,s.ref],['far',s.current.node.positions[hero]+'-UTG',hand,metric,''+step,''+ref]);
    assert.equal(l.focus,hand);
    assert.deepEqual(l.nodeIds.slice(0,2),[s.current.id,s.reference.id]);
    assert.deepEqual(l.pressurePreset,{track:'far',remaining:step,hero,villain:0});
    assert.deepEqual(s.primary.map(x=>x.step),['chip','250','180','160','152']);
    for(const [i,{id,node:n,ev,reach,opponent}] of s.primary.entries()){
      assert.equal(opponent,'UTG');
      assert.equal(n.unit,i?'GTOW EV':'bb');
      assert.equal(n.pot,4.5);
      assert.equal(n.line[0],'R2'+'-F'.repeat(hero-1));
      assert.equal(n.actions[2].code,'R'+sizes[i]);
      assert.ok(l.nodeIds.includes(id));
      assert.ok(ev.every(Number.isFinite)&&reach>0);
    }
    for(const id of l.nodeIds)assert.deepEqual(nodes[id].stacks,[45,50,35,25,40,20,10,15]);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&chart.after>0&&paragraphs[chart.after]);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('KJs versus KQs separates the common 6.5bb menu and the direction of cover at 160 players',()=>{
  assert.deepEqual(values('cover'),[
    [79.97,63.05,43.3,85.96,91.66],[68.51,99.59,57.13,0,4.14],
    [8.06,12.5,13.46,5.75],[39.23,64.42,47.56,50.18],
    [.00078,-.00938,-.01875,-.02323],
  ]);
  const {node:a}=study('cover').current;
  const lj=study('cover','LJ-UTG');
  assert.deepEqual(lj.primary.map(p=>p.node.actions[2].code),['R5.5','R5.5','R6','R6.5','R6.5']);
  assert.ok(lj.primary.every(p=>lesson('cover').nodeIds.includes(p.id)));
  assert.equal(lj.current.node.parent,a.parent);
  assert.equal(lj.current.node.line[0],'R2-F');
  assert.equal(a.actions[3].jam,true);
  assert.equal(a.stacks[1]-45,5);
  for(const h of ['KJs','KQs']){
    const open=opposition(nodes[a.parent],h)[1];
    assert.equal(two(open.kept.filter(r=>['KJs','KJo','KQs','KQo'].includes(r.name)).reduce((s,r)=>s+r.w,0)),21);
  }
});

test('two overcards exclude pocket pairs and equal ranks, with the T hands changing categories together',()=>{
  assert.deepEqual(values('nines'),[
    [14.23,36.4,31,44.48,62.71],[-.00093,-.00215,.00007,.00025],
    [59.97,45.52,49.24,32.09],[55.59,69.35,57.6,61.88],
    [10.37,100,9.61,99.98],
  ]);
  const open=nodes['t11601-UTG'];
  const tens=classes.filter(h=>h[1]==='T'&&h.length===3);
  const count=tens.reduce((s,h)=>s+open.hands[h].reach*handFrequency(h,open.hands[h])[1],0);
  assert.equal(two(count),58.8);
  assert.equal(two(opposition(open,'TT')[1].kept.filter(r=>tens.includes(r.name)).reduce((s,r)=>s+r.w,0)),29.4);
  assert.equal(nodes['od-11601-UTG-HJ'].hands['99'].ev[2],.00025);
  const co=nodes['od-11601-UTG-CO'];
  assert.equal(co.hands['99'].ev[1],.19692);
  assert.ok(co.stacks[0]>co.stacks[4]&&Math.max(...co.stacks.slice(5))<co.stacks[4]);
  const coverage=lesson('nines').sections.at(-1).paragraphs.join(' ');
  assert.match(coverage,/UTG.{0,8}45bb/);
});

// On an unpaired rainbow flop, a higher made straight must use both hole
// cards. Compare the ranks of all possible straights, including wheels.
function straightHigh(five){
  const ranks='A23456789TJQKA';
  let high=-1;
  for(let i=0;i<=9;i++)if([...ranks.slice(i,i+5)].every(r=>five.includes(r)))high=i;
  return high;
}

test('CO flops the lower straight on the stated boards, but 98s refutes a simple frequency rule',()=>{
  assert.deepEqual(values('straight'),[
    [14.31,0,6.05,19.24,46.86],[97.76,99.73,92.56,19.24,95.09],
    [36.03,36.55,37.39,37.66,37.93],[4.18,16,19,10.8,18.27],
    [.00529,.00921,.00236,-.00022,.0069],
  ]);
  for(const [hero,board,better] of [['65','987',['JT','T6']],['87','JT9',['KQ','Q8']],['98','QJT',['AK','K9']]]){
    const high=straightHigh(hero+board);
    assert.ok(high>=0);
    assert.deepEqual(classes.filter(k=>k.endsWith('s')&&straightHigh(k.slice(0,2)+board)>high)
      .map(k=>k.slice(0,2)).sort(),better.sort());
    for(const id of ['t11588-UTG','t11601-UTG']){
      const n=nodes[id];
      const weight=classes.filter(k=>better.includes(k.slice(0,2))).reduce((s,k)=>{
        const overlap=k[1]===hero[0];
        return s+n.hands[k].reach*handFrequency(k,n.hands[k])[1]*(overlap ? .75 : 1);
      },0);
      const series=values('straight')[3];
      const i={'65':0,'87':1,'98':2}[hero]+(id==='t11588-UTG'?0:3);
      if(i<series.length)assert.equal(two(weight),series[i]);
    }
  }
});

test('BTN can deny a cheap flop with offsuit AK even though suited AK starts with almost identical blockers',()=>{
  assert.deepEqual(values('ace-king'),[
    [76.47,0,0,.21,0],[100,78.99,89.55,100,100],[34.97,4.16],
    [.01413,-.01897,.01272,-.02691],[.0014,.00043,.00172,.01998],
  ]);
  const [a,b]=['AKs','AKo'].map(h=>opposition(nodes['t11601-UTG'],h)[1]);
  assert.equal(two(a.weight),271.57);
  assert.equal(two(b.weight),271.57);
  assert.deepEqual([two(a.eq*100),two(b.eq*100)],[65.45,63.77]);
  assert.deepEqual([a,b].map(g=>['AKs','AKo'].map(h=>g.kept.find(r=>r.name===h).w)),[[3,6],[2,7]]);
  const btn=study('ace-king').current.node;
  assert.deepEqual(['QQ','JJ','TT','99'].map(h=>btn.hands[h].freq[3]),[.8288,.2203,.9211,.9326]);
  assert.equal(two(100*(9*38+36)/(47*46/2)),34.97);
  assert.equal(two(100*45/(47*46/2)),4.16);
});

test('the SB example excludes 9.9, uses a live BB and distinguishes a shared rank from the same offsuit class',()=>{
  assert.deepEqual(values('split'),[
    [100,100,100,54.01,0],[100,99.94,0,92.28],[38.46,36.9,37.36,36.67],
    [0,6.02,6.66],[-.06839,-.00011,.15659],
  ]);
  const {current,reference}=study('split');
  assert.deepEqual(reference.node.actions.slice(-2).map(a=>a.jam),[false,true]);
  assert.equal(reference.node.hands.ATo.freq[3],.4595);
  assert.equal(current.node.hands.KQo.freq[3],.7702);
  const bb=nodes['cold-11601-UTG-BB'],back=nodes['cold-11601-UTG-back'];
  assert.equal(bb.parent,current.id);
  assert.equal(back.parent,'cold-11601-UTG-BB');
  assert.equal(back.line[0],'R2-F-F-F-F-F-R10-F');
  assert.equal(back.pot+8,22);
  const same=opposition(back,'KQo')[1].kept.filter(r=>r.name.startsWith('KQ'));
  assert.equal(same.find(r=>r.name==='KQs').w,2);
  assert.equal(+same.find(r=>r.name==='KQo').w.toFixed(4),6.4596);
  // If BB always folds, SB wins the existing pot uncontested or pays
  // 9.5 more to play for 22. Keep the ICM opener's response fixed.
  const extra=10-.5;
  assert.deepEqual(['ATo','KQo'].map(h=>{
    const [fold,call]=opposition(back,h);
    return two(fold.share*current.node.pot+call.share*(call.eq*(back.pot+8)-extra));
  }),[2.28,2.31]);
});
