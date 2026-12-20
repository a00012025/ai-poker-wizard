import test from 'node:test';
import assert from 'node:assert/strict';
import {approachNearLate} from './study/content/icm/approach-near-late.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';

const lesson=key=>approachNearLate.find(l=>l.id==='approach-near-late-'+key);
const rows=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
const read=key=>inspectApproach(approachState(lesson(key).approachStudy.split('/')));
const round=(v,d=2)=>+v.toFixed(d);
const plans=[
  ['button','BTN-CO','JTs','call',[6,6,4.5,4.5,4.5]],
  ['kicker','BTN-CO','A6o','raise',[6,6,4.5,4.5,4.5]],
  ['queen','SB-CO','QJo','raise',[6.5,6.5,5,5,5]],
  ['fours','SB-BTN','44','jam',[6.5,6.5,5,6,7]],
  ['king','SB-BTN','K9o','raise',[6.5,6.5,5,6,7]],
];

test('the first responses all open on a matched-price 25% versus chip comparison, before any squeeze',()=>{
  assert.equal(approachNearLate.length,plans.length);
  for(const [key,spot,hand,metric,sizes] of plans){
    const l=lesson(key);
    assert.deepEqual(l.approachStudy.split('/'),['approach','near',spot,'250',hand,metric,'chip']);
    const {primary,current,priceChange}=read(key);
    const [actor,opener]=spot.split('-');
    assert.equal(l.focus,hand);
    assert.equal(l.nodeIds[0],current.id);
    assert.deepEqual(l.pressurePreset,{track:'near',remaining:250,hero:actor==='SB'?6:5,villain:opener==='CO'?4:5});
    assert.equal(priceChange,false);
    assert.deepEqual(primary.map(p=>p.step),['chip','250','180','160','152']);
    for(const [i,p] of primary.entries()){
      const n=p.node;
      assert.ok(l.nodeIds.includes(p.id),p.id);
      assert.deepEqual(n.stacks,[22,26,28,38,24,32,36,34]);
      assert.equal(n.mode,i?'ICM':'ChipEV');
      assert.equal(n.pot,4.5);
      assert.equal(n.actor,actor);
      assert.equal(n.line[0],opener==='BTN'?'F-F-F-F-F-R2':actor==='SB'?'F-F-F-F-R2-F':'F-F-F-F-R2');
      assert.deepEqual(n.actions.map(a=>a.code),['F','C','R'+sizes[i],actor==='SB'?'R34':i?'R32':'RAI']);
      assert.ok(p.reach>0&&!p.mix.approx);
      assert.equal(rows(key)[0][i],round(100*p.rate));
    }
    for(const id of l.nodeIds)assert.ok(nodes[id],id);
  }
});

test('BTN can still face a squeeze after flatting JTs, unlike the big blind closing action',()=>{
  const [flat,margin,premiums,squeeze,pressure]=rows('button');
  assert.deepEqual(flat,[.28,97.75,3.54,20.51,31.51]);
  assert.deepEqual(margin,[.00014,-.00018,-.00162,.00045]);
  assert.deepEqual(premiums,[12.18,1.71,.29,.06,.03]);
  const {primary}=read('button');
  assert.equal(primary[0].node.hands.JTs.freq[3],.9505);
  assert.equal(nodes['t10246-BB-CO'].hands.JTs.freq[3],.9998);
  const {ev}=nodes['t10246-BB-CO'].hands.JTs;
  assert.equal(round(ev[3]-ev[1],5),.01415);
  assert.equal(primary[2].node.hands.JTs.ev[3],-.80636);
  for(const [i,{node}] of primary.entries()){
    const kept=['AA','KK','QQ'].map(h=>node.hands[h]);
    assert.equal(premiums[i],round(kept.reduce((s,r)=>s+r.reach*r.freq[1],0)));
  }
  const after=nodes['cold-11617-sq-BTN'];
  assert.equal(after.line[0],'F-F-F-F-R2-C-R7-F-F');
  assert.equal(after.hands.JTs.reach,1.2604);
  assert.equal(after.hands.JTs.ev[1],-.10348);
  assert.deepEqual(squeeze,[100,53.6,60.55,66.43]);
  assert.equal(primary[4].node.hands.QTs.freq[2],.8367);
  const co=nodes['cold-11617-cold-CO'];
  assert.equal(co.line[0],'F-F-F-F-R2-R4.5-F-F');
  assert.deepEqual(pressure,[54.78,56.05,32.86,31.58]);
  const jams=h=>opposition(co,h).find(a=>a.code==='R24').kept;
  assert.deepEqual(['JTs','QTs'].map(h=>jams(h).find(r=>r.name==='AQo').w),[12,9]);
});

test('the offsuit ace swap crosses a price change, and 55 is weighted by the actual opening range',()=>{
  const [six,five,margin,pairs,answer]=rows('kicker');
  assert.deepEqual(six,[0,89.14,7.91,35.12,24.73]);
  assert.deepEqual(five,[0,17.68,54.79,78.6,34.07]);
  assert.deepEqual(margin,[.00028,-.00043,0,-.00002]);
  assert.equal(nodes['od-9765-CO-BTN'].hands.A6o.ev[1],-.11634);
  assert.equal(nodes['od-9765-CO-BTN'].hands.A5s.freq[1],.8767);
  assert.equal(nodes['t11617-CO'].hands['55'].freq[1],.9204);
  const co=nodes['cold-11617-cold-CO'].hands;
  assert.equal(co['55'].reach,5.5224);
  assert.equal(co['66'].reach,6);
  const sixes=6*co['66'].freq[3],fives=6*.9204*co['55'].freq[3];
  assert.deepEqual(pairs,[sixes/2,sixes,fives,fives/2].map(x=>round(x)));
  assert.deepEqual(answer,[56.35,55.99,33.4,33.49]);
  assert.equal(nodes['ai30-BTN'].hands.A6s.freq[2],1);
  assert.deepEqual(co.AKo.freq,[0,0,0,1]);
  for(const blind of ['SB','BB'])assert.equal(nodes['cold-11617-cold-'+blind].hands.AQo.freq[1],1);
});

test('QJo gains more by raising than QJs despite lower showdown equity, with BB still to act',()=>{
  const [off,edge,eq,response,middle]=rows('queen');
  assert.deepEqual(off,[3.27,100,100,100,99.83]);
  assert.deepEqual(edge,[.05032,-.02182]);
  assert.deepEqual(eq,[44.62,47.48,35.18,38.57]);
  assert.deepEqual(response,[23.46,100,0,88.69]);
  assert.deepEqual(middle,[2.22,23.71,12.64,11.09,10.04]);
  const decision=nodes['cold-9765-CO-SB'],bb=nodes['cold-9765-CO-BB'],co=nodes['cold-9765-CO-back'];
  assert.equal(bb.parent,'cold-9765-CO-SB');
  assert.equal(co.parent,'cold-9765-CO-BB');
  assert.equal(co.line[0],'F-F-F-F-R2-F-R6.5-F');
  const chip=nodes['cold-8011-CO-back'];
  assert.ok(lesson('queen').nodeIds.includes('cold-8011-CO-back'));
  assert.deepEqual(co.line,chip.line);
  assert.equal(chip.hands.ATo.freq[2],.8933);
  assert.equal(co.hands.ATo.freq[2],.0076);
  assert.equal(chip.hands.KJo.freq[1],.7654);
  assert.deepEqual(['KJo','ATo','KQo','88'].map(h=>co.hands[h].freq[0]),[1,.8869,0,0]);
  assert.equal(co.hands.KQo.freq[2],.9497);
  assert.equal(bb.hands.KQo.freq[1],.5599);
  assert.equal(round(co.hands.KQo.ev[2]-co.hands.KQo.ev[1],5),.00091);
  assert.equal(decision.hands.QJs.freq[1],.9691);
  assert.equal(decision.hands.QJo.ev[1],-.02316);
  for(const [i,h] of ['QJo','QJs'].entries()){
    assert.equal(edge[i],round(decision.hands[h].ev[2]-decision.hands[h].ev[1],5));
    const jam=opposition(co,h).find(a=>a.code==='R24');
    assert.equal(jam.kept.find(k=>k.name==='AQo').w,9);
    assert.equal(eq[i+2],round(100*jam.eq));
  }
});

test('the 44 shove peak is marginal and a BB squeeze is a separate, reversed decision',()=>{
  const [jam,nearby,margin,vs,catchRate]=rows('fours');
  assert.deepEqual(jam,[34.35,.02,57.54,66.52,.33]);
  const fives=nodes['od-10246-BTN-SB'].hands['55'];
  assert.deepEqual(fives.freq,[0,.2885,.0004,.7112]);
  assert.equal(fives.reach,6.0006);
  assert.deepEqual(nearby,[18.7,57.54,round(100*.7112/(6.0006/6)),2.34,0]);
  assert.deepEqual(margin,[-.21369,-.00141,.00012,-.09543]);
  const p=nodes['od-10246-BTN-SB'].hands['44'];
  assert.ok(p.ev[3]<p.ev[2]&&p.ev[3]<p.ev[1]);
  assert.deepEqual(vs,[47.87,50.53,52.55,54.63,58.17]);
  assert.deepEqual(catchRate,[0,0,0,.65,100]);
  const sb=nodes['sqi25a-BTN-SB'],bb=nodes['sqi25a-BTN-SB-BB'],back=nodes['sqi25a-BTN-SB-BB-jam-F'];
  assert.equal(back.line[0],'F-F-F-F-F-R2-C-R34-F');
  assert.equal(back.pot,39);
  assert.equal(back.hands['44'].ev[1],-1.57034);
  assert.equal(back.hands.ATs.reach,3.9872);
  assert.equal(back.hands.ATs.freq[1],1);
  assert.equal(round(100*32/(back.pot+32),1),45.1);
  assert.equal(nodes['sqi25a-BTN-SB-BB-jam'].hands['77'].freq[1],.845);
  for(const [i,h] of ['44','55','66','77','88'].entries()){
    assert.equal(back.hands[h].reach,round(sb.hands[h].freq[1]*6,4));
    assert.equal(catchRate[i],round(100*back.hands[h].freq[1]));
    assert.equal(vs[i],round(100*opposition(bb,h).find(a=>a.code==='R34').eq));
  }
});

test('K9o reappears at 7bb, as BTN gives up KTo but keeps KJo after big blind folds',()=>{
  const [raise,flats,targets,folded,margin]=rows('king');
  assert.deepEqual(raise,[.15,0,0,.02,74]);
  assert.deepEqual(flats,[9.96,6.54,3.84,9.23,15.85]);
  assert.deepEqual(targets,[55.3,93.47,0,.03]);
  const btn=nodes['cold-11617-BTN-back'];
  assert.equal(btn.line[0],'F-F-F-F-F-R2-R7-F');
  assert.equal(btn.parent,'cold-11617-BTN-BB');
  assert.equal(nodes['cold-11623-BTN-back'].line[0],'F-F-F-F-F-R2-R6-F');
  assert.deepEqual(folded,[11.216,8.951,7.987,.003]);
  for(const [i,h] of ['ATo','KTo','A9o','KJo'].entries()){
    const x=btn.hands[h],share=i?9/12:1;
    assert.equal(round(x.reach*share*x.freq[0],3),folded[i]);
  }
  assert.deepEqual(margin,[.00004,.02728,.00386,.00722]);
  assert.equal(nodes['cold-11617-BTN-SB'].hands.K9s.freq[1],1);
  assert.equal(nodes['cold-11617-BTN-SB'].hands.Q8s.freq[1],.9553);
  assert.equal(nodes['cold-11617-BTN-SB'].hands.K9o.ev[1],-.02072);
  const [before,after]=read('king').primary.slice(-2);
  assert.deepEqual([before.rp,after.rp,before.reverse.rp,after.reverse.rp],[.091656,.072419,.137177,.135973]);
  assert.equal(after.node.hands['98s'].freq[1],.9993);
  const net=1326*(after.node.actions[2].freq-before.node.actions[2].freq);
  assert.ok(after.count-before.count>net&&net>7);
  assert.equal(btn.hands.KJo.freq[3],.626);
  assert.equal(nodes[btn.parent].hands['99'].freq[2],.9997);
});
