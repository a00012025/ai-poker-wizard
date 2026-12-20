import test from 'node:test';
import assert from 'node:assert/strict';
import {approachNearEarly} from './study/content/icm/approach-near-early.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {approachText} from './study/approach-text.js';
import {ranks,classes,handClass} from './study/hand-classes.js';
import matrix from './study/showdown.json' with {type:'json'};
import nodes from './study/data.js';

const prefix='approach-near-early-';
const two=x=>+x.toFixed(2);
function lesson(key){
  const entry=approachNearEarly.find(l=>l.id===prefix+key);
  assert.ok(entry,key);
  return entry;
}
const figures=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,v])=>v));

// Cross-check against the physical 50-card deck and the published class matrix.
// Each opposing combination first opens, then takes a conditional second action.
function deal(hero,id,code='R2',filter=()=>true){
  const omit=[hero[0]+'s',hero[1]+(hero.endsWith('s')?'s':'h')];
  const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>!omit.includes(c));
  const n=nodes[id],action=n.actions.findIndex(a=>a.code===code);
  const eq=matrix.matrix[classes.indexOf(hero)];
  assert.ok(action>=0);
  let mass=0,won=0;
  for(const [i,a] of deck.entries())for(const b of deck.slice(i+1)){
    const name=handClass(a+b),d=n.hands[name];
    if(!d||!filter(name))continue;
    const size=name.length===2?6:name.endsWith('s')?4:12;
    const weight=d.reach/size*d.freq[action]/d.freq.reduce((s,p)=>s+p);
    mass+=weight;
    won+=weight*eq[classes.indexOf(name)]/10000;
  }
  return {count:two(mass),equity:two(100*won/mass)};
}

test('all five lessons link to the exact seat, pressure direction, hand and five UTG 2bb prices',()=>{
  const data=[
    ['jacks',1,'JJ','fold','152','160',[5,5,4,4.5,5]],
    ['king',3,'K2s','raise','152','160',[5.5,5.5,4.5,4.5,4.5]],
    ['queens',4,'QQ','call','152','160',[5,5,4,4.5,5]],
    ['button',5,'QJs','call','152','160',[6,6,4.5,4.5,4.5]],
    ['small',6,'AJo','raise','160','152',[7,7,5,5,4.5]],
  ];
  assert.deepEqual(approachNearEarly.map(l=>l.id),data.map(([key])=>prefix+key));
  for(const [key,hero,hand,metric,step,ref,prices] of data){
    const l=lesson(key),parts=l.approachStudy.split('/');
    const seat=['UTG','UTG+1','LJ','HJ','CO','BTN','SB'][hero];
    assert.deepEqual(parts,['approach','near',seat+'-UTG',step,hand,metric,ref]);
    const {current,reference,primary}=inspectApproach(approachState(parts));
    assert.equal(l.focus,hand);
    assert.deepEqual(l.pressurePreset,{track:'near',hero,villain:0,remaining:+step});
    assert.deepEqual(l.nodeIds.slice(0,2),[current.id,reference.id]);
    assert.equal(new Set(l.nodeIds).size,l.nodeIds.length);
    for(const id of l.nodeIds)assert.deepEqual(nodes[id].stacks,[22,26,28,38,24,32,36,34],id);
    assert.deepEqual(primary.map(p=>p.step),['chip','250','180','160','152']);
    for(const [i,{id,node}] of primary.entries()){
      assert.ok(l.nodeIds.includes(id),id);
      assert.equal(node.line[0],'R2'+'-F'.repeat(hero-1));
      assert.equal(node.actor,seat);
      assert.equal(node.actions[2].code,'R'+prices[i]);
      assert.equal(node.pot,4.5);
    }
    const md=approachText(parts);
    assert.ok(md.includes(hand)&&md.includes(l.approachStudy));
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&chart.after<paragraphs.length);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([,n])=>Number.isFinite(n)));
    }
  }
});

test('UTG+1 and LJ face the same UTG but different 3bet prices and different decisions with JJ',()=>{
  const [fold,eq,rp,raises,ev]=figures('jacks');
  assert.deepEqual(fold,[0,0,0,78.54,56]);
  assert.deepEqual(eq,['s17657','i25a','t10246','t11623','t11617'].map(k=>deal('JJ',k+'-UTG').equity));
  assert.deepEqual(rp,[9.87,7.48,15.35,14.54]);
  assert.deepEqual(raises,[14.32,90.54,38.02,54.95]);
  assert.deepEqual(ev,[.00003,.00047,-.29425,-.02448,.17944]);
  for(const [k,size] of [[8011,5],[9765,5],[10246,4],[11623,4],[11617,4.5]]){
    const id='od-'+k+'-UTG-LJ';
    assert.ok(lesson('jacks').nodeIds.includes(id));
    assert.equal(nodes[id].actions[2].code,'R'+size);
  }
});

test('the HJ swap counts fractional combos before rounding and separates KK/AK from other blocked opens',()=>{
  const [raise,swap,blocked,rp,ev]=figures('king');
  assert.deepEqual(raise,[0,0,.27,4.26,83.32]);
  assert.deepEqual(swap,[.54,6.5,5.1,1.04]);
  assert.deepEqual(blocked,[7,5.1,7,11.2]);
  assert.deepEqual(rp,[3.09,15.37,9.35,13.11]);
  assert.deepEqual(ev,[.04125,.00022,-.01876]);
  assert.equal(nodes['od-11617-UTG-HJ'].actions.at(-1).code,'R36');
});

test('CO can lose 22bb to UTG without busting but all three remaining players cover CO',()=>{
  const [call,rp,kings,shift,ev]=figures('queens');
  assert.deepEqual(call,[31.91,0,.01,5.24,65.77]);
  assert.deepEqual(rp,[10.42,15.35,14.93,14.93,14.93]);
  assert.deepEqual(kings,['QQ','KK'].flatMap(h=>['AK','AQ'].map(p=>
    deal(h,'t11617-UTG','R2',s=>s.startsWith(p)).count)));
  assert.deepEqual(shift,[89.6,62.18,5.24,65.77]);
  assert.deepEqual(ev,[-.60844,-.39602,-.12955,.18476]);
});

test('QJs gains calls while equity against the whole UTG opening range falls. Stronger kickers use both suits',()=>{
  const [call,equity,dominated,rp,ev]=figures('button');
  assert.deepEqual(call,[46.34,86.24,4.58,5.59,91.8]);
  const stages=['t11623-UTG','t11617-UTG'];
  assert.deepEqual(equity,['QJs','JTs'].flatMap(h=>stages.map(id=>deal(h,id).equity)));
  assert.deepEqual(dominated,['QJs','JTs'].flatMap((h,i)=>stages.map(id=>
    deal(h,id,'R2',name=>(i?/^(AJ|KJ|QJ|AT|KT|QT)/:/^(AQ|KQ|AJ|KJ)/).test(name)).count)));
  assert.deepEqual(rp,[5.56,4.09,13.72,13.6]);
  assert.deepEqual(ev,[.00039,.00711,.04533,.06913,-.00433]);
});

test('the small blind sees two distinct responses to 5bb, always after BB folds. Keep the rare CO catch',()=>{
  const [raise,weak,bb,blocked,price]=figures('small');
  assert.deepEqual(raise,[72.36,3.09,83.41,100,78.24]);
  const weaker=h=>['ATo','A9o','KJo','QJo'].includes(h);
  assert.deepEqual(weak,['UTG','CO'].flatMap(op=>[
    deal('AJo','t11623-'+op,'R2',weaker).count,deal('AJo','cold-11623-'+op+'-back','F',weaker).count,
  ]));
  assert.deepEqual(bb,[0,99.75,0,76.31]);
  assert.deepEqual(blocked,[14.21,9.16,24.15,15.16]);
  const expected=[];
  for(const [op,jam,amount,loss] of [['UTG',22,12,.91038],['CO',24,.1308,.10974]]){
    const prefix='cold-11623-'+op+'-',back=nodes[prefix+'back'],catcher=nodes[prefix+'catch'];
    for(const s of ['SB','BB','back','catch'])assert.ok(lesson('small').nodeIds.includes(prefix+s));
    assert.equal(back.line[0],nodes[prefix+'BB'].line[0]+'-F');
    assert.equal(catcher.line[0],back.line[0]+'-R'+jam);
    assert.equal(catcher.actor,'SB');
    const d=catcher.hands.AJo;
    assert.deepEqual([d.reach,d.freq[1]],[amount,0]);
    assert.equal(+(d.ev[0]-d.ev[1]).toFixed(5),loss);
    expected.push(deal('AJo',prefix+'back','R'+jam).equity,two(100*(jam-5)/(catcher.pot+jam-5)));
  }
  assert.deepEqual(price,expected);
});
