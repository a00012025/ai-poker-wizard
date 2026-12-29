import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {tinyPriceTopics} from './study/content/preflop/tiny-price-topics.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';

const lessons=tinyPriceTopics.flatMap(g=>g.list);
function charts(key){
  const l=lessons.find(l=>l.id==='tiny-price-'+key);
  assert.ok(l,key);
  return l.sections.filter(s=>s.chart).map(s=>s.chart.rows.map(([,v])=>v));
}
test('both ends of the 2bb opening are real hands in the same game, with an unambiguous first seat',()=>{
  for(const l of lessons){
    const {nodeIds,examples}=lessonStudy(l).controls;
    assert.equal(handClass(l.holding),l.focus,l.id);
    assert.equal(examples[0],l.focus,l.id);
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    for(const [i,id] of nodeIds.entries()){
      const n=nodes[id];
      assert.equal(n.mode,'ChipEV');
      assert.ok(n.stacks.every(v=>v===n.depth));
      assert.ok(n.hands[examples[i]]?.reach>0,l.id+' '+id+' '+examples[i]);
      if(!n.line[0].includes('R'))continue;
      assert.match(n.line[0],/^(F-){0,5}R2(-F)*(-RAI(-F)*)?$/);
      assert.ok(nodeIds.includes(n.parent),l.id+' '+n.parent);
    }
    for(const {chart:g} of l.sections){
      if(!g)continue;
      for(const [name,v] of g.rows)assert.ok(name&&Number.isFinite(v),l.id);
      if(Array.isArray(g.colors))assert.equal(g.colors.length,g.rows.length);
    }
  }
});
test('A9o and Q9s have very different values facing the same 9bb reshove',()=>{
  const [masses,freq,edge,aces,better]=charts('nine');
  assert.deepEqual(masses,[4.2,1.92,.94]);
  assert.deepEqual(freq,[0,12,23.43,51,54.57]);
  assert.deepEqual(edge,[-.058,0,0,0,0]);
  assert.deepEqual(aces,[18,24,18,24,14.715,19.62]);
  assert.deepEqual(better,[.283,.333,.335,.242,.216]);
});
test('KQs can push at every earlier seat but checks the final price of the big blind flat',()=>{
  const [raise,flat,aa,change,nines]=charts('king');
  assert.deepEqual(raise,[.233,.314,.309,.366,.637]);
  assert.deepEqual(flat,[.116,.113,.072,-.086]);
  assert.deepEqual(aa,[29.3,18.99]);
  assert.deepEqual(change,[-.267,-.179,-.176,-.132,.177]);
  assert.deepEqual(nines,[0,3.5,2,15,62.5]);
});

test('nine unopened-to-jam branches have only AA at the final response, not 100% overall opening',()=>{
  const [weight,frequency,profit,share,equity]=charts('nine-aces');
  assert.deepEqual(weight,[.51,.12]);
  assert.deepEqual(frequency,[10.45,10.48,10.99,11.16,12.75,13.39,14.46,20.49,23.68]);
  assert.deepEqual(profit,[10.422,10.436,10.397,10.444,10.079,9.721,10.632,10.35,9.893]);
  assert.deepEqual(share,[25.63,25.4,23.82,23.78,20.64,19.96,18.99,13.24,10.86]);
  assert.deepEqual(equity,[84.99,85.05,84.86,85.09,85.39,85.75,86.01,86.75,86.63]);
});
test('do not infer the actual BB strategy by treating one rounded class as all calls',()=>{
  const [actions,ev,raw,needed,atOdds]=charts('nine-ace-king');
  assert.deepEqual(actions,[2.17,3.215]);
  assert.deepEqual(ev,[.174,.799]);
  assert.deepEqual(raw,[-6.6662,-4.49195,-5.3987,-4.685,-4.52315]);
  assert.deepEqual(needed,[52.15,57.51]);
  assert.deepEqual(atOdds,[.248,-.159,.136,.011]);
});

test('LJ 9bb puts only part of KTo and 22 into a 2bb open, with different incentives to call later',()=>{
  const [rate,mix,ev,twos,bigger,price]=charts('nine-ten');
  assert.deepEqual(rate,[11.33,12.24,12.31,14.9,15.83]);
  assert.deepEqual(mix,[0,13.33,86.67,100,13.33]);
  assert.deepEqual(ev,[-.004,-.004,0,.046,.004]);
  assert.deepEqual(twos,[.955,1.258,1.274,1.068,.835]);
  assert.deepEqual(bigger,[35.58,30.28,30.11,30.27,32.77]);
  assert.deepEqual(price,[-.093,-.114,-.137,.084,.504]);
});
test('same 9bb price and same A9o can look very different after moving just one seat',()=>{
  const [open,twice,weaker,kicker,limit]=charts('nine-deuce');
  assert.deepEqual(open,[.06,.36,.06]);
  assert.deepEqual(twice,[.671,.802,1.301,1.316,1.424,1.558,2.032,1.897]);
  assert.deepEqual(weaker,[16.2,14.865,27.36,34.605,26.67,30,48,52.665]);
  assert.deepEqual(kicker,[-.337,-.229,.208,.735,.004,.178,.724,1.284]);
  assert.deepEqual(limit,[-.081,-.07,.009,-.015]);
});

test('the shareable all-in calculator must keep the first actor, even with UTG+1 in the URL',async()=>{
  const {readJam}=await import('./study/jam-pressure.js');
  for(const l of lessons){
    const {nodeIds,jamStudy,focus}=lessonStudy(l).controls;
    const first=nodes[nodeIds[0]];
    if(!first.line[0].includes('RAI')){
      assert.equal(jamStudy,undefined,l.id);
      continue;
    }
    const claim=readJam(jamStudy.split('/'));
    assert.ok(claim,l.id);
    assert.equal(claim.link.reply,nodeIds[0],l.id);
    assert.equal(claim.hero,focus,l.id);
  }
});

test('BTN with a suited queen owes different prices when the shover has already posted a blind',()=>{
  const [opens,frequency,price,share,edge,others]=charts('button-queen');
  assert.deepEqual(opens,[.02,.14,.02]);
  assert.deepEqual(frequency,[29.77,36.61,28.76,35.91]);
  assert.deepEqual(price,[28.57,29.63,31.25,32.26]);
  assert.deepEqual(share,[9.61,7.97,10.17,8.17]);
  assert.deepEqual(edge,[.833,.79,.661,.587]);
  assert.deepEqual(others,[.735,.6]);
});
test('T9o gains equity with an extra blind but the price rises faster',()=>{
  const [open,ev,eq,blocker,hand]=charts('button-ten');
  assert.deepEqual(open,[.36,.06]);
  assert.deepEqual(ev,[.337,.191,.113,.05]);
  assert.deepEqual(eq,[35.21,35.38,35.57,36.15]);
  assert.deepEqual(blocker,[27.24,36,18.63,28.905]);
  assert.deepEqual(hand,[1.237,-.007,1.371,-.007]);
});
test('facing a rare button 2bb open the big blind does not always defend pocket deuces',()=>{
  const [small,big,flat,frequency,model]=charts('blind-deuces');
  assert.deepEqual(small,[-.293,-.562,-.548,-.352]);
  assert.deepEqual(big,[.349,.122,-.216,.171]);
  assert.deepEqual(flat,[.434,.11,-.01,.171]);
  assert.deepEqual(frequency,[0,66.5,0,67]);
  assert.deepEqual(model,[50.98,50.06,34.62,40.58]);
});

test('6bb UTG+1 QJo faces six seats, including jams that drop half a blind from the pot',()=>{
  const [rate,price,edge,kj,dominators,opener]=charts('six-jack');
  assert.deepEqual(rate,[12.62,13.45,13.88,14.93,22.39,19.69]);
  assert.deepEqual(price,[27.59,27.59,27.59,27.59,28.57,29.63]);
  assert.deepEqual(edge,[1.033,1.098,1.199,1.162,1.347,.968]);
  assert.deepEqual(kj,[0,0,0,4.05,9,9]);
  assert.deepEqual(dominators,[25.53,24.65,22.02,23.78,17.96,20.71]);
  assert.deepEqual(opener,[-.029,.173,.315,.429,.929,1.458]);
});
test('6bb LJ, do not treat 22 as a pocket pair that must always get it in first',()=>{
  const [entry,edge,other,pairs,model]=charts('six-twos');
  assert.deepEqual(entry,[.03,.06]);
  assert.deepEqual(edge,[1.989,2.04,1.985,2.004,1.764]);
  assert.deepEqual(other,[.929,1.073,1.167,1.22,.903]);
  assert.deepEqual(pairs,[25.54,25.71,25.47,20.7,21.67]);
  assert.deepEqual(model,[-.03,.018,.059,.497,.951]);
});
test('HJ can hold K7s or T8s, and the order reverses behind CO and BTN',()=>{
  const [open,calls,others,bigger,blockers]=charts('six-eight');
  assert.deepEqual(open,[.02,.06]);
  assert.deepEqual(calls,[1.084,.995,1.261,1.062]);
  assert.deepEqual(others,[1.068,1.138,1.281,1.036]);
  assert.deepEqual(bigger,[20.44,22.66,16.66,18.28]);
  assert.deepEqual(blockers,[19.5,74.5,100,100]);
});
test('changing only the opener for 55 flips both CO and BTN from mostly jamming to folding',()=>{
  const [cost,combo,big,sixty]=charts('six-fives');
  assert.deepEqual(cost,[-.044,-.079,.018,.059,-.074,-.051]);
  assert.deepEqual(combo,[0,0,5.61,5.82,0,0]);
  assert.deepEqual(big,[.787,.951,.841]);
  assert.deepEqual(sixty,[.263,.319,.196,.359,.108,.21]);
});

test('KTs at 7bb: earliest and late KQo push decisions have different call prices and replies',()=>{
  const [push,call,size,kq,def,cost]=charts('seven-king');
  assert.deepEqual(push,[9.82,10.09,10.48,11.78,12.76,16.04,15.38]);
  assert.deepEqual(call,[.975,1.041,1.049,1.133,1.206,1.189,1.01]);
  assert.deepEqual(size,[30.3,30.3,30.3,30.3,30.3,31.25,32.26]);
  assert.deepEqual(kq,[0,0,2.88,6.885,9,9,9]);
  assert.deepEqual(def,[-.101,-.039,-.004,.02,.086,.446,.837]);
  assert.deepEqual(cost,[-.118,-.026,-.049,-.009,.072,.471,.82]);
});
test('the same 7bb JTo is a low-frequency losing open in LJ but a profitable return against every seat',()=>{
  const [entry,actual,cost,dom,opp]=charts('seven-jack');
  assert.deepEqual(entry,[-.006,.071]);
  assert.deepEqual(actual,[.759,.927,.896,.911,.607,.807,.895,.932,.625]);
  assert.deepEqual(cost,[.12,.3]);
  assert.deepEqual(dom,[18,18,18,45,38.565,22.005,22.815,50.58,42.57]);
  assert.deepEqual(opp,[-.196,-.193,-.113,.244,.65,-.002,.039,.357,.681]);
});
test('7bb A7o and A2o have distinct opponents and weaker aces need opposite interpretations',()=>{
  const [call,weak,strong,push,ace]=charts('seven-ace');
  assert.deepEqual(call,[.8,.746,.85,1.8,1.315]);
  assert.deepEqual(weak,[10.155,13.74,15,37.5,26.205]);
  assert.deepEqual(strong,[32.52,33.98,33.91,22.28,24.54]);
  assert.deepEqual(push,[-.471,-.368,-.236,.199,.741]);
  assert.deepEqual(ace,[.564,.645,1.413,1.041]);
});

test('7bb J9s faces the same three seats but the extra nine-high kickers show up in only one BB jam',()=>{
  const [opened,delta,weak,kings,other]=charts('seven-nine');
  assert.deepEqual(opened,[.02,.28]);
  assert.deepEqual(delta,[1.053,1.148,.832,1.009,1.166,.885]);
  assert.deepEqual(weak,[9,9,9,9,9,22.77]);
  assert.deepEqual(kings,[-.951,-.573,-.123,-.882,-.434,.168]);
  assert.deepEqual(other,[.597,.679]);
});
test('Q9s in LJ, KQo does not increase monotonically as positions get later',()=>{
  const [push,delta,rate,legal,share]=charts('eight-queen');
  assert.deepEqual(push,[11.91,13.05,13.47,17.41,15.29]);
  assert.deepEqual(delta,[.474,.607,.748,.699,.419]);
  assert.deepEqual(rate,[9.5,43.5,0,100,100]);
  assert.deepEqual(legal,[.855,3.915,0,9,9]);
  assert.deepEqual(share,[11.51,12.8,9.17,12.75,12.99]);
});
test('CO with A3o needs a different price and different blockers vs BTN than either blind',()=>{
  const [equity,ev,broad,higher,opp]=charts('eight-three');
  assert.deepEqual(equity,[34.48,40.11,40.73]);
  assert.deepEqual(ev,[.378,1.219,1.128]);
  assert.deepEqual(broad,[8.88,47.82,56.52]);
  assert.deepEqual(higher,[27,54,51.615]);
  assert.deepEqual(opp,[.043,.359,.662]);
});

test('9bb public links preserve UTG+1 and only embed an opener who can face this jam',async()=>{
  const {studyText}=await import('./study/documents.js');
  const base='/study/jam/9/UTG/UTG+1/';
  const linked=studyText(base+'A9o');
  assert.ok(linked.includes(base+'A9o)'));
  assert.ok(studyText('/study/lesson/'+exampleId('tiny-price-nine')).includes(base+'A9o)'));
  assert.equal(studyText(base+'KQs'),null);
  const big=studyText('/study/lesson/'+exampleId('tiny-price-king'));
  assert.ok(big.includes('/spot/d9-UTG-BB-2/KQs.md)'));
  assert.ok(!big.includes(base+'KQs'));
});
