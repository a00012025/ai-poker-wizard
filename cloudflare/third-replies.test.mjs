import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import index from './study/third.json' with {type:'json'};
import {thirdIds,thirdLinks,thirdText} from './study/third.js';
import {connectReplies,replyPrice,replySteps} from './study/third-replies.js';
import {events} from './study/notation.js';

const path=(key,slot,...tail)=>['third',key,slot,'JTs',...tail.length?tail:['model']];
const visible=doc=>doc.replace(/\]\(https?:\/\/[^)]+\)/g,']');

test('the original 48 short-SB replies and published 180-left prices share the exact decisions',()=>{
  const links=thirdLinks();
  let count=0;
  for(const [key,slots] of Object.entries(index))for(const seat of ['UTG','CO','BTN']){
    const sb=nodes[slots[seat+'-SB']];
    if(sb?.depth!==10)continue;
    for(const role of ['BB','back']){
      const old=seat+'-'+role,route=path(key,seat+'-jam-'+role);
      const ids=thirdIds(route);
      if(key==='9524'&&!slots[old]){
        assert.deepEqual(ids,[]);
        assert.deepEqual(thirdIds(path(key,old)),[]);
        continue;
      }
      assert.equal(ids[0],slots[old],route.join('/'));
      assert.deepEqual(ids,thirdIds(path(key,old)));
      assert.ok(links.filter(x=>x.id===ids[0]).every(x=>x.path.includes('/'+old+'/')));
      assert.ok(thirdText(route).includes(nodes[ids[0]].url));
      count++;
    }
    assert.deepEqual(thirdIds(path(key,seat+'-catch')),[]);
  }
  const added=Object.keys(index[9524]??{}).filter(slot=>/^(UTG|CO|BTN)-(BB|back)$/.test(slot));
  assert.equal(count,48+added.length);
});

test('a short shove leaves the opener live until BB folds and only then quotes the call price',()=>{
  const bb=thirdText(path('11601','CO-jam-BB','model','8026'));
  assert.match(visible(bb),/沒有平跟選項.+全下到 15bb.+CO/);
  assert.doesNotMatch(visible(bb),/攤牌門檻|再補 9bb/);
  assert.ok(bb.includes('/third/11601/CO-back/JTs/model/8026'));
  const doc=thirdText(path('11601','CO-jam-back','model','8026'));
  assert.match(visible(doc),/CO [^。]+ 2bb.+再補 8bb.+22bb.+36\.36%/);
  assert.match(visible(doc),/籌碼.+ICM/);
  assert.ok(doc.includes('/third/8026/CO-back/JTs/model/11601'));
  assert.ok(doc.includes(nodes[index[11601]['CO-back']].url));
  assert.deepEqual(thirdIds(path('11601','CO-jam-BB','opener','UTG')),
    [index[11601]['CO-BB'],index[11601]['UTG-BB']]);
  assert.deepEqual(thirdIds(path('11601','CO-jam-back','opener','UTG')),[]);
});

test('an empty response points back to the player’s own prior decision, not BB’s fold',()=>{
  for(const key of ['11601','8026']){
    const first=nodes[index[key].CO];
    assert.equal(first.hands.JTs.freq[first.actions.findIndex(a=>a.code==='R2')],0);
    assert.equal(nodes[index[key]['CO-back']].hands.JTs,undefined);
  }
  const doc=thirdText(path('11601','CO-back','model','8026'));
  assert.match(visible(doc),/JTs.+到達組數.+0.+CO.+開到 2bb/);
  assert.equal(visible(doc).match(/到達組數[^。]*?為 0/g)?.length,1);
  assert.ok(doc.includes('/third/11601/CO/JTs/model/8026'));
});

test('a 9.9bb raise and a 10bb all-in cannot share the 10bb response',()=>{
  const doc=thirdText(path('11588','CO-SB','model','8026'));
  assert.match(doc,/\[SB 加到 9\.9bb[^\]]*BB\]\([^)]*\/11588\/CO-9\.9-BB\/JTs\/model\)/);
  assert.match(doc,/\[SB 全下到 10bb[^\]]*BB\]\([^)]*\/11588\/CO-BB\/JTs\/model\/8026\)/);
  assert.doesNotMatch(doc,/\[SB 加到 9\.9bb[^\]]*\]\([^)]*\/CO-BB\//);
});

test('every published line links only to a real next actor at the exact price, including tiny shoves',()=>{
  for(const [key,slots] of Object.entries(index))for(const seat of ['UTG','CO','BTN']){
    const sb=nodes[slots[seat+'-SB']],back=nodes[slots[seat+'-back']];
    if(sb?.depth===10)continue;
    for(const [source,role,actor] of [[sb,'-jam-BB','BB'],[back,'-catch','SB']]){
      const slot=seat+role,child='cold-'+key+'-'+slot;
      const jam=source?.actions.find(a=>a.code.startsWith('R')&&a.jam&&a.freq>0);
      if(!jam){
        // The 180-left price may be known before its continuation.
        assert.equal(nodes[slots.UTG].stage,'BUBBLE180PT');
        assert.equal(nodes[child],undefined);
        assert.equal(thirdText(path(key,slot)),null);
        continue;
      }
      const size=jam.code==='RAI'?source.depth:+jam.code.slice(1);
      const doc=thirdText(path(key,seat+(source===sb?'-SB':'-back')));
      const label=source.actor+' 全下到 '+size+'bb';
      if(!nodes[child]){
        assert.ok(doc.includes(label+' · '+actor+' 未收錄'),key+' '+slot);
        assert.equal(thirdText(path(key,slot)),null);
        continue;
      }
      assert.equal(thirdIds(path(key,slot))[0],child);
      assert.ok(doc.includes('['+label+' → '+actor+']('));
      assert.ok(doc.includes('/'+key+'/'+slot+'/JTs/model'));
      assert.equal(nodes[child].line[0],source.line[0]+'-'+jam.code);
      const last='cold-'+key+'-'+seat+'-jam-back';
      if(source===sb&&nodes[last])assert.equal(thirdIds(path(key,seat+'-jam-back'))[0],last);
    }
  }
});

// Isolated action histories for the unexported prices. No solver hand strategy
// or frequency for a missing decision is inferred from these fixtures.
function history(key,slot,actor,code,pot){
  const p=nodes[index[key][slot]];
  const n={actor,pot,positions:p.positions,stacks:p.stacks,depth:p.stacks[p.positions.indexOf(actor)],line:[p.line[0]+'-'+code]};
  return {n,moves:events(n)};
}

test('only matched chips count at showdown and SB has already paid the full 3bet',()=>{
  const refunded=history('17657','CO-SB','CO','R34-F',38);
  assert.deepEqual(replyPrice(refunded),{paid:2,cost:22,refund:10,final:50});
  const catchSB=history('17657','CO-back','SB','R24',31);
  assert.deepEqual(replyPrice(catchSB),{paid:5,cost:19,refund:0,final:50});
  const equal=history('7979','CO-back','SB','RAI',38);
  assert.deepEqual(replyPrice(equal),{paid:6,cost:24,refund:0,final:62});
  assert.equal(replyPrice(history('9370','CO-back','SB','R23.9',32.4)),null);
  assert.equal(replyPrice(history('17657','CO-SB','BB','R34',38)),null);
});

test('a missing, detached or wrongly priced parent cannot publish either of its descendants',()=>{
  const key='17657',slots=index[key],sb=slots['CO-SB'],back=slots['CO-back'];
  const id=slot=>'cold-17657-CO-'+slot;
  const entry=(part,actor,code,pot,parent)=>({
    ...history(key,'CO-'+part,actor,code,pot).n,
    mode:nodes[sb].mode,stage:nodes[sb].stage,gametype:nodes[sb].gametype,
    board:'',street:'preflop',parent,
  });
  const big=entry('SB','BB','R34',38,sb);
  // The fold edge is the sole metadata prerequisite to reach CO.
  const fold=nodes[slots['CO-BB']].actions.find(a=>a.code==='F');
  const last=entry('SB','CO','R34-F',38,id('jam-BB'));
  const catchSB=entry('back','SB','R24',31,back);
  function read(bb,final=last,catcher=catchSB,prior={}){
    const rows=new Map(['CO-SB','CO-BB','CO-back'].map(slot=>{
      const id=slots[slot],n=prior[slot]||nodes[id];
      return [slot,{slot,id,key,n,moves:events(n)}];
    }));
    connectReplies(rows,{[id('jam-BB')]:bb,[id('jam-back')]:final,[id('catch')]:catcher});
    return ['jam-BB','jam-back','catch'].map(s=>rows.get('CO-'+s)?.id);
  }
  const valid={...big,actions:[fold]};
  assert.deepEqual(read(valid),[id('jam-BB'),id('jam-back'),id('catch')]);
  for(const variant of [null,{parent:back},{line:['F-F-F-F-R2-F-R33.9']},{actor:'SB'},{stage:'PCT25'},
    {gametype:nodes[index[8011].CO].gametype},{stacks:nodes[index[8026].CO].stacks}]){
    assert.deepEqual(read(variant&&{...valid,...variant}),[undefined,undefined,id('catch')]);
  }
  assert.deepEqual(read({...valid,actions:[{...fold,freq:0}]}),[id('jam-BB'),undefined,id('catch')]);
  assert.deepEqual(read(valid,{...last,parent:sb},{...catchSB,line:[nodes[back].line[0]+'-R23.9']}),
    [id('jam-BB'),undefined,undefined]);
  assert.deepEqual(read(valid,last,catchSB,{'CO-back':{...nodes[back],parent:sb}}),
    [id('jam-BB'),id('jam-back'),undefined]);
});

test('a zero-weight shove, unknown weight and missing response remain three distinct states',()=>{
  const slot='CO-back',n=nodes[index[9370][slot]];
  const jam=n.actions.find(a=>a.jam);
  const show=actions=>replySteps({slot,n:{...n,actions},moves:events(n)},new Map())[0];
  assert.match(show(n.actions).title,/24bb.+未收錄/);
  assert.match(show([{...jam,freq:0}]).title,/頻率.+0/);
  assert.match(show([{...jam,freq:undefined}]).title,/頻率未提供/);
  assert.match(show(n.actions.filter(a=>a!==jam)).title,/沒有 4bet jam/);
});
