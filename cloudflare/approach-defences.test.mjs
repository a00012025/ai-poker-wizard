import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import added from './study/open-defences.json' with {type:'json'};
import {approachState,approachPath,approachIds,inspectApproach,moveApproach} from './study/approach-model.js';
import {approachText} from './study/approach-text.js';
import {strategyTables} from './study/strategy-panel.js';
import {defenceIndex,firstResponses} from './study/approach-defences.js';

const resolve=path=>approachState(path.split('/'));

test('a 32bb button facing UTG keeps actual actions, zero jam frequency and both risk directions',()=>{
  const path='approach/near/BTN-UTG/152/AQo/jam/chip';
  const state=resolve(path);
  assert.ok(state,path);
  const d=inspectApproach(state);
  assert.equal(d.current.id,'od-11617-UTG-BTN');
  assert.equal(d.reference.id,'od-8011-UTG-BTN');
  assert.equal(d.current.opponent,'UTG');
  assert.equal(d.current.total,0);
  assert.equal(d.current.rate,0);
  assert.equal(d.current.ev[3],-.54063);
  assert.equal(d.current.rp,.040893);
  assert.equal(d.current.reverse.rp,.153641);
  assert.equal(d.current.reverse.bf,d.current.table.bf[5]);
  assert.deepEqual(d.reference.reverse,{bf:1,rp:0});
  assert.equal(d.priceChange,true);
  assert.deepEqual(approachIds(path.split('/')),d.points.map(p=>p.id));
  const md=approachText(path.split('/'));
  for(const text of ['BTN 對 UTG','開到 2bb','-0.54063','4.09 個百分點','UTG 對 BTN','15.36 個百分點',path])assert.ok(md.includes(text),text);
  assert.doesNotMatch(md,/undefined|NaN|R2-F/);
});

test('who can eliminate the responder excludes prior folds and treats a pile of the same size as a threat',()=>{
  for(const [track,spot,effective,left,behind] of [
    ['near','CO-UTG',22,2,['BTN','SB','BB']],
    ['near','SB-CO',24,12,[]],
    ['near','BTN-CO',24,8,['SB','BB']],
    ['equal','HJ-LJ',30,0,['CO','BTN','SB','BB']],
    ['far','CO-HJ',25,15,[]],
    ['far','CO-UTG',40,0,[]],
    ['far','SB-UTG',10,0,['BB']],
  ]){
    const path='approach/'+track+'/'+spot+'/250/T9s/call/chip';
    const d=inspectApproach(resolve(path));
    assert.deepEqual(d.exposure,{effective,left,behind},spot);
    const md=approachText(path.split('/'));
    if(left)assert.ok(md.includes('還剩 '+left+'bb'),spot);
    if(behind.length)assert.ok(md.includes(behind.join('、')),spot);
  }
  assert.equal(inspectApproach(resolve('approach/near/HJ/250/33/raise/chip')).exposure,undefined);
});

test('first responses include the existing parent chains and cold calls without adding them to the general pressure menu',()=>{
  const s=resolve('approach/near/SB-CO/250/AQo/raise/chip');
  assert.ok(s);
  assert.equal(s.current.id,'cold-9765-CO-SB');
  assert.equal(s.reference.id,'as30-SB');
  assert.equal(s.points.find(p=>p.step==='152').id,'ai30-SB');
  assert.ok(strategyTables().every(t=>!t.lines['SB-CO']));
  const next=moveApproach(s,{track:'equal'});
  assert.equal(next.spot,'SB-CO');
  assert.equal(next.step,'250');
  assert.equal(next.ref,'chip');
  assert.ok(next.points.every(p=>p.node.stacks.every(v=>v===30)));
  assert.equal(next.reference.node.gametype,'MTTGeneral_8m');
  assert.equal(next.reference.node.line[0],'F-F-F-F-R2-F');
});

test('all supplied responses are reachable at their exact first turn and same-table stage, even while a series is filling',()=>{
  const ids=new Set();
  const seats=['UTG','UTG+1','LJ','HJ','CO','BTN','SB'];
  const matchups=new Set();
  for(const track of ['near','equal','far']){
    const start=resolve('approach/'+track+'/HJ/250/33/raise/chip');
    for(let a=1;a<7;a++)for(let o=0;o<a;o++){
      const spot=seats[a]+'-'+seats[o];
      if(!start.lines.has(spot))continue;
      matchups.add(spot);
      const state=moveApproach(start,{spot});
      assert.equal(state.spot,spot);
      assert.equal(state.hand,'33');
      assert.equal(state.points.length,new Set(state.points.map(p=>p.step)).size);
      const reopened=resolve(approachPath(state));
      assert.equal(reopened.current.id,state.current.id);
      assert.equal(reopened.reference?.id,state.reference?.id);
      for(const key of state.absent)assert.equal(moveApproach(state,{track:key}),state);
      const steps=state.points.map(p=>p.step);
      if(!steps.includes('250'))assert.ok(!resolve('approach/'+track+'/'+spot+'/250/AQo/raise/chip'));
      const missing=['chip','250','180','160','152'].filter(k=>!steps.includes(k));
      if(missing.length)assert.match(approachText(approachPath(state).split('/')),/未收錄/);
      if(steps.length===1){
        assert.ok(!state.reference);
        assert.equal(inspectApproach(state).overlap,null);
        assert.equal(moveApproach(state,{changes:true}).changes,false);
      }else assert.notEqual(state.current.id,state.reference.id);
      for(const {id,step,node,table} of state.points){
        assert.ok(!ids.has(id),id);
        ids.add(id);
        assert.ok(['chip','250','180','160','152'].includes(step));
        assert.equal(node.mode,step==='chip'?'ChipEV':'ICM');
        assert.equal(node.stage,table?.stage??'');
        assert.equal(node.gametype,table?'MTTGeneral_ICM8m1000PT'+table.stage:'MTTGeneral_8m');
        assert.deepEqual(node.stacks,start.current.node.stacks);
        assert.equal(node.actor,seats[a]);
        assert.deepEqual(node.line,[Array.from({length:a},(_,i)=>i===o?'R2':'F').join('-'),'','']);
        assert.equal(Object.keys(nodes[id].hands).length,169);
      }
    }
  }
  assert.equal(matchups.size,21);
  for(const id of Object.keys(added))assert.ok(ids.has(id),id);
  assert.equal(ids.size,Object.keys(added).length+42);
  assert.equal(ids.size,21*3*5,'every first response has three tables and five matched stages');
});

test('a link copied before a second stage was published still opens the same decision and hand',()=>{
  const old=resolve('approach/near/BTN-UTG/chip/J9s/raise/only');
  assert.equal(old.current.id,'od-8011-UTG-BTN');
  assert.equal(old.hand,'J9s');
  assert.ok(old.reference?.step!=='chip'&&old.reference?.node.actor==='BTN');
  assert.equal(resolve('approach/near/BTN-UTG/chip/J9s/raise/only/changes'),null);
  assert.equal(resolve('approach/near/HJ/250/33/raise/only'),null);
});

test('match a first response by its price, seat, complete history and tournament, not the file or name',()=>{
  const row=nodes['od-11617-UTG-BTN'];
  const parent=nodes[row.parent];
  const table=strategyTables().find(t=>t.id==='t11617');
  function matches(update,extra={}){
    const index=defenceIndex({[row.parent]:parent,unknown:{...row,...update},...extra});
    return [...firstResponses(index,[table],['chip','152'])];
  }
  const [match]=matches({});
  assert.equal(match.spot,'BTN-UTG');
  assert.equal(match.points[0].id,'unknown');
  assert.equal(match.points.length,1);
  for(const change of [
    {line:['R2.1-F-F-F-F','','']},{line:['R2-C-F-F-F','','']},{line:['R2-F-F-F-F','X','']},
    {actor:'CO'},{mode:'PKO'},{mode:'ChipEV'},{stage:'BUBBLE160PT'},
    {gametype:'MTTGeneral_ICM8m200PTBUBBLE152PT'},{stacks:[22,26,28,38,24,32,34,36]},
    {positions:['UTG','UTG+1','LJ','CO','HJ','BTN','SB','BB']},{parent:'unrecorded'}
  ])assert.deepEqual(matches(change),[],JSON.stringify(change));
  assert.deepEqual(matches({}, {other:row}),[]);
  const closed={...parent,actions:parent.actions.map(a=>a.code==='R2'?{...a,freq:0}:a)};
  assert.deepEqual(matches({}, {[row.parent]:closed}),[]);
});
