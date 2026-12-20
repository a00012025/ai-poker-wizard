import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {boardText} from './study/notation.js';
import {showdownRates} from './study/runout.js';
import {suitDecision} from './study/suit-decisions.js';
import {replyEquity} from './study/reply-equity.js';
import {turnCourseCore} from './study/content/core/core-turn.js';
import {turnCourse} from './study/content/turn/turn-course.js';
import {postrangeLessons} from './study/content/flop/postrange-lessons.js';
import {suitlineLessons} from './study/content/flop/suitline-lessons.js';
import {replyLessons} from './study/content/flop/reply-lessons.js';
import {deepReplyLessons} from './study/content/flop/deep-reply-lessons.js';
import {dealLessons} from './study/content/flop/deal-lessons.js';
import {fourbet} from './study/content/flop/fourbet.js';

const lessons = new Map([turnCourseCore,turnCourse,postrangeLessons,suitlineLessons,replyLessons,deepReplyLessons,dealLessons,fourbet].flat().map(l=>[l.id,l]));
const rounded=(n,d=1)=>Number(n.toFixed(d));

// Compare the examples readers see against the actual branch, without fixing
// the surrounding prose or depending on the order of the sections.
function example(id, cards, values) {
  const hands=cards.map(boardText);
  const paragraphs=lessons.get(id).sections.flatMap(s=>s.paragraphs);
  const matches=paragraphs.filter(p=>hands.every(h=>p.includes(h)));
  assert.ok(matches.length, [id,...hands].join(' '));
  for(const [value,unit] of values) {
    const seen=matches.flatMap(p=>[...p.matchAll(/(-?\d+(?:\.\d+)?)(%|bb)/g)]
      .filter(([,n,u])=>u===unit).map(([,n])=>Number(n)));
    assert.ok(seen.includes(value), [id,...cards,value+unit].join(' '));
  }
}

function action(id,c,code) {
  const d=suitDecision(id,c);
  const k=nodes[id].actions.findIndex(a=>a.code===code);
  assert.ok(d?.reach>0 && k>=0, [id,c,code].join(' '));
  return {freq:d.freq[k], ev:d.ev[k]};
}
const percent=f=>[rounded(100*f),'%'];
const freq=(id,c,code='C')=>percent(action(id,c,code).freq);
const low='c30-BTN-7d6c5c';
const three='c30-BB3-7d6c5c';

test('probe and barrel examples use all 44 rivers and split the board straight',()=>{
  for (const [id,board,hero,villains,outs] of [
    ['core-turn-xx','7d6c5c2h','As7h',['KhQd','Kh8h'],[6,14]],
    ['core-turn-bc','7d6c5c9c','QsQh',['Ah7s','Ac7s'],[7,14.5]],
  ]) {
    const rates=Array.from(showdownRates(board,hero,villains),x=>1-x);
    assert.deepEqual(rates.map(r=>rounded(r*44)),outs);
    example(id,[hero,...villains],rates.map(percent));
  }
});

test('a turn shove can combine value and a draw after a flop raise, but it faces different redraws',()=>{
  const i='xr-2h';
  assert.ok(action(i,'7h6h','RAI').freq>.99 && action(i,'Tc8c','RAI').freq>.99);
  assert.ok(action('xr-call','Ts8s','C').freq>.99);
  const [share]=showdownRates(nodes[i].board,'Ts8s',['7h6h']);
  example('core-turn-xrc',['Ts8s','7h6h'],[percent(share)]);
});

test('the two pot types give king-high very different prices and EV relative to folding',()=>{
  const ids=[low+'-XB',three+'-XB'];
  assert.deepEqual(ids.map(i=>nodes[i].pot),[7.6,22.4]);
  const gains=ids.map(i=>action(i,'KhQh','C').ev-action(i,'KhQh','F').ev);
  assert.ok(gains[0]<-.3 && gains[1]>0 && gains[1]<.02);
  example('core-mixed-flop',['KhQh'],[freq(ids[1],'KhQh'), ...gains.map(x=>[rounded(Math.abs(x),3),'bb'])]);
});

const coTurn='f80-co-btn-Ad6s2h-9c-B';
const ljWet='f80-lj-sb-7d6c5c-9c-B';
const bb=(v,d=3)=>[rounded(Math.abs(v),d),'bb'];
const difference=(i,c,a,b)=>action(i,c,a).ev-action(i,c,b).ev;

test('mixed raises with eights need a convergence caveat even after breaking down all six suits',()=>{
  const pairs=['8s8h','8s8d','8s8c','8h8d','8h8c','8d8c'];
  for(const c of pairs){
    assert.ok(action(coTurn,c,'R26.5').freq>.2);
    assert.ok(difference(coTurn,c,'C','R26.5')>.25);
  }
  example('turn-punt',[pairs[0],pairs[5]], [pairs[0],pairs[5]].map(c=>bb(difference(coTurn,c,'C','R26.5'))));
});

test('one bet can hide a top set trap and a middle set raise',()=>{
  const pair=['AsAh','6d6c'];
  assert.ok(difference(coTurn,pair[0],'C','R26.5')>0);
  assert.ok(difference(coTurn,pair[1],'C','R26.5')<0);
  example('turn-trap',pair,[freq(coTurn,pair[0]),freq(coTurn,pair[1],'R26.5')]);
});

test('the higher-equity aces and queen-high draws both take the measured price less often',()=>{
  for(const [id,i,a,b,code] of [
    ['turn-redraw',three+'9c-X','AhAd','AhAc','RAI'],
    ['turn-air',low+'9c-X','QhJd','QcJd','R3.15'],
  ]){
    assert.ok(suitDecision(i,a).equity<suitDecision(i,b).equity);
    assert.ok(action(i,a,code).freq>action(i,b,code).freq);
    example(id,[a,b],[freq(i,a,code),freq(i,b,code)]);
  }
});

test('on the nine, folding a small pair is far more useful to the bare draw than to a pair of nines',()=>{
  const i='c30-BB3-Ad6s2h9c';
  assert.ok(action(i,'4s4d','X').freq>.5);
  const shares=showdownRates(nodes[i].board,'4s4d',['9h8h','8h7h']);
  assert.ok(shares[0]<.05 && shares[1]>.65);
  example('turn-pair-draw',['4s4d','9h8h','8h7h'],Array.from(shares,percent));
});

test('only one suit of KQs can call the second barrel at the actual paid node',()=>{
  for(const c of ['KdQd','KsQs','KhQh','KcQc']){
    assert.equal(action(ljWet,c,'C').freq,Number(c==='KcQc'));
  }
  const hands=['KdQd','KcQc'];
  example('turn-club',hands,hands.map(c=>bb(difference(ljWet,c,'C','F'),2)));
});

const ace='c30-BTN-Ad6s2h';

test('one concrete call or fold target is priced against the hands around it, not against the entire starting range',()=>{
  const rows=[
    ['postrange-connect','Ts8s',['AsJs'],['7d6c5c','Jh9d7c']],
    ['postrange-ace','As5d',['8h6h','5s4s'],['Ad6s2h6c']],
    ['postrange-draw','Qs8s',['Ad2h','AsAh'],['7d6c5c']],
    ['postrange-reraise','Ah7h',['Kd6d','As9d'],['7d6c5c9c']],
  ];
  for(const [id,c,other,boards] of rows) {
    const rates=boards.flatMap(b=>Array.from(showdownRates(b,c,other),percent));
    example(id,[c,...other],rates);
  }
});

test('same pot size or same pot fraction does not guarantee the same suited response',()=>{
  const rainbow='c30-BTN-Ks7d2h-XB', suited='c30-BTN-Ks7s2s-XB';
  assert.equal(action(suited,'Tc9c','F').freq,1);
  example('postrange-spades',['Ts9s','Tc9c'],[freq(suited,'Ts9s'),freq(rainbow,'Tc9c','R5.05')]);
  const deep='c50-BTN-Ad6s2h-XB';
  example('postrange-kicker',['Ks9d','Ks8d'],['Ks9d','Ks8d'].map(c=>freq(deep,c)));
});

test('jacks make a thin bet with less than half the pot against calls and even less against raises',()=>{
  const i='f80-co-btn-Ad6s2h-B';
  const reply=replyEquity(i,'JsJh');
  assert.ok(reply.total.equity>.5 && reply.call.equity<.5 && reply.raise.equity<reply.call.equity);
  example('postrange-jacks',['JsJh'],[percent(reply.call.equity),percent(reply.raise.equity)]);
});

test('specific suits in the examples change the other player’s equity, including split rivers',()=>{
  for(const [id,b,h,vs] of [
    ['suitline-spade-ten','Ks7s2s','KcTs',['Kh9s','QsJs']],
    ['suitline-seven-club','7d6c5c','As7c',['JdJc','Ac8c']],
    ['suitline-ace-kicker','Ad6s2h9c','As7s',['Ah5h','Ah8h']],
    ['suitline-middle-set','Ad6s2h9c','6h6d',['Ah9h','8d7d']],
    ['suitline-queen-eight','7d6c5c','4h3d',['Qc8c','Qs8s']],
    ['suitline-five-diamond','7d6c5cKd','9d5d',['4h3c','4h3d']],
    ['suitline-ace-flush','7d6c5c9c','4h3c',['9h8h','Kd6d']],
  ]){
    const shares=Array.from(showdownRates(b,h,vs));
    const digits=id==='suitline-five-diamond'?2:1;
    example(id,[h,...vs],shares.map(s=>[rounded(100*(id==='suitline-queen-eight'?1-s:s),digits),'%']));
  }
});

test('the last diamond costs the draw a river, right on the four-blind bet and shove boundary',()=>{
  const [open,blocked]=showdownRates('7d6c5cKd','9d5d',['4h3c','4h3d']);
  const risk=20.8-4;
  const threshold=risk/(nodes['xr-Kd-X'].pot+2*20.8);
  assert.ok(Math.abs(open-threshold)<.0005 && open<threshold);
  assert.equal(rounded((open-blocked)*44),1);
  assert.ok(action('xr-Kd','4h3c','X').freq>.98 && action('xr-Kd','4h3d','X').freq<.01);
});

test('blind responses are conditioned on the opening seat, depth and whether the raiser checked first',()=>{
  const vsBtn=ace+'-XB',vsLJ='c30-LJ-Ad6s2h-XB',deep='c50-BTN-Ad6s2h-XB';
  example('reply-faces',['Ah6d'],[vsBtn,vsLJ].map(i=>freq(i,'Ah6d','R5.05')));
  example('reply-king-high',['Jc9c','Jd9d'],[freq(deep,'Jc9c','F'),freq(deep,'Jd9d')]);
  const shallow='c20-BTN-7d6c5c-XB',deepWet='c50-BTN-7d6c5c-XB';
  assert.ok(action(shallow,'8h6d','R4.8').freq>.99 && action(deepWet,'8h6d','C').freq===1);
  example('reply-straight',['8h6d','9d8s'],[freq(shallow,'8h6d','R4.8'),freq(deepWet,'9d8s')]);
  const blinds='c30-SB-7d6c5c';
  example('reply-blinds',['JdTd'],[freq(blinds+'-B','JdTd'),freq(blinds+'-XB','JdTd','F')]);
});

test('a few hard hands in the reply range can give the opposite call decision to the entire shove range',()=>{
  for(const [id,board,hero,opponents] of [
    ['reply-ten-high','Ks7s2s','Ts4s',['KdJh','KdJs']],
    ['reply-pair','7d6c5c','KhKd',['9s9h','9h8h']],
    ['reply-in-position','7d6c5c','Kd6d',['AhAd','AcQc']],
    ['reply-check-raise','7d6c5c','Ac2d',['Qc8c','8c7c']],
  ]) {
    const rates=showdownRates(board,hero,opponents);
    example(id,[hero,...opponents],Array.from(rates,percent));
  }
  const jam=replyEquity('xr-call','Ac2d').actions.find(a=>a.code==='RAI');
  const price=20.8/61.5;
  assert.ok(showdownRates('7d6c5c','Ac2d',['Qc8c'])[0]>price && jam.equity<price);
});

test('the blind’s raise, the turn bluff catcher and the borderline no-club AK each face both ends of a range',()=>{
  for(const [id,b,h,vs] of [
    ['deep-reply-kings','Ad6s2h','KsKc',['AhQh','8h7h']],
    ['deep-reply-second-barrel','Ad6s2h9c','QsQc',['KdJs','AhKh']],
    ['deep-reply-bluff-catch','7d6c5c9c','AdKd',['KhKc','AsQc']],
  ]) {
    example(id,[h,...vs],Array.from(showdownRates(b,h,vs),percent));
  }
});

test('removing a specific holding only from the all-in branch can change a profitable call into a fold',()=>{
  for(const [lesson,i,h,v,price,pot] of [
    ['deep-reply-backdoors','f80-co-btn-7d6c5c-B','AhKh','Kc9c',47.9,162.5],
    ['deep-reply-rejam',ljWet,'AcJh','Ah4h',39.6,162],
  ]){
    const jam=replyEquity(i,h).actions.find(a=>a.code==='RAI');
    const mass=suitDecision(i,v).reach*action(i,v,'RAI').freq;
    const [share]=showdownRates(nodes[i].board,h,[v]);
    const remaining=(jam.mass*jam.equity-mass*share)/(jam.mass-mass);
    assert.ok(share>jam.equity && jam.equity>price/pot && remaining<price/pot);
    example(lesson,[h,v],[[rounded(100*remaining,2),'%'],bb(price-pot*remaining,2)]);
  }
});

test('AJ requires a higher fold rate to beat checking than to beat immediately surrendering the pot',()=>{
  const i='f80-co-btn-7d6c5c-9c-B',c='AhJc';
  const {call,fold}=replyEquity(i,c);
  const cost=47.9-call.equity*162.5;
  const check=action(nodes[i].parent,c,'X').ev;
  const threshold=(cost+check)/(cost+66.7);
  assert.ok(cost/(cost+66.7)<fold.share && fold.share<threshold);
  example('deep-reply-shove',[c],[[rounded(100*threshold,2),'%'],[rounded(100*fold.share,2),'%']]);
});

test('matching both ranges is followed by the price and choices for the actual two cards',()=>{
  const i='f80-lj-sb-Ad6s2h-9c-B';
  assert.equal(action(nodes[i].parent,'AsAc','R13.8').freq,0);
  const r=replyEquity(i,'AcKc');
  example('deal-total',['AcKc'],[percent(r.call.share),percent(r.call.equity)]);
  const pairs=[
    ['deal-reversal','Ad6s2h9c','AhKh',['7h6h','TsTh']],
    ['deal-shove','7d6c5c9c','AhJc',['AsQc','KhQc']],
    ['deal-cutoff','Ad6s2h','KdQd',['QsJh','As7s']],
    ['deal-turn','Ad6s2h9c','9s9h',['AsKs','AhAc']],
    ['deal-wide','7d6c5c','6h6d',['8c7c','9s8s']],
  ];
  for(const [id,b,h,vs] of pairs) {
    const rates=Array.from(showdownRates(b,h,vs));
    const other=id==='deal-reversal'||id==='deal-shove';
    example(id,[h,...vs],rates.map(x=>percent(other?1-x:x)));
  }
});

test('the same KQo call has opposite signs relative to folding in the two 80bb 4bet lines',()=>{
  const gaps=['d80-CO-BTN-4','d80-LJ-SB-4'].map(i=>{
    const v=nodes[i].hands.KQo.ev;
    const ev=code=>v[nodes[i].actions.findIndex(a=>a.code===code)];
    return ev('C')-ev('F');
  });
  assert.ok(gaps[0]>0 && gaps[1]<0);
  example('four-range',['KQo'],gaps.map(g=>bb(g)));
});

test('hitting either queen is not the same as beating suited ace-king',()=>{
  const hero='QsQc',v=['AhKh','AcKc'];
  const rates=Array.from(showdownRates('Ad6s2h',hero,v));
  assert.deepEqual(rates.map(x=>rounded(990*x)),[79,87]);
  example('four-ace',[hero,...v],rates.map(percent));
});

test('when LJ bets one quarter pot on the four-straight board, the club flips the jam decision',()=>{
  const hands=['QhQd','QdQc'];
  const eq=hands.map(c=>replyEquity(ljWet,c).raise.equity);
  const price=39.6/162;
  assert.ok(eq[0]<price && eq[1]>price);
  example('four-wet',hands,eq.map(percent));
});

test('a turn call may be rescued by the last bet only when the necessary extra value fits behind',()=>{
  const id='f80-lj-sb-Ad6s2h-9c-B';
  const cost=13.8, finalNow=nodes[id].pot+cost, left=80-22-4.6-cost;
  const [pair,tens]=showdownRates(nodes[id].board,'AhKh',['7h6h','TsTh']);
  const onHit=share=>cost/(1-share)-finalNow;
  assert.ok(onHit(pair)<left && onHit(pair)>left-1 && onHit(tens)>left);
  example('deal-reversal',['7h6h'],[bb(onHit(pair),2),bb(left,1)]);
});

test('a pair plus a straight draw in a checked turn example must actually reach that check after calling the flop',()=>{
  const v='8s6s';
  const flop=action(low+'-XB',v,'C'), turn=action(low+'2h',v,'X');
  assert.ok(flop.freq>.85 && turn.freq>.9);
  example('core-turn-bc',[v],[percent(flop.freq),percent(turn.freq)]);
});

test('counterexamples use only direct shoves at the exact size, not all raises or one hand seen at showdown',()=>{
  const jam=(id,c)=>replyEquity(id,c).actions.find(a=>a.code==='RAI').equity;
  const price=17.3/61.5, i=three+'-B';
  const [q8]=showdownRates(nodes[i].board,'Ad2h',['Qs8s']);
  assert.ok(q8>price && jam(i,'Ad2h')<price);
  example('postrange-draw',['Ad2h'],[percent(jam(i,'Ad2h'))]);
  const calls=['Ac8c','Ts8s'].map(c=>jam(low+'-XB',c));
  assert.ok(calls[0]>26/61.5 && calls[1]<26/61.5);
  example('suitline-seven-club',['Ac8c','Ts8s'],calls.map(percent));
  example('suitline-queen-eight',['4h3d','Ah7h'],['4h3d','Ah7h'].map(c=>percent(jam('xr-call',c))));
});
