import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {equityPath} from './study/equity-lines.js';
import nodes from './study/data.js';
import decisions from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import {riverOutcomes,showdownRates} from './study/runout.js';

const delay='srp80-utg-bb-As7d2c-X-X-4h',second=delay+'-X-vs-R2';
const barrel='srp80-utg-btn-As7d2c-vs-R2p35-C-4h',facing=barrel+'-vs-R3p9';
const raised='srp50-co-bb-As7d2c-X-vs-R2-vs-R7p55-C-4h',stopped=raised+'-X-vs-R7';
const read=id=>{
  const entry=articleById.get(id);
  assert.ok(entry,id);
  return entry.lesson;
};
const rows=(id,index)=>read(id).sections[index].chart.rows.map(([,x])=>x);
const rounded=(x,d=2)=>+x.toFixed(d);

test('the eight A72 turn lessons replay the right seat, suit pair and selected price in the reader and share link',()=>{
  for(const [key,topic,id,combo,reply] of [
    ['core-turn-ace-delay','turn_xx',delay,'5s3s'],
    ['core-turn-ace-pocket','turn_bc',facing,'5h5d'],
    ['ace-four-pairs',null,delay+'-X','8h8d',second],
    ['ace-four-gutshot',null,second,'8d6d'],
    ['ace-four-barrel',null,barrel,'AhJd',facing],
    ['ace-four-check',null,barrel+'-X','8s7s',barrel+'-X-vs-R23p6'],
    ['ace-four-raise',null,raised.replace('50','80'),'5s3s'],
    ['ace-four-trap',null,raised+'-X','Ac5c',stopped],
  ]){
    const l=read(key),entry=articleById.get(key);
    if(topic)assert.equal(entry.unit.topic,topic);
    else assert.equal(entry.chapter.route,'turn');
    assert.equal(l.replyStudy?.id,reply);
    const {lesson:{spectrum,nodeIds},rivers}=readerData(l);
    assert.equal(nodeIds[0],id);
    assert.equal(spectrum[0],id);
    assert.equal(spectrum[5],combo);
    assert.ok(JSON.parse(decisions[id].rows).some(([hand])=>hand===combo));
    const doc=studyText('/study/lesson/'+exampleId(key));
    assert.ok(doc.includes('/study/'+equityPath(...spectrum)),key);
    for(const item of nodeIds){
      assert.equal(nodes[item].mode,'ChipEV');
      assert.equal(nodes[item].board.slice(0,6),'As7d2c');
      assert.ok(nodes[item].hands[l.focusByNode?.[item]??l.focus]?.reach>0,key+' '+item);
    }
    for(const game of rivers??[]){
      assert.equal(game.board,'As7d2c4h');
      assert.ok(doc.includes('逐張比較河牌'));
      for(const [i,seat] of game.seats.entries()){
        const actual=JSON.parse(deals[id].players[seat].rows);
        for(const hand of game.hands[i])assert.ok(actual.some(([c])=>c===hand),key+' '+seat+' '+hand);
      }
    }
  }
});

test('BB’s checking frequency on the turn and the amount left after checking have separate denominators',()=>{
  const key='core-turn-ace-delay';
  assert.deepEqual(rows(key,1),[74.6,1.2,1.5,4.5]);
  assert.deepEqual(rows(key,3),[2.985,.036,.045,.134]);
  assert.ok(!read(key).nodeIds.includes('srp50-co-bb-As7d2c-X-X-4h-X'));
  const other=JSON.parse(deals['srp50-co-bb-As7d2c-X-X-4h'].players.CO.rows);
  assert.ok(other.length&&other.every(([,w])=>w<.005));
});

test('after a second bet the 55, 66 illustration distinguishes a free river from the value of a call',()=>{
  const key='core-turn-ace-pocket';
  assert.deepEqual(rows(key,3),[3.11,1.38,1.96,.01]);
  const river=read(key).sections.find(s=>s.riverStudy).riverStudy;
  assert.deepEqual(river.hands[0],['5h5d','6h6d']);
  const wins=river.hands[0].map(h=>river.hands[1].map(v=>riverOutcomes(river.board,h,v).filter(o=>o.result>0).length));
  assert.deepEqual(wins,[[6,4,38],[2,0,38]]);
});

// Reconstruct card removal from physical rows. In particular 21 BB choices
// at 50bb omit more than half the reach without the thin response rows.
function response(id,hero,code){
  const {rows,actions}=decisions[id];
  const full=JSON.parse(rows).map(([c,w,,...v])=>[c,w,...v.slice(0,actions.length).map(f=>f/1e5)]);
  const legal=full.concat(thin[id].rows).filter(([c])=>hero.match(/../g).every(card=>!c.includes(card)));
  const equity=showdownRates(nodes[id].board,hero,legal.map(([c])=>c));
  let total=0,mass=0,points=0;
  for(const [i,[,w,...freq]] of legal.entries()){
    const weight=w*freq[actions.indexOf(code)];
    total+=w;
    mass+=weight;
    points+=weight*equity[i];
  }
  return {share:mass/total,eq:points/mass};
}

test('a delayed 2bb bet folds out live overcards against eights and mostly dead hands against kings',()=>{
  const hands=['KhKd','QhQd','8h8d'],folds=hands.map(c=>response(second,c,'F'));
  assert.deepEqual(rows('ace-four-pairs',1),folds.map(x=>rounded(100*x.share)));
  assert.deepEqual(rows('ace-four-pairs',2),folds.map(x=>rounded(100*(1-x.eq))));
});

test('a five can chop the low straight but gives 86 the only winning hand',()=>{
  const key='ace-four-gutshot';
  const river=read(key).sections.find(s=>s.riverStudy).riverStudy;
  for(const [h,expected] of [['8d3d',0],['8d6d',1]]){
    const fives=riverOutcomes(river.board,h,'Ah3h').filter(x=>x.card[0]==='5');
    assert.equal(fives.length,4);
    assert.ok(fives.every(row=>row.result===expected));
  }
  assert.deepEqual(rows(key,3),[-.71,-.26,-.67,.06]);
});

test('the small UTG barrel is priced against actual callers, with the same suit blockers as in the replay',()=>{
  const hands=['AhJd','AhQd','AdKs'];
  assert.deepEqual(rows('ace-four-barrel',2),hands.map(c=>rounded(100*response(facing,c,'C').eq)));
  assert.deepEqual(rows('ace-four-barrel',3),[53.92,53.97,54.05]);
});

test('when UTG checks a 7 blocks two set combinations and carries five winning rivers against AJ',()=>{
  const key='ace-four-check';
  assert.deepEqual(rows(key,3),[.555,.223]);
  // R23.6 and R35.4 would charge 88 very different amounts to turn it into a bluff.
  assert.deepEqual(rows(key,4),[1.78,-.02,.01,-.75]);
  const {board,hands}=read(key).sections.find(s=>s.riverStudy).riverStudy;
  assert.deepEqual(hands[0].map(h=>riverOutcomes(board,h,'AhJd').filter(o=>o.result>0).length),[5,2]);
});

test('UTG keeps more kings than queens against a double pot bet. BTN must also compare against checking back',()=>{
  const id=barrel+'-X-vs-R23p6',key='ace-four-check';
  assert.ok(read(key).nodeIds.includes(id));
  assert.equal(nodes[id].pot,35.4);
  const n=decisions[barrel+'-X'],ix=n.actions.indexOf('R23.6');
  const hands=JSON.parse(n.rows);
  assert.deepEqual(['8s7s','8h8d'].map(h=>hands.find(([c])=>c===h)[3+ix]),[29000,0]);
  assert.deepEqual(rows(key,5),[99.19,99.83,61.26,.69]);
  assert.deepEqual(rows(key,6),[2.1451,4.7461,4.7523]);
});

test('the BB turn comparison uses the same 7.55bb check-raise at both depths, even when a different size dominates',()=>{
  const key='ace-four-raise';
  const first=read(key).nodeIds.slice(0,2).map(id=>nodes[id]);
  assert.deepEqual(first.map(n=>[n.depth,n.pot,n.line[1]]),[[80,21.2,'X-R2-R7.55-C'],[50,21.2,'X-R2-R7.55-C']]);
  assert.deepEqual(rows(key,2),[94.6,8.2,.5,89.7]);
  assert.deepEqual(rows(key,5),[28.84,36.13,42.42,16.52]);
});

test('after the rare check the bettor faces all BB responses, including hands with a reach below half a percent',()=>{
  const key='ace-four-trap';
  assert.equal(JSON.parse(decisions[stopped].rows).length,21);
  assert.equal(thin[stopped].rows.length,224);
  const showing=rows(key,1);
  assert.deepEqual(showing,[45.47,54.53]);
  const fold=response(stopped,'Ac5c','F'),call=response(stopped,'Ac5c','C');
  assert.deepEqual(rows(key,2),[rounded(100*fold.share),rounded(100*call.share),rounded(100*(1-fold.share-call.share))]);
  assert.deepEqual(rows(key,4),[4.02,-.05,6.3,2.38]);
});

test('80bb A724，CO 持 A7 面對兩個價格，BB 的順子和頂兩對如何換位',async()=>{
  const {deepRaise}=await import('./study/course/turn/deep-raise.js');
  const deep=raised.replace('50','80');
  const sizes=[deep+'-vs-R17p6',deep+'-vs-R26p5'];
  const {sections}=deepRaise.find(l=>l.id==='ace-four-raise');
  const s=sections.find(s=>s.range?.ids.includes(sizes[0]));
  assert.deepEqual(s?.range.ids,sizes);
  assert.equal(s.range.hand,'A7o');
  const mix=sizes.flatMap((id,i)=>{
    assert.equal(nodes[id].actor,'CO');
    assert.equal(nodes[id].pot,i?47.7:38.8);
    assert.ok(read('ace-four-raise').nodeIds.includes(id));
    const legal=JSON.parse(deals[id].players.BB.rows).filter(([h])=>!h.includes('Ad')&&!h.includes('7h'));
    const sum=group=>group.reduce((n,[,w])=>n+w,0);
    return ['53','A7'].map(key=>rounded(100*sum(legal.filter(([c])=>c[0]+c[2]===key))/sum(legal)));
  });
  assert.deepEqual(mix,[19.21,.62,.27,16.82]);
  assert.deepEqual(s.chart.rows.map(([,n])=>n),mix);
  assert.deepEqual(rows('ace-four-raise',6),mix);
});

test('同一組 A7 換到大盲，對上 CO 全下的勝率比對上跟注還高',async()=>{
  const {deepRaise}=await import('./study/course/turn/deep-raise.js');
  const id=raised.replace('50','80')+'-vs-R26p5';
  const resolve=code=>response(id,'Ad7h',code);
  const actual=['C','RAI'].flatMap(code=>{
    const result=resolve(code);
    // The public reaction store serializes equity to five decimals before converting to %.
    if(code==='RAI')assert.equal(rounded(result.eq,8),.92874828);
    return [rounded(result.share*100),rounded(rounded(result.eq,5)*100)];
  });
  assert.deepEqual(actual,[36.4,79.41,2.41,92.88]);
  assert.deepEqual(rows('ace-four-raise',7),actual);
  const all=deepRaise.find(l=>l.id==='ace-four-raise').sections;
  assert.ok(all.some(s=>JSON.stringify(s.chart?.rows.map(([,x])=>x))===JSON.stringify(actual)));
  const {rows:physical,actions}=decisions[id];
  const combos=JSON.parse(physical).map(([c,w,,...v])=>[c,w,...v.slice(0,actions.length).map(f=>f/1e5)]);
  let jam=0,ak=0;
  for(const [c,w,...freq] of combos.concat(thin[id].rows)){
    if(c.includes('Ad')||c.includes('7h'))continue;
    const allIn=w*freq[actions.indexOf('RAI')];
    jam+=allIn;
    if(/^A.K/.test(c))ak+=allIn;
  }
  assert.equal(rounded(ak/jam*100),52.46);
  const behind=JSON.parse(deals[id].players.BB.rows).filter(([h])=>!h.includes('Ac')&&!h.includes('Kd'));
  const total=rows=>rows.reduce((s,[,w])=>s+w,0);
  assert.equal(rounded(100*total(behind.filter(([h])=>/^5.4/.test(h)))/total(behind)),13.85);
  assert.deepEqual(['AcKd','7s7c'].map(h=>riverOutcomes('As7d2c4h','5s4s',h).filter(r=>r.result>0).length),[9,4]);
});

test('CO 拿 A7 時由 BB 防守，50bb 轉牌跟 7bb 的頂對以 AT 和 A9 為例',async()=>{
  const {deepRaise}=await import('./study/course/turn/deep-raise.js');
  const {sections}=deepRaise.find(l=>l.id==='ace-four-raise');
  const decision=sections.find(s=>s.range?.ids.includes(raised+'-X'));
  const response=sections.find(s=>s.range?.ids.includes(stopped));
  assert.equal(nodes[stopped].actor,'BB');
  assert.equal(nodes[stopped].pot-nodes[raised+'-X'].pot,7);
  const call=nodes[stopped].actions.findIndex(a=>a.code==='C');
  assert.deepEqual(['ATo','ATs','A9o'].map(k=>rounded(nodes[stopped].hands[k].freq[call]*100,1)),[98.9,99.5,100]);
  const legal=JSON.parse(deals[raised+'-X'].players.BB.rows).filter(([c])=>!c.includes('Ad')&&!c.includes('7h'));
  assert.equal(legal.filter(([c])=>/^A.[KQ]/.test(c)).length,0);
  for(const k of ['T','9']){
    assert.ok(legal.some(([c,w])=>c[0]==='A'&&c[2]===k&&w>0));
  }
  assert.match(decision.paragraphs.join(''),/AT.+A9/);
  assert.doesNotMatch(decision.paragraphs.join(''),/向 AK、AQ/);
  assert.match(response.range.label,/ATo/);
});
