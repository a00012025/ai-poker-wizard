import test from 'node:test';
import assert from 'node:assert/strict';
import nodes,{studySources} from './study/data.js';
import selected from './study/selected-flops.json' with {type:'json'};
import charts from './study/equity.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import {sliceStudy,applySlice} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';

// A single non-anchor family is not a new comparison table. Adding the
// original anchor later must not silently create 12 empty families either.
test('a selected four-bet flop never replaces a complete 13-board series',async t=>{
  const add=(id,from)=>{
    selected[id]=nodes[id]={...nodes[from],parent:'separate-path'};
    charts[id]={...charts[from]};
    t.after(()=>{delete selected[id];delete nodes[id];delete charts[id];});
  };
  add('extra-7d6c5c','f80-co-btn-7d6c5c');
  for(const anchor of [false,true]){
    if(anchor)add('extra-Ad6s2h','f80-co-btn-Ad6s2h');
    const {familyCompare,familySpots}=await import('./study/family-compare.js?selected-'+anchor);
    const state=familyCompare({spot:'f80-co-btn',family:'run',role:'oop'});
    assert.equal(state.current.id,'f80-co-btn-7d6c5c');
    assert.ok(!familySpots.some(s=>s.id==='extra'));
    assert.equal(state.bySpot.length,12);
    assert.equal(state.byFamily.length,13);
    assert.equal(familyCompare({spot:'extra'}),null);
  }
});

test('the additional source uses one lazy decision slice per line and physical board',()=>{
  assert.ok(studySources.includes(selected));
  // Exercise the same transport before the first custom set is published.
  const ids=Object.keys(selected).length?Object.keys(selected):[
    'f80-co-btn-Ad6s2h','f80-co-btn-Ad6s2h-X','f80-co-btn-7d6c5c','f80-lj-sb-7d6c5c'
  ];
  const rows=table=>Object.fromEntries(ids.map(id=>[id,table[id]]));
  const source={'selected-flops.json':rows(nodes),'equity.json':rows(charts),
    'deals.json':rows(deals),'suit-decisions.json':rows(suits)};
  const {data,index,chunks}=sliceStudy(source);
  const part=name=>unpackStudy(data.slice(...index[name]));
  assert.deepEqual(part('meta')['selected-flops.json'],{});
  const byBoard=id=>[nodes[id].depth,nodes[id].line[0],nodes[id].board].join('/');
  for(const id of ids){
    assert.match(chunks[id],/^b-/);
    const state=part('meta-boards');
    assert.equal(state['selected-flops.json'][id].hands,undefined);
    assert.equal(state['suit-decisions.json'][id],undefined);
    applySlice(state,part(chunks[id]));
    for(const peer of ids){
      const same=byBoard(id)===byBoard(peer);
      assert.equal(chunks[peer]===chunks[id],same);
      assert.deepEqual(state['selected-flops.json'][peer].hands,same?nodes[peer].hands:undefined);
      assert.deepEqual(state['suit-decisions.json'][peer],same?suits[peer]:undefined);
      assert.deepEqual(state['deals.json'][peer],same?deals[peer]:undefined);
    }
  }
});


// A spot may exist without the IP continuation. Its own matrix, exact
// hand weights, parent link and suit-specific curve must remain usable.
test('the active player and reachable hand agree in the grid, Markdown and chart',async()=>{
  const {studyText}=await import('./study/documents.js');
  const {postGrid}=await import('./study/post-grid.js');
  const {suitDecisions}=await import('./study/suit-decisions.js');
  const {jointDeal}=await import('./study/deal-mass.js');
  const published=Object.keys(selected);
  for(const id of published.length?published:['f80-lj-sb-Ad6s2h','f80-lj-sb-Ad6s2h-X']){
    const n=nodes[id];
    assert.deepEqual(n.line,charts[id].line);
    if(n.line[1])assert.equal(n.line[1],'X');
    const hand=n.hands.QQ?'QQ':Object.keys(n.hands)[0];
    const cells=postGrid(n,hand,hand[0]);
    const detail=studyText('/study/spot/'+id+'/'+hand);
    const count=Object.keys(n.hands).length;
    assert.equal(cells.match(/data-hand=/g).length,count);
    assert.equal((cells.match(/data-absent/g)||[]).length,169-count);
    assert.ok(detail.includes('/study/spot/'+n.parent+'.md)'));
    assert.ok(detail.includes(n.url));
    const seats=jointDeal(id),side=seats.findIndex(s=>s.pos===n.actor);
    const combos=suitDecisions(id,hand);
    assert.ok(combos.length>0);
    assert.ok(Math.abs(combos.reduce((sum,row)=>sum+row.reach,0)-n.hands[hand].reach)<.0000051);
    const path='/study/equity/'+id+'/'+hand+'/80/curve/'+side+'/'+combos[0].combo;
    assert.ok(detail.includes(path+'.md)'),id);
    assert.ok(studyText(path).includes(n.url),id);
  }
});
