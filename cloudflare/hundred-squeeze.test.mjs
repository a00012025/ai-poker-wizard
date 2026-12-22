import assert from 'node:assert/strict';
import test from 'node:test';
import {squeezeHundred as list} from './study/content/preflop/squeeze-hundred.js';
import nodes from './study/data.js';
import {events} from './study/notation.js';
import {extraPreset} from './study/extra.js';
import {readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';

const find=key=>list.find(l=>l.id==='hundred-squeeze-'+key);
const values=key=>find(key).sections.map(s=>s.chart.rows.map(([,n])=>n));

test('Five 100bb studies start on the actual three seats, with the same hand and evidence in the HTML and text',()=>{
  const scenes=[
    ['deuces','UTG','LJ','HJ','22','R8.5'],
    ['eights','UTG+1','HJ','BTN','88','R8.5'],
    ['seven','UTG','SB','BB','72s','R12'],
    ['wheel','BTN','SB','BB','A5s','R12'],
    ['ace-king','UTG+1','LJ','SB','AKo','R11.5']
  ];
  assert.deepEqual(list.map(l=>l.id),scenes.map(([k])=>'hundred-squeeze-'+k));
  for(const [key,open,flat,actor,hand,code] of scenes){
    const l=find(key),id=l.nodeIds[0],n=nodes[id];
    assert.deepEqual([n.depth,n.actor],[100,actor]);
    assert.deepEqual(events(n).filter(a=>a.code!=='F').map(a=>[a.seat,a.code]),[[open,'R2.3'],[flat,'C']]);
    assert.ok(n.actions.some(a=>a.code===code&&!a.jam));
    assert.deepEqual(extraPreset(l.squeezeStudy.split('/')),{kind:'sq',id,hand});
    for(const ref of l.nodeIds){
      const spot=nodes[ref],focus=l.focusByNode?.[ref]??hand;
      assert.equal(spot.gametype,'MTTGeneral');
      assert.equal(spot.mode,'ChipEV');
      assert.ok(spot.hands[focus]?.reach>0,ref+' '+focus);
    }
    const entry={lesson:l,chapter:{key:list[0].id,list},related:[]};
    const html=readingPage(l,entry),md=articleText(entry);
    assert.ok(html.includes('/study/'+l.squeezeStudy)&&md.includes('/study/'+l.squeezeStudy+'.md)'));
    for(const {chart} of l.sections){
      assert.ok(html.includes(chart.label)&&md.includes(chart.insight),key+' '+chart.label);
    }
  }
});

test('No call option is different from a rejected call. The set-only model pays for the whole 2.3bb with wins on 2304 flops',()=>{
  const [counts,position,price,kicker,raises,short]=values('deuces');
  assert.deepEqual(counts,[54,54,54,54,41,34]);
  assert.deepEqual(position,[.084,.308,.577,.4,1.379]);
  assert.deepEqual(price,[9.4,+(2.3*19600/2304).toFixed(2)]);
  assert.deepEqual(kicker,[40.14,49.83,36.62,48.34]);
  assert.deepEqual(raises,[-.496,-.018,-.001,-.001]);
  assert.deepEqual(short,[.286,.168,.005,-.196,-.427,-2.493,-.41]);
});

test('Only equivalent 80 and 100bb call menus count, and none of 21 big blinds squeezes 88 more',()=>{
  const [mix,change,price,ev,pairs,range,late]=values('eights');
  assert.deepEqual(mix,[16.6,37,3.4,13,0,0]);
  assert.deepEqual(change,[10,9,0]);
  const exceptions=find('eights').nodeIds.map(id=>nodes[id])
    .filter(n=>n.actor==='SB'&&events(n).filter(a=>a.code!=='F').map(a=>a.seat).join('/')==='HJ/CO');
  assert.deepEqual(exceptions.map(n=>[n.depth,n.hands['88'].freq[n.actions.findIndex(a=>a.code.startsWith('R')&&!a.jam)]]),
    [[80,.425],[100,.255]]);
  assert.deepEqual(price,[9.2,8.5,10.5,11,10.5,10.9]);
  assert.deepEqual(ev,[1.589,1.589,1.234,1.232,2.286,1.994]);
  assert.deepEqual(pairs,[-.595,-.292,-.004,.002]);
  assert.deepEqual(range,[11.86,2.56,2.3]);
  assert.deepEqual(late,[-.292,-.002,.506]);
});

test('Small-blind calls reduce dead money. The same 72s faces a thinner premium subset but does not dominate 32s in call EV',()=>{
  const [defend,price,strong,equity,real,depth]=values('seven');
  assert.deepEqual(defend,[15,6]);
  assert.deepEqual(price,[15.48,16.46]);
  assert.deepEqual(strong,[11.56,16.23,5.1,6.77,2.99,9.78]);
  assert.deepEqual(equity,[29.92,28.58,33.47,32.44,32.38,31.21]);
  assert.deepEqual(real,[-.115,.077,-.031,.12,.002,.176]);
  assert.deepEqual(depth,[.142,.093,.042,-.002,0,0,.002]);
});

test('A5 suitedness reverses the squeeze mix. Ax blockers alone do not, and a heads-up 3bet is priced separately',()=>{
  const [raise,move,aces,both,headsUp,depth]=values('wheel');
  assert.deepEqual(raise,[99.5,5.5,0,52]);
  assert.deepEqual(move,[1.673,1.668,.585,.584]);
  assert.deepEqual(aces,[0,0,58,85,94]);
  assert.deepEqual(both,[13.95,16.81,1.76,29,28.98]);
  assert.deepEqual(headsUp,[7.74,0,12,0]);
  assert.deepEqual(depth,[-.292,-.22,-.152,-.005]);
});

test('When UTG+1 and BB fold, LJ has 97.7bb to pay. An extra tenth of a queen pair can flip JJ',()=>{
  const [seats,depth,edge,targets,holding,reach,price,stress]=values('ace-king');
  assert.deepEqual(seats,[0,10,5]);
  assert.deepEqual(depth,[100,96.5,99,72,43.5,8.6,33]);
  assert.deepEqual(edge,[-.003,-.008,-.288,-2.543,-3.965]);
  assert.deepEqual(targets,[6,12,10.44,10.44]);
  assert.deepEqual(holding,[3.96,1.17,2.31,1.17]);
  assert.deepEqual(reach,[45,0,46.5,49]);
  assert.deepEqual(price,[-1.791,.595,.293,-.283]);
  assert.equal(price[2],stress[1]);
  assert.deepEqual(stress,[1.509,.293,-.876]);
});

test('the bottom set can face either top pair or a bigger set, counting joint cases once per class',()=>{
  assert.deepEqual(values('deuces')[6],[48.05,22.4,6.16,7.79]);
  assert.deepEqual(values('eights')[7],[26.68,10.87,8.06]);
});

test('a low connected board and a flush draw can each reverse the heads-up rank of the same preflop classes',()=>{
  assert.deepEqual(values('seven')[6],[15.74,37.9,58.87,35.9]);
  assert.deepEqual(values('wheel')[6],[87.18,79.31,60.48,39.73]);
});

test('both players show the same category on overlapping deals, but cannot both hold a specific card',async()=>{
  const {holdingShares}=await import('./study/content/preflop/joint-folds.js');
  const id='d100-BTN-SB-2';
  const shared=holdingShares(id,'As5d',h=>/^A[KQJT9876]/.test(h));
  assert.deepEqual([shared.opener,shared.response,shared.both,shared.either].map(p=>+(p*100).toFixed(2)),
    [13.95,16.79,1.76,28.98]);
  const card=holdingShares(id,'As5d',(_,c)=>c.includes('Ad'));
  assert.equal(card.both,0);
  assert.ok(card.opener>0&&card.response>0);
});
