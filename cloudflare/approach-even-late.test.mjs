import test from 'node:test';
import assert from 'node:assert/strict';
import {approachEvenLate as lessons} from './study/content/icm/approach-even-late.js';
import nodes from './study/data.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {classes} from './study/hand-classes.js';
import showdown from './study/showdown.json' with {type:'json'};

const lesson=key=>lessons.find(l=>l.id==='approach-even-late-'+key);
const figures=key=>{
  const l=lesson(key);
  assert.ok(l,key+' has an article with the selected decision');
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
};
const round=(v,d=2)=>+v.toFixed(d);
const lines={
  'BTN-CO':['F-F-F-F-R2',5,4,[5.5,5.5,5,5,6]],
  'SB-CO':['F-F-F-F-R2-F',6,4,[6,6,6,6,7]],
  'SB-BTN':['F-F-F-F-F-R2',6,5,[6,6,6,6,6]]
};

test('five late-position lessons open the exact 30bb decision at the stated 2bb price, including the 25% and chip controls',()=>{
  for(const [key,spot,hand,step,metric,ref] of [
    ['queen-jack','BTN-CO','QJo','250','raise','chip'],
    ['king-queen','SB-CO','KQs','250','jam','chip'],
    ['nines','SB-BTN','99','180','jam','250'],
    ['deuces','SB-CO','22','152','call','250'],
    ['nine-eight','SB-CO','98s','152','call','160']
  ]){
    const path=['approach','equal',spot,step,hand,metric,ref];
    const {primary,current,reference}=inspectApproach(approachState(path));
    const [line,hero,villain,prices]=lines[spot];
    assert.deepEqual(primary.map(p=>p.step),['chip','250','180','160','152']);
    for(const [i,p] of primary.entries()){
      assert.deepEqual(p.node.line,[line,'','']);
      assert.equal(p.node.pot,4.5);
      assert.deepEqual(p.node.stacks,Array(8).fill(30));
      assert.deepEqual(p.node.actions.map(a=>a.code),['F','C','R'+prices[i],i?'R30':'RAI']);
      assert.equal(p.node.actions.at(-1).jam,true);
      assert.equal(p.node.actor,p.node.positions[hero]);
      assert.equal(p.opponent,p.node.positions[villain]);
      assert.ok(p.ev.every(Number.isFinite));
    }
    const l=lesson(key);
    assert.ok(l,key);
    assert.equal(l.approachStudy,path.join('/'));
    assert.deepEqual(l.pressurePreset,{track:'equal',remaining:+step,hero,villain});
    assert.deepEqual(l.nodeIds.slice(0,2),[current.id,reference.id]);
    assert.equal(l.focus,hand);
    for(const p of primary)assert.ok(l.nodeIds.includes(p.id),p.id);
    for(const id of l.nodeIds)assert.ok(nodes[id]?.hands[hand],id);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.after>=0&&chart.after<paragraphs.length);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('QJo and QJs have the same pair blockers but very different flat EVs when both games allow a 5.5bb three-bet',()=>{
  const {QJo,QJs,QTo}=nodes['od-9648-CO-BTN'].hands;
  assert.deepEqual(QJo.freq,[.0009,0,.9991,0]);
  assert.deepEqual(QJs.freq,[0,.8677,.1323,0]);
  assert.deepEqual(QTo.ev.slice(1,3),[-.06942,-.00128]);
  const [calls,ev,equity,moved,raises]=figures('queen-jack');
  assert.deepEqual(calls,[14.16,4.06,5.28,8.1,9.34]);
  assert.deepEqual(ev,[...QJo.ev.slice(1,3),...QJs.ev.slice(1,3)]);
  assert.deepEqual(equity,[45.48,48.29,43.64]);
  assert.deepEqual(moved,[88.94,36.44,82.47]);
  assert.deepEqual(raises,[47.68,99.91,32.99,35.32,27.24]);
});

// Independent showdown check with the number of physical combinations left
// after removal. This is a thought experiment, not a recorded call range.
function allIn(hand,weights){
  let sum=0,total=0;
  for(const [opponent,count] of Object.entries(weights)){
    sum+=count*showdown.matrix[classes.indexOf(hand)][classes.indexOf(opponent)];
    total+=count;
  }
  return round(sum/total/100);
}

test('both KQ variants face the same 39 combinations in the trial but pay a different price for skipping the flat',()=>{
  const range={AA:6,KK:3,QQ:3,JJ:6,TT:6,AKs:3,AKo:9,AQs:3};
  const {KQs,KQo}=nodes['cold-9648-CO-SB'].hands;
  assert.deepEqual([KQs.freq[3],KQo.freq[3]],[.9982,0]);
  assert.equal(nodes['cold-11564-CO-SB'].actions.at(-1).freq,.000008);
  const [jam,total,comparison,margin,next]=figures('king-queen');
  assert.deepEqual(jam,[1.48,99.82,93.53,0]);
  assert.deepEqual(total,[7.26,3.19,2.62,2.4,.0008]);
  assert.deepEqual(comparison,[54.19,allIn('KQs',range),51.74,allIn('KQo',range)]);
  assert.deepEqual(margin,[KQs,KQo].flatMap(h=>[2,3].map(i=>round(h.ev[i]-h.ev[1],5))));
  assert.deepEqual(next,[1.53,100,100,55.6,.01]);
});

test('99 and 88 reverse at the 18% stage and adding 88–99 to the same trial changes their equities unequally',()=>{
  const range={AA:6,KK:6,QQ:6,JJ:6,TT:6,AKs:4,AKo:12,AQs:4};
  const {88:eights,99:nines}=nodes['od-10237-BTN-SB'].hands;
  assert.deepEqual([eights.freq[1],nines.freq[3]],[.9431,.6501]);
  assert.equal(round(eights.ev[3]-eights.ev[1],5),-.0199);
  assert.equal(round(nines.ev[3]-nines.ev[2],5),.00071);
  const [total,shift,mix,trial,hand]=figures('nines');
  assert.deepEqual(total,[11.66,5.38,7.37,6.15,3.3]);
  assert.deepEqual(shift,[55.58,15.76,42.15]);
  assert.deepEqual(mix,[.01,65.01,84.08,0]);
  assert.deepEqual(trial,[allIn('99',range),allIn('99',{...range,99:1,88:6}),
    allIn('88',range),allIn('88',{...range,99:6,88:1})]);
  assert.deepEqual(hand,[99.29,.01,65.01,11.18,0]);
});

test('BTN facing two blinds must invest 2bb while SB pays 1.5bb and faces just BB',()=>{
  const sq=['cold-7979-sq-SB','cold-11564-sq-SB'].map(id=>nodes[id]);
  for(const n of sq){
    assert.equal(n.line[0],'F-F-F-F-R2-C');
    assert.equal(n.actor,'SB');
    assert.equal(n.pot,6.5);
  }
  const [mix,chip,squeeze,series,,boundary]=figures('deuces');
  assert.deepEqual(mix,[100,0,99.99,26.63]);
  assert.deepEqual(chip,[.04619,.29664,.60789,1.00523]);
  const atQuarter=nodes['od-9648-CO-BTN'].hands['22'].ev;
  assert.equal(round(atQuarter[1]-atQuarter[0],5),-.02596);
  const price=lesson('deuces').sections[1].paragraphs.join(' ');
  assert.ok(price.includes('Chip EV')&&price.includes('0.02596'));
  assert.deepEqual(squeeze,sq.flatMap(n=>n.actions.slice(2).map(a=>round(100*a.freq))));
  assert.deepEqual(series,[99.99,26.63,0,22.72,98]);
  assert.deepEqual(boundary,[0,0,2.69,66.44,99.88]);
});

test('on 853 the sixes outpair fours but run into a flopped set against fives',()=>{
  const open=nodes['i15-CO'];
  const price=open.actions.findIndex(a=>a.code==='R2');
  for(const h of ['A5s','44','55'])assert.equal(open.hands[h].freq[price],1);
  const equity=lesson('deuces').sections.find(s=>s.chart?.label.includes('8♠️5❤️3🔷'));
  assert.ok(equity);
  // Shares out of the 990 possible turn-river pairs, with half-pot ties.
  for(const [i,share] of [83,891,33,136].entries()){
    const [label,value]=equity.chart.rows[i];
    assert.ok(label.includes(i%2?'66':'22')&&label.includes(i<2?'44':'55'));
    assert.equal(value,round(share*100/990));
  }
});

test('nearly equal overall folds hide opposite movements for 98s and JTo against the two openers',()=>{
  const [co,btn]=['cold-11564-CO-SB','cold-11564-BTN-SB'].map(id=>nodes[id]);
  assert.deepEqual([co.actions[0].freq,btn.actions[0].freq],[.717907,.718382]);
  assert.deepEqual([co.hands['98s'].ev[1],btn.hands['98s'].ev[1]],[.00286,-.0018]);
  const [calls,deltas,equity,dominated,series]=figures('nine-eight');
  assert.deepEqual(calls,[12.6,6.21,7.83,3.22]);
  assert.deepEqual(deltas,[5.61,3.91,2.79,-9.45,-4.4]);
  assert.deepEqual(equity,[40.31,41.41,42.31,45.69]);
  assert.deepEqual(dominated,[27.03,60,24.04,48]);
  assert.deepEqual(series,[91.85,0,0,14.16,99.99]);
});
