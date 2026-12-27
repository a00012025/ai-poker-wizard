import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';
import {exampleRows} from './study/opening.js';
import {sceneAt} from './study/table.js';
import {boardText} from './study/notation.js';
import {potData} from './study/pot-study.js';
import {settlePots} from './study/pot-layers.js';

const lines=(number,opener,seats)=>seats.split(' ').map(p=>'ft-'+number+'-'+opener+'-'+p+(number===8129?'-R26':'-RAI'));
const start=lines(7965,'UTG+1','LJ HJ CO BTN'),next=lines(7965,'LJ','HJ CO BTN');
const utg=lines(7992,'UTG','UTG+1 LJ HJ CO BTN'),hj=lines(7992,'HJ','CO BTN');
const largest=lines(8051,'UTG','UTG+1 LJ HJ CO BTN'),[cover]=lines(8129,'CO','BTN');

function read(name,holding,spots){
  const entry=articleById.get('moved-rare-'+name);
  assert.ok(entry,name+' missing from the study');
  const {lesson:l}=entry,html=readingPage(l),doc=articleText(entry);
  const {lesson:controls,rows,lead}=readerData(l);
  const [first]=exampleRows(rows,null,lead,controls.holding);
  const scene=sceneAt(first),node=nodes[spots[0]];
  assert.deepEqual([controls.nodeIds[0],first.line,first.holding,scene.actor,scene.pot],
    [spots[0],node.line,holding,node.actor,node.pot]);
  assert.ok(l.intro.includes(boardText(holding))&&html.includes(node.actor+' 底牌 '+boardText(holding)));
  assert.ok(doc.includes(boardText(holding))&&doc.includes('百萬'));
  for(const s of l.sections.filter(s=>s.potStudy)){
    assert.ok(doc.includes('誰能贏哪一池'));
    if(s.potStudy.boards)for(const board of s.potStudy.boards)assert.ok(doc.includes(boardText(board)));
  }
  for(const key of spots){
    assert.ok(l.nodeIds.includes(key)&&l.nodeIds.includes(nodes[key].parent),key);
    const n=nodes[key],from=nodes[n.parent],shove=from.actions.find(a=>a.jam);
    assert.equal(n.mode,'ChipEV');
    assert.equal(n.actor,n.positions[n.line[0].split('-').length]);
    assert.equal(Object.keys(n.hands).length,169);
    assert.ok(shove.freq>0&&shove.freq<.0001);
    assert.equal(n.line[0].split('-')[n.positions.indexOf(from.actor)],shove.code);
  }
  return {
    values:i=>l.sections[i-1].chart.rows.map(row=>row[1]),
    pot:i=>potData(l.sections[i-1].potStudy),doc
  };
}

const pots=(p,mask=p.initial)=>p.variants[mask].pots.map(q=>q.amount);
const winners=(p,board,mask=p.initial)=>settlePots(p,mask,board).layers.map(s=>s.winners.join('+'));

test('4bb A8o: the extra 18bb in an LJ shove go back to the opener. BTN can fund a side pot the cutoff cannot win',()=>{
  const {values,pot}=read('short-call','As8d',[start[2],next[1]]);
  assert.deepEqual(values(1),[35,98]);
  assert.deepEqual(values(2),[14,18]);
  assert.deepEqual(values(3),[.0144,.0333,.0068,.0296,.003,.0003]);
  assert.deepEqual(values(5),[40.08,37.34,42.13,38.53]);
  assert.deepEqual(values(6),[-.03848,.10736,-.16576,.00858,.12756,.17625]);
  const p=pot(7);
  assert.deepEqual(pots(p),[14.5,16]);
  assert.deepEqual(p.variants[p.initial].pots[1].eligible,['LJ','BTN']);
  assert.deepEqual(p.variants[p.initial].refund,{seat:'LJ',amount:10});
});

test('12bb KTs and KQo move in opposite directions. They share a price and react differently to KJs',()=>{
  const {values}=read('button-ten','KsTs',[start[3],next[2]]);
  assert.deepEqual(values(1),[.2,50.22,22.86,7.25]);
  assert.deepEqual(values(3),[30.11,69.83,69.23,60.85,41.14,25.41]);
  assert.deepEqual(values(4),[44.07,47.3,45.57,39.39]);
  assert.deepEqual(values(5),[45.99,40.48,46.41,41.16]);
  assert.deepEqual(values(6),[-.56206,-.01765,-.04348,-.06191,.27166,.32709]);
});

test('only the 50bb HJ can match the last 4bb after LJ isolates 18 to 22. Calling AA and shoving 99 are both close',()=>{
  const {values,pot}=read('last-four','9s9d',[start[0],start[1],next[0]]);
  assert.deepEqual(values(1),[96.85,36.24,4.36,99.68]);
  const p=pot(2);
  assert.deepEqual(pots(p),[56.5,8]);
  assert.equal(p.variants[0].refund.amount,4);
  assert.ok(p.variants.every(row=>row.pots.every(q=>q.eligible.length>1)));
  assert.deepEqual(values(3),[.03282,-.01313,-.00508,.02933]);
  assert.deepEqual(values(5),[39.18,98.78,5.16,26.95,7.77,64.1]);
  assert.deepEqual(values(6),[-.11193,.2964,-.23575,-.02823,-.04873,.03938]);
});

test('14bb BTN sees identical prices against UTG and HJ. CO and UTG+1 have distinct costs and players behind',()=>{
  const {values}=read('button-jack','KsJs',[hj[1],utg[4],hj[0],utg[0]]);
  assert.deepEqual(values(1),[27,8]);
  assert.deepEqual(values(2),[43.24,45.9,45.9,47.71]);
  assert.deepEqual(values(4),[43.68,45.85,40.86,39.26]);
  assert.deepEqual(values(5),[17.04,1.16,99.54,16.35]);
  assert.deepEqual(values(6),[-.08908,-.56312,.63091,-.07788]);
  assert.deepEqual(values(7),[-.07321,-.26864,.04718,-.29969]);
});

test('CO can make it 23, not 32. BTN takes a main pot, AQ splits two layers, BB can win a separate cap at 11',()=>{
  const {values,pot}=read('isolate-cap','AsQc',[utg[3],utg[1],utg[2]]);
  assert.deepEqual(values(1),[29,26,23]);
  assert.deepEqual(values(2),[58.63,87.78,13.67,63.7,24.11,66.71]);
  assert.deepEqual(values(3),[.01137,.02791,-.01162,.00333,-.00876,.01329]);
  const p=pot(5);
  assert.deepEqual(pots(p),[58,9,12]);
  assert.deepEqual(winners(p,0),['BTN','SB','SB']);
  assert.deepEqual(winners(p,1),['UTG+CO','UTG+CO','CO']);
  assert.deepEqual(pots(p,7),[56,12,9,12]);
  assert.deepEqual(winners(p,2,7),['BB','SB','SB','SB']);
  assert.deepEqual(values(6),[-.11831,.0807,-.0196]);
});

test('AJs before and after the big stack. A 50bb LJ can lose 45 to BB despite calling only 15 to reach the main pot',()=>{
  const {values}=read('large-seat','AsJs',[largest[1],largest[0],...largest.slice(2)]);
  assert.deepEqual(values(1),[20,45,35,40,25]);
  assert.deepEqual(values(2),[96.32,10.76,84.72,96.22,100]);
  assert.deepEqual(values(3),[.37314,-.22549,.14096,.58503,.68155]);
  assert.deepEqual(values(4),[49.79,48.33]);
  assert.deepEqual(values(5),[10,60,40,50,20]);
  assert.deepEqual(values(6),[-.0172,-.10878,-.00034,.26906,.52822]);
});

test('KQs can be second best and win both side pots after isolating the 15bb shove. Calling frequencies do not rank the hands',()=>{
  const {values,pot}=read('three-winners','KsQs',[largest[4],largest[3]]);
  assert.deepEqual(values(1),[25.44,74.53,83.86,16.14]);
  assert.deepEqual(values(2),[41,15,20]);
  const p=pot(3);
  assert.deepEqual(pots(p),[41,15,20]);
  assert.deepEqual(winners(p,0),['SB','UTG','BB']);
  assert.deepEqual(winners(p,1),['SB','BTN','BTN']);
  assert.deepEqual(winners(p,2),['BTN','BTN','BTN']);
  assert.deepEqual(values(5),[97.93,2.07,7.63,92.37]);
  assert.deepEqual(values(6),[-.03663,-.0112]);
});

test('9 CO shoves per million. Frequent ATo calls lose EV. A third caller changes both eligibility and refunds',()=>{
  const {values,pot}=read('nine-times','AsTd',[cover]);
  assert.deepEqual(values(1),[320793,9]);
  assert.deepEqual(values(2),[.0048,.0048,.0024]);
  assert.deepEqual(values(3),[.0048,.0036,.0014]);
  assert.deepEqual(values(4),[39.95,47.27,52.33,53.32]);
  assert.deepEqual(values(5),[82.91,94.65,70.28,84.3]);
  assert.deepEqual(values(6),[-.29238,3.1238,-.16539,1.43272]);
  const p=pot(7);
  assert.deepEqual(pots(p),[71,6]);
  assert.deepEqual(winners(p,0),['BTN','CO']);
  assert.deepEqual(winners(p,1),['CO','CO']);
  assert.deepEqual(winners(p,2),['SB','SB']);
  assert.deepEqual(pots(p,7),[69,18,6]);
  assert.equal(p.variants[1].refund.amount,3);
  assert.deepEqual(values(8),[63.58,68.44,68.37]);
  assert.deepEqual(values(9),[-.232,.133,.128]);
});
