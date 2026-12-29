import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById,exampleId} from './study/course/library.js';
import nodes from './study/data.js';

function returnTo(id,guide){
  const entry=articleById.get(exampleId(id));
  assert.equal(entry.parent.id,guide,id);
  return entry.parent.sections[entry.passage-1]?.range;
}

test('開池牌例按照比較的位置或深度回到對應課，不把同一尺寸的跨深度對照當成換尺寸',()=>{
  for(const [source,guide] of [
    ['single-level-offsuit-nine','core-rfi'],
    ['single-level-fives','core-rfi-deep'],
    ['core-single-low-connectors','core-rfi-deep'],
    ['core-single-kicker','core-short-rfi-split'],
    ['ace-four','core-short-rfi-split']
  ])returnTo(source,guide);
});

test('UTG 拿 55 剩 9bb 開到 2bb 再跟注，要看 LJ 或 HJ 推之後的小部分起手牌',()=>{
  const range=returnTo('jam-early-short','tiny-price-nine');
  const replies=range.ids.map(id=>nodes[id]);
  assert.deepEqual(replies.map(n=>[n.actor,n.depth,n.hands['55'].reach,n.hands['55'].freq[1]]),
    [['UTG',9,.27,1],['UTG',9,.27,1]]);
});

test('30bb 小盲的 ATo 比較 UTG 與 CO 開池之後，能直接看到兩家 4bet 全下時要不要跟',()=>{
  const range=returnTo('sb-ten','core-open');
  const calls=range.ids.map(id=>nodes[id]).filter(n=>n.line[0].endsWith('R7.5-F-RAI'));
  assert.deepEqual(calls.map(n=>[n.actor,n.line[0].split('-').indexOf('R2.1'),n.hands.ATo.freq[1]]),
    [['SB',0,0],['SB',4,1]]);
});

test('已經一開一跟，拿 AJs 再跟、BB 自己擠壓和開池方跟全下分屬不同段落',()=>{
  const range=returnTo('core-field-hijack','core-defence-squeeze-hijack');
  assert.deepEqual(range.ids.map(id=>nodes[id]).map(n=>[n.actor,n.hands.AJs.freq[1]]),
    [['HJ',1],['HJ',1],['HJ',0]]);
  assert.ok(returnTo('deny-squeeze','core-squeeze').ids.includes('sq30-CO-BTN-BB'));
  const chapter=articleById.get('third-conditions-eight').chapter;
  assert.equal(chapter.primer.id,'core-squeeze');
  assert.ok(returnTo('third-conditions-fours','third-conditions-eight').ids.includes('sq20-CO-BTN-SB-jam-F'));
});

test('小盲擠到 7.5bb 後，能分辨 BB、CO、BTN 分別推回來時，輪到誰跟注',()=>{
  for(const [source,node,actor] of [
    ['squeeze-third-nines','pair-cold-7979-sq-BB-CO-RAI','CO'],
    ['squeeze-third-ace-queen','pair-cold-7979-sq-CO-BTN-RAI','BTN'],
    ['squeeze-third-ace-nine','pair-cold-7979-sq-BTN-SB-RAI','SB']
  ]){
    const range=returnTo(source,'squeeze-third-fives');
    assert.ok(range.ids.includes(node),source);
    assert.equal(nodes[node].actor,actor);
  }
});

test('擠壓案例把非盲位、大盲的小對子、同花牌和深碼平跟各自歸類',()=>{
  for(const [source,guide] of [
    ['squeeze-middle-suited','squeeze-thirty-five-queen'],
    ['squeeze-big-tens','core-squeeze-sixes'],
    ['squeeze-big-small-sevens','core-squeeze-sixes'],
    ['field-squeeze-depth','squeeze-thirty-five-ten'],
    ['squeeze-thirty-suited','squeeze-thirty-five-ten'],
    ['squeeze-big-five','hundred-squeeze-wheel'],
    ['squeeze-big-small-deuce','hundred-squeeze-wheel'],
    ['squeeze-deep-field-eight-gap','hundred-squeeze-deuces'],
    ['deep-squeeze-price','squeeze-deep-field-last-call']
  ])returnTo(source,guide);
});

test('40bb 盲戰，BB 首次隔離到 10bb 與 SB 先再加到 10bb 不共用跟注條件',()=>{
  const range=returnTo('limp-tiny-ten','core-bvb-limp-nine');
  const raised=range.ids.map(id=>nodes[id]).find(n=>n.line[0].endsWith('C-R10'));
  assert.equal(raised.actor,'SB');
  assert.equal(raised.hands['55'].freq.at(-1),1);
});

test('已經跟過擠壓的 BTN，與做完擠壓的 BB，回到不同玩家的跟注決策',()=>{
  const range=returnTo('squeeze-return-pair-price','squeeze-return-kings');
  const labels=range.ids.map(id=>nodes[id]);
  assert.deepEqual(labels.map(n=>[n.actor,n.line[0].split('-').at(-1),n.hands['55'].freq[1]>.5]),
    [['BTN','F',true],['BTN','C',false]]);
  const initial=returnTo('squeeze-return-nines','squeeze-third-fives');
  assert.deepEqual(initial.ids.map(id=>nodes[id].actor),['BB','CO','BTN']);
  const later=returnTo('squeeze-third-ace-ten','squeeze-third-fives');
  assert.deepEqual(later.ids.map(id=>nodes[id].line[0].split('-').at(-1)),['F','C']);
  assert.equal(later.hand,'ATo');
});

test('擠壓案例回課時能重查該位置的實際支線，不只碰巧出現同一張開池表',()=>{
  for(const [id,key] of [
    ['squeeze-middle-suited','sq50-LJ-HJ-BTN'],
    ['field-squeeze-depth','br-d50-CO-SB-2-C'],
    ['squeeze-thirty-five-treys','br-d35-CO-SB-2-C'],
    ['squeeze-big-small-sevens','sq30-UTG+1-SB-BB'],
    ['squeeze-big-tens','br-d40-UTG-UTG+1-2-C-F-F-F-F-F'],
    ['squeeze-big-five','br-d80-UTG-UTG+1-2-C-F-F-F-F-F'],
    ['squeeze-deep-field-eight-gap','br-d100-UTG-CO-2-C'],
    ['deep-squeeze-price','br-d60-HJ-CO-2-C-F-F'],
    ['deep-squeeze-balance','br-d80-CO-BTN-2-C-F']
  ]){
    const entry=articleById.get(exampleId(id));
    const range=entry.parent.sections[entry.passage-1]?.range;
    assert.ok(range?.ids.includes(key),id);
  }
});

test('短碼 66 開池後跟全下、30bb 的 J8o 補大盲、80bb 的 TT 擠壓不能按牌力相近就併錯碼量',()=>{
  const options=[
    ['jam-early-sixes','core-short-rfi-ace-nine','UTG',14,'66'],
    ['squeeze-thirty-defend','core-squeeze','BB',30,'J8o'],
    ['squeeze-big-cutoff-overpair','hundred-squeeze-wheel','BB',80,'TT'],
    ['squeeze-big-button-nines','hundred-squeeze-wheel','BB',80,'TT']
  ];
  for(const [source,guide,actor,depth,hand] of options){
    const range=returnTo(source,guide);
    assert.equal(range.hand,hand);
    assert.ok(range.ids.some(key=>nodes[key].actor===actor&&nodes[key].depth===depth),source);
  }
});

test('多組牌共用位置時，回課範圍仍保留玩家當初比較的手牌與對抗',()=>{
  for(const [id,hand,key] of [
    ['single-king-ten','KTs','f7912-LJ'],
    ['core-defence-sb-jacks','AJs','d30-CO-SB-4jam'],
    ['core-field-squeeze-eight','A8o','sq30-BTN-SB-BB'],
    ['deep-squeeze-weak-ace','A5o','br-d80-LJ-HJ-2-C-F-F-F'],
    ['squeeze-big-small-kings','KJs','br-d50-HJ-SB-2-C'],
    ['tiny-price-king','KQs','d9-UTG-BB-2']
  ]){
    const item=articleById.get(exampleId(id));
    const range=item.parent.sections[item.passage-1]?.range;
    assert.equal(range?.hand,hand,id);
    assert.ok(range.ids.includes(key),id);
  }
});

test('專門比較碼量或位置的段落，優先於僅在其他範圍圖列過同一種開池的段落',()=>{
  for(const [id,subject] of [
    ['single-level-offsuit-nine',['A9o','40bb','UTG+1','LJ']],
    ['single-level-fives',['55','20bb','45bb']],
    ['core-single-low-connectors',['43s','45bb','55bb']],
    ['third-conditions-flat-jack',['AJo','66','組']],
    ['blind-last-king',['KJo','3bb']],
    ['blind-rare-gap',['T8s','T9s']]
  ]){
    const e=articleById.get(exampleId(id));
    const part=e.parent.sections[e.passage-1];
    assert.ok(part,id);
    for(const phrase of subject)assert.ok([part.title,...part.paragraphs].join('').includes(phrase),id+' '+phrase);
  }
});

test('同樣面對推或平跟，回到正文時保留底牌、對手與碼量造成的例外',()=>{
  for(const [original,hand,condition] of [
    ['core-structure-small-pairs','JJ','25bb'],
    ['tiny-call-both-blinds','A9o','99.93%'],
    ['short-return-fourteen-blinds','ATs','14bb'],
    ['short-return-five-rare','KQs','0.382bb'],
    ['squeeze-deep-field-bottom-set','66','100bb']
  ]){
    const {parent,passage}=articleById.get(exampleId(original));
    const body=parent.sections[passage-1]?.paragraphs.join(' ');
    assert.ok(body?.includes(hand)&&body.includes(condition),original);
  }
});

test('比較不同碼量或行動選項的舊例，能跳回有相同決定與例外的段落',()=>{
  for(const [source,cards,details] of [
    ['core-single-fours','44',['16bb','19bb','22bb']],
    ['jam-small-seven','87s',['HJ','CO','BTN','0.032bb']],
    ['hijack-three','ATo',['HJ','BTN','AKo','44.64%']],
    ['field-squeeze-menu','99',['40bb','50bb','8.1bb']],
    ['limp-fourteen-back','A9o',['14bb','15bb','35bb','40bb']],
    ['limp-nineteen','AJo',['10bb','15bb','0.605bb']]
  ]){
    const {parent,passage}=articleById.get(exampleId(source));
    const part=parent.sections[passage-1];
    assert.ok(part,source);
    const body=part.paragraphs.join(' ');
    for(const detail of [cards,...details])assert.ok(body.includes(detail),source+' '+detail);
  }
});

test('翻前對稱碼量的每個舊例都能直接回讀它正在說明的段落',async()=>{
  const {lessons}=await import('./study/course/preflop/index.js');
  const unresolved=[];
  for(const guide of lessons.filter(g=>!g.unit.startsWith('core-chip-'))){
    for(const c of articleById.get(guide.id).cases){
      const source=c.sourceId??c.id;
      const sample=articleById.get(exampleId(source));
      const start=nodes[c.replayFrom??c.nodeIds?.[0]];
      if(!start||new Set(start.stacks).size!==1)continue;
      if(!sample.parent.sections[sample.passage-1])unresolved.push(source);
    }
  }
  assert.deepEqual(unresolved,[]);
});
