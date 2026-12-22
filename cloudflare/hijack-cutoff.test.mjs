import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {classes} from './study/hand-classes.js';
import showdown from './study/showdown.json' with {type:'json'};
import {readJam} from './study/jam-pressure.js';
import {readerData,readingPage} from './study/reader.js';
import {hijackCutoff} from './study/content/preflop/hijack-cutoff.js';

const lesson=slug=>hijackCutoff.find(l=>l.id==='hj-co-'+slug);
const rows=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,v])=>v);
const range=(id,h)=>nodes[id].hands[h];
const cents=v=>+v.toFixed(2);
const pct=v=>cents(100*v);
const milli=v=>+v.toFixed(3);
const delta=(id,h,which,base)=>{
  const {ev}=range(id,h);
  return milli(ev.at(which)-ev.at(base));
};
const equity=(hero,villain)=>showdown.matrix[classes.indexOf(hero)][classes.indexOf(villain)]/10000;
const open25='d25-HJ-CO-2',jam25='br-d25-HJ-CO-2-RAI-F-F-F';
const open30='d30-HJ-CO-2',small30='d30-HJ-CO-3',jam30='d30-HJ-CO-3jam';
const back40='x-MTTGeneral-40.0-F-F-F-R2.3-R6.3-F-F-F';
const back60='br-d60-HJ-CO-2-R7.5-F-F-F';

test('the six decisions deal the exact seat, cards and price before any replay or comparison',()=>{
  const examples=[
    ['tens',open25,'TT',4.6],['jacks',open30,'KJs',4.6],['call',jam30,'KQs',34.6],
    ['ace',open30,'AJo',4.6],['nines','br-'+back40+'-R13','99',21.8],
    ['sevens','d50-HJ-CO-4jam','77',59.4],
  ];
  assert.equal(hijackCutoff.length,examples.length);
  const chapter={list:hijackCutoff,name:'HJ 與 CO'};
  for (const [slug,id,hand,pot] of examples){
    const l=lesson(slug),{rows:replay,lesson:view}=readerData(l);
    assert.equal(view.nodeIds[0],id);
    assert.equal(view.examples[0],hand);
    assert.equal(nodes[id].pot,pot);
    assert.equal(new Set(l.nodeIds).size,l.nodeIds.length);
    for (const [i,k] of l.nodeIds.entries()){
      const n=nodes[k];
      assert.equal(n.mode,'ChipEV');
      assert.ok(n.stacks.every(d=>d===n.depth));
      assert.equal(n.street,'preflop');
      assert.deepEqual(replay[i].line,n.line);
      assert.ok(n.hands[view.examples[i]]?.reach>0);
    }
    const html=readingPage(l,{chapter,related:[]});
    assert.equal(html.match(/<figure /g)?.length,l.sections.length);
    assert.ok(html.includes('data-material="hands"'));
    for(const {chart} of l.sections){
      assert.ok(chart?.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([k,v])=>k&&Number.isFinite(v)));
    }
  }
});

test('25bb TT takes down more live overcards than QQ without giving up the lower pairs',()=>{
  const hands=['AA','QQ','JJ','TT','99'];
  assert.deepEqual(rows('tens',0),hands.map(h=>pct(range(open25,h).freq[3])));
  assert.deepEqual(rows('tens',0),[0,0,28.37,100,98.4]);
  assert.deepEqual(rows('tens',2),['KQo','AJo','KJs','66','99'].map(h=>pct(range(jam25,h).freq[1])));
  assert.deepEqual(rows('tens',3),['TT','QQ'].flatMap(h=>['KQo','QJs'].map(k=>pct(equity(h,k)))));
  assert.deepEqual(rows('tens',4),['TT','JJ','QQ','AA'].map(h=>delta(open25,h,3,1)));
  assert.deepEqual(rows('tens',4),[.085,0,-.238,-1.59]);
  assert.equal(range(jam25,'QJs').freq[0],1);
  assert.deepEqual(rows('tens',1),[88.8,0,99.8,100]);
});

test('the jack blockers remove different calls even where the gain over a flat is zero',()=>{
  const hands=['KQs','KJs','QJs','JTs'];
  assert.deepEqual(rows('jacks',0),[0,92.8,90.6,0]);
  for(const h of ['AJo','KQo','KJo','QJo'])assert.equal(range(jam30,h).freq[0],1);
  assert.deepEqual(rows('jacks',1),['AJo','KQo','QJo'].map(k=>pct(equity('KJs',k))));
  assert.deepEqual(rows('jacks',2),[80.72,83.72,83.72,88.72]);
  assert.deepEqual(rows('jacks',3),hands.map(h=>delta(open30,h,3,1)));
  assert.deepEqual(rows('jacks',4),['UTG','LJ','HJ'].map(p=>pct(range('d30-'+p+'-CO-2','KJs').freq[3])));
  assert.equal(delta('d30-UTG-CO-2','KJs',3,1),-.134);
  assert.equal(delta('d30-HJ-BTN-2','JTs',3,1),.006);
  for(const k of ['AJo','KQo'])assert.equal(range('d30-UTG-CO-3jam',k).freq[0],1);
});

test('the two equally blocked jam ranges hold the same seven classes but price KQs and AJo differently',()=>{
  const raw=nodes[open30].hands;
  const live=['AKo','AQo','KJs','QJs','TT','99','88'];
  assert.deepEqual(Object.keys(raw).filter(h=>raw[h].freq[3]>0).sort(),[...live].sort());
  // After removing KsQs or AsJd, each offsuit broadway loses three
  // combinations and each suited one loses a single suit in both cases.
  const weights=live.map((h,i)=>[9,9,3,3,6,6,6][i]*raw[h].freq[3]);
  const sum=xs=>xs.reduce((s,x)=>s+x,0);
  const compare=(hero,factor)=>{
    const w=weights.map((x,i)=>[2,3].includes(i)?x*factor:x);
    return pct(sum(w.map((x,i)=>x*equity(hero,live[i])))/sum(w));
  };
  const price=pct(27.9/(nodes[jam30].pot+27.9));
  assert.equal(milli(sum(weights)),17.616);
  assert.deepEqual(rows('call',0),['KQo','AJo','AQo','KQs'].map(h=>delta(jam30,h,1,0)));
  assert.deepEqual(rows('call',1),[6.03,1.44,5.502,4.644]);
  assert.deepEqual(rows('call',2),['AKo','99'].flatMap(v=>['AJo','KQs'].map(h=>pct(equity(h,v)))));
  assert.deepEqual(rows('call',3),[price,compare('AJo',1),compare('KQs',1),compare('KQs',.5)]);
  const lab=readJam(lesson('call').jamStudy.split('/'));
  assert.equal(lab.link.reply,jam30);
  assert.equal(lab.hero,'KQs');
  assert.equal(pct(lab.after.eq),compare('KQs',.5));
  assert.ok(lab.after.eq<lab.price&&lab.base.eq>lab.price);
  assert.deepEqual(rows('call',4),[2.631,.53,.278,1.511]);
});

test('a hand mixing into the 3bet sees a conditional call rate, not its full twelve combinations',()=>{
  const arrivals=['br-d25-HJ-CO-2-R6.1-F-F-F-RAI','d30-HJ-CO-4jam',
    'br-d35-HJ-CO-2-R6.6-F-F-F-RAI','br-'+back40+'-RAI'];
  assert.deepEqual(rows('ace',0),[25,30,35,40].map(d=>pct(range('d'+d+'-HJ-CO-2','AJo').freq[2])));
  assert.deepEqual(rows('ace',1),['ATo','AJo','AQo','AKo'].map(h=>pct(range(small30,h).freq[1])));
  assert.equal(milli(range(open30,'AJo').freq[2]*12),3.672);
  assert.equal(milli(range(arrivals[1],'AJo').reach*range(arrivals[1],'AJo').freq[1]),1.632);
  assert.deepEqual(rows('ace',2),['AJo','ATo'].flatMap(h=>['JJ','TT'].map(k=>pct(equity(h,k)))));
  assert.deepEqual(rows('ace',3),arrivals.map(id=>delta(id,'AJo',1,0)));
  assert.deepEqual(rows('ace',4),['ATo','AJo','AQo'].map(h=>pct(range('br-'+back40+'-R13',h).freq[1])));
  assert.equal(delta('d30-HJ-CO-4jam','ATo',1,0),-.894);
});

test('40bb 99 jams against 13 while AA waits, and the 60bb 5bet costs over a blind',()=>{
  const small='br-'+back40+'-R13';
  assert.deepEqual(rows('nines',0),['88','99','TT','QQ','AA'].map(h=>pct(range(small,h).freq[2])));
  assert.deepEqual(rows('nines',2),[1.11,.185,2.82,1.41]);
  assert.equal(range(back40,'99').freq[2],.185);
  assert.deepEqual(rows('nines',1),[76.4,9.5,0,0]);
  assert.equal(milli(range(back40,'ATo').freq[2]*12),2.82);
  assert.deepEqual(rows('nines',3),['77','88','99','AA'].map(h=>delta(small,h,2,1)));
  assert.deepEqual(rows('nines',4),[small,'d50-HJ-CO-4',back60+'-R18'].map(id=>delta(id,'99',2,1)));
  assert.deepEqual(rows('nines',4),[.072,.003,-1.082]);
  assert.equal(delta('br-'+back40+'-RAI','99',1,0),2.398);
});

test('77 crosses the 4bet boundary twice despite increasing prices, with a narrow five-hand range at 60bb',()=>{
  const ids=['br-'+back40+'-RAI','d50-HJ-CO-4jam',back60+'-RAI','d80-HJ-CO-4jam'];
  const prices=ids.map((id,i)=>{
    const cost=nodes[id].depth-[6.3,6.9,7.5,8][i];
    return pct(cost/(cost+nodes[id].pot));
  });
  assert.deepEqual(rows('sevens',0),ids.map(id=>pct(range(id,'77').freq[1])));
  assert.deepEqual(rows('sevens',1),ids.map(id=>delta(id,'77',1,0)));
  assert.deepEqual(rows('sevens',1),[.002,-.032,.015,-.179]);
  assert.deepEqual(prices,[40.85,42.05,42.86,44.31]);
  const jam=Object.entries(nodes[back60].hands).filter(([,h])=>h.freq.at(-1)>0);
  assert.deepEqual(jam.map(([h])=>h).sort(),['A4s','A5s','AKo','JJ','TT']);
  let mass=0,won=0;
  for (const [h,{reach,freq}] of jam){
    mass+=reach*freq.at(-1);
    won+=reach*freq.at(-1)*equity('77',h);
  }
  assert.equal(milli(mass),18.864);
  assert.deepEqual(rows('sevens',2),[13.38,12,7.104,7.608]);
  assert.equal(range('d60-HJ-CO-2','77').freq[1]>.5,true);
  assert.deepEqual(rows('sevens',3),[prices[2],pct(won/mass),pct((won+equity('77','JJ'))/(mass+1))]);
  assert.deepEqual(rows('sevens',4),['66','77','88','AQo'].map(h=>delta(ids[2],h,1,0)));
});

test('at 60bb the non-jam keeps QQ+ and leaves CO a flop, while AQo releases against the shove',()=>{
  const small=back60+'-R18',jam=back60+'-RAI';
  assert.ok(lesson('sevens').nodeIds.includes(small));
  assert.equal(nodes[small].line[0],nodes[back60].line[0]+'-R18');
  assert.deepEqual(['AA','KK','QQ'].map(h=>range(back60,h).freq[2]),[1,1,1]);
  assert.deepEqual(rows('sevens',5),['77','AQo'].flatMap(h=>[small,jam].map(i=>delta(i,h,1,0))));
  assert.deepEqual(rows('sevens',5),[1.05,.015,.777,-.802]);
  assert.deepEqual(rows('sevens',6),[94.76,36.91,18.37,76]);
});

test('a heads-up jam risks the full CO stack and earns only the initial pot when HJ folds',()=>{
  assert.deepEqual(rows('tens',5),[4.6,2.778,8.813]);
  assert.deepEqual(rows('jacks',5),[4.6,-11.325,-11.144,16.788]);
  for(const h of ['AJo','KQo','QJo'])assert.equal(range('d30-HJ-CO-3jam',h).freq[0],1);
});

test('removing the weak aces does not reverse the ranking until the mirror AQo is excluded',()=>{
  assert.deepEqual(rows('call',5),[44.89,45.82,48.07,45.17]);
});

test('the overpairs matter on J72 and barely affect A72 after the 40bb re-raise',()=>{
  assert.deepEqual(rows('ace',5),[77.45,77.49,56,86.13]);
});

test('the share of queens or better in a small 4bet declines despite a rising combo count',()=>{
  assert.deepEqual(rows('nines',5),[47.31,40.26,36.56,40.88]);
});
