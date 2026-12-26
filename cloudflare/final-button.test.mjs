import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import tables from './study/icm.json' with {type:'json'};
import {buttonLessons} from './study/content/core/final-button.js';
import {featuredStrategy} from './study/strategy-panel.js';

const study=name=>buttonLessons.find(l=>l.slug==='button-'+name);
const values=(name,step)=>study(name).sections[step].chart.rows.map(([,v])=>v);
const [before,after]=['f17214-BTN','f17213-BTN'].map(id=>nodes[id]);

test('Three 25bb buttons face the same big blind and preserve the two original ChipEV controls',()=>{
  const rows=['t17214','t17213','t1334'].map(id=>tables.find(t=>t.id===id));
  assert.deepEqual(rows.map(t=>t.stacks.slice(5)),[[25,15,45],[25,20,45],[25,30,45]]);
  for(const t of rows){
    assert.equal(t.field,1000);
    assert.deepEqual([...t.stacks].sort((a,b)=>a-b),[15,20,25,30,35,45,50,100]);
    assert.equal(t.rp[5*8+7],rows[0].rp[5*8+7]);
    assert.equal(t.rp[7*8+5],rows[0].rp[7*8+5]);
  }
  assert.deepEqual(values('edge',0),[5.48,7.93,11.41,12.5]);
  assert.deepEqual(values('edge',1),[7.67,9.51,9.57,7.04]);
  for(const [name,hand,metric,villain] of [['edge','A6o','raise',6],['size','KJs','jam',7]]){
    const l=study(name);
    for(const row of rows){
      assert.ok(l.nodeIds.some(id=>nodes[id].mode==='ICM'&&nodes[id].actor==='BTN'&&
        String(nodes[id].stacks)===String(row.stacks)),row.id);
    }
    for(const id of l.nodeIds){
      const n=nodes[id],matched=n.mode==='ICM'?rows:rows.slice(0,2);
      assert.ok(matched.some(t=>String(t.stacks)===String(n.stacks)),id);
    }
    assert.equal(featuredStrategy(l).link,['strategy','t17214',5,villain,'BTN',hand,metric].join('/'));
  }
});

test('A3o goes from pure open to pure fold while A6o stays mixed on both final tables',()=>{
  for(const [i,id] of ['f7941-BTN','f7949-BTN'].entries()){
    const ft=[before,after][i],chip=nodes[id];
    assert.deepEqual(chip.stacks,ft.stacks);
    assert.equal(ft.actor,'BTN');
    assert.deepEqual(ft.actions.map(a=>a.code),['F','R2','R25']);
    assert.deepEqual(chip.hands.A3o.freq,[0,1,0]);
    assert.deepEqual(ft.hands.A3o.freq,[1,0,0]);
    assert.equal(ft.hands.A6o.freq[2],0);
  }
  const {chart,paragraphs}=study('edge').sections[2];
  assert.ok(paragraphs.slice(0,chart.after+1).some(p=>p.includes('Chip EV')));
  assert.deepEqual(values('edge',2),[41.85,30.79,42.67,31.56,32.51]);
  assert.deepEqual(values('edge',3),[-.00539,.00247,-.00011,.00367]);
  assert.deepEqual(values('edge',4),[2.11,34.09,36.3,76.54]);
  assert.deepEqual(values('edge',5),[4.83,3.84,1.52,-1.17]);
  assert.deepEqual(values('edge',6),[-.00011,.00015,-.00008,.00006]);
});

test('AJo adds more jams than KJs removes, despite the shrinking shove range',()=>{
  for(const n of [before,after]){
    for(const h of ['AJo','KJs'])assert.equal(n.hands[h].freq[0],0);
  }
  assert.deepEqual(values('size',0),[28.95,1.84,30.37,1.19]);
  assert.deepEqual(values('size',1),[65.91,0,11.33,48.63]);
  assert.deepEqual(values('size',2),[-3.36,-2.64,-2.15,-1.98,4.48]);
  assert.deepEqual(values('size',6),[-.00049,-.01131,-.00011,.00001]);
  assert.deepEqual(values('size',7),[.06716,.069,.08926,.07795]);
});

test('The A8o response and the blocked calling range are from the same 20bb ChipEV blind',()=>{
  const lesson=study('size');
  for(const id of ['ft-7949-BTN-SB-R2','ft-7949-BTN-SB-RAI']){
    const n=nodes[id];
    assert.ok(lesson.nodeIds.includes(id));
    assert.equal(lesson.focusByNode[id],'A8o');
    assert.equal(n.mode,'ChipEV');
    assert.deepEqual(n.stacks,after.stacks);
    assert.equal(n.actor,'SB');
  }
  assert.deepEqual(values('size',3),[99.83,19.29,99.6,100]);
  assert.deepEqual(values('size',4),[51.05,43.82,42.55,55.27]);
});

test('BTN shoves middle suited kings while premiums and weaker opens stay in the small size',()=>{
  assert.deepEqual(values('size',8),[0,0,75.89,0,0]);
  for(const h of ['AA','KK','AKo','ATo','KQs','KJs','K9s','K8s']){
    assert.deepEqual(after.hands[h].freq,[0,1,0],h);
  }
  assert.deepEqual(after.hands['44'].freq,[.3248,.42,.2552]);
});

test('With two covering blinds every hand retains a legal shove but all 169 decline to use it',()=>{
  const n=nodes['ft-1334-BTN'];
  assert.deepEqual(n.stacks,[100,15,35,20,50,25,30,45]);
  const jam=n.actions.findIndex(a=>a.jam);
  assert.ok(jam>=0);
  assert.equal(n.actions[jam].freq,0);
  assert.equal(Object.keys(n.hands).length,169);
  assert.ok(Object.values(n.hands).every(h=>h.freq[jam]===0));
  assert.deepEqual(n.hands.A6o.freq,[.2573,.7427,0]);
  assert.deepEqual(n.hands.AJo.freq,[0,1,0]);
  assert.deepEqual(values('edge',7),[4.16,3.78,1.09,-.27,-3.55]);
  assert.deepEqual(values('size',9),[-.0154,-.06527,-.05465,-.03203]);
});

test('Real ICM blind calls reverse the ChipEV showdown ranking of AJo and KJs',()=>{
  const l=study('size');
  const sb='ft-17213-BTN-SB-R2',sbJam='ft-17213-BTN-SB-R25',bbJam='ft-17213-BTN-BB-R25';
  for(const id of [sb,sbJam,bbJam]){
    assert.ok(l.nodeIds.includes(id));
    assert.equal(nodes[id].mode,'ICM');
    assert.deepEqual(nodes[id].stacks,after.stacks);
  }
  assert.deepEqual(nodes[sb].hands.A8o.freq,[.7029,0,.2971,0]);
  assert.deepEqual(nodes[sbJam].hands.A8o.freq,[1,0]);
  assert.deepEqual(values('size',5),[31.17,33.13,34.62,36.13]);
});
