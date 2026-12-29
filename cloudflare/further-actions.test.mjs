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

test('UTG 至 HJ 開到 2bb，BB 回應後留下正確的開池範圍，碼量和獎金階段不能互換',()=>{
  const catalogue=solutionLinks();
  const tables=[
    [30,[7979,9648,10237,11594,11564]],
    [34,[8011,9765,10246,11623,11617]],
    [15,[8026]],
  ];
  const openingSeats=['UTG','UTG+1','LJ','HJ'];
  for(const [depth,ids] of tables)for(const solution of ids){
    const line=catalogue[solution].lines.map(link=>nodes[link.id]);
    for(const seat of openingSeats){
      const start=line.filter(n=>n.actor==='BB'&&nodes[n.parent]?.actor===seat&&
        n.line[0].split('-').length===7&&n.line[0].split('-').filter(c=>c!=='F').join('')==='R2');
      assert.equal(start.length,1,solution+' '+seat);
      const [bb]=start, opener=nodes[bb.parent];
      assert.equal(bb.stacks.at(-1),depth);
      const raised=bb.actions.filter(a=>a.code.startsWith('R'));
      assert.ok(raised.some(a=>!a.jam)&&raised.some(a=>a.jam));
      for(const raise of raised){
        const path=bb.line[0]+'-'+raise.code;
        const replies=line.filter(n=>n.line[0]===path);
        // Only this comparison uses the 0.01% inclusion threshold.
        const included=raise.freq>=.0001;
        assert.equal(replies.length,Number(included),solution+' '+seat+' '+raise.code);
        if(!included)continue;
        const [response]=replies;
        assert.equal(response.actor,seat);
        assert.equal(nodes[response.parent],bb);
        assert.equal(response.actions.some(a=>a.code.startsWith('R')),!raise.jam);
        const open=opener.actions.findIndex(a=>a.code==='R2');
        for(const [hand,initial] of Object.entries(opener.hands)){
          const rate=initial.freq[open],returned=response.hands[hand];
          // The underlying source rounds a 4-decimal reach and hides hands below 0.5%.
          if(!returned)assert.ok(rate<.00521,solution+' '+seat+' '+hand);
          else assert.ok(Math.abs(returned.reach/initial.reach-rate)<=.00021,solution+' '+seat+' '+hand);
        }
      }
    }
  }
});

test('剩 152 人，SB 10bb 加到 4bb 與推 10bb 之後都保留 BB 的決定，再輪到 UTG+1',()=>{
  const root=nodes['od-11601-UTG+1-SB'];
  const source=solutionLinks()[11601].lines.map(item=>nodes[item.id]);
  function next(prior,code,seat){
    assert.ok(prior.actions.some(a=>a.code===code&&a.freq>0));
    const found=source.filter(n=>n.line[0]===prior.line[0]+'-'+code);
    assert.equal(found.length,1,code);
    const [answer]=found;
    assert.equal(nodes[answer.parent],prior);
    assert.equal(answer.actor,seat);
    assert.deepEqual(answer.stacks,root.stacks);
    return answer;
  }
  assert.deepEqual(root.stacks.slice(-2),[10,15]);
  for(const size of ['R4','R10']){
    const blind=next(root,size,'BB');
    next(blind,'F','UTG+1');
    next(blind,'R15','UTG+1');
  }
});

test('同桌換開池者或 4bet 價格，BB 只拿自己加到 8bb 的牌回應',()=>{
  const bb=solutionLinks()[11617].lines.map(item=>nodes[item.id]);
  for(const [seat,code] of [['LJ','R28'],['HJ','R16'],['HJ','R34']]){
    const facing=nodes['fu-11617-'+seat+'-BB-R8'];
    const reply=bb.find(r=>r.line[0]===facing?.line[0]+'-'+code);
    assert.ok(reply,seat+' '+code);
    const initial=nodes[facing.parent],i=initial.actions.findIndex(a=>a.code==='R8');
    assert.equal(nodes[reply.parent],facing);
    assert.equal(reply.actor,'BB');
    assert.equal(reply.actions.some(a=>a.code.startsWith('R')),code==='R16');
    for(const [hand,entry] of Object.entries(reply.hands)){
      assert.ok(Math.abs(entry.reach/classSize(hand)-initial.hands[hand].freq[i])<.00021,hand);
      assert.ok(entry.ev.every(Number.isFinite));
    }
  }
});
