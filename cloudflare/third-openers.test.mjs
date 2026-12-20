import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import published from './study/third.json' with {type:'json'};
import {thirdIds,thirdLinks,thirdText} from './study/third.js';
import {connectReplies,replySteps} from './study/third-replies.js';
import {events} from './study/notation.js';

const path=(key,slot,...tail)=>['third',String(key),slot,'JTs',...tail.length?tail:['model']];
const early=['UTG+1','LJ','HJ'];
const seats=['UTG',...early,'CO','BTN'];
const defences=Object.keys(nodes).filter(id=>/^od-\d+-(UTG\+1|LJ|HJ)-SB$/.test(id));
const priced=(p,role)=>'fu-11588-'+p+'-R9.9-'+role;
const history=n=>events(n).map(e=>[e.seat,e.jam,e.code==='RAI'?'R'+n.stacks[n.positions.indexOf(e.seat)]:e.code]);

test('all three intervening seats reach the real 2bb SB defence without an extra table manifest',()=>{
  assert.equal(defences.length,45);
  const links=thirdLinks();
  for(const id of defences){
    const [,key,p]=id.split('-'),slot=p+'-SB',opener=published[key][p];
    const parts=path(key,slot);
    assert.equal(thirdIds(parts)[0],id,parts.join('/'));
    assert.equal(nodes[id].parent,opener);
    assert.equal(nodes[id].line[0].split('-')[seats.indexOf(p)],'R2');
    assert.deepEqual(thirdIds(path(key,slot,'opener','CO')),[id,published[key]['CO-SB']]);
    assert.equal(links.filter(x=>x.id===id).length,1);
    const doc=thirdText(parts);
    assert.ok(doc.includes(nodes[id].url)&&doc.includes('/third/'+key+'/'+p+'/JTs/model'));
    assert.ok(thirdText(path(key,p)).includes('/third/'+key+'/'+slot+'/JTs/model'));
    for(const role of ['BB','back']){
      const next='fu-'+key+'-'+p+'-'+role;
      const selected=thirdIds(path(key,p+'-'+role));
      if(!nodes[next]){
        assert.deepEqual(selected,[]);
        continue;
      }
      assert.equal(selected[0],next);
      const parent=role==='BB'?id:'fu-'+key+'-'+p+'-BB';
      assert.equal(nodes[next].parent,parent);
      assert.ok(thirdText(path(key,p+(role==='BB'?'-SB':'-BB'))).includes('/'+key+'/'+p+'-'+role+'/JTs/model'));
      if(selected[1])assert.deepEqual(history(nodes[next]),history(nodes[selected[1]]));
    }
  }
  // None of these positions may stand in for a missing PKO or FT decision.
  assert.deepEqual(thirdIds(path(17138,'UTG+1-SB')),[]);
  assert.deepEqual(thirdIds(path(17658,'HJ-SB')),[]);
});

test('9.9bb keeps all six independent histories, a 160-player stage and the last 0.1bb to play',()=>{
  const links=thirdLinks();
  for(const p of seats){
    const sb=p+'-SB',bb=p+'-9.9-BB',back=p+'-9.9-back';
    const other=p==='UTG+1'?'BTN':'UTG+1';
    for(const role of ['BB','back']){
      const id=priced(p,role),slot=p+'-9.9-'+role;
      assert.deepEqual(thirdIds(path(11588,slot)),[id]);
      assert.deepEqual(thirdIds(path(11588,slot,'model','8026')),[]);
      assert.equal(links.filter(l=>l.id===id).length,1);
    }
    assert.deepEqual(thirdIds(path(11588,bb,'opener',other)),[priced(p,'BB'),priced(other,'BB')]);
    // Returning to a different opening stack cannot make a matched stack comparison.
    assert.deepEqual(thirdIds(path(11588,back,'opener',other)),[]);
    const start=thirdText(path(11588,sb));
    assert.ok(start.includes('/11588/'+bb+'/JTs/model'));
    const big=thirdText(path(11588,bb));
    assert.ok(big.includes('/11588/'+back+'/JTs/model'));
    assert.ok(big.includes('/11588/'+sb+'/JTs/model/via-'+p+'-9.9'));
    assert.match(big,/剩 160 人/);
    assert.doesNotMatch(big,/決賽桌|攤牌門檻/);
    assert.match(big,/13\.9bb/);
    const last=thirdText(path(11588,back));
    assert.match(last,/7\.9bb.+21\.8bb.+0\.1bb/);
    assert.doesNotMatch(last,/攤牌門檻|跟完直接攤牌/);
    assert.ok(last.includes(nodes[priced(p,'back')].url));
    assert.ok(!last.includes('/11588/'+p+'-catch/'));
    assert.ok(!last.includes('/11588/'+p+'-BB/'));
  }
  const detail=thirdText(path(11588,'UTG+1-9.9-back'));
  assert.match(detail,/\| 跟注 \| 0\.55% \|/);
  assert.match(detail,/\| 全下到 10bb \| 99\.45% \|/);
  assert.ok(detail.includes('0.07871'));
  const branch=thirdText(path(11588,'UTG+1-SB','model','via-UTG+1-9.9'));
  assert.ok(branch.includes('/11588/UTG+1-9.9-BB/JTs/model'));
  assert.deepEqual(thirdIds(path(11588,'UTG+1-9.9-BB','model','via-UTG+1-jam')),[]);
});

test('a comparison reversed on a shared SB decision remembers which raise to follow',()=>{
  const a=path(11588,'UTG+1-SB','opener','LJ','via-UTG+1-9.9');
  const b=path(11588,'LJ-SB','opener','UTG+1','via-LJ-9.9');
  assert.ok(thirdText(a).includes('/study/'+b.join('/')));
  assert.ok(thirdText(b).includes('/study/'+a.join('/')));
  assert.deepEqual(thirdIds(a),['od-11588-UTG+1-SB','od-11588-LJ-SB']);
  assert.deepEqual(thirdIds(b),thirdIds(a).toReversed());
});

test('a supplemental price still requires the 2bb opening edge when SB was pre-indexed',()=>{
  const slots=published[11588],p='UTG',source=nodes[slots.UTG],sb=nodes[slots['UTG-SB']];
  function read(root,small){
    const data={[slots.UTG]:root,[slots['UTG-SB']]:small};
    for(const role of ['BB','back'])data[priced(p,role)]=nodes[priced(p,role)];
    const rows=new Map(['UTG','UTG-SB'].map(slot=>{
      const id=slots[slot],n=data[id];
      return [slot,{key:'11588',slot,id,n,moves:events(n)}];
    }));
    connectReplies(rows,data);
    return rows.get('UTG-9.9-back')?.id;
  }
  assert.equal(read(source,sb),priced(p,'back'));
  assert.equal(read({...source,actions:source.actions.map(a=>a.code==='R2'?{...a,freq:0}:a)},sb),undefined);
  assert.equal(read(source,{...sb,parent:slots.BTN}),undefined);
});

// Only metadata is available during first-paint selection. Replay a second
// open at an existing price without inventing a hand strategy for it.
function trace(key,p,children,replace={}){
  const id=published[key][p],small='od-'+key+'-'+p+'-SB';
  const source={[id]:nodes[id],[small]:nodes[small],...children,...replace};
  const meta=Object.fromEntries(Object.entries(source).map(([key,n])=>[key,new Proxy(n,{
    get(target,k){
      assert.ok(!['hands','mass','mixes','costs','grid','url'].includes(k),'deferred read: '+k);
      return target[k];
    },
  })]));
  const rows=new Map([[p,{key:String(key),slot:p,id,n:meta[id],moves:events(meta[id])}]]);
  connectReplies(rows,meta);
  return rows;
}

test('a supplemental standard line uses only the selected parent even alongside a near-all-in',()=>{
  for(const [key,p,other] of [[11588,'UTG+1','UTG'],[10237,'LJ','UTG'],[11594,'HJ','UTG']]){
    const small='od-'+key+'-'+p+'-SB';
    const [big,back]=['BB','back'].map(role=>nodes[published[key][other+'-'+role]]);
    const code=big.line[0].split('-').at(-1);
    assert.ok(nodes[small].actions.some(a=>a.code===code&&a.freq>0));
    const line=nodes[small].line[0]+'-'+code;
    const input={
      bb:{...big,line:[line,'',''],parent:small},
      later:{...back,line:[line+'-F','',''],parent:'bb',actor:p,depth:nodes[published[key][p]].depth},
    };
    if(key===11588)for(const role of ['BB','back'])input[priced(p,role)]=nodes[priced(p,role)];
    const rows=trace(key,p,input);
    assert.equal(rows.get(p+'-BB')?.id,'bb');
    assert.equal(rows.get(p+'-back')?.id,'later');
    const destinations=replySteps(rows.get(p+'-SB'),rows).map(s=>s.next?.id).filter(Boolean);
    if(key===11588){
      assert.equal(rows.get(p+'-jam-back')?.id,'later');
      assert.deepEqual(destinations,[priced(p,'BB'),'bb']);
    }else assert.deepEqual(destinations,['bb']);
  }
});

test('zero reach, an ambiguous alias, a detached fold or a 0.1bb mismatch never authorizes the next decision',()=>{
  const p='UTG+1',opening='t11588-UTG+1',small='od-11588-UTG+1-SB';
  const big=priced(p,'BB'),back=priced(p,'back');
  const input={[big]:nodes[big],[back]:nodes[back]};
  const read=change=>{
    const rows=trace(11588,p,input,change);
    return ['SB','9.9-BB','9.9-back'].map(k=>rows.get(p+'-'+k)?.id);
  };
  const off=(id,code)=>({...nodes[id],actions:nodes[id].actions.map(a=>a.code===code?{...a,freq:0}:a)});
  assert.deepEqual(read({}),[small,big,back]);
  assert.deepEqual(read({[opening]:off(opening,'R2')}),[undefined,undefined,undefined]);
  const between='od-11588-UTG+1-HJ';
  assert.deepEqual(read({[between]:off(between,'F')}),[undefined,undefined,undefined]);
  assert.deepEqual(read({[small]:{...nodes[small],parent:'t11588-UTG'}}),[undefined,undefined,undefined]);
  assert.deepEqual(read({[small]:off(small,'R9.9')}),[small,undefined,undefined]);
  assert.deepEqual(read({alias:nodes[big]}),[small,undefined,undefined]);
  for(const patch of [{actor:'SB'},{parent:opening},{stage:'FT'},{gametype:'another tree'},{depth:10},
    {pot:14},{line:['F-R2-F-F-F-F-R10','','']},{stacks:nodes['t10237-UTG'].stacks}]){
    assert.deepEqual(read({[big]:{...nodes[big],...patch}}),[small,undefined,undefined]);
  }
  for(const change of [{[big]:off(big,'F')},{[back]:{...nodes[back],actor:'UTG'}},
    {[back]:{...nodes[back],parent:small}},{[back]:{...nodes[back],pot:14}}]){
    assert.deepEqual(read(change),[small,big,undefined]);
  }
});
