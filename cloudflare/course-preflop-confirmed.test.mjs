import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById,exampleId} from './study/course/library.js';
import nodes from './study/data.js';
import {versus} from './study/content/core/defence-ranges.js';

function passage(id){
  const {parent,passage}=articleById.get(exampleId(id));
  return parent.sections[passage-1];
}

test('CO 的 AJo 先 open jam，空白的跟注格不能解讀成棄牌',()=>{
  const {range}=passage('jam-prior');
  assert.equal(range?.hand,'AJo');
  const first=range.ids.map(id=>nodes[id]);
  assert.deepEqual(first.map(n=>[n.actor,n.line[0],n.depth,n.hands.AJo.freq[n.actions.findIndex(a=>a.code==='R2')]]),
    [['CO','F-F-F-F',12,0],['CO','F-F-F-F',14,0],['CO','F-F-F-F',17,.5],['CO','F-F-F-F',20,1]]);
  const reply=depth=>nodes['x-MTTMRonlyGeneral-'+depth+'.0-F-F-F-F-R2-RAI-F-F'];
  assert.equal(reply(14).hands.AJo,undefined);
  assert.deepEqual(reply(14).hands.AJs.freq,[0,1]);
  assert.equal(reply(17).hands.AJo.reach,6);
  assert.deepEqual(reply(17).hands.AJo.freq,[0,1]);
});

test('9bb 的最小加注反例對照兩個真實 BB 決策，不能把推算的棄牌率當作原解',()=>{
  const {range}=passage('tiny-price-nine-ace-king');
  assert.equal(range?.hand,'AKo');
  const decisions=range.ids.map(id=>nodes[id]);
  assert.deepEqual(decisions.map(n=>[n.actor,n.line[0],n.hands.AKo.ev]),
    [['BB','F-R2-F-F-F-F-F',[0,1.996,2.17]],['BB','F-F-F-F-R2-F-F',[0,2.416,3.215]]]);
  const replies=range.ids.map(id=>nodes['br-'+id+'-RAI']);
  assert.deepEqual(replies.map(n=>[n.actor,Object.keys(n.hands),n.hands.AA.reach,n.actions.find(a=>a.code==='F').freq]),
    [['UTG+1',['AA'],.51,0],['CO',['AA'],.12,0]]);
});

test('BTN 面對 10bb 小盲全下，區分 QJo 沒有最小加注和 AKo 極少開到 2bb',()=>{
  const {range,paragraphs}=passage('third-short-connectors');
  const btn=nodes[range.ids.find(id=>nodes[id].actor==='BTN')];
  const first=nodes['s17636-BTN'];
  assert.deepEqual(first.stacks,btn.stacks);
  assert.equal(btn.line[0],first.line[0]+'-R2-RAI-F');
  assert.deepEqual([first.hands.QJo.freq[1],first.hands.AKo.freq[1]],[0,.0043]);
  assert.equal(btn.hands.QJo,undefined);
  assert.equal(btn.hands.AKo,undefined);
  assert.deepEqual(btn.hands.K9o.freq,[0,1]);
  assert.deepEqual(btn.hands.Q9o.freq,[1,0]);
  assert.ok(paragraphs.some(line=>line.includes('AKo')&&line.includes('0.43%')));
});

test('22bb 面對 BTN open jam 的試算用全範圍，另列 A4s 與 A5s 兩種開池尺寸的原解',()=>{
  const [estimate,prices]=articleById.get(exampleId('single-ace-four')).lesson.sections;
  const values=['22','33'].map(hand=>versus('f7946-BTN',hand,'RAI').eq);
  assert.ok(values[0]<21/45.5&&values[1]>21/45.5);
  for(const value of values)assert.ok(estimate.paragraphs.some(p=>p.includes(Math.round(100*value)+'%')));
  assert.ok(prices.paragraphs.every(line=>!line.includes('46.2%')));
});

test('40bb CO 開、SB 3bet，原解的逐手 EV 與不可信的 BB 組數分開說明',()=>{
  const key='cold-raise-price',p=passage(key),old=articleById.get(exampleId(key)).lesson;
  const n=nodes[old.nodeIds[0]];
  assert.equal(n.actor,'BB');
  assert.deepEqual([n.hands.A4s.reach,n.hands.AQo.reach,n.hands.ATs.reach],[4,12,5.74]);
  assert.equal(Object.keys(n.hands).length,169);
  assert.equal(n.hands.QTs.reach,4.08);
  assert.ok(p.paragraphs.some(t=>t.includes('A4s')&&t.includes('權重')));
  const note=old.sections[0].chart.insight;
  for(const token of ['ATs','5.74','169','原解','EV'])assert.ok(note.includes(token),token);
  assert.doesNotMatch(note,/45 格|124 格|概略頻率/);
});

test('HJ 只加到 13bb 之後，CO 推 40bb 能向小對子拿價值，ATo 和 KQo 會棄牌',()=>{
  const s=passage('hj-co-nines');
  assert.ok(s.range?.ids.includes('course-hj40-co-5jam'));
  const n=nodes['course-hj40-co-5jam'];
  assert.equal(n.line[0],'F-F-F-R2.3-R6.3-F-F-F-R13-RAI');
  assert.deepEqual([n.actor,n.pot,n.hands.ATo.ev],['HJ',55.5,[-.295,-1.575]]);
  assert.deepEqual(['55','66','77','99','ATo','KQo'].map(h=>[n.hands[h].reach,n.hands[h].freq[1]]),
    [[.936,1],[.696,1],[.18,1],[1.116,1],[2.832,0],[1.2,0]]);
});

test('CO 開、小盲跟，大盲擠壓全下反而能在 50bb 打掉 KJs，兩家的回應必須拆開',()=>{
  const s=articleById.get('squeeze-thirty-five-ten').lesson.sections
    .find(p=>p.range?.ids.includes('course-sq40-co'));
  assert.ok(s);
  const [co40,sb40,co50,sb50]=s.range.ids.map(id=>nodes[id]);
  assert.deepEqual([co40,sb40,co50,sb50].map(n=>[n.actor,n.hands.KJs.freq[1],n.hands.KTs.freq[1]]),
    [['CO',1,0],['SB',.85654,.00465],['CO',.052,.898],['SB',.02222,.25346]]);
  assert.deepEqual(s.comparison.rows.map(([,v])=>v.map(x=>+(x*100).toFixed(2))),
    [[64.87,71.32],[65.37,70.69],[63.94,70.24]]);
});

test('CO 跟注大盲全下後，小盲 40bb 只剩已平跟的 88 會跟注，50bb 整段範圍都棄牌',()=>{
  const s=articleById.get('squeeze-thirty-five-ten').lesson.sections
    .find(p=>p.range?.ids.includes('course-sq50-sb-call'));
  assert.ok(s);
  const cases=s.range.ids.map(id=>nodes[id]);
  assert.deepEqual(cases.map(n=>[n.actor,n.pot,n.hands.KQs.freq[1],n.hands['88'].freq[1]]),
    [['SB',45.6,1,1],['SB',83.3,0,1],['SB',55.6,1,1],['SB',103.3,0,0]]);
  for(const [i,calls] of [[1,['88']],[3,[]]]){
    const n=cases[i];
    assert.deepEqual(Object.keys(n.hands).filter(h=>n.hands[h].freq[1]>0),calls);
    assert.equal(n.line[0].split('-').at(-1),'C');
  }
});

test('CO 只加到 12bb，BTN 拿 TT 推有效 24bb，要用 CO 對全下的回應驗證拿價值的對象',()=>{
  const s=passage('single-level-twelve');
  assert.ok(s.range?.ids.includes('course-chip8011-co-24'));
  const reply=nodes['course-chip8011-co-24'];
  assert.deepEqual([reply.actor,reply.line[0],reply.pot],['CO','F-F-F-F-R2-R6-F-F-R12-R24',38.5]);
  assert.deepEqual(reply.actions.map(a=>a.freq),[0,1]);
  assert.deepEqual(['AJs','KQo','ATo','JJ'].map(h=>[reply.hands[h].reach,reply.hands[h].freq[1]]),
    [[.36,1],[.1944,1],[.1704,1],[.1614,1]]);
  const btn=nodes[reply.parent];
  assert.deepEqual([btn.hands.TT.freq,btn.hands.TT.ev],[[0,.2771,.7229],[0,6.19727,6.20369]]);
  const before=versus(btn.parent,'TT','R12');
  assert.deepEqual(['AJs','KQo','ATo','JJ'].map(name=>{
    const {w,eq}=before.kept.find(h=>h.name===name);
    return [+w.toFixed(4),Math.round(100*eq)];
  }),[[.36,54],[.1944,57],[.0852,69],[.1614,18]]);
});

test('LJ 棄牌或跟到 7.4bb，HJ 手上原本平跟的 1.38 組 AA 如何回應',()=>{
  const s=passage('squeeze-trap');
  const id='course-sq30-lj-call-hj';
  assert.ok(s.range?.ids.includes(id));
  const both=s.range.ids.map(key=>nodes[key]).filter(n=>n.actor==='HJ');
  assert.deepEqual(both.map(n=>[n.line[0],n.hands.AA.reach]),[
    ['F-F-R2.1-C-F-R7.4-F-F-F',1.38],['F-F-R2.1-C-F-R7.4-F-F-C',1.38]]);
  assert.deepEqual(both.map(n=>[n.hands.AA.freq[2],n.hands['99'].freq[2],n.hands.A5s.freq[2]]),
    [[.2087,.74503,.40238],[1,0,0]]);
  assert.deepEqual(both.map(n=>+(n.hands.AA.ev[2]-n.hands.AA.ev[1]).toFixed(3)),[.001,1.962]);
});

test('40bb 大盲推，先核對 HJ 的決定，再看原先平跟的 CO、BTN 或小盲',()=>{
  const lesson=articleById.get('core-squeeze-sixes').lesson;
  const s=lesson.sections.find(p=>p.range?.ids.includes('course-sq40-CO-flat'));
  assert.ok(s);
  assert.deepEqual(s.comparison.rows.map(([,values])=>values.map(x=>+(x*100).toFixed(2))),
    [[61.92,43.61],[63.53,49.36],[63.94,60.92]]);
  assert.deepEqual(s.range.ids.map(k=>nodes[k].hands['77'].freq[1]),[0,0,1,0,.81457,1]);
  for(const seat of ['CO','BTN','SB']){
    const id='course-sq40-'+seat;
    const [first,second]=['-open','-flat'].map(key=>nodes[id+key]);
    assert.equal(first.actor,'HJ');
    assert.equal(second.actor,seat);
    assert.equal(second.line[0],first.line[0]+'-F');
    assert.ok(second.line[0].endsWith('-RAI-F'));
  }
});

test('舊翻前牌例可以直接切到文中比較的對手，不用沿用上一手的回應',()=>{
  for(const [id,keys] of [
    ['single-level-twelve',['course-chip8011-co-24']],
    ['squeeze-inside-button',['sq30-UTG-HJ-CO-push-HJ','sq30-UTG-HJ-BTN-push-HJ']],
    ['field-squeeze-eights',['course-sq40-CO-flat','course-sq40-BTN-flat','course-sq40-SB-open','course-sq40-SB-flat']],
    ['hj-co-nines',['course-hj40-co-5jam']],
    ['field-squeeze-depth',['course-sq40-co','course-sq50-co','course-sq40-sb-fold','course-sq50-sb-fold']]
  ]){
    const example=articleById.get(exampleId(id)).lesson;
    for(const k of keys)assert.ok(example.nodeIds.includes(k),id+' needs '+k);
  }
});

test('30bb 小盲 88 從平跟改成擠壓，比較大盲、LJ、原平跟者各自的回應',()=>{
  const lesson=articleById.get('squeeze-small-two-eights').lesson;
  const ids=lesson.sections.flatMap(s=>s.range?.ids??[]);
  const n=(move,who,actor)=>nodes['course-sq30-sb-'+move+'-'+who+'-'+actor];
  for(const seat of ['HJ','BTN']){
    assert.ok(ids.includes('course-sq30-sb-jam-'+seat+'-'+seat));
    const big=n('jam',seat,'BB'),open=n('jam',seat,'LJ'),last=n('jam',seat,seat);
    assert.deepEqual([big.actor,open.actor,last.actor],['BB','LJ',seat]);
    assert.equal(last.line[0],big.line[0]+'-F-F');
    assert.equal(n('raise',seat,seat).line[0],last.line[0].replace('RAI','R8.1'));
  }
  const h=n('jam','HJ','HJ'),b=n('jam','BTN','BTN');
  assert.deepEqual([h.hands['77'].freq[1],b.hands['77'].reach,b.hands['77'].freq[1]],[0,5.1,1]);
  assert.deepEqual([h.hands.AJo.freq[1],b.hands.AJo.reach,b.hands.AJo.freq[1]],[0,8.832,1]);
  const part=lesson.sections.find(s=>s.range?.ids.includes('course-sq30-sb-jam-BTN-BTN'));
  assert.deepEqual(part.comparison.rows.map(([,v])=>v.map(x=>+(x*100).toFixed(2))),
    [[56.82,40.23],[57.11,48.99]]);
  const short=lesson.sections.find(s=>s.range?.ids.includes('course-sq30-sb-raise-BTN-BTN'));
  const calls=short.range.ids.filter(k=>k.endsWith('LJ')).map(id=>versus(id,'88','RAI').eq);
  assert.deepEqual(calls.map(x=>+(100*x).toFixed(1)),[38.9,42.1]);
  assert.deepEqual(n('raise','BTN','BTN').hands.KQo.freq,[.65574,.34426,0]);
  assert.deepEqual(n('raise','BTN','BTN').hands['77'].freq,[0,.77412,.22588]);
});

test('小盲拿 99 的 50bb 牌例應回到 50bb 的 BTN 平跟比較，不能導向 30bb 先看 HJ',()=>{
  const s=passage('squeeze-small-nines');
  const sample=s.range.ids.map(k=>nodes[k]);
  assert.deepEqual(sample.map(n=>n.depth),[50,50,50,50]);
  assert.deepEqual(sample.map(n=>n.hands['99'].freq.at(-1)),[0,0,.284,.61]);
  assert.ok(sample.every(n=>n.line[0].endsWith('-C')&&n.actor==='SB'&&n.hands['88'].freq.at(-1)===0));
});

test('CO 開、BTN 跟，大小盲 66 的價格與 55 在 35bb 改推的牌例回到同一組對照',()=>{
  const s=passage('squeeze-blinds');
  assert.equal(s,passage('squeeze-thirty-five-fives'));
  const before=s.range.ids.map(k=>nodes[k]);
  assert.deepEqual(before.map(n=>[n.depth,n.actor,n.hands['55'].freq.at(-1),n.hands['66'].freq[1]]),
    [[30,'SB',0,.695],[30,'BB',0,1],[35,'SB',.33,.778],[35,'BB',0,.83]]);
  const small=before[2].hands;
  assert.deepEqual(['55','66','77'].map(h=>+(small[h].ev.at(-1)-small[h].ev[1]).toFixed(3)),[-.006,-.127,.097]);
});
