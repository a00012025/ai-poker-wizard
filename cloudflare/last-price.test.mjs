import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {events,boardText} from './study/notation.js';
import {handClass} from './study/hand-classes.js';
import {articleText} from './study/documents.js';
import {lastPriceTopics} from './study/content/preflop/last-price-topics.js';

const list=lastPriceTopics.flatMap(t=>t.list);
const read=slug=>{
  const lesson=list.find(l=>l.id==='last-price-'+slug);
  assert.ok(lesson,slug);
  return lesson.sections.map(s=>s.chart.rows.map(([,v])=>v));
};

test('each of 116 4bet responses replays a real 3bet, respects posted blinds, and exposes the same amounts in the reading version',()=>{
  const seen=new Set();
  for(const chapter of lastPriceTopics)for(const l of chapter.list){
    const md=articleText({lesson:l,chapter,related:[]});
    assert.ok(l.intro.includes(boardText(l.holding))&&handClass(l.holding)===l.focus,l.id);
    for(const id of l.nodeIds){
      const n=nodes[id],h=l.focusByNode?.[id]??l.focus;
      assert.ok(n.hands[h]?.reach>0&&md.includes('/spot/'+id),l.id+' '+id+' '+h);
      const acts=events(n).filter(a=>a.code!=='F');
      if(acts.length!==3)continue;
      const [o,r,a]=acts;
      assert.equal(o.seat,a.seat);
      assert.equal(n.actor,r.seat);
      const value=action=>action.code==='RAI'?n.depth:Number(action.code.slice(1));
      const dead={SB:2,BB:1.5}[n.actor]??2.5;
      assert.equal(n.pot,+(value(a)+value(r)+dead).toFixed(1),id);
      assert.ok(n.stacks.every(x=>x===n.depth)&&n.mode==='ChipEV',id);
      seen.add(n.depth+'/'+o.seat+r.seat+(a.code==='RAI'?'':'*'));
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart?.after<paragraphs.length&&md.includes(chart.label)&&md.includes(chart.insight),l.id);
      for(const [k,v] of chart.rows)assert.ok(Number.isFinite(v)&&md.includes(k)&&md.includes(+v.toFixed(5)+chart.unit),l.id+' '+k);
    }
  }
  // A star identifies an opener who reraised without going all-in.
  const expected={
    17:'BTNBB COBB UTGSB UTGBB',
    20:'HJCO HJSB HJBB LJBTN LJCO LJHJ LJSB LJBB UTGBTN UTGCO UTGHJ UTGLJ UTGBB UTG+1BTN UTG+1CO UTG+1HJ UTG+1LJ UTG+1SB UTG+1BB',
    25:'LJBTN LJBB UTG+1BB',
    30:'BTNSB COBB HJBB LJCO LJHJ LJBB UTGHJ UTGLJ UTGUTG+1 UTGBB UTG+1BTN UTG+1CO UTG+1HJ UTG+1SB UTG+1BB',
    35:'COBB HJBTN HJBB UTGBB UTG+1BB',
    40:'BTNBB COBTN HJBTN HJBTN* UTGBB UTG+1BB',
    50:'BTNSB BTNBB* COSB COBB HJSB HJBB LJCO LJHJ UTGCO UTGHJ UTGLJ UTGSB UTGBB UTG+1BTN UTG+1CO UTG+1HJ UTG+1LJ UTG+1SB UTG+1BB',
    60:'BTNBB COSB COSB* COBB UTGBTN UTGBTN* UTGSB* UTGBB UTG+1BTN UTG+1CO UTG+1BB',
    80:'BTNSB COBB HJBB LJBTN LJCO LJHJ LJSB LJBB UTGBTN UTGCO UTGHJ UTGSB UTGUTG+1 UTGBB UTG+1BTN UTG+1CO UTG+1HJ UTG+1LJ UTG+1BB',
    100:'BTNSB BTNBB COBTN COSB HJSB HJBB LJBTN LJCO LJSB LJBB UTGCO UTGSB UTGBB UTG+1HJ* UTG+1BB',
  };
  const lines=Object.entries(expected).flatMap(([d,v])=>v.split(' ').map(k=>d+'/'+k));
  assert.equal(lines.length,116);
  assert.deepEqual(lines.filter(k=>!seen.has(k)),[]);
});

test('17bb 55 pays the same 11.5bb against UTG but the final pot differs when the small blind plays',()=>{
  const c=read('fives');
  assert.deepEqual(c[0],[31.94,32.39,30.99,30.99]);
  assert.deepEqual(c[1],[1.349,2.095,3.477,3.626]);
  assert.deepEqual(c[2],[42.918,24.45,24.72,23.508]);
  assert.deepEqual(c[3],[.036,.036,2.184,2.46]);
});
test('A9s in 8 equal price games reaches BTN with very little weight, even when the last response calls always',()=>{
  const c=read('nine');
  assert.deepEqual(c[0],[2.64,4,.064,.024,4,1.104,.664,.024]);
  assert.deepEqual(c[1],[-1.401,-1.353,-.457,-.108,-1.352,-.829,-.24,-.003]);
  assert.deepEqual(c[2],[0,.735,3.21,5.145,.918,1.335,3.105,4.56]);
});
test('a 0.024 combo path at BTN gets its own price while CO versus HJ uses the listed ATo decision',()=>{
  const c=read('one-hand');
  assert.deepEqual(c[0],[24.5,7,.5]);
  assert.deepEqual(c[1],[-.111,-.01,.261]);
  assert.deepEqual(c[2],[0,85.71,100]);
  assert.deepEqual(c[3],[-.704,-.344,-.031]);
});
test('the BB gets a better pot-odds price than SB but not the same remainder of HJ hands',()=>{
  const c=read('nine-off');
  assert.deepEqual(c[0],[34.52,34.52,34.52,33.73,33.73,33.73,33.73]);
  assert.deepEqual(c[1],[-.841,-.629,-.009,-1.141,-1.355,-1.296,-.276]);
  assert.deepEqual(c[2],[27.87,33.075,41.982,19.575,21.57,28.275,35.448]);
});
test('25bb A9o is often raised against UTG+1 but does not pass the last price',()=>{
  const c=read('quarter');
  assert.deepEqual(c[0],[33.4,33.79,36]);
  assert.deepEqual(c[1],[44,12,15.5]);
  assert.deepEqual(c[2],[-1.111,-.834,-1.408]);
});
test('25bb starts with the actual 2.1bb open and not the 2bb short-stack price',()=>{
  const lesson=list.find(l=>l.id==='last-price-quarter');
  const open=events(nodes[lesson.nodeIds[0]]).find(a=>a.code!=='F');
  assert.equal(lesson.intro.match(/開到 ([\d.]+)bb/)[1],open.code.slice(1));
});
test('30bb 88 can call more often than 99 despite identical final prices',()=>{
  const c=read('eights');
  assert.deepEqual(c[0],[84.09,19.5,57.61,35.58,71.11,99.19]);
  assert.deepEqual(c[1],[.003,0,.002,.002,.226,1.096,.142,.918]);
  assert.deepEqual(c[2],[0,.001,.008,.762,1.213,2.47,1.148,2.869]);
});
test('the blind JJ example holds the hand still and changes the opener, including CO and BTN',()=>{
  const c=read('jacks');
  assert.deepEqual(c[0],[35.45,35.45,35.45,35.45,35.45,36.29,36.29]);
  assert.deepEqual(c[1],[5.979,7.497,9.088,11.026,13.086,10.96,14.654]);
});
test('35 and 40bb BBs compare AQo with 99, counting the reachable overpair exceptions',()=>{
  const c=read('big-queen');
  assert.deepEqual(c[0],[-2.346,-.236,3.602,6.991,-4.831,-1.022,11.271]);
  assert.deepEqual(c[1],[2.451,4.273,10.242,9.898,2.394,3.274,11.698]);
});
test('facing the second HJ price changes the meaning of a 40bb BTN call',()=>{
  const c=read('button-jack');
  assert.deepEqual(c[0],[-.004,-.003,.119]);
  assert.deepEqual(c[1],[.798,.587,1.928]);
  assert.deepEqual(c[2],[0,-.798,.749,-.007,.701,.656,4.136,4.137]);
});

test('the 50bb pair comparison keeps a fixed threshold but changes AK and larger pair weights',()=>{
  const c=read('sevens');
  assert.deepEqual(c[0],[-.034,-.074,-.102,-.077,-.117,-.075,-.021,-.036,-.011]);
  assert.deepEqual(c[1],[.008,.006,-.026,.007,.008,.037,.183,.016,.065]);
  assert.deepEqual(c[2],[10.392,8.472,7.824,10.2,9.36,7.98,6.9,10.824,9.84]);
});
test('50bb blind AQo is not a call against early opens even if it removes aces and queens',()=>{
  const c=read('queen-blind');
  assert.deepEqual(c[0],[-11.858,-8.762,-.002,3.825,6.103,-12.528,-12.29,-1.244,1.963]);
  assert.deepEqual(c[1],[14.712,15.345,14.61,13.506,15,15.282,18.255,15.675,13.584]);
  assert.deepEqual(c[2],[-.008,.01,2.331,6.239,11.196,2.153,1.022,2.444,4.333]);
});
test('60bb pair reconstruction can reverse a marginal call when prior folds are ignored',()=>{
  const c=read('sixes');
  assert.deepEqual(c[0],[.06,.18,.636]);
  assert.deepEqual(c[1],[.184,.944,-.157]);
  assert.deepEqual(c[2],[6.144,8.52,7.5]);
  assert.deepEqual(c[3],[44.35,44.9,43.71]);
  assert.deepEqual(c[4],[43.01,43.63,42.73]);
});
test('60bb AQo call at BB is close only against CO, and CO versus SB has a different price',()=>{
  const c=read('sixty-ace');
  assert.deepEqual(c[0],[-16.66,-16.458,-.004,5.343,1.209]);
  assert.deepEqual(c[1],[5.055,5.719,19.65,20.984,13.919]);
  assert.deepEqual(c[2],[-16.406,-16.147,-4.28,-.139,-1.735]);
});
test('extremely rare non-all-in 4bets differ by three orders of magnitude and still allow calls with 87s',()=>{
  const c=read('connectors');
  assert.deepEqual(c[0],[.0106,.2987,.0195,15.8106]);
  assert.deepEqual(c[1],[1.034,.012,.046,.29]);
  assert.deepEqual(c[2],[.763,.045,.308,.318]);
  assert.deepEqual(c[3],[-1.244,-3.828,-3.429,-2.283]);
});

test('the UTG opener can really flat all AA against a 9.8bb BB 3bet and this price offers no smaller 4bet',()=>{
  const l=list.find(l=>l.id==='last-price-queen-blind');
  const id='d50-UTG-BB-3';
  assert.ok(l?.nodeIds.includes(id));
  assert.equal(l.focusByNode[id],'AA');
  assert.deepEqual(nodes[id].actions.map(a=>a.code),['F','C','RAI']);
  assert.deepEqual(nodes[id].hands.AA.freq,[0,1,0]);
});

test('TT follows the exact UTG shove weights and wins more than QQ against the same 8bb 3bet price',()=>{
  const c=read('higher');
  assert.deepEqual(c[0],[.252,.269,.188,.338,.268]);
  assert.deepEqual(c[1],[.002,.002,.007,.193,.002]);
  assert.deepEqual(c[2],[6.24,6.36,4.32,3.24,3.6]);
  assert.deepEqual(c[3],[2.82,2.82,1.95,1.41,1.41]);
  assert.deepEqual(c.at(-1),[.478,.751,.869,1.086,-.214]);
});
test('99 frequency varies around small EV gaps even against the same UTG+1 opponent',()=>{
  const c=read('ladder');
  assert.deepEqual(c[0],[16.46,29.14,56.55,83.33,86.67,100,100,87.08,100,100]);
  assert.deepEqual(c[1],[-.066,.007,-.003,-.005,.055,.145,.266,.011,.428,.996]);
  assert.deepEqual(c[2],[1.831,2.072,2.026,2.107,2.097,2.29,2.464,2.874,3.386,4.492]);
  assert.deepEqual(c[3],[4.44,5.7,4.296,3.888,7.008,4.992,4.752,7.62,7.8,2.7]);
  assert.deepEqual(c[4],[1.728,2.148,1.62,1.452,2.652,1.848,1.668,2.34,2.25,.72]);
});
test('80bb fixed blinds have different pot odds and differently blocked AKo and QQ in each opener shove',()=>{
  const c=read('blind-ace');
  assert.deepEqual(c[0],[43.21,43.02,43.02,43.16,43.16,43.16,43.16,43.22]);
  assert.deepEqual(c[1],[.004,6.662,18.145,-.001,.177,3.571,4.844,13.032]);
  assert.deepEqual(c[2],[.008,11.444,40.415,1.807,.057,1.361,4.605,23.121]);
  assert.deepEqual(c[3],[2.55,1.14,0,1.356,2.292,3.228,2.61,0]);
  assert.deepEqual(c[4],[0,1.884,0,0,0,0,0,0]);
});

test('100bb HJ or CO can shove less than one weighted combination at SB, while HJ vs BB keeps KK',()=>{
  const c=read('rare-ten');
  assert.deepEqual(c[0],[3.3886,1.7312,.195,.1121,.4529,1.7113,2.6531,1.1529]);
  assert.deepEqual(c[1],[5.1,3.48,.72,.54,.84,3,5.34,3.96]);
  assert.deepEqual(c[2],[2.31,1.53,0,0,.15,1.35,2.34,.3]);
  assert.deepEqual(c[3],[.16,.09,21.348,20.832,10.263,.085,.028,17.064]);
  assert.deepEqual(c[4],[-27.377,-26.098,-28.429,-28.675,-31.892,-27.32,-27.367,-27.607]);
});
test('holding suited AQ knocks out a quarter of BTN QJo vs SB but leaves all KJo vs BB',()=>{
  const c=read('button-queen');
  assert.deepEqual(c[0],[44.31,43.92]);
  assert.deepEqual(c[1],[2.835,1.65,1.215]);
  assert.deepEqual(c[2],[4.545,1.98,.24,.045]);
  assert.deepEqual(c[3],[-.007,.027]);
  assert.deepEqual(c[4],[.401,-.014]);
  assert.deepEqual(c.at(-1),[19.585,29.974]);
});
test('HJ facing UTG+1 at 21bb really has two 5bet options and still retains 79bb behind after calling',()=>{
  const c=read('thirteen');
  const l=list.find(l=>l.id==='last-price-thirteen'),n=nodes[l.nodeIds[0]];
  assert.deepEqual(events(n).map(a=>a.code),['F','R2.3','F','R8','F','F','F','F','R21']);
  assert.deepEqual(n.actions.map(a=>a.code),['F','C','R37','RAI']);
  assert.equal(n.actor,'HJ');
  assert.equal(n.depth-21,79);
  assert.equal(n.pot+13,44.5);
  assert.deepEqual(c[0],[27.9712,63.4264,.0822,8.5201]);
  assert.deepEqual(c[1],[6,3.63,4,.96]);
  assert.deepEqual(c[2],[1.281,3.085,6.492]);
  assert.deepEqual(c[3],[.756,2.85,5.866]);
  assert.deepEqual(c[4],[-4.663,1.313,4.126]);
  assert.deepEqual(c[5],[9.63,6.63,4.815,4.815]);
});

test('nominal AA combinations disappear before all seven 35/40bb BB decisions and an ace only removes some AK',()=>{
  const l=list.find(l=>l.id==='last-price-big-queen');
  const ids=l.nodeIds.filter(i=>nodes[i].actor==='BB');
  const before=ids.map(i=>nodes[nodes[i].parent]);
  assert.equal(before.length,7);
  for(const n of before){
    assert.equal(n.hands.AA.reach,6);
    assert.equal(n.hands.AA.freq[n.actions.findIndex(a=>a.code==='C')],1,n.line[0]);
  }
  const [, , blocked, premium]=read('big-queen');
  assert.deepEqual(blocked,[0,4.38,12,0,3.99,11.775,0,0,12]);
  assert.deepEqual(premium,[18.78,17.28,15.204,14.136,18.51,17.832,12.12]);
});
test('17bb UTG does shove most AA to the small blind but flats those same AA against the big blind',()=>{
  const l=list.find(l=>l.id==='last-price-fives');
  const groups=l.nodeIds.slice(0,2).map(i=>nodes[nodes[i].parent]);
  assert.deepEqual(groups.map(n=>n.hands.AA.freq[n.actions.findIndex(a=>a.code==='RAI')]),[.83,0]);
  assert.deepEqual(read('fives').at(-1),[4.98,2.49,0,0]);
});

test('one extra percentage point of UTG JJ shoves really reverses the simplified TT and QQ ordering at CO',()=>{
  const l=list.find(l=>l.id==='last-price-higher');
  const matchup=l.nodeIds.find(id=>nodes[id].depth===80&&nodes[id].actor==='CO');
  const opening=nodes[nodes[matchup].parent];
  assert.deepEqual(opening.actions.map(a=>a.code),['F','C','R20.9','RAI']);
  assert.equal(opening.hands.JJ.reach,6);
  assert.deepEqual(opening.hands.JJ.freq,[0,.74,.26,0]);
  const c=read('higher');
  assert.deepEqual(c[4],[19,18.47,17.99]);
  assert.deepEqual(c[5],[45.1,44.79,44.84,45.14,43.87,46.49]);
  assert.equal(l.sections[5].chart.unit,'%');
});

test('an LJ shove at 50bb can include more than 5 weighted A4s and A5s despite no 77 or 88',()=>{
  const c=read('sevens');
  assert.deepEqual(c[4],[0,0,0,2.12,.96,.84,1.22,5.456,5.616]);
  assert.deepEqual(c[5],[42.5,42.5,43.17,40.35,42.55,36.63,42.75,36.26]);
  assert.equal(read('sevens')[6].at(-1),3.655);
  const x=list.find(l=>l.id==='last-price-sevens');
  const id=x.nodeIds.find(id=>nodes[id].actor==='CO'&&events(nodes[id]).find(a=>a.code!=='F').seat==='LJ');
  const n=nodes[nodes[id].parent];
  assert.equal(n.hands.A4s.reach,4);
  assert.equal(n.hands.A5s.reach,4);
  assert.deepEqual(['A4s','A5s','77','88'].map(h=>n.hands[h].freq[n.actions.findIndex(a=>a.code==='RAI')]),[.718,.686,0,0]);
});


test('UTG+1 faces the HJ 5bet only after LJ has folded and the actual 21bb raise left 79bb',()=>{
  const lesson=list.find(l=>l.id==='last-price-seventy-nine');
  assert.ok(lesson);
  const [final,prior,before]=lesson.nodeIds,n=nodes[final];
  assert.equal(final,'finalprice-100-HJ-UTG1');
  assert.deepEqual(events(n).map(a=>a.code),['F','R2.3','F','R8','F','F','F','F','R21','RAI']);
  assert.equal(n.parent,prior);
  assert.equal(nodes[prior].parent,before);
  assert.equal(nodes[prior].actor,'HJ');
  assert.equal(n.actor,'UTG+1');
  assert.equal(n.pot,123.5);
  assert.equal(n.depth-21,79);
  assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
  const c=read('seventy-nine');
  assert.deepEqual(c[0],[.96,4,1.35,1.68,1.8]);
  assert.deepEqual(c[1],[.99,1.962,4,.3]);
  assert.deepEqual(c[2],[.495,.981,3,.15,.495,.981,2,.175]);
  assert.deepEqual(c[3],[42.66,37.45,40.01,39.81,39.47]);
});
test('the 79bb last call keeps TT and JJ but QQ only 38%, while AKo and AQs both fold',()=>{
  const c=read('seventy-nine');
  assert.deepEqual(c[4],[7.596,-3.023,.383,.206,-.01]);
  assert.deepEqual(c[5],[0,100,100,38,100,100]);
  assert.deepEqual(c[6],[0,0,0,.684,1.35,1.68,1.815,3,3]);
  const id='finalprice-100-HJ-UTG1';
  assert.equal(nodes[id].hands.AQs.freq[1],0);
  assert.equal(nodes[id].hands.AKo.freq[1],0);
  assert.equal(nodes[id].hands.AKs.freq[1],1);
});
