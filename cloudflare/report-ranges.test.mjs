import test from 'node:test';
import assert from 'node:assert/strict';
import matches from './study/matchups.json' with {type:'json'};
import spreads from './study/report-spread.json' with {type:'json'};
import samples from './study/flops-data.json' with {type:'json'};
import nodes from './study/data.js';
import {distribution,spreadText} from './study/report-outliers.js';
import {lookup} from './study/matchups.js';
import {count,range} from './study/content/flop/short-report-study.js';
import {reportArrivals,survivingPairs} from './study/report-arrivals.js';
import {visualText} from './study/visual-text.js';
import {sliceStudy,readSlices,applySlice} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';

const key='80/4bet/HJ/CO/';
const matchup=lookup(matches,80,'4bet','HJ','CO');
const call='d80-HJ-CO-4',raise='d80-HJ-CO-3';
const sample=(actions={})=>({
  'nodes.json':{[call]:nodes[call],[raise]:nodes[raise],...actions},
  'matchups.json':[matchup],
  'report-spread.json':Object.fromEntries(['oop','ip'].map(side=>[key+side,spreads[key+side]])),
  'flops-data.json':samples
});

test('K93 to Q93 uses AK actually carried through 21.8bb, with board removal and no post-check claim',()=>{
  const doc=visualText(('report/'+key+'ip/king/spread/matched').split('/'));
  // HJ 4bets all AKs + 87.5% AKo. CO reaches the final call with only
  // 10.8 AKo, and calls 9.556% of those plus 6% of AKs. One K blocks 1/4.
  assert.doesNotMatch(doc,/\b[QK]9[os]?\b/);
  assert.match(doc,/AK.*頂對.*高牌/);
  assert.match(doc,/K.*擋.*組/);
  assert.match(doc,/HJ.*10\.88.*14\.5.*CO.*0\.95.*1\.27/);
  // Public preflop frequencies cannot reproduce the exact flop snapshot
  // (e.g. HJ 14.5 AK projected on Q87 vs 14.512 in its solved hand rows).
  assert.match(doc,/翻前.*估算.*公共牌.*過牌/);
  assert.ok(doc.includes('21.8bb'));
});

test('the report slice carries both players once, without touching the preflop assets in the Worker',()=>{
  const source=sample(),{data,index,manifest}=sliceStudy(source);
  const opened=[];
  const files=readSlices({slice(a,b){
    opened.push(Object.keys(index).find(k=>index[k][0]===a));
    return data.slice(a,b);
  }},index,manifest,unpackStudy);
  const first=files['report-spread.json'][key+'ip'];
  assert.ok(first.$arrivals?.rows.length);
  assert.equal(first.$arrivals,files['report-spread.json'][key+'oop'].$arrivals);
  assert.ok(!opened.some(k=>k.startsWith('p-')));
  assert.deepEqual(first,source['report-spread.json'][key+'ip']);
  for(const [hand,oop,ip] of first.$arrivals.rows){
    // This HJ vs CO line has detailed weights for both seats. A colour
    // tile cannot replace the actual 4bet or call frequency.
    for(const [node,code,mass] of [[nodes[raise],'R21.8',oop],[nodes[call],'C',ip]]){
      const detail=node.hands[hand];
      assert.ok(detail,hand);
      assert.equal(mass,detail.reach*detail.freq[node.actions.findIndex(a=>a.code===code)],hand);
    }
  }
});

for(const first of ['meta','meta-boards']){
  test('open a report first, then load '+first+' and keep the same spread and decision URLs',()=>{
    const {data,index,paths,chunks}=sliceStudy(sample({flop:nodes['f80-hj-co-Qh8d7h']}));
    const read=name=>unpackStudy(data.slice(...index[name]));
    const files=read('matchups'),reports=files['matchups.json'];
    const spread=reports.$spreads[key+'ip'];
    applySlice(files,read(first));
    applySlice(files,read(first==='meta'?'meta-boards':'meta'));
    assert.equal(files['matchups.json'],reports);
    assert.equal(reports[0].$caller,call);
    for(const id of [chunks[call],chunks.flop,spread]){
      assert.ok(paths[id]);
      assert.equal(files.$paths[id],paths[id]);
    }
  });
}

test('a different preflop raise cannot supply a range for the same positions',()=>{
  const wrong={...nodes[raise],actions:nodes[raise].actions.map(a=>a.code==='R21.8'?{...a,code:'R21'}:a)};
  const {data,index,manifest}=sliceStudy(sample({[raise]:wrong}));
  const files=readSlices(data,index,manifest,unpackStudy);
  assert.equal(files['report-spread.json'][key+'ip'].$arrivals,null);
  const d=distribution(matchup,'ip','king','matched');
  const fallback=spreadText({...d,arrivals:null},k=>k);
  assert.doesNotMatch(fallback,/\b[AKQ][KQ9][os]?\b/);
  assert.match(fallback,/K 高.*Q 高/);
});

test('a 20bb 3bet followed by intervening folds keeps UTG as caller, including when SB is OOP',()=>{
  for(const [seat,size] of [['LJ',5],['SB',5.5]]){
    const c=nodes['d20-UTG-'+seat+'-3'],r=nodes[c.parent];
    const [oop,ip]=seat==='SB'?[seat,'UTG']:['UTG',seat];
    const m={depth:20,gametype:c.gametype,line:c.line[0]+'-C',opener:'UTG',defender:seat,
      pot:'3bet',oop:{actor:oop},ip:{actor:ip}};
    assert.ok(m.line.includes('-R'+size+'-F'));
    const {rows}=reportArrivals(m,c,r);
    assert.ok(rows);
    const before=rows.find(([k])=>k==='AKs');
    // LJ raises 61.5% while UTG never calls with AKs. SB never raises this
    // hand to 5.5bb while UTG calls 31% of the four suited combinations.
    assert.deepEqual(before,['AKs',0,seat==='LJ'?2.46:1.24]);
    const hand=survivingPairs(rows,'Kh7h6d','Qh7h6d').find(x=>x.name==='AKs');
    assert.deepEqual(hand.left.map(n=>+n.toFixed(3)),[0,seat==='LJ'?1.845:.93]);
    assert.deepEqual(hand.right,before.slice(1));
  }
});

test('paired cards, two different blockers and a possible flush do not get counted as one rank-only outcome',()=>{
  const rows=[['AA',6,3],['AKs',4,2],['AKo',12,6]];
  const out=survivingPairs(rows,'AhKd3c','AhKh3c');
  // AhKd leaves two AKs and seven AKo, AhKh leaves three and six.
  assert.deepEqual(out.find(x=>x.name==='AK').left,[9,4.5]);
  assert.deepEqual(survivingPairs(rows.slice(0,2),'AhKd3c','AhKh3c')
    .find(x=>x.name==='AKs').right,[3,1.5]);
  assert.deepEqual(survivingPairs(rows,'AhAd3c','KhKd3c').find(x=>x.name==='AA').left,[1,.5]);
  const mono=survivingPairs(rows,'Kh9h3h','Qh9h3h');
  assert.ok(!mono.some(x=>['AK','AKs'].includes(x.name)));
  assert.deepEqual(mono.find(x=>x.name==='AKo').left,[9,4.5]);
});

test('the exact price, responder and closing call must all agree, even if the caller id was supplied',()=>{
  const c=nodes[call],r=nodes[raise];
  const uncalled={...matchup,line:c.line[0]};
  assert.equal(reportArrivals(uncalled,c,r),null);
  assert.equal(reportArrivals({...matchup,pot:'SRP'},c,r),null);
  assert.equal(reportArrivals(matchup,{...c,actor:r.actor},r),null);
  assert.equal(reportArrivals(matchup,c,{...r,mode:'ICM'}),null);
});

test('a real made straight can become a draw, and a different board can change just the draw',()=>{
  const read=family=>visualText(('report/'+key+'ip/'+family+'/spread/matched').split('/'));
  // On KQT a real 4bet holding, AJo, makes Broadway. QT9 requires 8 or K.
  assert.match(read('gap1'),/AJo.*順子.*8.*K/);
  // T9s is absent from HJ's raise in this sample, but CO calls 1.144
  // weighted combinations. A62 to A86 changes only the straight draw.
  assert.match(read('aceDry'),/T9s.*7.*順/);
  assert.match(read('aceDry'),/CO.*1\.14 組/);
});

test('a missing frequency is unknown, even when the alternative size has a colour in the grid',()=>{
  const c=nodes[call];
  const {AKs,...hands}=c.hands;
  assert.ok(AKs);
  const {rows}=reportArrivals(matchup,{...c,hands},nodes[raise]);
  assert.ok(rows.some(([k])=>k==='AKo'));
  assert.deepEqual(rows.find(([k])=>k==='AKs'),['AKs',4,null]);
  const pairs=survivingPairs(rows,'Kh9d3c','Qh9d3c');
  assert.ok(pairs.some(x=>x.name==='AKo'));
  assert.ok(!pairs.some(x=>x.name==='AK'));
  const suited=pairs.find(x=>x.name==='AKs');
  assert.deepEqual(suited.left,[3,null]);
  assert.deepEqual(suited.right,[4,null]);
});

test('a missing opposing hand keeps the independent AA4, K96, KJJ and 977 weights in both seat orders',()=>{
  const early=lookup(matches,50,'4bet','UTG','LJ');
  const bb=lookup(matches,50,'3bet','HJ','BB');
  // UTG four-bets 4 x .16 A4s and .56 x .44286 K7s. AhAd4h leaves
  // two A4s and four K7s. A K-high board leaves all A4s and three K7s.
  for(const [board,total,aces,kings] of [
    ['AhAd4h',20.376,.32,.248],['Kh9h6d',25.838,.64,.186],['KhJhJd',23.788,.64,.186]
  ]){
    const rows=range(early,'UTG',board);
    assert.equal(count(rows,()=>true),total,board);
    assert.equal(count(rows,r=>r.hand==='A4s'),aces);
    assert.equal(count(rows,r=>r.hand==='K7s'),kings);
  }
  // BB three-bets to 9.8, HJ calls. Two sevens block six of BB's twelve
  // A7o, while all twelve A5o are legal.
  const blind=range(bb,'BB','9h7h7d');
  assert.equal(count(blind,r=>r.hand==='A7o'),.54);
  assert.equal(count(blind,r=>r.hand==='A5o'),2.4);
  assert.equal(count(blind,()=>true),111.665);
  const againstA4=range(early,'LJ','AhAd4h','Ac4c');
  assert.ok(againstA4.length>0);
  assert.ok(againstA4.every(r=>!r.combo.includes('Ac')&&!r.combo.includes('4c')));
  // BTN three-bets only .20 effective combos of 65s and calls all of them.
  const late=lookup(matches,50,'4bet','UTG+1','BTN');
  assert.equal(count(range(late,'BTN','8h7d3h'),r=>r.hand==='65s'),.2);
  assert.equal(count(range(late,'UTG+1','8h7d3h'),r=>r.hand==='A3s'),.42);
});

test('a one-sided spread survives packing and never calls a missing frequency a zero',()=>{
  const {AKs,...hands}=nodes[call].hands;
  assert.ok(AKs);
  const {data,index,manifest}=sliceStudy(sample({[call]:{...nodes[call],hands}}));
  const files=readSlices(data,index,manifest,unpackStudy);
  const arrivals=files['report-spread.json'][key+'ip'].$arrivals;
  assert.deepEqual(arrivals.rows.find(([h])=>h==='AKs'),['AKs',4,null]);
  const d=distribution(matchup,'ip','king','matched');
  const text=spreadText({...d,arrivals:{...arrivals,rows:[['AKs',4,null]]}},k=>k);
  assert.match(text,/AKs.*HJ.*3.*4.*CO.*(不明|未|缺)/);
  assert.doesNotMatch(text,/CO 在這條線留下 0 組/);

  const reverse=spreadText({...d,arrivals:{...arrivals,rows:[['AKs',4,1],['AQo',null,2]]}},k=>k);
  assert.match(reverse,/AQo.*HJ.*(未|缺|不明).*CO.*1\.5 組/);
});
