import assert from 'node:assert/strict';
import test from 'node:test';
import {squeezeEighty as list} from './study/content/preflop/squeeze-eighty.js';
import nodes from './study/data.js';
import {events} from './study/notation.js';
import {readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';
import {extraPreset} from './study/extra.js';

const get=slug=>list.find(l=>l.id==='deep-squeeze-'+slug);
const figures=slug=>get(slug).sections.map(s=>s.chart.rows.map(([,n])=>n));

test('the four 80bb lessons replay the cited decision before opening the same hand in HTML and Markdown',()=>{
  const cases=[
    ['seats','UTG','UTG+1','BTN','QJs','R9.2'],
    ['windows','HJ','CO','BB','J9s','R11.4'],
    ['weak-ace','LJ','HJ','BB','A5o','R11.5'],
    ['balance','CO','BTN','BB','JTs','R11.4']
  ];
  assert.deepEqual(list.map(l=>l.id),cases.map(([slug])=>'deep-squeeze-'+slug));
  for(const [slug,open,flat,actor,hand,code] of cases){
    const l=get(slug),id=l.nodeIds[0],node=nodes[id];
    assert.deepEqual([node.depth,node.actor],[80,actor]);
    assert.deepEqual(events(node).filter(a=>a.code!=='F').map(a=>[a.seat,a.code]),[[open,'R2.3'],[flat,'C']]);
    assert.ok(node.actions.some(a=>a.code===code));
    assert.deepEqual(extraPreset(l.squeezeStudy.split('/')),{kind:'sq',id,hand});
    for(const key of l.nodeIds){
      const n=nodes[key],h=l.focusByNode?.[key]??hand;
      assert.equal(n.mode,'ChipEV',key);
      assert.equal(n.gametype,'MTTGeneral',key);
      assert.ok(n.hands[h]?.reach>0,key+' '+h);
    }
    const entry={lesson:l,chapter:{key:'deep-squeeze-seats',list},related:[]};
    const html=readingPage(l,entry),md=articleText(entry);
    assert.ok(html.includes('/study/'+l.squeezeStudy)&&md.includes('/study/'+l.squeezeStudy+'.md)'));
    for(const {chart} of l.sections){
      assert.ok(chart.rows.every(([,v])=>Number.isFinite(v)));
      assert.ok(html.includes(chart.label)&&md.includes(chart.insight),slug);
    }
  }
});

test('UTG and UTG+1 remain fixed while the same 9.2bb squeeze moves from LJ to the button',()=>{
  const [mass,suit,people,delta,premium,equity,ev,depth]=figures('seats');
  assert.deepEqual(mass,[81.47,83.34,86.11,89.97]);
  assert.deepEqual(suit,[0,8,34.5,80]);
  assert.deepEqual(people,[12.65,10.12,7.59,5.06]);
  assert.deepEqual(delta,[3.2,1.7,1.5,1.5,-.24]);
  assert.deepEqual(premium,[31,27,34,12.435,12.3,14.43]);
  assert.deepEqual(equity,[44.41,47.35,50.09]);
  assert.deepEqual(ev,[-.41,-.331,-.293,-.243,.103,.182,.238,.292]);
  assert.deepEqual(depth,[.003,.117,.003,.085,.043,.003]);
});

test('two distinct turn straight ranks include the double gutshots, excluding flopped straights and one-card draws',()=>{
  const [raise,pot,ev,removal,raw,outs,odds,rows,depth]=figures('windows');
  assert.deepEqual(raise,[56,0,0,56.5,57,77]);
  assert.deepEqual(pot,[23.4,26.3,26.6]);
  assert.deepEqual(ev,[0,-.162,-.147,0,.001,.003]);
  assert.deepEqual(removal,[27,31,34,1.32,1.41,1.62]);
  assert.deepEqual(raw,[43.39,43.3]);
  // For Q9 the board needs T and J, with neither 8 nor K.
  const openEnds=4*4*34+2*6*4;
  assert.deepEqual(outs,[0,openEnds,2*openEnds+64,3*openEnds+128,3*openEnds+128]);
  assert.deepEqual(odds,[16.67,8.51,17.02]);
  assert.deepEqual(rows,[9.5,0,77,97.5,32.5]);
  assert.deepEqual(depth,[40,6.4,0,21,27,77]);
});

test('the 125.288 combos leaving the BB flat equal new folds plus raises, and not all weak aces leave at each seat',()=>{
  const [mass,fold,jack,early,equity,cost,strong,defend]=figures('weak-ace');
  assert.deepEqual(mass,[610.9,596.68,471.392]);
  assert.deepEqual(fold,[38.504,80.64,0,6.144]);
  assert.deepEqual(jack,[0,13,40.6,97.2]);
  assert.deepEqual(early,[6.39,7.18,9.21]);
  assert.deepEqual(equity,[43.79,33.53,40.68,33.22]);
  assert.deepEqual(cost,[0,-.035,.1,.009]);
  assert.deepEqual(strong,[22.79,20.63,16.84]);
  assert.deepEqual(defend,[0,21.8,100]);
});

test('constant total shove mass still shifts KQs and 99 in opposite directions after card removal',()=>{
  const [global,mix,reach,threshold,match,moved,actual]=figures('balance');
  assert.deepEqual(global,[36,10,8,2]);
  assert.deepEqual(mix,[3.84,2.7,1.92,1.68,.96,2.74]);
  assert.deepEqual(reach,[66.5,74,58.5,70.5]);
  assert.deepEqual(threshold,[47.436,47.547,47.621,47.451,48.836]);
  assert.deepEqual(match,[29.76,46.23,55.24,18.08]);
  assert.deepEqual(moved,[2.024,.025,-2.081,-2.984,2.294,7.572]);
  assert.deepEqual(actual,[8.877,3.003,1.722,7.88,.068]);
});
