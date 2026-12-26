import assert from "node:assert/strict";
import test from "node:test";
import nodes from "./study/data.js";
import {versus,share} from "./study/ranges.js";

test("BB facing a BTN open uses its actual range, not the original raiser's",()=>{
  const node=nodes[versus(30,"BTN","BB","2")];
  assert.equal(node.actor,"BB");
  assert.ok(Math.abs(share(node,'shove')-11.6182)<.01);
  assert.ok(Math.abs(share(node,'raise')-7.0175)<.01);
  assert.ok(Math.abs(share(node,'flat')-65.8649)<.01);
});
test("the initial raiser responds to a 3bet and the other player responds to a 4bet",()=>{
  assert.equal(nodes[versus(30,"UTG","CO","3")].actor,"UTG");
  assert.equal(nodes[versus(50,"UTG","LJ","4")].actor,"LJ");
  assert.equal(versus(30,"UTG","CO","4"),undefined);
});
test("10bb distinguishes a minraise from an open jam even for BB",()=>{
  assert.equal(nodes[versus(10,'BTN','BB','2')]?.line[0],'F-F-F-F-F-R2-F');
  assert.equal(nodes[versus(10,'BTN','BB','2jam')]?.line[0],'F-F-F-F-F-RAI-F');
  assert.equal(nodes[versus(10,'BTN','SB','2jam')]?.actor,'SB');
  assert.equal(versus(30,'BTN','BB','2jam'),undefined);
});

test("opening from LJ with 10bb can face a small blind 3bet jam",()=>{
  assert.equal(nodes[versus(10,'LJ','SB','3jam')]?.line[0],"F-F-R2-F-F-F-RAI-F");
});

test('new reraises remain separate by seat, number of raises and all-in status',async()=>{
  const {pairText,alternatives}=await import('./study/ranges.js');
  for(const [depth,opener,defender,level,id] of [
    [6,'BTN','BB','3jam','br-d6-BTN-BB-2-RAI'],
    [40,'BTN','SB','3','br-d40-BTN-SB-2-R8.6-F'],
    [40,'BTN','BB','3','br-c40-BB-BTN-R9.2'],
    [40,'SB','BB','4','br-c40-SB-R3.5-R9-R17'],
    [40,'SB','BB','4jam','br-c40-SB-R3.5-R9-RAI'],
  ]){
    assert.equal(versus(depth,opener,defender,level),id);
    const path=['pair',String(depth),opener,defender,level,'defender','flat','AA'];
    assert.ok(pairText(path).includes('/spot/'+id+'/AA.md'));
    assert.equal(pairText([...path,'c30-BB-BTN']),null);
  }
  const others=alternatives({depth:40,opener:'BTN',defender:'BB',level:'3',axis:'defender'});
  assert.ok(others.includes('br-d40-BTN-SB-2-R8.6-F'));
  assert.equal(share(nodes[versus(6,'BTN','BB','3jam')],'flat'),100);
});

test('the two 40bb HJ versus BB 3bet sizes retain separate strategies and reciprocal links',async()=>{
  const {pairText,pairAnalysis,pairPreset}=await import('./study/ranges.js');
  const path='pair/40/HJ/BB/3/opener/flat/AA'.split('/');
  const small='br-c40-BB-HJ-R9.3',large='br-c40-BB-HJ-R14';
  for(const [id,other,size,call] of [[small,large,'14bb',45.08],[large,small,'9.3bb',15.66]]){
    const parts=id===small?path:[...path,id];
    const text=pairText(parts);
    const link=text.split('\n').find(line=>line.includes('/'+path.join('/')+'/'+other+'.md'));
    assert.ok(link?.includes(size)&&!link.includes('2.3bb'),link);
    assert.ok(text.includes('/spot/'+id+'/AA.md'));
    const current=pairAnalysis(pairPreset(parts)).rows.find(r=>r.key==='HJ');
    assert.equal(current.id,id);
    assert.equal(+current.rates.flat.toFixed(2),call);
  }
});

test('multiple raises below the effective stack keep distinct paths without replacing the jam',async()=>{
  const {buildPreflopIndex}=await import('./study/preflop-index.js');
  const original=nodes['d30-UTG-CO-3'];
  const facing=price=>({...original,line:['R2.1-F-F-F-'+price+'-F-F-F','','']});
  const {pairIds}=buildPreflopIndex({
    old:original,'br-large':facing('R29.9'),'br-all':facing('R30'),
    single:{...original,gametype:'MTTGeneral_8m'},post:{...original,board:'Ks7s2s'},
  });
  assert.deepEqual(pairIds(30,'UTG','CO','3'),['old','br-large']);
  assert.deepEqual(pairIds(30,'UTG','CO','3jam'),['br-all']);
});

test('every available first-in raise from UTG through BTN has the subsequent seats represented',async()=>{
  const {seats}=await import('./study/pair-grid.js');
  const {depths}=await import('./study/ladder.js');
  const absent=[];
  for(const d of depths)for(const [i,p] of seats.slice(0,-2).entries()){
    const n=nodes['c'+d+'-'+p];
    for(const level of ['2','2jam']){
      if(!n.actions.some(a=>a.code.startsWith('R')&&a.freq>0&&a.jam===level.endsWith('jam')))continue;
      for(const seat of seats.slice(i+1)){
        const id=versus(d,p,seat,level);
        if(!id)absent.push([d,p,seat,level]);
        else assert.equal(nodes[id].actor,seat);
      }
    }
  }
  assert.deepEqual(absent,[]);
});

test("keep 30bb and the defender fixed while changing the opening range",async()=>{
  const {alternatives}=await import('./study/ranges.js');
  const state={depth:30,opener:'CO',defender:'SB',level:'2',axis:'opener'};
  const list=alternatives(state);
  assert.deepEqual(list.map(id=>nodes[id].actor),Array(5).fill('SB'));
  assert.ok(list.includes('d30-UTG-SB-2')&&!list.includes('d30-CO-SB-2'));
  assert.ok(alternatives({...state,axis:'defender'}).includes('c30-BB-CO'));
  assert.ok(alternatives({...state,axis:'depth'}).includes('d20-CO-SB-2'));
});

test('the small blind policy follows the selected tree at the 7bb to 8bb boundary',async()=>{
  const {pairText}=await import('./study/ranges.js');
  for(const depth of ['2','7','8']){
    const text=pairText(['pair',depth,'BTN','BB','2jam','depth','flat','AA']);
    assert.match(text,depth==='8'?/SB 可 limp/:/SB 只能全下或棄牌/);
  }
});

test('collapsed labels keep all position pairs and missing data readable to assistive technology',async()=>{
  const {matrix}=await import('./study/pair-grid.js');
  const html=matrix({opener:'CO',defender:'SB'},(opener,defender)=>defender==='BB'?null:opener==='CO'?100:0,'直接推');
  assert.equal((html.match(/data-pair=/g)||[]).length,28);
  for(const label of ['CO vs SB · 直接推 100%','UTG vs BTN · 直接推 0%','BTN vs BB · 未收錄']){
    assert.ok(html.includes('aria-label="'+label+'"'));
    assert.ok(html.includes('title="'+label+'"'));
  }
  assert.ok(html.includes('data-labels'));
});

test('jam, call and raise maps use distinct action palettes while keeping the highest band legible',async()=>{
  const {matrix}=await import('./study/pair-grid.js');
  const tones=['jam','call','raise','fold','eq'].map(tone=>{
    const html=matrix({opener:'UTG',defender:'BB'},()=>100,'頻率',tone);
    const high=html.match(/background:(#[0-9a-f]{6});color:white/);
    assert.ok(high,tone);
    const [r,g,b]=high[1].slice(1).match(/../g).map(hex=>parseInt(hex,16)/255).map(x=>((x+.055)/1.055)**2.4);
    assert.ok(1.05/(.05+.2126*r+.7152*g+.0722*b)>4.5,tone);
    return high[1];
  });
  assert.equal(new Set(tones).size,5);
});

test('rare non-jam branches keep the 0.04-combo denominator before comparing a 100% response',async()=>{
  const {pairText,pairAnalysis,pairPreset}=await import('./study/ranges.js');
  const {extraText}=await import('./study/extra.js');
  const path='pair/17/UTG/BTN/4jam/defender/flat/KK'.split('/');
  const insight=pairAnalysis(pairPreset(path));
  assert.ok(insight.caution?.includes('0.0027%')&&insight.caution.includes('0.04'));
  assert.ok(!insight.combo);
  const md=pairText(path);
  assert.ok(md.indexOf('0.04 組')>=0&&md.indexOf('0.04 組')<md.indexOf('| 開池'));
  assert.match(extraText(['extra','b','bc30-C-R6','AA']),/只用到當時範圍/);
  assert.ok(!pairAnalysis({...pairPreset(path),depth:30,level:'2'}).caution);
});

test('the same 40bb hand sees the cost of calling both BB sizes, then the changed cost to call a four-bet jam',async()=>{
  const {pairText}=await import('./study/ranges.js');
  const {sizeComparison}=await import('./study/size-response.js');
  const {pairIds}=await import('./study/preflop-index.js');
  for(const [level,cost,rates,price] of [['3',[7,11.7],[74,36.5],[45.1,15.7]],['4jam',[30.7,26],[100,100],[50.5,70.1]]]){
    const ids=pairIds(40,'HJ','BB',level);
    const comparison=sizeComparison(ids,'99');
    assert.deepEqual(comparison.rows.map(x=>x.call),cost);
    assert.deepEqual(comparison.rows.map(x=>x.hand.flat),rates);
    assert.deepEqual(comparison.rows.map(x=>+x.range.flat.toFixed(1)),price);
    const md=pairText(['pair','40','HJ','BB',level,'opener','flat','99']);
    assert.ok(md.includes('9.3bb')&&md.includes('14bb'));
    for(const n of cost)assert.match(md,new RegExp('補 '+n+'bb'));
    assert.match(md,/three-hijack-sizes/);
    if(level==='3')assert.ok(md.includes('0.001bb')&&md.includes('收斂'));
    assert.ok(!/undefined|NaN/.test(md));
  }
  assert.equal(sizeComparison(pairIds(30,'CO','SB','2'),'99'),null);
  assert.ok(sizeComparison(pairIds(40,'HJ','BB','4jam'),'72o').rows.every(x=>x.hand===null));
});

test('when no one else is left, the original opener faces a five-bet and BB can face a six-bet jam',async()=>{
  const {buildPreflopIndex}=await import('./study/preflop-index.js');
  const n=nodes['br-c100-BB-HJ-R11.5-R24'];
  const reply=(actor,line)=>({...n,actor,line:[n.line[0]+'-'+line,'','']});
  const {pairIds}=buildPreflopIndex({
    five:reply('HJ','R40'),jam:reply('HJ','RAI'),
    six:reply('BB','R40-RAI'),wrong:reply('BB','R40')
  });
  assert.deepEqual(pairIds(100,'HJ','BB','5'),['five']);
  assert.deepEqual(pairIds(100,'HJ','BB','5jam'),['jam']);
  assert.deepEqual(pairIds(100,'HJ','BB','6jam'),['six']);
});
