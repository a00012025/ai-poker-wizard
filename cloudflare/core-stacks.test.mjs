import assert from 'node:assert/strict';
import test from 'node:test';
import {stacksCourse as course} from './study/content/core/core-stacks.js';
import nodes from './study/data.js';
import {coreNotes} from './study/core-notes.js';

function values(topic,metric){
  const lesson=course.find(l=>l.topic===topic);
  const matches=lesson.sections.filter(s=>s.chart?.label.includes(metric));
  assert.equal(matches.length,1,topic+' · '+metric);
  return matches[0].chart.rows.map(([,v])=>v);
}

test('each asymmetric ChipEV lesson opens on the actual decision in the selected stack band',()=>{
  const expected=[
    ['chip_rfi','BTN',30,'F-F-F-F-F'],
    ['chip_short_rfi','BTN',20,'F-F-F-F-F'],
    ['chip_open','BTN',30,'F-F-F-F-R2'],
    ['chip_bb','BB',30,'F-F-F-F-F-R2-F'],
    ['chip_threebet','BTN',30,'F-F-F-F-F-R2-F-R32'],
    ['chip_squeeze','SB',30,'F-F-F-F-R2-C'],
    ['chip_bvb_preflop','SB',30,'F-F-F-F-F-F'],
  ];
  assert.deepEqual(course.map(l=>l.topic),expected.map(row=>row[0]));
  for(const [i,l] of course.entries()){
    const n=nodes[l.nodeIds[0]];
    assert.deepEqual([l.topic,n.actor,n.stacks.reduce((a,b)=>a+b,0)/8,n.line[0]],expected[i]);
    assert.ok(n.hands[l.focus].reach>0);
    for(const id of l.nodeIds){
      assert.equal(nodes[id].gametype,'MTTGeneral_8m',id);
      assert.ok(new Set(nodes[id].stacks).size>1,id);
    }
  }
});

test('BTN still has 20bb at both tables but the effective shove and hands that prefer it change',()=>{
  assert.deepEqual(values('chip_rfi','SB／BB'),[24.7,8.5]);
  assert.deepEqual(values('chip_rfi','直接推的 EV 減去開池'),[.12,.12,.03,-.12]);
  const [far,big]=['s17636-BTN','s17687-BTN'].map(k=>nodes[k]);
  assert.equal(far.depth,big.depth);
  assert.deepEqual([far,big].map(n=>n.actions.find(a=>a.jam).code),['R15','RAI']);
  for(const n of [far,big]){
    const open=n.actions.find(a=>a.code==='R2');
    assert.ok(coreNotes['core-chip-rfi'][0].includes((100*open.freq).toFixed(1)+'%'));
  }
  assert.ok(far.actions[0].freq>big.actions[0].freq);
});

test('BB faces a narrower min-raise at BTN than UTG, despite the higher total opening rate',()=>{
  assert.deepEqual(values('chip_bb','開到 2bb 的比例'),[16.4,12.8]);
  assert.deepEqual(values('chip_bb','96o'),[.06,-.13]);
  const text=course.find(l=>l.topic==='chip_bb').sections.flatMap(s=>s.paragraphs).join(' ');
  assert.doesNotMatch(text,/BTN\s*(?:limp|補盲)/i);
  const reply=nodes['s17636-BB-BTN'];
  const profit=code=>reply.hands['65o'].ev[reply.actions.findIndex(a=>a.code===code)];
  assert.ok(text.includes((profit('C')-profit('F')).toFixed(3)+'bb'));
  const [utg,btn]=['s17636-BB-UTG','s17636-BB-BTN'].map(k=>nodes[k]);
  assert.equal(utg.pot,btn.pot);
  assert.deepEqual([utg,btn].map(n=>n.hands['96o'].freq[0]),[0,1]);
  assert.ok(utg.actions[0].freq<btn.actions[0].freq);
});

test('calling all-in counts only the chips left to call and the equity implied by that branch',()=>{
  assert.deepEqual(values('chip_threebet','打平門檻'),[41.3,44.4,45.8,42.4]);
  assert.deepEqual(values('chip_threebet','有效 32bb'),[-2.23,.29]);
});

test('BvB compares raising to checking for free and distinguishes a limp from a fold',()=>{
  assert.deepEqual(values('chip_bvb_preflop','全部手牌'),[50.3,16.5,.02]);
  assert.deepEqual(values('chip_bvb_preflop','BB 拿 QQ'),[-.04,2.13]);
});

test('the 4bb big blind calls only 3bb and cannot win the uncalled 8bb',()=>{
  const n=nodes['as20-BB-jam'];
  const [btn,,bb]=n.stacks.slice(-3);
  const due=bb-1;
  const finalPot=n.pot-(btn-bb)+due;
  assert.equal(finalPot,9.5);
  assert.equal(+(100*due/finalPot).toFixed(1),31.6);
  assert.deepEqual(values('chip_short_rfi','全部手牌'),[2,14.3,27.1]);
  assert.deepEqual(values('chip_short_rfi','BTN 直接推 12bb'),[1.18,-.16,-.05,-.28]);
});

test('vs a single open BTN and SB can cover CO but can both still lose chips to the blinds',()=>{
  assert.deepEqual(values('chip_open','平跟與全下'),[18.8,11.4,2.8,8.2]);
  assert.deepEqual(values('chip_open','同一位置'),[-.01,.02,.13,.72]);
  const btn=nodes['as30-BTN'],sb=nodes['as30-SB'];
  for(const n of [btn,sb]){
    const small=n.actions.find(a=>a.code.startsWith('R')&&!a.jam);
    assert.ok(coreNotes['core-chip-open'][0].includes((100*small.freq).toFixed(1)+'%'));
    assert.ok(1-n.actions[0].freq>.25&&1-n.actions[0].freq<.28);
  }
  assert.equal(btn.actions.at(-1).code,'RAI');
  assert.equal(sb.actions.at(-1).code,'R34');
  assert.equal(btn.stacks[4],24);
});

test('CO holding 88 sees two distinct SB pair distributions and only risks 24bb against the larger one',()=>{
  assert.deepEqual(values('chip_open','99 到 AA'),[25.7,9.6,4.1,18.1]);
  const lesson=course.find(l=>l.topic==='chip_open');
  const branch=lesson.nodeIds.filter(id=>lesson.focusByNode?.[id]==='88').map(id=>nodes[id]);
  assert.deepEqual(branch.map(n=>n.line[0]),['F-F-F-F-R2-F-R6.5-F','F-F-F-F-R2-F-R34-F']);
  const [small,shove]=branch;
  assert.equal(small.hands['88'].freq[1],.9202);
  assert.equal(shove.hands['88'].freq[1],1);
  const amount=shove.stacks[4]-2;
  assert.equal(amount/(shove.pot-(34-shove.stacks[4])+amount),.44);
});

test('squeeze decisions separate SB and BB responses from CO facing the 8bb raise',()=>{
  assert.deepEqual(values('chip_squeeze','小盲直接推'),[-.25,.52,1.92]);
  assert.deepEqual(values('chip_squeeze','CO 跟注'),[-.24,.16,.62]);
  const s=nodes['as30-SB-sq'],b=nodes['as30-BB-sq'],c=nodes['as30-CO-sq'];
  assert.equal(s.actions.at(-1).code,'R34');
  assert.equal(b.actions.at(-1).code,'R32');
  assert.equal(c.line[0],s.line[0]+'-R8-F');
  assert.deepEqual(s.hands.AA.freq,[0,0,1,0]);
  assert.ok(s.hands['77'].freq.at(-1)>.99);
});

test('the short BTN shove reaches a tight SB before the BB can call for 4bb',()=>{
  const [sb,bb]=['as20-SB-jam','as20-BB-jam'].map(k=>nodes[k]);
  assert.equal(bb.line[0],sb.line[0]+'-F');
  assert.deepEqual([sb,bb].map(n=>Math.round(n.actions[1].freq*1000)),[237,801]);
  assert.deepEqual([sb,bb].map(n=>n.hands['96o'].freq[1]),[0,1]);
  assert.deepEqual([sb,bb].map(n=>n.hands['22'].freq[1]),[0,1]);
  const links=course.find(l=>l.topic==='chip_short_rfi').nodeIds;
  for(const n of [sb,bb]) assert.ok(links.some(id=>nodes[id]===n));
});

test('limp responses distinguish 99 from QQ and remain conditional on the 2.5bb size',()=>{
  const lesson=course.find(l=>l.topic==='chip_bvb_preflop');
  const [iso,jam]=lesson.nodeIds.map(k=>nodes[k]).filter(n=>n.line[0].includes('C-R'));
  assert.equal(iso.line[0],'F-F-F-F-F-F-C-R2.5');
  assert.equal(jam.line[0],'F-F-F-F-F-F-C-R10');
  assert.deepEqual(iso.hands['99'].freq,[0,0,1]);
  assert.deepEqual(iso.hands.QQ.freq,[0,1,0]);
  assert.equal(jam.hands['99'].freq[1],1);
  assert.equal(jam.hands.QQ.freq[1],1);
  assert.equal(iso.hands.A5s.freq[2],1);
  assert.ok(iso.hands.A5s.reach>1&&iso.hands.A5s.reach<2);
});

test('a partial shove still leaves its min-raise combinations in the BTN range',()=>{
  const lesson=course.find(l=>l.topic==='chip_bb');
  const [utg,btn]=['s17636-UTG','s17636-BTN'].map(k=>nodes[k]);
  for(const n of [utg,btn]){
    const i=n.actions.findIndex(a=>a.code==='R2');
    const pairs=['99','TT','JJ','QQ','KK','AA'];
    const count=pairs.reduce((sum,key)=>sum+6*n.hands[key].freq[i],0);
    const share=(100*count/(1326*n.actions[i].freq)).toFixed(1)+'%';
    assert.ok(lesson.sections[0].paragraphs.some(p=>p.includes(share)),share);
  }
  const open=btn.actions.findIndex(a=>a.code==='R2');
  assert.ok(btn.hands['88'].freq[open]>0&&btn.hands['88'].freq[open]<1);
  assert.equal(btn.hands['66'].freq[open]+btn.hands['77'].freq[open],0);
});
