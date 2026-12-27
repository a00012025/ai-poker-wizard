import test from 'node:test';
import assert from 'node:assert/strict';
import {approachFarLate} from './study/content/icm/approach-far-late.js';
import nodes from './study/data.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {classes,handFrequency} from './study/hand-classes.js';
import {opposition} from './study/opposition.js';

const read=key=>approachFarLate.find(l=>l.id==='approach-far-late-'+key);
const figures=key=>read(key)?.sections.map(s=>s.chart.rows.map(r=>r[1]));
const round=(v,d=2)=>+v.toFixed(d);
const ids=key=>read(key).nodeIds.map(id=>nodes[id]);

test('both weak aces fold after CO shoves over 4.5bb, despite the equity ordering',()=>{
  const l=read('nine'),text=l.sections.at(-1).paragraphs.join(' ');
  const id='fu-11601-cold-BTN-R20',n=nodes[id];
  assert.ok(l.nodeIds.includes(id));
  assert.equal(n.pot,27);
  assert.equal(n.line[0],'F-F-F-F-R2-R4.5-F-F-R20');
  for(const h of ['A9o','A8o']){
    const r=n.hands[h];
    assert.equal(r.freq[0],1);
    assert.ok(text.includes((r.ev[0]-r.ev[1]).toFixed(5)));
  }
});

test('far first responses in the reader and pressure panel use the same opponent and all five two-blind opens',()=>{
  assert.equal(approachFarLate.length,5);
  for(const [key,spot,hero,villain,stage,hand,metric,ref] of [
    ['flat','BTN-CO',5,4,152,'77','call',160],
    ['nine','BTN-CO',5,4,152,'A9o','raise',160],
    ['pairs','SB-CO',6,4,250,'22','jam','chip'],
    ['jack','SB-BTN',6,5,160,'QJo','jam',152],
    ['ace','SB-BTN',6,5,180,'A2o','raise',250],
  ]){
    const l=read(key);
    const parts=l.approachStudy.split('/');
    assert.deepEqual(parts,['approach','far',spot,String(stage),hand,metric,String(ref)]);
    assert.deepEqual(l.pressurePreset,{track:'far',remaining:stage,hero,villain});
    const s=inspectApproach(approachState(parts));
    assert.equal(l.focus,hand);
    assert.equal(l.nodeIds[0],s.current.id);
    assert.equal(l.nodeIds[1],s.reference.id);
    assert.deepEqual(s.primary.map(x=>x.step),['chip','250','180','160','152']);
    const sequence=Array(hero).fill('F');
    sequence[villain]='R2';
    for(const {id,step,node:n,ev,reach} of s.primary){
      assert.ok(l.nodeIds.includes(id));
      assert.equal(n.pot,4.5);
      assert.equal(n.line[0],sequence.join('-'));
      assert.equal(n.actor,n.positions[hero]);
      assert.equal(n.unit,step==='chip'?'bb':'GTOW EV');
      assert.ok(reach>0&&ev.every(Number.isFinite));
    }
    for(const n of ids(key))assert.deepEqual(n.stacks,[45,50,35,25,40,20,10,15]);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&chart.after>0&&paragraphs[chart.after]);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('a button flat keeps 77 and A9s, but only the former calls after the two folds for eight more',()=>{
  assert.deepEqual(figures('flat'),[
    [8.81,.1,.06,.17,1.74],[49.74,0,.51,3.2,45.03],[14.63,10.05,48.5,77.31],
    [42.25,36.89,37.65,38.15],[.18085,-.03349,.0822,-.00933],
  ]);
  for(const [key,shove] of [[8026,'RAI'],[11601,'R10']]){
    const response=nodes['cold-'+key+'-sq-BTN'];
    assert.equal(response.line[0],'F-F-F-F-R2-C-'+shove+'-F-F');
    assert.equal(response.pot+8,24);
    for(const h of ['77','A9s','ATo']){
      const origin=nodes['cold-'+key+'-CO-BTN'].hands[h];
      assert.equal(round(origin.reach*handFrequency(h,origin)[1],3),round(response.hands[h].reach,3));
      const call=key===8026||h==='77' ? 1 : h==='ATo' ? .9997 : 0;
      assert.equal(response.hands[h].freq[1],call);
    }
  }
  const jam=h=>opposition(nodes['cold-11601-sq-SB'],h).find(g=>g.jam);
  assert.equal(jam('77').kept.find(x=>x.name==='77').w,1);
  assert.deepEqual(['A9s','ATo'].map(h=>jam(h).kept.find(x=>x.name==='ATo').w),[9,7]);
});

test('A8o gets slightly more folds than A9o but worse equity against both the flat and the effective jam',()=>{
  assert.deepEqual(figures('nine'),[
    [24.02,1.01,.04,3.23,99.99],[9.5,3.34,7.89,5.5],
    [49.27,49.45,17.5,16.97],[50.05,49.95,13.1,79.48],[59.43,55.83,48.38,44.82],
  ]);
  const co=nodes['cold-11601-cold-CO'];
  assert.equal(co.line[0],'F-F-F-F-R2-R4.5-F-F');
  assert.equal(co.pot+2.5,11.5);
  assert.deepEqual(co.actions.map(a=>a.code),['F','C','R9','R20']);
  assert.equal(co.actions[3].jam,true);
  assert.equal(co.hands.T9o.ev[1],.00001);
  assert.deepEqual(['A9o','A8o'].map(h=>round(opposition(co,h)[1].kept.find(r=>r.name==='Q9o').w)),[7.15,9.54]);
  const btn=nodes['cold-11601-CO-BTN'];
  assert.deepEqual(['A9o','A8o'].map(h=>btn.hands[h].ev[2]),[.01118,.00008]);
});

test('a nine on the board removes three additional Q9o combinations after holding A9o',()=>{
  const {freq}=nodes['cold-11601-cold-CO'].hands.Q9o;
  const available=['h','c'].flatMap(s=>[...'shdc'].filter(q=>q!==s));
  const onFlop=round(available.length*freq[1]);
  assert.equal(onFlop,4.77);
  assert.ok(read('nine').sections.some(s=>s.paragraphs.some(p=>p.includes(onFlop+' 組'))));
});

test('a tiny K6o open remains possible at 152 even when the later reply is missing',()=>{
  const open=nodes['t11601-BTN'];
  const k6=open.hands.K6o.freq[open.actions.findIndex(a=>a.code==='R2')];
  assert.equal(k6,.0015);
  const example=read('jack').sections.at(-1).paragraphs.join(' ');
  assert.ok(example.includes(round(k6*100)+'%'));
});

test('the smallest pairs face essentially the same calls and an increasingly asymmetric risk to the opener',()=>{
  assert.deepEqual(figures('pairs'),[
    [.01,100,98.93,14.84,0],[90.53,69.18,44.55,43.01],
    [.08228,.0053,.0005,-.02059],[42.75,43.38,38.37,38.93],[-.02059,-.00685,.02374,.04291],
  ]);
  const p=inspectApproach(approachState(read('pairs').approachStudy.split('/'))).primary;
  assert.deepEqual(p.map(x=>round(100*x.rp)),[0,4.33,9.79,16.21,19.74]);
  assert.deepEqual(p.map(x=>round(100*x.reverse.rp)),[0,2.34,2.08,1.36,1.25]);
  assert.deepEqual(p[3].node.hands['22'].freq.slice(3),[.1052,.1484]);
  assert.deepEqual(p[3].node.actions.slice(3).map(a=>a.jam),[false,true]);
  for(const h of ['33','44']){
    const co=opposition(nodes['cold-11601-CO-back'],h)[1];
    assert.equal(round(co.weight),191.63);
    assert.ok(!co.kept.some(x=>['22','33','44'].includes(x.name)));
  }
  assert.equal(nodes['cold-9572-CO-back'].hands.A6o.freq[1],.4718);
});

test('the two 160-player sizes are separate, and the weak kings only leave after the actual full ten',()=>{
  assert.deepEqual(figures('jack'),[
    [8.86,12.64,43.71,55.77],[72.79,43.96],[63.59,63.88,57.91,56.14],
    [38.79,35.48,35.44,35.89],[-.00192,.00899,-.00157,-.04967],
  ]);
  const btn=nodes['cold-11588-BTN-back'];
  assert.equal(btn.line[0],'F-F-F-F-F-R2-R10-F');
  assert.equal(btn.pot+8,22);
  const kings=['K4o','K5o','K6o','K7o','K8o'];
  for(const h of kings){
    assert.equal(btn.hands[h].reach,12);
    assert.deepEqual(btn.hands[h].freq,[1,0]);
  }
  assert.deepEqual(['KJo','QJo'].map(h=>opposition(btn,h)[0].kept.filter(r=>kings.includes(r.name))
    .reduce((s,r)=>s+r.w,0)),[45,60]);
  assert.deepEqual(nodes['cold-11588-BTN-SB'].hands.QJo.ev.slice(-2),[.00911,.00899]);
});

test('A2o leads the four-blind reraise at 18 percent, but its 86 percent use does not describe that range',()=>{
  assert.deepEqual(figures('ace'),[
    [0,4.37,86.38,57.52,10.12],[.00648,-.00358,-.01203,-.00393],
    [10.37,.05,5.99,6],[27.44,35.71,35.59,30.88],[.03725,.03862,.09844,-.01567],
    [9.15,8.75,48.67,55.44,8.74,42.59],
    [-.06099,.30641,.86749,3.67609,5.39253],[-.00911,.00343,.01985,-.02784],
  ]);
  const sb=nodes['od-9524-BTN-SB'];
  assert.equal(sb.actions[2].code,'R4');
  const raw=classes.reduce((sum,h)=>sum+sb.hands[h].reach*handFrequency(h,sb.hands[h])[2],0);
  assert.equal(round(raw),32.61);
  assert.equal(round(100*12*.8638/raw),31.79);
  const btn=nodes['t9524-BTN'];
  assert.deepEqual([btn.hands.AKo.freq[1],btn.hands.AJo.freq[1]],[.7525,1]);
  assert.equal(nodes['cold-11588-BTN-back'].hands.A6o.reach,.066);
});
