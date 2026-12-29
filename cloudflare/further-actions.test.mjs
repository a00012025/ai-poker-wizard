import assert from 'node:assert/strict';
import test from 'node:test';
import nodes,{studySources} from './study/data.js';
import added from './study/further-actions.json' with {type:'json'};
import tables from './study/third.json' with {type:'json'};
import {classes,classSize} from './study/hand-classes.js';
import {replay} from './study/notation.js';
import {decisionKey} from './study/strategy-profile.js';
import {solutionLinks} from './study/solution-links.js';
import {studyText} from './study/documents.js';
import {applySlice,readSlices,sliceStudy} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';

const sample='fu-11601-cold-BTN-R20';
const base='https://ai-poker-wizard.app/study/';

test('every published continuation belongs to one native table and follows a positive parent action',()=>{
  assert.ok(studySources.includes(added),'missing continuation source in the public decision registry');
  const links=solutionLinks();
  const seen=new Set(Object.entries(nodes).filter(([id,n])=>!n.board&&!Object.hasOwn(added,id)).map(([,n])=>decisionKey(n)));
  for(const [id,n] of Object.entries(added)){
    assert.equal(n,nodes[id],id);
    assert.match(id,/^fu-\d+-/);
    const key=decisionKey(n);
    assert.ok(!seen.has(key),id);
    seen.add(key);
    assert.ok(links[id.split('-')[1]].lines.some(line=>line.id===id),id);
    const prior=nodes[n.parent];
    // A solver replay bundle or account metadata must never be published.
    assert.deepEqual(Object.keys(n).sort(),Object.keys(prior).sort(),id);
    assert.equal(n.street,'preflop');
    assert.equal(n.gametype,prior.gametype,id);
    assert.equal(n.stage,prior.stage,id);
    assert.deepEqual(n.stacks,prior.stacks,id);
    const {events,next}=replay(n);
    const last=events.at(-1);
    assert.equal(next,n.actor,id);
    assert.equal(last.seat,prior.actor,id);
    assert.equal(n.line[0],prior.line[0]+'-'+last.code,id);
    assert.ok(prior.actions.some(a=>a.code===last.code&&a.jam===last.jam&&a.freq>0),id);
    const url=new URL(n.url);
    assert.equal(url.origin,'https://app.gtowizard.com');
    assert.equal(url.searchParams.get('gametype'),n.gametype);
    assert.equal(url.searchParams.get('preflop_actions'),n.line[0]);
    assert.equal(url.searchParams.get('stacks'),n.stacks.map(x=>x+.125).join('-'));
    assert.equal(+url.searchParams.get('history_spot'),events.length);
    assert.equal(n.mass.length,169,id);
    assert.equal(n.grid.length,169,id);
    assert.deepEqual(Object.keys(n.hands).sort(),classes.filter((h,i)=>n.mass[i]>0).sort(),id);
    for(const [i,h] of classes.entries()){
      const row=n.hands[h];
      assert.equal(n.grid[i]==='-',!row,id+' '+h);
      if(!row)continue;
      assert.deepEqual(Object.keys(row).sort(),['ev','freq','reach']);
      assert.equal(row.ev.length,n.actions.length);
      assert.equal(row.freq.length,n.actions.length);
      assert.ok(row.reach>0&&row.ev.every(Number.isFinite)&&row.freq.every(x=>x>=0&&x<=1));
    }
    if(events.length<8)assert.equal(Object.keys(n.hands).length,169,id);
  }
});

test('both CO 4bet prices preserve precisely the hands BTN used to 3bet, including the absent cells',()=>{
  // None of these six prior ranges is ambiguous at the 0.5% display floor.
  // Check by hand, not only by count. A new solve can change frequencies
  // between prices, but cannot restore a hand that never made the 3bet.
  for(const [table,prices,count] of [
    [7979,['R11','RAI'],39],[8011,['R12','RAI'],29],[8026,['R20'],23],
    [11564,['R12','R30'],41],[11617,['R9','R24'],43],[11601,['R9','R20'],34],
  ]){
    const first=nodes[tables[table]['CO-BTN']];
    for(const price of prices){
      const id='fu-'+table+'-cold-BTN-'+price;
      const n=nodes[id];
      assert.ok(n,id);
      const i=first.actions.findIndex(a=>a.code===n.line[0].split('-')[5]&&!a.jam);
      assert.ok(i>=0);
      assert.equal(Object.keys(n.hands).length,count,id);
      for(const hand of classes){
        const from=first.hands[hand],size=classSize(hand);
        const incoming=from.freq[i]*from.reach/size;
        const row=n.hands[hand];
        assert.equal(!!row,incoming>=.005,id+' '+hand);
        if(row)assert.ok(Math.abs(row.reach/size-incoming)<.00021,id+' '+hand);
      }
    }
  }
});

test('the SSR and on-demand browser slices preserve every action EV, reach and missing hand',()=>{
  const name='further-actions.json';
  const {data,index,manifest,chunks}=sliceStudy({[name]:added});
  const read=key=>unpackStudy(data.slice(...index[key]));
  const browser=read('meta');
  const server=readSlices(data,index,manifest,unpackStudy);
  for(const key of new Set(Object.values(chunks))){
    assert.ok(key.startsWith('p-'),key);
    applySlice(browser,read(key));
  }
  assert.deepEqual(server[name],added);
  assert.deepEqual(browser[name],added);
});

test('far shoves and 4bet decisions have catalogue, previous-step, source and stable per-hand Markdown links',()=>{
  for(const [id,phase,price,hand,ev] of [
    ['fu-8026-CO-R20-BTN','ChipEV-20','CO 全下有效籌碼 20bb','AKo',7.17263],
    ['fu-8026-CO-R20-SB','ChipEV-10','BTN 棄牌','AKo',4.6427],
    ['fu-8026-BTN-R15-SB','ChipEV-10','BTN 全下有效籌碼 15bb','AKo',5.15803],
    ['fu-11601-CO-R20-BTN','ICM-1000PTBUBBLE152PT','CO 全下有效籌碼 20bb','AKo',.45506],
    ['fu-11601-CO-R20-SB','ICM-1000PTBUBBLE152PT','BTN 棄牌','AKo',.40902],
    ['fu-11601-BTN-R15-SB','ICM-1000PTBUBBLE152PT','BTN 全下有效籌碼 15bb','AKo',.60778],
    [sample,'ICM-1000PTBUBBLE152PT','CO 全下有效籌碼 20bb','AKo',1.99707],
    ['fu-11601-cold-BTN-R9','ICM-1000PTBUBBLE152PT','CO 加到 9bb','AKo',2.11956],
  ]){
    const url='spot/'+id+'/'+hand;
    const md=studyText('/study/'+url);
    assert.ok(md,id);
    const n=nodes[id];
    for(const value of [price,'EV '+ev,n.unit,'169 格',n.url,base+url,base+'spot/'+n.parent+'.md']){
      assert.ok(md.includes(value),id+' '+value);
    }
    assert.ok(studyText('/study/index/'+phase).includes(base+'spot/'+id+'.md'));
    assert.doesNotMatch(md,/NaN|undefined|players_info|action_solutions/);
  }
  const absent=studyText('/study/spot/'+sample+'/32o');
  assert.match(absent,/32o 未收錄/);
  assert.doesNotMatch(absent,/32o [\d.]+%\s+EV/);
});
