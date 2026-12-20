import test from 'node:test';
import assert from 'node:assert/strict';
import {thirdCoverLessons} from './study/content/icm/third-cover-lessons.js';
import nodes from './study/data.js';
import panels from './study/third.json' with {type:'json'};
import {thirdIds} from './study/third.js';
import {opposition} from './study/opposition.js';

function lesson(name){
  const l=thirdCoverLessons.find(x=>x.id==='third-cover-'+name);
  assert.ok(l,name);
  return l;
}
const values=name=>lesson(name).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=(n,d=2)=>+n.toFixed(d);

test('the third-player link keeps the focus hand, both exact seats and the same 2bb opener path',()=>{
  for(const [name,key,slot,other,peer,hand] of [
    ['overlap',8011,'BTN-SB',8011,'CO-SB','99'],
    ['ace-ten',11617,'BTN-SB',8011,'BTN-SB','ATo'],
    ['king-jack',11617,'sq-SB',8011,'sq-SB','KJs'],
  ]){
    const l=lesson(name),parts=l.thirdStudy.split('/');
    const ids=[panels[key][slot],panels[other][peer]];
    assert.deepEqual(thirdIds(parts),ids);
    assert.deepEqual(l.nodeIds.slice(0,2),ids);
    assert.equal(l.focus,hand);
    for(const id of ids){
      const n=nodes[id];
      assert.deepEqual(n.stacks,[22,26,28,38,24,32,36,34]);
      assert.equal(n.actor,'SB');
      assert.match(n.line[0],/-R2(?:-[FC])?$/);
      assert.equal(n.pot,slot==='sq-SB'?6.5:4.5);
    }
  }
});

test('jam overlap is the sum of class minima with fractional mixes, not the smaller overall rate',()=>{
  const [shares,overlap,chips,aces]=values('overlap');
  assert.deepEqual(shares,[2.38,8.16,8.21]);
  assert.deepEqual(overlap,[79.91,28.3,28.89]);
  assert.deepEqual(chips,[.05278,-.00119,.00291,-.25449]);
  assert.deepEqual(aces,[.0001,-.06305,.02339,.06801]);
  for(const [i,slot] of ['CO-SB','BTN-SB'].entries()){
    const n=nodes[panels[8011][slot]];
    assert.equal(Object.keys(n.hands).length,169);
    // First voluntary action for SB. Each class contributes 6, 4 or 12
    // physical combinations times the underlying action mass.
    const weight=Object.entries(n.hands).reduce((s,[h,r])=>
      s+(h.length===2?6:h.endsWith('s')?4:12)*r.freq[3],0);
    assert.ok(Math.abs(weight-[108.215,108.8016][i])<1e-10);
    assert.ok(Math.abs(overlap[0]+overlap[i+1]-weight)<.01);
  }
});

test('the 30bb ChipEV counterexample compares callers at 6bb only after the big blind has folded',()=>{
  const l=lesson('overlap'),even=panels[7979];
  for(const seat of ['CO','BTN']){
    for(const step of ['SB','BB','back'])assert.ok(l.nodeIds.includes(even[seat+'-'+step]),seat+' '+step);
    const n=nodes[even[seat+'-back']];
    assert.equal(n.actor,seat);
    assert.equal(n.mode,'ChipEV');
    assert.deepEqual(n.stacks,Array(8).fill(30));
    assert.equal(n.line[0],seat==='CO'?'F-F-F-F-R2-F-R6-F':'F-F-F-F-F-R2-R6-F');
    assert.equal(n.pot,10);
  }
  const calls=values('overlap')[4];
  assert.deepEqual(calls,[100,90.29,45.61,11.86]);
  const [co,btn]=['CO','BTN'].map(p=>nodes[even[p+'-SB']]);
  assert.equal(co.hands['99'].freq[3],.8168);
  assert.equal(btn.hands['99'].freq[3],.9929);
  assert.equal(btn.hands.TT.freq[2],.9934);
  assert.equal(round(6*calls[1]/100),5.42);
  const back=nodes[even['BTN-back']];
  assert.equal(calls[1],round(100*.9028*6/back.hands['99'].reach));
  const payment=btn.depth-6,finalPot=back.pot+(back.depth-2)+payment;
  const allIn=opposition(back,'99').find(a=>a.jam);
  const estimates=[payment/finalPot,allIn.eq].map(v=>round(100*v,1));
  assert.deepEqual(estimates,[38.7,57.4]);
  for(const value of estimates)assert.ok(l.resolution.includes(value+'%'));
});

test('ATo leaves three suited and nine offsuit combinations per distinct opposing ace kicker',()=>{
  const [moves,kickers,alternatives,risk]=values('ace-ten');
  assert.deepEqual(moves,[64.49,99.79,100]);
  const counted=['CO','BTN'].flatMap(seat=>{
    const n=nodes[panels[11617][seat]];
    const open=n.actions.findIndex(a=>a.code==='R2');
    return ['23456789','JQK'].map(ranks=>round([...ranks].reduce((s,r)=>
      s+3*n.hands['A'+r+'s'].freq[open]+9*n.hands['A'+r+'o'].freq[open],0)));
  });
  assert.deepEqual(kickers,counted);
  assert.deepEqual(alternatives,[.00581,-.0005,-.00676,-.04671]);
  assert.deepEqual(risk,[3.34,3.77,7.24,9.45,13.91]);
  assert.equal(lesson('ace-ten').sections[2].chart.unit.trim(),'GTOW EV');
});

test('the 30bb comparison follows CO open, BTN fold, SB 3bet and BB fold before counting lower aces',()=>{
  const even=panels[11564],l=lesson('ace-ten');
  for(const slot of ['CO','CO-SB','CO-BB','CO-back'])assert.ok(l.nodeIds.includes(even[slot]),slot);
  const back=nodes[even['CO-back']];
  assert.equal(back.line[0],'F-F-F-F-R2-F-R7-F');
  assert.deepEqual(nodes[even['CO-SB']].hands.ATo.freq,[0,1,0,0]);
  const split=values('ace-ten')[4];
  assert.deepEqual(split,[48.45,6.53,5.73,17.47]);
  const opening=Object.entries(nodes[even.CO].hands).filter(([h])=>/^A[2-9]/.test(h))
    .reduce((n,[h,r])=>n+(h.endsWith('s')?3:9)*r.freq[1],0);
  assert.equal(round(split.reduce((a,b)=>a+b)),round(opening));
});

test('price-matched squeezes keep a BTN flat before the 7bb raise and a BB fold before CO acts',()=>{
  const l=lesson('king-jack');
  const co=panels[11564]['sq-CO'],sb=panels[11564]['sq-SB'];
  assert.ok(l.nodeIds.includes(co)&&l.nodeIds.includes(sb));
  const n=nodes[co];
  assert.equal(n.line[0],nodes['ai30-CO-sq'].line[0]);
  assert.equal(n.pot,13);
  assert.deepEqual(n.hands.KJs.freq,[.0021,.5205,0,.4774]);
  const diff=round(n.hands.KJs.ev[3]-n.hands.KJs.ev[1],5);
  assert.ok(l.sections[3].paragraphs.join('').includes(diff+' GTOW EV'));
  const light=id=>['QTo','Q9s'].reduce((s,h)=>{
    const n=nodes[id],r=n.hands[h];
    return s+r.reach*r.freq[n.actions.findIndex(a=>a.code==='R7')];
  },0);
  assert.ok(light(sb)>0&&light(sb)<.04);
  assert.equal(round(light('ai30-SB-sq'),1),14.6);
});

test('a squeeze, a reshove and calling off are distinct opportunities even with the same king',()=>{
  const [flats,jamCost,headsUp,reshove,call]=values('king-jack');
  assert.deepEqual(flats,[18.83,9.34,2.37]);
  assert.deepEqual(jamCost,[.1117,.18789,-.03837,-.03958]);
  assert.deepEqual(headsUp,[33.08,29.13,42.24,35.45]);
  assert.deepEqual(reshove,[.00044,.16001,-.08277,-.16041]);
  assert.deepEqual(call,[-1.5076,-1.7568,.03871,.01471]);
  const l=lesson('king-jack');
  for(const [id,line,pot] of [
    ['ai30-CO-sq','R7-F',13],['ai30-CO-sq-jam','R34-F',40],['ai30-BTN-sq-jam','R34-F-F',40],
  ]){
    assert.ok(l.nodeIds.includes(id));
    const n=nodes[id];
    assert.equal(n.line[0],'F-F-F-F-R2-C-'+line);
    assert.equal(n.pot,pot);
    assert.equal(n.unit,'GTOW EV');
  }
});

test('a BTN flat that can call the squeeze keeps its exact weight through card removal',()=>{
  const back=nodes['ai30-BTN-sq-jam'],flat=nodes['ai30-BTN'];
  const hands=Object.keys(back.hands).filter(h=>back.hands[h].freq[1]);
  assert.deepEqual(hands.sort(),['99','AA','AQo','AQs','JJ','TT']);
  const call=Object.fromEntries(hands.map(h=>{
    const count=h.length===2?6:h==='AQs'?4:12;
    return [h,count*flat.hands[h].freq[1]*back.hands[h].freq[1]];
  }));
  const total=Object.values(call).reduce((a,b)=>a+b);
  const counts=[total,call.AQs,call.TT,total-(call.AQs+call.AQo)/4,total-call.JJ/2].map(x=>round(x));
  assert.deepEqual(counts,[3.88,1.67,1.66,3.41,3.84]);
  const text=lesson('king-jack').sections[2].paragraphs.join('');
  for(const value of counts)assert.ok(text.includes(value+' 組'),value);
});
