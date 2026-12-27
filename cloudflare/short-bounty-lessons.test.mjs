import assert from 'node:assert/strict';
import test from 'node:test';
import {shortBountyLessons} from './study/content/pko/short-bounty-lessons.js';
import {versus} from './study/content/core/defence-ranges.js';
import {bountyPath,bountyView} from './study/knockout-lab.js';
import {seatRotations} from './study/seat-rotation.js';
import pressure from './study/icm.json' with {type:'json'};
import nodes from './study/data.js';

const find=id=>shortBountyLessons.find(l=>l.id==='short-bounty-'+id);
const figures=id=>find(id).sections.map(s=>s.chart.rows.map(([,x])=>x));

test('each short FT lesson opens the matching first-in seat and exact ICM, PKO and Single Size hands',()=>{
  const notes=new Set();
  for(const l of shortBountyLessons){
    const [first,prize]=l.nodeIds;
    const v=bountyView(bountyPath(l.bountyStudy).split('/'));
    assert.deepEqual([v.current.regular.id,v.current.knockout.id,v.hand],[first,prize,l.focus]);
    assert.equal(v.current.left,8);
    for(let j=0;j<l.nodeIds.length;j+=3){
      const ids=l.nodeIds.slice(j,j+3);
      const ns=ids.map(id=>nodes[id]);
      assert.deepEqual(ns.map(n=>n.gametype),['MTTGeneral_ICM8m1000PTFT','MTTGeneral_ICMPKO8m1000PTFT','MTTGeneral_8m']);
      assert.deepEqual(ns.map(n=>n.stage),['FT','FT','']);
      const n=ns[0],seat=n.positions.indexOf(n.actor);
      assert.equal(n.stacks.length,8);
      assert.ok([80,120].includes(n.stacks.reduce((sum,x)=>sum+x,0)));
      for(const ref of ns){
        assert.deepEqual(ref.stacks,n.stacks,l.id);
        assert.equal(ref.actor,n.actor,l.id);
        assert.equal(ref.line[0],Array(seat).fill('F').join('-'));
        assert.ok(ref.hands[l.focus]?.freq.length===ref.actions.length,l.id);
      }
    }
    if(l.rotation){
      const {id,hero,villain,metric}=l.rotation;
      const t=pressure.find(t=>t.id===id);
      assert.deepEqual(nodes[first].stacks,t.stacks);
      assert.equal(nodes[first].positions[hero],nodes[first].actor);
      const peers=seatRotations(pressure,t,hero,villain,metric);
      assert.ok(peers.some(p=>l.nodeIds.includes('f'+p.position.t.id.slice(1)+'-'+nodes[l.nodeIds[3]].actor)));
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&!notes.has(chart.insight),l.id);
      assert.ok(paragraphs[chart.after??0],l.id);
      notes.add(chart.insight);
    }
  }
});

test('the covered BB is a 16bb or 6bb effective shove, with opposite Q3o decisions',()=>{
  assert.deepEqual(figures('cover'),[
    [81.5,60.5,70.1,71.6],[16.53,20.07,4.92,13.69],
    [96.7,0,0,100],[-.01028,-.08167,.01224,-.02718],
  ]);
  for(const [id,size] of [['f17125-BTN',16],['f17129-BTN',6]]){
    assert.equal(nodes[id].stacks[7],size);
    assert.equal(nodes[id].actions.find(a=>a.jam).code,'R'+size);
  }
});

test('the last 2bb stack covers no one and the K8o boundary moves when it reaches CO',()=>{
  assert.deepEqual(figures('last-pair'),[
    [61.2,29.2,31.5],[52.6,18.2,23.8,27.9],
    [.02375,.03891,-.08913,.09167,-.12711],[0,100,.1,99.9],
  ]);
  for(const id of ['f17125-LJ','f17129-CO']){
    const n=nodes[id];
    assert.equal(n.pot,2.5);
    assert.equal(n.stacks.filter(s=>s<=2).length,1);
    assert.equal(n.actions.find(a=>a.jam).code,'R2');
    assert.equal(n.hands.K8o.freq[1],id.endsWith('LJ')?0:1);
  }
});

test('both 10bb small blinds face the same 11bb stack and bounty, but K3o and 76s have different showdown profiles',()=>{
  assert.deepEqual(figures('blind'),[
    [.2,17.5,38.9,43.5],[0,.02236,.03903,-.01467],
    [26.5,40.3,34.4,41],[21.5,100,5.9,100],
  ]);
  for(const id of ['f17131-SB','f17132-SB']){
    assert.deepEqual(nodes[id].stacks.slice(-2),[10,11]);
    assert.deepEqual(nodes[id].bounties.slice(-2),[1.528,1.659]);
  }
});

test('the BTN 11bb raise leaves a chip decision only against the 14bb SB, and is not aggregated into a jam',()=>{
  const n=nodes['f17133-BTN'];
  assert.deepEqual(n.stacks.slice(-3),[12,14,7]);
  assert.equal(n.actions.find(a=>a.code==='R11').jam,false);
  assert.deepEqual(figures('one-behind'),[
    [14.6,9.9,15],[100,0,0,35.5,64.5],
    [-.05824,.03082,-.05464,.49679],[-.0002,-.00008,.00105,.00132],
  ]);
});

test('near-jams change trees in opposite directions, so both entries and the size splits are checked',()=>{
  assert.deepEqual(figures('sizes'),[
    [.9,14.5,16.5,14.5],[.0743,.08978,.01647],
    [35,21.8,10.6],[.02006,.01457,-.03296,-.04342],
  ]);
  for(const [id,codes] of [
    ['f17258-CO',['F','R2','R12','R14']],['f17570-CO',['F','R2','R14']],
    ['f17470-BTN',['F','R7']],['f17562-BTN',['F','R4','R7']],
  ])assert.deepEqual(nodes[id].actions.map(a=>a.code),codes);
});

test('KJo removes one JTs suit but leaves positive mass at both 12bb and 14bb',()=>{
  const [id]=find('sizes').nodeIds;
  const numbers=find('sizes').sections[1].paragraphs.flatMap(s=>(s.match(/\d+\.\d+/g)||[]).map(Number));
  for(const [code,expected] of [['R12',2.9994],['R14',.0006]]){
    const range=versus(id,'KJo',code);
    const reached=range.kept.find(row=>row.name==='JTs').w;
    assert.equal(+reached.toFixed(4),expected);
    assert.ok(numbers.includes(expected),code+' JTs after blocking');
    assert.ok(numbers.includes(+(100*range.eq).toFixed(2)),code+' KJo equity');
  }
});

test('the suited connector displaces some offsuit ace combinations even while total entries grow',()=>{
  assert.deepEqual(figures('blocker'),[
    [15.9,18.9,15,16.7],[7.48,1.72,0,4],
    [27.4,40.5,57.7,31.9],[9.75,8.1,10.25,2.06],
  ]);
  assert.equal(nodes['f17565-UTG+1'].hands.A5o.reach,12);
  assert.equal(nodes['f17565-UTG+1'].hands.JTs.reach,4);
});

test('readers can follow the short PKO series from the tournament path and a blind battle',async()=>{
  const {collections,articleById}=await import('./study/catalog.js');
  const topics=collections.flatMap(c=>c.topics);
  const chapter=topics.find(t=>t.list.includes(find('cover')));
  assert.ok(chapter);
  assert.deepEqual(chapter.list.map(l=>l.id),shortBountyLessons.map(l=>l.id));
  assert.ok(articleById.get('core-bubble-short-blind').related.some(({lesson})=>lesson===find('blind')));
});
