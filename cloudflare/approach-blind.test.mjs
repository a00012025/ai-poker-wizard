import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import tables from './study/icm.json' with {type:'json'};
import {approachBlind as lessons} from './study/content/icm/approach-blind.js';
import {approachState} from './study/approach-model.js';
import {classSize} from './study/hand-classes.js';
import {opposition} from './study/opposition.js';

const stages=['c30','i25','t10237','t11594','i15'];
const cases=[
  ['nine','i15-BB-HJ','96o',152,'HJ'],
  ['shove','t11594-BB-CO','AKo',160,'CO'],
  ['queens','t11594-BB-SB','QQ',160,'SB'],
];
const lesson=slug=>lessons.find(x=>x.id==='approach-blind-'+slug);
const values=slug=>lesson(slug).sections.map(s=>s.chart.rows.map(([,n])=>n));
const hand=(id,h,code,key='freq')=>{
  const n=nodes[id];
  return n.hands[h][key][n.actions.findIndex(a=>a.code===code)];
};

test('KJo never folds to 9bb here but folds to 30bb, while KQo opens fewer combinations at 160',()=>{
  const l=lesson('queens'),small='fu-11594-SB-R4.5-R9',last=l.sections[4].paragraphs.join(' ');
  assert.equal(hand(small,'KJo','F'),0);
  assert.ok(last.includes((100*hand(small,'KJo','R30')).toFixed(2)+'%'));
  for(const h of ['K8o','Q9o']){
    const folds=opposition(nodes[small],h).find(g=>g.code==='F');
    assert.ok(last.includes((100*folds.share).toFixed(2)+'%'));
  }
  for(const table of [10237,11594]){
    const id='fu-'+table+'-SB-R4.5-R30';
    assert.ok(l.nodeIds.includes(id));
    for(const h of ['KJo','KQo'])assert.equal(hand(id,h,'F'),1);
    assert.ok(l.sections[3].paragraphs.some(p=>p.includes(nodes[id].hands.KQo.reach.toFixed(2)+' 組')));
  }
});

test('CO responds differently to an 8bb 3bet and a 30bb shove after the same open',()=>{
  const l=lesson('shove'),text=l.sections.flatMap(s=>s.paragraphs).join(' ');
  for(const table of [10237,11594]){
    const prefix='fu-'+table+'-CO-BB-R',small=prefix+8,jam=prefix+30;
    assert.ok(l.nodeIds.includes(small)&&l.nodeIds.includes(jam));
    assert.deepEqual([small,jam].map(id=>l.focusByNode?.[id]??l.focus),['KQo','AQo']);
    assert.equal(hand(jam,'KQo','F'),1);
    const blocked=opposition(nodes[jam],'AKo').find(g=>g.code==='F').share;
    for(const p of [hand(small,'KQo','C'),hand(jam,'AQo','C'),nodes[jam].actions[0].freq,blocked]){
      assert.ok(text.includes((100*p).toFixed(2)+'%'));
    }
  }
});

test('an SB open with 65o almost never survives the 9bb reraise',()=>{
  const l=lesson('queens'),text=l.sections[2].paragraphs.join(' ');
  for(const table of [10237,11594]){
    const id='fu-'+table+'-SB-R4.5-R9';
    assert.ok(l.nodeIds.includes(id));
    assert.equal(l.focusByNode?.[id]??l.focus,'65o');
    assert.equal(nodes[id].actor,'SB');
    assert.equal(hand(id,'65o','F'),table===10237?1:.9957);
  }
  assert.match(text,/65o.*99\.57%.*0\.43%/);
});

test('each timeline starts at the same open and 7.5bb 3bet as the 25% table, retaining Multi as a separate price',()=>{
  for(const [key,,,,seat] of cases){
    const l=lesson(key),open=seat==='SB'?3:2,single='ap-7979-'+seat+'-BB-R'+open;
    assert.ok(l.nodeIds.includes(single),key+' needs an equal-price ChipEV reference');
    const n=nodes[single],icm=nodes['i25-BB-'+seat];
    assert.equal(n.actor,'BB');
    assert.equal(n.parent,'f7979-'+seat);
    assert.equal(n.gametype,'MTTGeneral_8m');
    assert.deepEqual(n.stacks,icm.stacks);
    assert.equal(n.line[0],icm.line[0]);
    assert.equal(n.pot,icm.pot);
    assert.deepEqual(n.actions.map(a=>a.code),['F','C','R7.5','RAI']);
    const compare=approachState(l.approachStudy.split('/'));
    assert.equal(compare.points.find(p=>p.step==='chip').id,single);
    const ids=[single,...stages.slice(1).map(p=>p+'-BB-'+seat)];
    const rows=l.sections[0].chart.rows;
    for(const [i,id] of ids.entries()){
      const bb=nodes[id],r=bb.actions[2].code.slice(1);
      const price=seat==='SB'?[3,3,4.5,4.5,3.5][i]:2;
      assert.ok(rows[i][0].includes(price+'→'+r+'bb'),rows[i][0]);
      const value=key==='nine'?bb.actions[1].freq:key==='shove'?bb.actions[3].freq:hand(id,'QQ',bb.actions[2].code);
      assert.equal(rows[i][1],+(100*value).toFixed(key==='nine'?1:2),id);
    }
  }
});

test('each pressure view opens on the big blind facing an unopened raise and the same eight 30bb stacks',()=>{
  assert.deepEqual(lessons.map(l=>l.id),cases.map(([key])=>'approach-blind-'+key));
  for(const [key,id,h,remaining,seat] of cases){
    const {nodeIds,focus,pressurePreset,sections}=lesson(key);
    assert.deepEqual([nodeIds[0],focus],[id,h]);
    assert.ok(nodes[id].hands[h]);
    const table=tables.find(x=>x.track==='equal'&&x.remaining===remaining);
    assert.deepEqual(pressurePreset,{track:'equal',remaining,hero:7,villain:nodes[id].positions.indexOf(seat)});
    assert.deepEqual(nodes[id].stacks,table.stacks);
    for(const [i,prefix] of stages.entries()){
      const bb=prefix+'-BB-'+seat;
      assert.ok(nodeIds.includes(bb),bb);
      const n=nodes[bb];
      assert.equal(n.actor,'BB');
      assert.equal(n.parent,prefix+'-'+seat);
      assert.deepEqual(n.stacks,Array(8).fill(30));
      assert.equal(n.stage,['','PCT25','BUBBLE180PT','BUBBLE160PT','BUBBLE152PT'][i]);
      const open=seat==='SB'?[3.5,3,4.5,4.5,3.5][i]:i?2:2.1;
      assert.equal(n.pot,open+(seat==='SB'?2:2.5));
      const raise=seat==='SB'?[9,7.5,9,9,8][i]:seat==='HJ'?[8.2,7.5,8,10,10][i]:[8.2,7.5,8,8,10][i];
      assert.deepEqual(n.actions.map(a=>a.code),['F','C','R'+raise,i?'R30':'RAI']);
    }
    for(const {chart,paragraphs} of sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length<=5&&chart.rows.every(([label,x])=>label&&Number.isFinite(x)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('the same HJ price lets 96o cross zero while 65o calls even against LJ',()=>{
  const rates=values('nine');
  assert.deepEqual(rates[0],[68.9,51.1,54.3,62,68.7]);
  const single='ap-7979-HJ-BB-R2',multi='c30-BB-HJ';
  assert.equal(+(100*nodes[multi].actions[1].freq).toFixed(1),64.8);
  assert.deepEqual([multi,single,'i25-BB-HJ','i15-BB-HJ'].map(id=>
    ['Q2o','QQ','96o','65o'].map(h=>hand(id,h,'C'))),[
    [0,0,1,1],[.9997,0,1,1],[0,0,0,1],[0,1,.7702,1],
  ]);
  assert.deepEqual([multi,single].map(id=>hand(id,'Q2o','C','ev')),[-.005,.01192]);
  assert.deepEqual(stages.map(p=>hand(p+'-BB-HJ','96o','C')),[1,0,0,0,0.7702]);
  const choices=['t11594','i15'].flatMap(p=>['C','R10'].map(c=>hand(p+'-BB-HJ','96o',c,'ev')));
  assert.deepEqual(rates[1],choices);
  assert.ok(Math.max(...choices.slice(0,2))<0&&Math.min(...choices.slice(2))>0);
  assert.equal(lesson('nine').sections[1].chart.unit.trim(),'GTOW EV');
  assert.deepEqual(rates[2],[66.15,48.82,33,74.85]);
  // A one-decimal display changes the starting combination count from 9.26 to 9.25.
  const [kBefore,kAfter,sBefore,sAfter]=rates[2];
  const mass=(off,suited)=>+((12*off+4*suited)/100).toFixed(2);
  assert.deepEqual([mass(kBefore,sBefore),mass(kAfter,sAfter)],[9.26,8.85]);
  assert.deepEqual(rates[3],[0,77,100,100]);
  assert.deepEqual(rates[4],[31.2,100,26.5,53.5]);
  assert.equal(hand('i15-BB-LJ','96o','F'),1);
  assert.equal(hand('i15-BB-HJ','KK','R10'),1);
  assert.equal(hand('i15-LJ','87s','R2'),0);
  assert.equal(hand('i15-HJ','QJo','R2'),1);
});

test('the CO and BTN reversals separate total shoves, effective combinations and conditioning on a jam',()=>{
  const rates=values('shove');
  assert.deepEqual(rates[0],[4.77,0.46,0.66,1.15,0.01]);
  const single='ap-7979-CO-BB-R2',multi='c30-BB-CO',quarter='i25-BB-CO';
  assert.equal(+(100*nodes[multi].actions[3].freq).toFixed(2),7.64);
  assert.deepEqual([single,multi].map(id=>hand(id,'AKo','RAI')),[0,.415]);
  assert.deepEqual([single,quarter].map(id=>nodes[id].hands.JTs.freq),[
    [0,.4481,.5519,0],[0,.5918,0,.4082],
  ]);
  // Each stored action already includes this class's reach per combination.
  const jam=Object.entries(nodes[quarter].hands).reduce((s,[h,r])=>{
    assert.ok(Math.abs(r.freq.reduce((a,b)=>a+b)*classSize(h)-r.reach)<1e-8,h);
    return s+r.freq[3]*classSize(h);
  },0);
  assert.equal(+jam.toFixed(3),6.053);
  assert.equal(+(100*4*hand(quarter,'JTs','R30')/jam).toFixed(1),27);
  assert.equal(+(hand(quarter,'JTs','R30','ev')-hand(quarter,'JTs','C','ev')).toFixed(5),.00227);
  assert.deepEqual(rates[1],[0.66,1.15,3.72,0.8]);
  const weight=[['AKo',12],['QQ',6]].flatMap(([h,count])=>['t10237','t11594'].map(p=>
    +(count*hand(p+'-BB-CO',h,'R30')).toFixed(2)));
  assert.deepEqual(rates[2],weight);
  assert.equal(lesson('shove').sections[2].chart.unit.trim(),'組');
  assert.deepEqual(rates[3],[47.53,0.03,38.83,0]);
  assert.deepEqual(rates[4],[24.84,0.01,5.86,46.58]);
  for(const p of ['t10237','t11594']){
    const reply=p+'-BTN-BB3-jam';
    assert.ok(lesson('shove').nodeIds.includes(reply));
    assert.equal(nodes[reply].parent,p+'-BB-BTN');
    assert.equal(nodes[reply].pot,33.5);
    assert.equal(hand(p+'-BTN','KQo','R2'),1);
    assert.equal(hand(reply,'KQo','F'),1);
    assert.equal(hand(p+'-BB-BTN','AKo','R8'),1);
  }
  // The mixed K6s shove has a large EV shortfall. It cannot justify an exploit.
  const k=code=>hand('t11594-BB-CO','K6s',code,'ev');
  assert.ok(hand('t11594-BB-CO','K6s','R30')>0&&k('C')-k('R30')>0.08);
});

test('in the blinds, both raises stay 4.5bb and 9bb while QQ and KK separate',()=>{
  const rates=values('queens');
  assert.deepEqual(rates[0],[100,100,100,0.03,0.06]);
  assert.equal(hand('c30-BB-SB','QQ','R9'),.71);
  assert.deepEqual(['ap-7979-SB-BB-R3','i25-BB-SB'].map(id=>
    ['QQ','KK','AJo'].map(h=>hand(id,h,'R7.5'))),[[1,.6225,.1965],[1,1,1]]);
  assert.equal(hand('ap-7979-SB-BB-R3','AJo','RAI'),.7592);
  assert.deepEqual([hand('c30-SB','JJ','R3.5'),hand('i15-SB','JJ','R3.5')],[1,.0985]);
  assert.deepEqual(rates[1],[4.9866,5.7702,5.4846,0.0024]);
  const gaps=['QQ','KK'].flatMap(h=>['t10237','t11594'].map(p=>{
    const value=c=>hand(p+'-BB-SB',h,c,'ev');
    return +(value('R9')-value('C')).toFixed(5);
  }));
  assert.deepEqual(rates[2],gaps);
  assert.ok(gaps[0]>0&&gaps[1]<0&&gaps[3]>0);
  assert.deepEqual(rates[3],[86.51,0.01,13.49,99.99]);
  assert.deepEqual(rates[4],[42.19,35.1,59.51,0.02]);
  for(const [p,gap] of [['t10237',0.00369],['t11594',-0.17272]]){
    const ajo=c=>hand(p+'-BB-SB','AJo',c,'ev');
    assert.equal(+(ajo('R30')-ajo('C')).toFixed(5),gap);
  }
  assert.equal(hand('t11594-SB','JJ','C'),0.9996);
  assert.equal(hand('t11594-SB','65o','R4.5'),0.3184);
  const q=c=>hand('t11594-BB-SB','Q9o',c,'ev');
  assert.ok(q('R9')<q('C')&&q('C')<0);
});
