import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldSqueeze} from './study/course/preflop/field-squeeze.js';
import {rangeData} from './study/course/range-data.js';
import {versus,percent,shareOf} from './study/content/core/defence-ranges.js';
import nodes from './study/data.js';

function passage(lesson,spot){
  const part=fieldSqueeze.find(l=>l.id===lesson).sections.find(s=>s.range?.ids.includes(spot));
  assert.ok(part,lesson+' 應能直接比較 '+spot);
  return part;
}

test('30bb HJ 拿 99，LJ 跟注 BTN 全下才改打三人底池。TT 要再看誰開池跟注',()=>{
  const {range,chart}=passage('squeeze-inside-nines','sq30-LJ-HJ-BTN-open-calls');
  const [solo,three]=range.ids.map(id=>nodes[id]);
  assert.deepEqual([solo,three].map(n=>[n.actor,n.line[0],n.pot,n.hands['99'].freq[1]]),[
    ['HJ','F-F-R2.1-C-F-RAI-F-F-F',36.7,1],['HJ','F-F-R2.1-C-F-RAI-F-F-C',64.6,0]
  ]);
  const gain=n=>+(n.hands['99'].ev[1]-n.hands['99'].ev[0]).toFixed(3);
  assert.deepEqual([gain(solo),gain(three)],[2.112,-2.98]);
  assert.deepEqual(chart.rows.map(([,v])=>v),[1.813,2.091,-1.335,-.557,-2.953,-2.008]);
  assert.deepEqual(rangeData(range).spots.map(s=>s.hands.TT[1]),[1,1,0,0]);
  assert.deepEqual(['LJ','UTG+1','UTG'].map(op=>{
    const n=nodes[op==='LJ'?'sq30-LJ-HJ-BTN-jam':'sq30-'+op+'-HJ-BTN-push-'+op];
    return [n.hands['99'].freq[1],n.hands.AQo.freq[1]];
  }),[[1,1],[1,0],[.33,0]]);
});

test('30bb 盲位先跟，BB 與 LJ 的 TT 面對 CO 或 BTN 推都要分清第一位跟注者',()=>{
  const {range}=passage('squeeze-inside-nines','sq30-LJ-HJ-CO-small-calls');
  const hands=range.ids.map(id=>nodes[id]);
  assert.deepEqual(hands.map(n=>[n.actor,n.line[0],n.pot]),[
    ['BB','F-F-R2.1-C-RAI-F-C',66.2],['LJ','F-F-R2.1-C-RAI-F-F-C',65.7],
    ['BB','F-F-R2.1-C-F-RAI-C',66.2],['LJ','F-F-R2.1-C-F-RAI-F-C',65.7]
  ]);
  assert.deepEqual(rangeData(range).spots.map(s=>s.hands.TT[1]),[0,1,0,1]);
  assert.deepEqual(hands.map(n=>+(n.hands.TT.ev[1]-n.hands.TT.ev[0]).toFixed(3)),[-1.942,.25,-2.158,.295]);
  assert.ok(hands.every(n=>n.hands.AKo.freq[0]===1&&n.hands.AKs.freq[1]===1));
});

test('35bb HJ 平跟、CO 推，後面三家若沒人先跟，UTG 開池時只有大盲拿 TT 跟',()=>{
  const {chart}=passage('squeeze-middle-tens','mid-35-UTG-HJ-CO-jam');
  assert.deepEqual(chart?.rows.map(([,v])=>v),[-.616,-.111,.413,3.221,3.743,4.309]);
  for(const open of ['UTG','LJ']){
    const start=nodes['br-d35-'+open+'-HJ-2-C'];
    const seats=['BTN','SB','BB'].map(seat=>nodes['mid-35-'+open+'-HJ-CO-jam-'+seat]);
    const expected=open==='UTG'?[0,0,.995]:[1,1,1];
    for(const [i,n] of seats.entries()){
      assert.equal(n.line[0],start.line[0]+'-RAI'+'-F'.repeat(i));
      assert.equal(n.hands.TT.freq[1],expected[i]);
    }
    assert.equal(start.hands['99'].freq.at(-1),open==='UTG'?0:.33);
    const shove=versus('br-d35-'+open+'-HJ-2-C','TT','RAI');
    assert.equal(percent(shove.eq),open==='UTG'?47.7:52.42);
    assert.equal(seats[0].hands.AQs.freq[1],0);
  }
});

test('35bb CO 平跟、BTN 推，兩盲的 99 僅在 LJ 開池時願意跟。小盲的 63% 混合只有 0.012bb 差距',()=>{
  const {chart}=passage('squeeze-thirty-five-queen','mid-35-UTG-CO-BTN-jam');
  assert.deepEqual(chart?.rows.map(([,v])=>v),[-1.807,-1.428,.012,.406]);
  const replies=['UTG','LJ'].flatMap(open=>['SB','BB'].map(s=>nodes['mid-35-'+open+'-CO-BTN-jam-'+s]));
  assert.deepEqual(replies.map(n=>n.hands['99'].freq[1]),[0,0,.63,1]);
  assert.ok(replies.every(n=>n.hands.TT.freq[1]===1));
  assert.deepEqual(['UTG','LJ'].map(open=>
    shareOf(versus('br-d35-'+open+'-CO-2-C','99','RAI'),['TT','JJ'])),[26.74,19.67]);
});

test('40bb LJ 開、CO 跟，BTN 直接推才打掉兩盲的 KQs。LJ 已跟時，CO 的 88 也得棄',()=>{
  const {range,comparison}=passage('squeeze-thirty-five-queen','mid-40-LJ-CO-BTN-jam-open-calls');
  assert.deepEqual(comparison.rows.map(([,v])=>v),[
    [.745,.05,.205],[.41,.165,.425],[1,0,0],[1,0,0]
  ]);
  const responses=range.ids.map(id=>nodes[id]);
  assert.deepEqual(responses.map(n=>[n.actor,n.line[0],n.pot]),[
    ['CO','F-F-R2.3-F-C-R8.1-F-F-F',15.2],['CO','F-F-R2.3-F-C-R8.1-F-F-C',21],
    ['CO','F-F-R2.3-F-C-RAI-F-F-F',47.1],['CO','F-F-R2.3-F-C-RAI-F-F-C',84.8]
  ]);
  assert.deepEqual(rangeData(range).spots.map(s=>s.hands['88'][1]),[1,1,1,0]);
  assert.deepEqual(responses.map(n=>+(n.hands['88'].ev[1]-n.hands['88'].ev[0]).toFixed(3)),[.394,.629,.177,-7.255]);
  assert.deepEqual(responses.slice(2).map(n=>n.hands.AQs.freq[1]),[1,0]);
});

test('40bb LJ 平跟後，UTG 先跟全下令 TT 棄牌，先跟到 8bb 則是 AQo 棄牌、AQs 和 66 繼續',()=>{
  const jam=passage('core-squeeze-last-call','course-sq40-UTG-LJ-BTN-jam-flat');
  assert.deepEqual(jam.chart?.rows.map(([,v])=>v),[1.079,-4.977,.585,-4.579]);
  const raise=passage('core-squeeze-last-call','course-sq40-UTG-LJ-BTN-raise-flat');
  assert.deepEqual(raise.comparison?.rows.map(([hand,v])=>[hand,...v.map(p=>+(p*100).toFixed(1))]),[
    ['AQo',100,0,72,0],['AQs',100,100,100,100],['66',81.5,100,85.4,100]
  ]);
  for(const seat of ['BTN','HJ'])for(const move of ['jam','raise']){
    const prefix='course-sq40-UTG-LJ-'+seat+'-'+move;
    const [solo,three]=['-flat','-open-calls'].map(k=>nodes[prefix+k]);
    assert.equal(three.line[0],solo.line[0].replace(/-F$/,'-C'));
    assert.equal(three.pot,move==='jam'?84.8:20.8);
    if(move==='jam')assert.deepEqual([three.hands.TT.freq[1],three.hands.JJ.freq[1]],[0,1]);
  }
});

test('50bb UTG 已跟，LJ 拿 AQo 對 UTG 的單挑勝率相近，跟不同尺寸的 EV 卻相差 1bb',()=>{
  const {chart}=passage('core-squeeze-last-call','course-sq50-UTG-LJ-BTN-raise-open');
  assert.deepEqual(chart?.rows.map(([,v])=>v),[.03,-1.028,.261,-.216,1.655,.635]);
  const equity=['BTN','HJ'].map(seat=>{
    const id='course-sq50-UTG-LJ-'+seat+'-raise-open';
    assert.equal(nodes[id+'-calls'].line[0],nodes[id].line[0]+'-C');
    return percent(versus(id,'AQo','C').eq);
  });
  assert.deepEqual(equity,[47.46,47.46]);
  const raisers=[['br-d50-UTG-LJ-2-C-F-F','R8.1'],['br-d50-UTG-LJ-2-C','R9.2']];
  assert.deepEqual(raisers.map(([id,action])=>
    shareOf(versus(id,'AQo',action),['QQ','KK','AA','AKs','AKo'])),[32.2,37.61]);
});

test('UTG 先跟全下，LJ 在 40bb 跟 JJ，50bb 幾乎只跟 QQ',()=>{
  const {comparison}=passage('core-squeeze-last-call','course-sq50-UTG-LJ-BTN-jam-flat');
  assert.deepEqual(comparison?.rows.map(([h,v])=>[h,...v.map(p=>+(p*100).toFixed(1))]),[
    ['TT',0,0,0,0],['JJ',100,100,4.5,0],['QQ',100,100,100,100]
  ]);
  for(const seat of ['BTN','HJ']){
    const id='course-sq50-UTG-LJ-'+seat+'-jam-open-calls';
    assert.equal(nodes[id].pot,104.8);
    assert.equal(nodes[id].hands.AKo.freq[0],1);
  }
});

test('50bb HJ 平跟、開池者又跟注全下，四個三人底池都只跟 JJ、QQ，AKo 都棄',()=>{
  const {range}=passage('core-squeeze-last-call','course-sq50-UTG-HJ-BTN-jam-open-calls');
  const replies=range.ids.map(id=>nodes[id]);
  assert.deepEqual(replies.map(n=>[n.actor,n.line[0],n.pot]),[
    ['HJ','R2.3-F-F-C-F-RAI-F-F-C',104.8],['HJ','R2.3-F-F-C-F-F-RAI-F-C',104.3],
    ['HJ','F-R2.3-F-C-F-RAI-F-F-C',104.8],['HJ','F-R2.3-F-C-F-F-RAI-F-C',104.3]
  ]);
  assert.ok(rangeData(range).spots.every(s=>s.hands.AKo[0]===1));
  for(const n of replies){
    assert.deepEqual(Object.keys(n.hands).filter(h=>n.hands[h].freq[1]>0).sort(),['JJ','QQ']);
  }
  assert.deepEqual(replies.map(n=>+(n.hands.AKo.ev[1]-n.hands.AKo.ev[0]).toFixed(3)),[-14.194,-10.83,-11.453,-8.249]);
  const {kept}=versus('course-sq50-UTG-HJ-SB-jam-open','AKo','C');
  assert.deepEqual(['AA','KK','QQ','JJ','AKo','AKs'].map(h=>kept.find(a=>a.name===h).w),[3,3,6,6,7,2]);
});

test('50bb CO 平跟，開池者已跟全下，四桌都只跟 JJ、QQ。兩家願意打光的 AQ 增加也沒讓 AKo 變成跟注',()=>{
  const {chart}=passage('core-squeeze-last-call','course-sq50-UTG-HJ-BTN-jam-open-calls');
  assert.deepEqual(chart?.rows.map(([,v])=>v),[-13.392,-9.33,-5.169,-1.833]);
  for(const open of ['UTG','LJ']){
    for(const seat of ['BTN','SB']){
      const prefix='course-sq50-'+open+'-CO-'+seat+'-jam';
      const n=nodes[prefix+'-open-calls'];
      assert.equal(n.line[0],nodes[prefix+'-flat'].line[0].replace(/-F$/,'-C'));
      assert.deepEqual(Object.keys(n.hands).filter(h=>n.hands[h].freq[1]>0).sort(),['JJ','QQ']);
    }
    const sb=versus('br-d50-'+open+'-CO-2-C-F','AKo','RAI');
    const call=versus('sq50-'+open+'-CO-SB-push-'+open,'AKo','C');
    const queens=r=>+r.kept.filter(h=>h.name.startsWith('AQ')).reduce((s,h)=>s+h.w,0).toFixed(2);
    assert.deepEqual([queens(sb),queens(call)],open==='UTG'?[1.18,.07]:[7.79,5.03]);
  }
});

test('50bb HJ 平跟、BTN 推，只有兩盲的 AKo 在 UTG 換成 UTG+1 開池時改跟，兩個原入池位置都會跟',()=>{
  const {comparison}=passage('squeeze-middle-tens','mid-50-UTG-HJ-BTN-jam');
  assert.deepEqual(comparison?.rows.map(([open,v])=>[open,...v]),[
    ['UTG',0,0,1,1],['UTG+1',1,1,1,1]
  ]);
  const shares=['UTG','UTG+1'].map(open=>{
    const start='br-d50-'+open+'-HJ-2-C-F';
    for(const seat of ['SB','BB']){
      const blind=nodes['course-sq50-'+open+'-HJ-BTN-jam-'+seat];
      assert.equal(blind.line[0],nodes[start].line[0]+(seat==='SB'?'-RAI':'-RAI-F'));
      assert.equal(blind.hands.AKs.freq[1],1);
    }
    return percent(versus(start,'AKo','RAI').eq);
  });
  assert.deepEqual(shares,[49.08,54.68]);
});

test('50bb LJ 棄牌後，原先 squeeze 的 HJ 和 BTN 都能用 KQs 跟較小的 4bet，跟注全下則改看 TT',()=>{
  const {range,chart}=passage('squeeze-thirty-five-queen','course-sq50-UTG-LJ-HJ-four-jam');
  const responses=range.ids.map(id=>nodes[id]);
  assert.deepEqual(responses.map(n=>[n.actor,n.line[0],n.pot]),[
    ['HJ','R2.3-F-C-R9.2-F-F-F-F-R18.1-F',32.1],['HJ','R2.3-F-C-R9.2-F-F-F-F-RAI-F',64],
    ['BTN','R2.3-F-C-F-F-R8.1-F-F-R16-F',28.9],['BTN','R2.3-F-C-F-F-R8.1-F-F-RAI-F',62.9]
  ]);
  assert.deepEqual(rangeData(range).spots.map(s=>s.hands.KQs[1]),[1,0,1,0]);
  assert.deepEqual(chart.rows.map(([,v])=>v),[1.209,.202,-9.813,-10.995,.206,.48]);
  const twoHands=['HJ','BTN'].map(seat=>
    ['KQs','TT'].map(h=>percent(versus('course-sq50-UTG-LJ-'+seat+'-raise-open',h,'RAI').eq)));
  assert.deepEqual(twoHands,[[30.07,39.14],[29.74,40.4]]);
});
