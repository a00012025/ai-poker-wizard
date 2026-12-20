import test from 'node:test';
import assert from 'node:assert/strict';
import {thirdPkoLessons} from './study/content/pko/third-pko-lessons.js';
import nodes from './study/data.js';
import panels from './study/third.json' with {type:'json'};
import {thirdIds} from './study/third.js';

function lesson(name){
  const l=thirdPkoLessons.find(l=>l.id==='third-pko-'+name);
  assert.ok(l,name);
  return l;
}
const values=name=>lesson(name).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=x=>+x.toFixed(2);

test('PKO articles open the correct side, hand and price, with matched ICM and no 8bb substitution',()=>{
  for(const [name,hand,key,peer,slot,line,pot] of [
    ['jacks','JJ',11969,11601,'cold-SB','F-F-F-F-R2-R4.5',9],
    ['queen-jack','QJs',11969,11601,'sq-BTN','F-F-F-F-R2-C-R10-F-F',16],
    ['nines','99',11943,11617,'sq-BB','F-F-F-F-R2-C-R7',13],
  ]){
    const l=lesson(name),ids=[key,peer].map(k=>panels[k][slot]);
    assert.equal(l.focus,hand);
    assert.deepEqual(thirdIds(l.thirdStudy.split('/')),ids);
    assert.deepEqual(l.nodeIds.slice(0,2),ids);
    const [pko,icm]=ids.map(id=>nodes[id]);
    assert.deepEqual([pko.mode,icm.mode],['PKO','ICM']);
    assert.deepEqual(pko.stacks,icm.stacks);
    for(const n of [pko,icm]){
      assert.equal(n.line[0],line);
      assert.equal(n.stage,'BUBBLE152PT');
      assert.equal(n.pot,pot);
      assert.equal(n.unit,'GTOW EV');
    }
  }
  assert.ok(!lesson('nines').nodeIds.includes(panels[8011]['sq-BB']));
  assert.equal(nodes[panels[8011]['sq-BB']].pot,14);
});

test('JJ sees fewer big pairs in absolute terms but twice their share of the 4.5bb three-bet',()=>{
  const [sizes,composition,equity,sb,bb]=values('jacks');
  assert.deepEqual(sizes,[10.34,3.14,3.18,10.14]);
  assert.deepEqual(composition,[14.55,14.79,28.03,3.19]);
  assert.deepEqual(equity,[51.56,59.26,53.88]);
  assert.deepEqual(sb,[.21267,-.16025,.56711,.22883]);
  assert.deepEqual(bb,[.195,-.16355,.09011]);
  const bigger=[11601,11969].map(key=>{
    const n=nodes[panels[key]['CO-BTN']];
    return ['QQ','KK','AA'].reduce((s,h)=>s+6*n.hands[h].freq[2],0);
  });
  assert.deepEqual(bigger.map(round),[17.63,10.55]);
  const n=nodes[panels[11969]['cold-SB']];
  assert.deepEqual(n.stacks.slice(-4),[40,20,10,15]);
  assert.equal(n.actor,'SB');
});

test('only the original 2bb flats can call this 10bb shove, for eight more into sixteen',()=>{
  const l=lesson('queen-jack');
  for(const key of [8026,11601,11969]){
    const id=panels[key]['sq-BTN'],n=nodes[id];
    assert.ok(l.nodeIds.includes(id));
    const flat=nodes[panels[key]['CO-BTN']].hands.QJs;
    assert.equal(round(n.hands.QJs.reach),round(flat.reach*flat.freq[1]));
    assert.equal(n.pot,16);
    assert.deepEqual(n.stacks.slice(-4),[40,20,10,15]);
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
  }
  const [calls,eq,gains,neighbors,seats]=values('queen-jack');
  assert.deepEqual(calls,[100,34,65.1]);
  assert.deepEqual(eq,[39.6,37.32,36.2]);
  assert.deepEqual(gains,[-.07787,.19993,-.15549,.13292]);
  assert.deepEqual(neighbors,[-.0757,.11683,.19993,.00756,-.07085]);
  assert.deepEqual(seats,[.08301,-.02058,.01334,.01356]);
  assert.ok(l.nodeIds.includes(panels[11969]['sq-CO']));
  assert.equal(nodes[panels[11969]['sq-CO']].line[0],'F-F-F-F-R2-C-R10-F');
});

test('the big blind compares 99 and A5s against the small squeeze, not the full jam range',()=>{
  const [moves,pairs,equities,gaps]=values('nines');
  assert.deepEqual(moves,[.02,89.59,93.84,2.15]);
  assert.deepEqual(pairs,[4.88,.26,.34,5.06]);
  assert.deepEqual(equities,[49.91,52.05,42.5,40.47]);
  assert.deepEqual(gaps,[-.14937,.11861,.04018,-.18727]);
  const n=nodes[panels[11943]['sq-BB']];
  assert.equal(moves[1],round(100*.8958*6/n.hands['99'].reach));
  assert.deepEqual(n.stacks.slice(-4),[24,32,36,34]);
  assert.deepEqual(n.actions.map(a=>a.code),['F','R14','R34']);
});

test('a button reshove counts the original flat exactly once after both BB and CO fold',()=>{
  const l=lesson('nines');
  const combos=['99','AQo'].flatMap(h=>[11617,11943].map(key=>{
    const first=nodes[panels[key]['CO-BTN']].hands[h];
    const last=nodes[panels[key]['sq-BTN']];
    assert.equal(last.line[0],'F-F-F-F-R2-C-R7-F-F');
    assert.ok(l.nodeIds.includes(panels[key]['sq-BTN']));
    return round(first.reach*first.freq[1]*last.hands[h].freq[3]);
  }));
  assert.deepEqual(combos,[.45,.63,.41,.54]);
  assert.deepEqual(values('nines')[4],combos);
});
