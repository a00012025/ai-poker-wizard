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
  const ids=Object.keys(selected);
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
  for(const id of Object.keys(selected)){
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

test('the four public examples reproduce the same HU decisions and only two playable IP charts',async()=>{
  const {studyText}=await import('./study/documents.js');
  const {distribution}=await import('./study/report-outliers.js');
  const {reportFor}=await import('./study/links.js');
  const {suitDecisions}=await import('./study/suit-decisions.js');
  const {jointDeal}=await import('./study/deal-mass.js');
  for(const [id,family,mark,thin] of [
    ['f80-hj-co-Qh8d7h','king','low'],
    ['f80-hj-co-Kh8d7h','king','matched',14],
    ['f80-lj-btn-9h8d7h','run','low'],
    ['f80-lj-btn-AhKhQd','run','high',9],
  ]){
    const n=selected[id],ip=id+'-X';
    const report=reportFor(n.parent);
    const {item}=distribution(report,'oop',family,mark);
    assert.equal(item.board,n.board);
    assert.equal(report.line,n.line[0]);
    assert.equal(report.potBb,n.pot);
    assert.equal(report.oop.actor,n.actor);
    assert.equal(charts[id]?.board,n.board,id);
    const seats=jointDeal(id);
    assert.ok(Math.abs(100*seats[1].equity-item.eq)<.0051,id);
    const check=n.actions.findIndex(a=>a.code==='X');
    assert.ok(n.actions[check].freq>0);
    assert.ok(Math.abs(100*(1-n.actions[check].freq)-item.bet)<.0051);
    const projected=suitDecisions(id).map(row=>row.reach*row.freq[check]);
    if(thin){
      // A very small check fraction does not turn the missing continuation
      // into a zero-frequency strategy for the player in position.
      assert.equal(projected.filter(x=>x>0).length,thin);
      assert.ok(Math.max(...projected)<.005);
      for(const table of [nodes,charts,suits,deals])assert.ok(!Object.hasOwn(table,ip));
      assert.equal(studyText('/study/spot/'+ip),null);
      assert.equal(studyText('/study/equity/'+ip+'/QQ/80'),null);
    }else{
      assert.ok(Math.max(...projected)>.005);
      assert.equal(selected[ip].parent,id);
      assert.equal(selected[ip].actor,report.ip.actor);
      assert.deepEqual(charts[ip].line,[report.line,'X','']);
      const freq=selected[ip].actions.find(a=>a.code==='X').freq;
      assert.ok(Math.abs(100*(1-freq)-item.other)<.001);
      assert.ok(studyText('/study/spot/'+ip+'/QQ').includes('/study/spot/'+id+'.md'));
    }
  }
});

test('the four direct bets and two bets after a check lead to the priced responder and back',async()=>{
  const {studyText}=await import('./study/documents.js');
  const {replyFlow}=await import('./study/reply-flow.js');
  const {suitDecision}=await import('./study/suit-decisions.js');
  const {jointDeal}=await import('./study/deal-mass.js');
  for(const [id,code,bettor,actor,combo] of [
    ['f80-hj-co-Qh8d7h','R11.5','HJ','CO','KsKc'],
    ['f80-hj-co-Kh8d7h','R11.5','HJ','CO','AhAc'],
    ['f80-lj-btn-9h8d7h','R11.1','LJ','BTN','AdAc'],
    ['f80-lj-btn-AhKhQd','R11.1','LJ','BTN','KdKc'],
    ['f80-hj-co-Qh8d7h-X','R4.6','CO','HJ','AhAc'],
    ['f80-lj-btn-9h8d7h-X','R4.45','BTN','LJ','AhAd'],
  ]){
    const from=selected[id],child=id+'-vs-'+code.replace('.','p'),n=nodes[child];
    assert.equal(n?.actor,actor,child);
    assert.equal(n.parent,id);
    assert.equal(n.board,from.board);
    assert.deepEqual(n.line,[from.line[0],[from.line[1],code].filter(Boolean).join('-'),'']);
    assert.equal(+(n.pot-from.pot).toFixed(2),Number(code.slice(1)));

    // The bettor takes a fraction of the starting hand into the bet.
    // The responder's unconditioned reach is unchanged until they act.
    const seats=jointDeal(child),side=seats.findIndex(p=>p.pos===bettor);
    const row=seats[side].rows.find(r=>r.combo===combo);
    const hand=suitDecision(id,combo),rate=hand.freq[from.actions.findIndex(a=>a.code===code)];
    assert.ok(Math.abs(row.reach-hand.reach*rate)<.0000051);
    const range=p=>new Map(p.rows.map(r=>[r.combo,r.reach]));
    assert.deepEqual(range(seats[1-side]),range(jointDeal(id)[1-side]));

    const flow=replyFlow(id,bettor,combo,child);
    assert.equal(flow.actor,actor);
    assert.equal(flow.rate,rate);
    assert.equal(flow.runouts,990);
    // The published action columns are rounded separately. LJ's QhQc and
    // QsQh on 987 sum to .99999. Account for their actual residual rather
    // than dropping those combos or relaxing the mass tolerance.
    const residual=seats[1-side].rows.reduce((sum,r)=>{
      if(r.combo.includes(combo.slice(0,2))||r.combo.includes(combo.slice(2)))return sum;
      const response=suitDecision(child,r.combo);
      return response?sum+r.reach*(response.freq.reduce((a,b)=>a+b,0)-1):sum;
    },0);
    assert.ok(Math.abs(flow.total.mass-row.available-residual)<.000001,child);
    assert.ok(Math.abs(flow.total.equity-row.equity)<.0000055,child);

    const trail='/'+row.key+'/80/curve/'+side+'/'+combo;
    const link='/study/equity/'+id+trail+'/'+child;
    const next='/study/equity/'+child+trail;
    const doc=studyText(link);
    assert.ok(doc.includes(next+'.md)'));
    assert.ok(doc.includes(actor+' 的回應'));
    assert.ok(studyText(next).includes(link+'.md)'));
    assert.ok(studyText('/study/spot/'+child).includes('/study/spot/'+id+'.md)'));
  }
});

test('a king or a nine on the board removes one suited K9, and no branch can create Q9s',async()=>{
  const {jointDeal}=await import('./study/deal-mass.js');
  for(const [id,seat,total,hearts] of [
    ['f80-hj-co-Qh8d7h-vs-R11p5','CO',1.744,true],
    ['f80-hj-co-Kh8d7h-vs-R11p5','CO',1.308,false],
    ['f80-hj-co-Qh8d7h-X-vs-R4p6','HJ',.686014,true],
    ['f80-lj-btn-9h8d7h-vs-R11p1','BTN',0,false],
    ['f80-lj-btn-AhKhQd-vs-R11p1','BTN',0,false],
    ['f80-lj-btn-9h8d7h-X-vs-R4p45','LJ',1.399584,false],
  ]){
    const players=jointDeal(id);
    assert.equal(players.length,2,id);
    const rows=players.find(p=>p.pos===seat).rows.filter(r=>r.key==='K9s');
    assert.equal(rows.some(r=>r.combo==='Kh9h'),hearts);
    assert.ok(Math.abs(rows.reduce((sum,r)=>sum+r.reach,0)-total)<.0000005,id);
    // jointDeal retains even combos below the 0.5% display cutoff.
    assert.ok(players.every(p=>!p.rows.some(r=>r.key==='Q9s')),id);
  }
});
