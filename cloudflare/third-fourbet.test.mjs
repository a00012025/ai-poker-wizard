import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import published from './study/third.json' with {type:'json'};
import further from './study/further-actions.json' with {type:'json'};
import {events} from './study/notation.js';
import {thirdIds,thirdLinks,thirdText} from './study/third.js';
import {connectReplies,replyNote,replyPrice,replySteps} from './study/third-replies.js';

const route=(table,slot,hand='AKo',peer)=>['third',String(table),slot,hand,'model',...peer?[String(peer)]:[]];
const at=(table,amount,hand,peer)=>route(table,'cold-BTN-'+amount,hand,peer);
const visible=md=>md?.replace(/\]\(https?:\/\/[^)]+\)/g,']');
const eligible=Object.entries(further).filter(([id])=>id.includes('-cold-BTN-'));
const chips=(n,move)=>move.code==='RAI'?n.stacks[n.positions.indexOf(move.seat)]:Number(move.code.slice(1));

test('the full hand and both prices belong to this exact CO / BTN / SB / BB / CO history',()=>{
  const path=at(11601,20,'ATo',8026);
  assert.deepEqual(thirdIds(path),['fu-11601-cold-BTN-R20','fu-8026-cold-BTN-R20']);
  const doc=thirdText(path);
  assert.match(doc,/跟注全下 \| 100% \| 60% \| −40/);
  assert.match(doc,/0\.00485 個獎金 EV 單位/);
  assert.match(doc,/0\.65591bb/);
  assert.ok(doc.includes('/third/8026/cold-BTN-20/ATo/model/11601'));
  for(const slot of ['CO','CO-BTN','cold-SB','cold-BB','cold-CO']){
    const prior=[...route(11601,slot,'ATo',8026),'via-cold-BTN-20'];
    assert.ok(doc.includes('/study/'+prior.join('/')),slot);
    assert.ok(thirdText(prior).includes('/study/'+path.join('/')),slot);
  }
  const parent=thirdText(route(11601,'cold-CO','ATo',8026));
  assert.match(parent,/\[CO 加到 9bb → BTN\]\([^)]*\/11601\/cold-BTN-9\/ATo\/model/);
  assert.ok(parent.includes('/study/'+path.join('/')));
  assert.match(visible(parent),/CO 全下到 20bb → BTN/);
  const wrong=[
    at(8026,9),at(7979,30,'ATo',11564),at(8011,24,'ATo',11617),
    at(11601,20,'ATo',11617),at(11601,9,'AKo',8026),at(11601,'9.9'),
    [...at(11601,9),'via-cold-BTN-20'],['third','11601','cold-BTN-9','AKo','opener','UTG'],
  ];
  for(const parts of wrong){
    assert.equal(thirdText(parts),null,parts.join('/'));
    assert.deepEqual(thirdIds(parts),[]);
  }
});

test('BTN pays only the difference; an effective jam, a covered opener and a small 4bet differ',()=>{
  for(const [key,amount,paid,cost,final] of [
    [7979,30,5.5,24.5,62.5],[11564,30,6,24,62.5],
    [8011,24,6,18,50.5],[11617,24,4.5,19.5,50.5],[11601,20,4.5,15.5,42.5],
  ]){
    const parts=at(key,amount);
    const n=nodes[thirdIds(parts)[0]];
    assert.ok(n,String(key));
    assert.deepEqual(replyPrice({n,moves:events(n)}),{paid,cost,final,refund:0});
    const doc=visible(thirdText(parts));
    for(const phrase of [paid+'bb','再補 '+cost+'bb',final+'bb',+(100*cost/final).toFixed(2)+'%'])assert.ok(doc.includes(phrase),phrase);
  }
  assert.match(visible(thirdText(at(11601,20))),/CO.+20bb.+BTN.+淘汰/);
  assert.match(visible(thirdText(at(11617,24))),/BTN.+8bb.+淘汰 CO/);
  const small=visible(thirdText(at(11601,9)));
  assert.match(small,/再補 4\.5bb.+20\.5bb.+11bb/);
  assert.doesNotMatch(small,/攤牌門檻/);
});

test('leaving 0.1bb and forcing the last 0.1bb in are distinct edges, even for a covering CO',()=>{
  // Price-only histories. No unobserved 10bb BTN hand strategy is assumed.
  const source=nodes[published[11601]['cold-CO']];
  const stacks=source.stacks.map((x,i)=>source.positions[i]==='BTN'?10:x);
  const actions=['R9.9','R10'].map((code,i)=>({code,jam:i===1,freq:.5}));
  const parent={slot:'cold-CO',n:{...source,stacks,actions}};
  const rows=new Map(actions.map(({code})=>{
    const slot='cold-BTN-'+code.slice(1),pot=source.pot+Number(code.slice(1))-2;
    const n={...source,depth:10,stacks,pot,actor:'BTN',line:[source.line[0]+'-'+code]};
    return [slot,{slot,n,moves:events(n)}];
  }));
  const [small,push]=replySteps(parent,rows);
  assert.match(small.title,/加到 9\.9bb/);
  assert.equal(replyPrice(small.next),null);
  assert.match(replyNote(small.next),/5\.4bb.+22\.3bb.+0\.1bb/);
  assert.match(push.title,/全下到 10bb/);
  assert.deepEqual(replyPrice(push.next),{paid:4.5,cost:5.5,refund:0,final:22.5});
});

test('a 3bet below the class display floor is not a pure fold or an EV of zero',()=>{
  const doc=visible(thirdText(at(11601,20,'JTs',8026)));
  assert.ok(doc);
  assert.match(doc,/棄牌 \| — \| 100% \| —/);
  assert.match(doc,/Chip EV.+JTs.+0\.5%.+BTN.+4\.5bb/);
  assert.doesNotMatch(doc,/Chip EV 的 JTs　|JTs 的跟注從 0\.00 組/);
  const absent=visible(thirdText(at(11601,20,'32o',8026)));
  assert.match(absent,/兩組.+32o.+0\.5%/);
  assert.doesNotMatch(absent,/32o 的跟注從|32o　棄牌 0/);
  const parent=visible(thirdText(route(11601,'cold-CO','ATo',8026)));
  assert.match(parent,/Chip EV.+ATo.+0\.5%.+CO.+2bb/);
  assert.doesNotMatch(parent,/ATo 的.+從 0\.00 組/);
});

test('all published 4bet responses have one shareable link and never compare different 3bet or 4bet sizes',()=>{
  const links=thirdLinks();
  assert.ok(eligible.length>=11);
  for(const [id,n] of eligible){
    const key=id.split('-')[1],price=chips(n,events(n).at(-1));
    const parts=at(key,price,'all');
    const refs=thirdIds(parts);
    assert.equal(refs[0],id);
    assert.deepEqual(links.filter(l=>l.id===id).map(l=>l.path),[parts.join('/')]);
    if(refs[1]){
      const peer=nodes[refs[1]];
      const signature=solution=>events(solution).map(m=>[m.seat,m.code==='F'?'fold':chips(solution,m),m.jam]);
      assert.deepEqual(n.stacks,peer.stacks);
      assert.deepEqual(signature(n),signature(peer));
    }
    const text=thirdText(parts);
    assert.ok(text.includes(n.url)&&text.includes('/study/'+parts.join('/')));
    assert.doesNotMatch(visible(text),/F-F-|R(?:AI|[0-9])|fu-\d|undefined|NaN/);
  }
});

// Simulate the supplemental export without adding those intermediate nodes
// to third.json. The only evidence for each price is its actual parent.
test('unlisted intermediate folds lead to the actual same-table child; no detached or ambiguous row can complete a branch',()=>{
  const key='11601',slots=published[key];
  const root=nodes[slots.CO];
  const response='fu-11601-cold-BTN-R20';
  const required=[slots['CO-BTN'],slots['cold-SB'],slots['cold-BB'],slots['cold-CO'],response];
  const history=Object.fromEntries(required.map(id=>[id,nodes[id]]));
  function read(input){
    const rows=new Map([['CO',{key,id:slots.CO,slot:'CO',n:root,moves:events(root)}]]);
    connectReplies(rows,input);
    return rows.get('cold-BTN-20')?.id;
  }
  assert.equal(read(history),response);
  for(const id of required){
    const source=history[id];
    for(const change of [{parent:'wrong'},{actor:'LJ'},{stage:'PCT25'},{pot:source.pot+.1},
      {gametype:nodes[published[8026].CO].gametype},{stacks:nodes[published[8011].CO].stacks}]){
      assert.equal(read({...history,[id]:{...source,...change}}),undefined,id+' '+JSON.stringify(change));
    }
  }
  const bb=slots['cold-BB'],prior=history[bb];
  assert.equal(read({...history,[bb]:{...prior,actions:prior.actions.map(a=>a.code==='F'?{...a,freq:0}:a)}}),undefined);
  assert.equal(read({...history,ambiguous:history[response]}),undefined);
  assert.equal(read({...history,[response]:{...history[response],line:['F-F-F-F-R2-R4.5-F-F-R19.9','','']}}),undefined);
});
