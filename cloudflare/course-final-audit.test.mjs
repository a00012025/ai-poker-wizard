import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from './study/course/final/index.js';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {rate} from './study/third-weights.js';

const guide=id=>lessons.find(l=>l.id===id);
const part=(id,key)=>guide(id).sections.find(s=>s.range?.ids.includes(key));
const action=(key,code)=>nodes[key].actions.findIndex(a=>a.code===code);
const hand=(key,h,code)=>nodes[key].hands[h].freq[action(key,code)];
const body=s=>s.paragraphs.join(' ');
const articles=lessons.flatMap(g=>[g,...[g.id,...g.sources].map(id=>articleById.get(id).lesson)]);
function violations(pattern){
  const flagged=[];
  for(const l of articles){
    const copy=[l.title,l.aim,l.intro,l.rule,...l.sections.flatMap(s=>[
      s.title,...s.paragraphs,s.chart?.label,s.chart?.insight,s.range?.label,s.comparison?.note
    ])].filter(Boolean).join('\n');
    const match=copy.match(pattern);
    if(match)flagged.push([l.id,match[0]]);
  }
  return flagged;
}

test('CO 40bb 拿 22，先區分一般賽和 PKO，再比較能否淘汰大盲',()=>{
  const section=part('prize-open-sevens','k17128-CO');
  assert.ok(section,'22 要能對照開池者的兩種桌況與賽制');
  const {ids,hand:focus}=section.range;
  assert.equal(focus,'22');
  assert.deepEqual(ids.map(k=>[nodes[k].actor,nodes[k].stacks[4],nodes[k].stacks[7],nodes[k].mode]),[
    ['CO',40,15,'ICM'],['CO',40,15,'PKO'],['CO',40,45,'ICM'],['CO',40,45,'PKO']
  ]);
  assert.deepEqual(ids.map(k=>[hand(k,'22','F'),hand(k,'22','R2'),nodes[k].hands['22'].freq.at(-1)]),[
    [1,0,0],[0,.0697,.9303],[1,0,0],[.3618,.6382,0]
  ]);
});

test('30bb 對稱碼量，BB 3bet 的兩個尺寸各自對照 CO 和 BTN 的開池',()=>{
  const s=part('core-final-cross-position','ift-BB-CO');
  const ids=s.range.ids;
  assert.deepEqual(ids,['ift-BB-CO','ift-BB-BTN']);
  const expected=['R7','R30'].flatMap(code=>ids.map(id=>
    (nodes[id].actions[action(id,code)].freq*100).toFixed(1)+'%'));
  for(const value of expected)assert.ok(body(s).includes(value),'缺少 '+value);
});

test('兩桌小盲都能淘汰 BB，要看的是大盲如何對應 3.5bb 和 2.5bb',()=>{
  const section=part('ft-small-four','t1560-BB-SB');
  assert.ok(section,'補上 BB 的實際回應');
  const {ids,hand:focus}=section.range;
  assert.equal(focus,'22');
  assert.deepEqual(ids.map(k=>[...nodes[k].stacks.slice(-2),nodes[k].line[0].split('-').at(-1)]),
    [[80,50,'R3.5'],[88,25,'R2.5']]);
  assert.ok(hand(ids[0],'22','C')>.79);
  assert.equal(hand(ids[1],'22','RAI'),1);
});

test('CO 對 5bb 的 4bet 詐唬，要看得到 BB 的 3bet 和面對 13bb 的跟棄',()=>{
  const section=part('ft-four-return','return-17469-CO-R2-F-F-R5');
  assert.ok(section,'缺少 Q8s、K6s 面對大盲 5bb 的範圍');
  const [open,key]=section.range.ids;
  assert.equal(nodes[open].actor,'CO');
  assert.equal(nodes[key].actor,'CO');
  assert.equal(nodes[key].line[0].split('-').at(-1),'R5');
  assert.ok(hand(key,'Q8s','R13')>.98);
  assert.ok(nodes[key].hands.K6s.ev[action(key,'R13')]<nodes[key].hands.K6s.ev[action(key,'F')]);
  const reply=part('ft-four-return','return-17469-CO-R2-F-F-R5-R13');
  assert.ok(reply,'缺少 K2o、K5o 面對全下的範圍');
  const [before,after]=reply.range.ids;
  for(const h of ['K2o','K5o']){
    assert.ok(hand(before,h,'R5')>.65);
    assert.equal(hand(after,h,'F'),1);
  }
  const rows=new Map(reply.chart?.rows);
  assert.deepEqual(['Q8s','K6s'].map(h=>rows.get('大盲 5bb '+h)),[54.26,51.04]);
  assert.deepEqual(['Q8s','K6s'].map(h=>rows.get('小盲 4bb '+h)),[51.75,50.63]);
  assert.match(body(reply),/27\.7%/);
  assert.match(body(reply),/30%/);
});

test('兩家先投入至少 12bb，BB 跟注額要先扣掉已放的 1bb',()=>{
  const g=guide('ft-side-jack');
  const keys=part(g.id,'return-17312-CO-R12-F-R13').range.ids;
  const costs=keys.map(k=>nodes[k].stacks.at(-1)-1);
  assert.deepEqual(costs,[6,15]);
  for(const x of costs)assert.match(g.intro,new RegExp('補 ?'+x+'bb'));
});

test('BB 34bb 對 5bb 開池，22 到 77 之間要標出同一範圍內混合的手牌',()=>{
  const key='k17138-BB-SB',s=part('ft-prize-queen-two',key);
  for(const pair of ['44','55']){
    assert.ok(body(s).includes(pair),pair);
    assert.ok(body(s).includes(Math.round(100*hand(key,pair,'R34'))+'%'),pair);
  }
  assert.ok(hand(key,'44','R34')>hand(key,'55','R34'));
});

test('HJ 拿 87s 推 11bb，只有兩盲會棄 KJs、KQs，換 AA 要比較的是直接拿下底池的機會',()=>{
  const ids=part('core-final-table','ft-17465-HJ-BB-R11').range.ids;
  for(const h of ['KJs','KQs'])assert.deepEqual(ids.map(id=>hand(id,h,'F')),[0,0,1,1]);
  const s=part('core-final-table','ft-17465-HJ-SB-R2');
  const prose=body(s);
  assert.match(prose,/兩盲.{0,12}KJs、KQs/);
  for(const [name,frequency] of s.chart.rows.filter(([label])=>label.startsWith('AA'))){
    assert.ok(prose.includes(Math.round(frequency)+'%'),name);
  }
});

test('CO 面對 BTN 與 BB 反推，標出 ATs 才能辨識誰在做跟棄決定',()=>{
  const id='ft-blind-deuces';
  assert.match(guide(id).title,/CO.*ATs/);
  const [button,,blind]=part(id,'return-17469-CO-R2-R11-F-F').range.ids;
  assert.ok(hand(button,'ATs','F')>.75);
  assert.equal(hand(blind,'ATs','C'),1);
});

test('決賽桌比較開池、3bet 與冷 4bet 時，要標明各自的尺寸',()=>{
  assert.deepEqual(violations(/(?<!最)(?<!較)小加|加小(?!盲)|同花連牌|願意再放錢/u),[]);
  const article=id=>articleById.get(id).lesson.sections.map(body).join(' ');
  assert.match(article('ft-four'),/A6o.*4bb/);
  assert.match(article('third-final-even-queen'),/AQo.{0,15}12bb.{0,8}0\.05370/);
  assert.match(article('defence-field-two-prices'),/0\.057 組.{0,12}10\.5bb/);
});

test('15bb 的 KJ 比較按大盲先加注再回應的權重估計，不能當成全桌棄牌率',()=>{
  const first='k17128-BB-BTN',key='k17128-BB-BTN4-jam',section=part('ft-last-chip',key);
  assert.deepEqual(section?.range.ids,[first,key]);
  assert.equal(guide('ft-last-chip').sections[5],section);
  assert.deepEqual(guide('ft-last-chip').sections[6]?.range.ids,['k17128-BTN-BB3','k17128-BTN-BB3-jam']);
  assert.equal(rate(first,'R5','K5o'),65.38);
  assert.equal(nodes[key].hands.K5o.reach,7.8444);
  assert.equal(hand(key,'K5o','F'),1);
  assert.equal(hand(key,'AKo','C'),1);
  assert.ok(nodes[key].actor==='BB'&&nodes[key].line[0].endsWith('R5-R15'));
  assert.equal(nodes[key].pot,21.5);
  assert.match(body(section),/加到 5bb[^。]{0,55}加權/);
  assert.match(body(section),/未.{0,10}棄牌/);
  const reached=Object.values(nodes[key].hands).filter(h=>h.reach>0);
  assert.equal(reached.length,25);
  assert.ok(reached.every(h=>h.freq.length===2));
  assert.doesNotMatch(body(section),/範圍圖.*估算/);
  assert.match(body(articleById.get('ft-prize-suited').lesson.sections[2]),/加權/);
});

test('決賽桌牌例以位置和行動描述決策，範圍圖不沿用早期樣本數',()=>{
  assert.deepEqual(violations(/(?:還|都)?沒(?:有)?說話|你在槍口|覆蓋|盲位都蓋不住|只有 45 種手牌|大盲圖有 45 種手牌|跟注成本與輸後餘額|不同花大牌|\d%[\u4e00-\u9fff]|(?:少約|多約|桌約) \d+(?:\.\d+)? 個[，。]/u),[]);
});

test('PKO 決賽桌開到 2bb 能讓 22 到 44 推，BTN 55 面對一家會跟、兩家都推會棄',()=>{
  const id='core-final-button-size';
  const blinds=part(id,'ft-17581-BTN-SB-R2')?.range;
  assert.ok(blinds,'要能核對小盲和大盲面對兩種開池尺寸的範圍');
  assert.deepEqual(blinds.ids.map(k=>[nodes[k].actor,...nodes[k].line[0].split('-').slice(5)]),
    [['SB','R2'],['SB','R18'],['BB','R2','F'],['BB','R18','F']]);
  assert.equal(blinds.hand,'44');
  const pairs=['22','33','44'];
  assert.deepEqual(blinds.ids.map((k,i)=>pairs.map(h=>hand(k,h,['R13','F','R18','F'][i]))),
    [[.9998,.9991,.8362],[1,1,1],[1,1,1],[1,1,1]]);
  const returns=part(id,'return-17581-BTN-R2-R13-R18')?.range;
  assert.equal(returns?.hand,'55');
  assert.deepEqual(returns.ids.map(k=>[...nodes[k].line[0].split('-').slice(5),hand(k,'55','C'),hand(k,'66','C')]),
    [['R2','R13','F',1,1],['R2','F','R18',1,1],['R2','R13','R18',0,0]]);
});
