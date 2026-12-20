import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import index from './study/third.json' with {type:'json'};
import {classes} from './study/hand-classes.js';
import {strategyRows} from './study/evidence.js';
import {thirdIds,thirdText,thirdLinks} from './study/third.js';

const path=(table,step,hand='all',axis='model',peer)=>['third',table,step,hand,axis,...(peer?[peer]:[])];
const visible=text=>text.replace(/\]\(https?:\/\/[^)]+\)/g,']');
const cells=(text,action)=>text.split('\n').find(l=>l.startsWith('| '+action+' |'))?.split('|').map(s=>s.trim()).slice(2,-1);

test('180 left compares only matching ICM stacks, even when a later decision is absent',async()=>{
  const ids={10237:'9648',10246:'9765',9524:'9572'};
  const previous={...index};
  try{
    // The real openings already exist. Simulate a partial export of the
    // new panel without substituting an older table's blind response.
    for(const k of Object.keys(ids))index[k]={CO:'t'+k+'-CO'};
    const view=await import('./study/third.js?partial-180');
    for(const [k,peer] of Object.entries(ids)){
      const at=path(k,'CO','KQs','model',peer);
      assert.deepEqual(view.thirdIds(at),['t'+k+'-CO',index[peer].CO]);
      const doc=view.thirdText(at);
      assert.match(doc,/ICM · 剩 180 人/);
      assert.match(doc,/ICM · 剩 250 人/);
      assert.ok(doc.includes(nodes['t'+k+'-CO'].url));
      assert.ok(doc.includes('/third/'+peer+'/CO/KQs/model/'+k));
      assert.equal(view.thirdText(path(k,'CO-SB')),null);
      assert.deepEqual(view.thirdIds(path(k,'CO-jam-BB')),[]);
    }
    assert.equal(view.thirdText(path('10246','CO','KQs','model','9572')),null);
  }finally{
    for(const k of Object.keys(ids)){
      if(previous[k])index[k]=previous[k];
      else delete index[k];
    }
  }
});

test('the 18% three-way continuation shares the same 2bb decision with the five-stage first response',()=>{
  for(const [id,prior] of [['10237','9648'],['10246','9765'],['9524','9572']]){
    const stage=index[id];
    assert.ok(stage,id);
    for(const seat of ['UTG','CO','BTN']){
      const first=seat+'-SB';
      assert.equal(stage[first],'od-'+id+'-'+first);
      for(const key of [first,seat+'-BB',seat+'-back']){
        const link=path(id,key,'AJo','model',prior);
        // 30bb SB vs UTG is now 6bb instead of 6.5bb. On the 34bb
        // table SB now uses 5bb against all three opens (formerly 7/6.5).
        const sameWager=key===first||id==='9524'||(id==='10237'&&seat!=='UTG');
        const direct=path(id,key,'AJo');
        assert.equal(thirdIds(direct)[0],stage[key]);
        assert.ok(thirdText(direct).includes(nodes[stage[key]].url));
        if(!sameWager){
          assert.deepEqual(thirdIds(link),[]);
          assert.equal(thirdText(link),null);
          continue;
        }
        assert.deepEqual(thirdIds(link),[stage[key],index[prior][key]]);
        const text=thirdText(link);
        assert.ok(text.includes(nodes[stage[key]].url));
        assert.ok(text.includes(nodes[index[prior][key]].url));
      }
      assert.equal(nodes[stage[seat+'-BB']].parent,stage[first]);
      assert.equal(nodes[stage[seat+'-back']].parent,stage[seat+'-BB']);
    }
  }
});

test('the default locks seat order and 2bb price, and treats 10bb invested as one shove in both native trees',()=>{
  const primary=index[11601]['CO-SB'],reference=index[8026]['CO-SB'];
  assert.deepEqual(thirdIds(),[primary,reference]);
  const doc=thirdText(path('11601','CO-SB'));
  assert.equal(doc,thirdText());
  assert.equal(doc,thirdText(['third']));
  assert.match(doc,/CO.+2bb.+SB/);
  assert.match(doc,/152 人/);
  assert.match(doc,/全範圍/);
  assert.deepEqual(cells(doc,'跟注'),['11.4%','＜0.1%','−11.4']);
  assert.deepEqual(cells(doc,'全下到 10bb'),['18.9%','16.6%','−2.3']);
  assert.ok(doc.includes(nodes[primary].url)&&doc.includes(nodes[reference].url));
  assert.match(doc,/T9s/);
  assert.match(doc,/JTs/);
  assert.match(visible(doc),/四捨五入/);
  assert.ok(doc.includes('BB 15bb'));
});

test('locked JTs uses actual hand mixes and compares EV only within each decision',()=>{
  const doc=thirdText(path('11601','CO-SB','JTs'));
  const sb=nodes[index[11601]['CO-SB']];
  assert.deepEqual(sb.hands.JTs.freq,[.3005,0,0,.6994]);
  assert.equal(sb.hands.JTs.reach,3.9996);
  assert.deepEqual(strategyRows(sb,'JTs').map(r=>r.freq),[.3005/.9999,0,0,.6994/.9999]);
  assert.deepEqual(cells(doc,'跟注'),['100%','0%','−100']);
  assert.deepEqual(cells(doc,'棄牌'),['0%','30.05%','+30.05']);
  assert.deepEqual(cells(doc,'全下到 10bb'),['0%','69.95%','+69.95']);
  assert.ok(doc.includes('0.50426bb'));
  assert.ok(doc.includes('0.00248'));
  assert.ok(doc.includes('/third/11601/CO-SB/JTs/model'));
});

test('the SB summary uses the same conditional frequencies as the EV grid on both sides of the comparison',()=>{
  const a=nodes['od-8011-UTG+1-SB'],b=nodes['od-11617-UTG+1-SB'];
  const call=n=>strategyRows(n,'A5s').find(r=>r.action.code==='C').freq;
  // The two raw vectors round on opposite sides of 100%. Their difference
  // must use the conditional rates before rounding either display column.
  assert.deepEqual(a.hands.A5s.freq,[0,.8359,0,.164]);
  assert.deepEqual(b.hands.A5s.freq,[0,.105,.8949,.0002]);
  assert.equal(call(a),.8359/.9999);
  assert.equal(call(b),.105/1.0001);
  const doc=thirdText(path('8011','UTG+1-SB','A5s','model','11617'));
  assert.deepEqual(cells(doc,'跟注'),['10.5%','83.6%','+73.1']);
  assert.deepEqual(cells(doc,'加到 5bb'),['89.48%','—','—']);
  assert.deepEqual(cells(doc,'全下到 34bb'),['0.02%','16.4%','+16.38']);
});

test('a tiny reduction does not read as a negative upper bound, and a mixed QQ has a local EV comparison',()=>{
  const chart=thirdText(path('11601','UTG'));
  assert.deepEqual(cells(chart,'全下到 45bb'),['＜0.1%','0%','↓＜0.1']);
  const doc=visible(thirdText(path('11601','CO-SB','QQ')));
  const [,,small,shove]=nodes[index[11601]['CO-SB']].hands.QQ.ev;
  assert.ok(small>shove);
  assert.ok(doc.includes((small-shove).toFixed(5)));
  assert.ok(doc.includes('收斂'));
});

test('a missing exact hand is omitted even when an older snapshot has a rounded grid',()=>{
  const id=index[11601].CO,hand='Q4o';
  const before=nodes[id].hands;
  try{
    // Replay just the 45 examples originally exported for this opening.
    nodes[id].hands=Object.fromEntries(Object.entries(before).slice(0,45));
    assert.equal(nodes[id].hands[hand],undefined);
    const doc=thirdText(path('11601','CO',hand,'model','8026'));
    assert.match(doc,/Q4o.*未收錄/);
    assert.deepEqual(cells(doc,'棄牌'),['100%','—','—']);
  }finally{nodes[id].hands=before;}
});

test('the exact CO opening reveals that Q4o folds for chips but opens for 2bb near the bubble',()=>{
  const id=index[11601].CO,hand='Q4o';
  assert.deepEqual(nodes[id].hands[hand],{reach:12,freq:[0,1,0],ev:[0,.00348,-.03634]});
  const doc=thirdText(path('11601','CO',hand,'model','8026'));
  assert.deepEqual(cells(doc,'棄牌'),['100%','0%','−100']);
  assert.deepEqual(cells(doc,'開到 2bb'),['0%','100%','+100']);
});

test('CO facing a squeeze retains the original parent and only the hands which can reach each decision',()=>{
  for(const [key,count,move,reach,freq,ev] of [
    ['as30',77,'RAI',4,[.9994,.0006,0],[0,-.20961,-1.04986]],
    ['ai30',48,'R24',3.9996,[.9571,0,.0428],[0,-.16623,-.05361]]
  ]){
    const n=nodes[key+'-CO-sq'];
    assert.equal(n.parent,key+'-SB-sq');
    assert.deepEqual(n.actions.map(a=>a.code),['F','C',move]);
    const reachable=classes.filter((h,i)=>n.mass[i]>0);
    assert.equal(reachable.length,count);
    assert.deepEqual(new Set(Object.keys(n.hands)),new Set(reachable));
    assert.deepEqual(n.hands.A3s,{reach,freq,ev});
  }
});

test('separate raise prices remain separate; an effective 34bb shove is never labelled 36bb',()=>{
  const doc=thirdText(path('11617','CO-SB','all','model','8011'));
  assert.deepEqual(cells(doc,'加到 6.5bb'),['7.8%','—','—']);
  assert.deepEqual(cells(doc,'加到 5bb'),['—','14.9%','—']);
  assert.deepEqual(cells(doc,'全下到 34bb'),['8.2%','0.8%','−7.4']);
  assert.doesNotMatch(visible(doc),/全下到 36bb/);
});

test('changing the opener stays in one solution and identifies both opening stacks',()=>{
  const route=path('11601','CO-SB','all','opener','UTG');
  assert.deepEqual(thirdIds(route),[index[11601]['CO-SB'],index[11601]['UTG-SB']]);
  const doc=thirdText(route);
  assert.match(doc,/UTG 45bb/);
  assert.match(doc,/CO 40bb/);
  assert.deepEqual(cells(doc,'全下到 10bb'),['8.1%','16.6%','+8.5']);
});

test('a bounty comparison keeps ordinary ICM aligned to remaining players and reports only active bounties',()=>{
  for(const [base,peer] of [['9370','9765'],['9765','9370']]){
    const route=path(base,'BTN-SB','all','model',peer);
    assert.deepEqual(thirdIds(route),[index[base]['BTN-SB'],index[peer]['BTN-SB']]);
    const doc=visible(thirdText(route));
    const prizes=nodes[index[9370]['BTN-SB']].bounties;
    for(const [j,seat] of ['BTN','SB','BB'].entries())assert.ok(doc.includes(seat+' '+prizes[j+5]+'bb'));
    assert.doesNotMatch(doc,/HJ 7\.348bb/);
    assert.match(doc,/250 人/);
    assert.match(doc,/1,000 人/);
    assert.ok(!visible(thirdText(path('11601','CO-SB'))).includes('6.123bb'));
  }
});

test('stepping back before the squeeze preserves the intended route including both hand and chosen comparison',()=>{
  const route=path('8011','sq-SB','JTs','model','11617');
  const btn=[...path('8011','CO-BTN','JTs','model','11617'),'via-sq'];
  const co=[...path('8011','CO','JTs','model','11617'),'via-sq'];
  const doc=thirdText(route);
  for(const previous of [co,btn]){
    assert.ok(doc.includes('/study/'+previous.join('/')),String(previous));
    assert.ok(thirdText(previous).includes('/study/'+route.join('/')));
    assert.deepEqual(thirdIds(previous),[index[8011][previous[2]],index[11617][previous[2]]]);
  }
  const btnText=thirdText(btn);
  assert.ok(btnText.includes('/8011/CO-SB/JTs/model/11617'));
  assert.ok(btnText.includes('/8011/sq-SB/JTs/model/11617'));
  const first=thirdText([...path('11601','UTG'),'via-first']);
  for(const seat of ['UTG+1','LJ','HJ','SB'])assert.ok(first.includes('/11601/'+seat+'/all/model'));
  assert.ok(thirdText([...path('8011','CO-BTN'),'via-sq']).includes('/8011/sq-SB/all/model'));
});

test('the CO open has separate BTN and SB decisions, with the prior BTN action identified in both continuations',()=>{
  for(const [step,move] of [['CO-SB','棄'],['sq-SB','跟']]){
    const doc=thirdText(path('8011',step));
    const anchors=[...doc.matchAll(/\[([^\]]+)\]\(https:\/\/ai-poker-wizard\.app\/study\/third\/8011\/([^/]+)\//g)];
    const cue=s=>anchors.find(([,label,slot])=>s===slot&&label.includes('輪到'))?.[1];
    assert.match(cue('CO-BTN'),/BTN.+CO/);
    assert.match(cue(step),new RegExp('SB.+BTN.+'+move));
  }
});

test('no alternate stack, nonexistent table, hidden code or malformed hand is silently substituted',()=>{
  for(const route of [
    path('11601','CO-SB','all','model','8011'),path('11601','CO-SB','all','model','11601'),
    path('11601','CO-SB','all','opener','CO'),path('11601','sq-SB','all','opener','UTG'),
    path('11601','CO-SB','AKx'),path('11601','CO-SB','AKo','foo'),
    path('11601','CO-SB-X'),path('11601','toString'),path('__proto__','CO'),
    ['third','11601'],[...path('11601','CO-SB','all','model','8026'),'extra'],
    [...path('8011','CO-SB'),'via-sq'],[...path('8011','CO-BTN'),'via-first'],
    [...path('8011','CO-BTN'),'via-unsolved']
  ]){
    assert.equal(thirdText(route),null,String(route));
    assert.deepEqual(thirdIds(route),[],String(route));
  }
});

test('all published steps have a reader-friendly share link and exact decision source',()=>{
  for(const [table,steps] of Object.entries(index))for(const [step,id] of Object.entries(steps)){
    const route=path(table,step),ids=thirdIds(route);
    assert.equal(ids[0],id,String(route));
    assert.ok(ids.length<=2);
    const doc=thirdText(route);
    assert.ok(doc.includes('/study/'+route.join('/')),String(route));
    assert.ok(doc.includes(nodes[id].url),id);
    assert.doesNotMatch(visible(doc),/F-F-|R(?:AI|\d)|undefined|NaN|cold-\d/);
    if(ids[1]){
      const [a,b]=ids.map(i=>nodes[i]);
      assert.deepEqual(a.stacks,b.stacks);
      assert.equal(a.actor,b.actor);
      const price=n=>n.line[0].split('-').map((x,i)=>x==='RAI'?'R'+n.stacks[i]:x);
      assert.deepEqual(price(a),price(b));
    }
  }
});

test('the directory offers one usable comparison per decision, prioritising the exact model pair',()=>{
  const links=thirdLinks();
  assert.ok(links.some(x=>x.path==='third/11601/CO-SB/all/model'));
  assert.equal(links.length,new Set(links.map(x=>x.id)).size);
  for(const [table,steps] of Object.entries(index))for(const [step,id] of Object.entries(steps)){
    const model=path(table,step),opener=path(table,step,'all','opener');
    const route=[model,opener].find(p=>thirdIds(p).length===2);
    const entry=links.find(l=>l.id===id);
    assert.equal(entry?.path,route?.join('/'),id);
  }
});

test('a cold decision names only the playable raises and the opponents still to act',()=>{
  for(const [key,step,behind,price] of [
    ['11601','cold-SB','BB、CO 和 BTN',10],
    ['8026','sq-BB','CO 和 BTN',15],
    ['11564','BTN-BB','BTN 和 SB',12],
    ['11617','cold-BB','CO 和 BTN',9],
  ]){
    const doc=visible(thirdText(path(key,step,'TT')));
    assert.equal(cells(doc,'跟注'),undefined);
    assert.match(doc,/沒有平跟選項/);
    assert.doesNotMatch(doc,/選擇跟注|就算跟注/);
    assert.ok(doc.includes(behind),step);
    const priceLabel=price===10||price===15?'全下到 ':'加到 ';
    assert.ok(cells(doc,priceLabel+price+'bb'));
  }
  const sb=visible(thirdText(path('11564','CO-SB','AA')));
  assert.equal(cells(sb,'跟注').at(-2),'0%');
  assert.doesNotMatch(sb,/沒有平跟選項/);
});

test('a rounded zero reach after opening is distinct from an omitted hand and from a pure fold',()=>{
  const step='CO-back',hand='72o';
  const n=nodes[index[11601][step]];
  assert.equal(n.mass[classes.indexOf(hand)],0);
  const doc=visible(thirdText(path('11601',step,hand)));
  assert.deepEqual(cells(doc,'棄牌'),['—','—','—']);
  assert.match(doc,/72o.+到達組數.+0/);
  assert.doesNotMatch(doc,/未收錄精確策略/);
  const cold=visible(thirdText(path('11601','cold-SB','TT')));
  assert.equal(cells(cold,'棄牌')[1],'100%');
  assert.doesNotMatch(cold,/到達組數.+0/);
});

test('equal-looking shove frequencies expose the hands leaving and entering the range',()=>{
  const route=path('8011','BTN-SB','all','opener','CO');
  const doc=visible(thirdText(route));
  assert.match(doc,/全下[^\n]*79\.91 組[^\n]*28\.30 組[^\n]*28\.89 組/);
  assert.match(doc,/99[^\n]*5\.76 組/);
  assert.doesNotMatch(doc,/組數的變化也包含前面/);
  assert.match(doc,/ATo[^\n]*6\.04 組/);
  const ret=visible(thirdText(path('11601','CO-back','KTo','model','9572')));
  assert.match(ret,/跟注[^\n]*188\.08 組[^\n]*88\.10 組[^\n]*3\.56 組/);
  assert.match(ret,/KTo[^\n]*2\.81 組/);
  assert.match(ret,/到達組數/);
});
